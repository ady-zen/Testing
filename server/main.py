"""
ADY Brain Server – FastAPI + MCP.
Ein Service, der sowohl die REST API (für React UI) als auch
den MCP Server (für Claude) bedient.

Starten: uvicorn server.main:app --host 0.0.0.0 --port 8000
"""
import logging
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from server.config import settings
from server.mcp.tools import mcp
from server.search.qdrant_client import ADYBrainSearch, get_search

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("ady_brain.server")

# FastAPI App
app = FastAPI(
    title="ADY Brain API",
    description="Persönliches RAG-System für Sascha Moc / absoluteDYNAMICS",
    version="0.1.0",
    docs_url="/docs" if settings.server_debug else None,  # Swagger nur in Debug-Mode
    redoc_url=None,
)

# CORS für React UI (nur bekannte Origins)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://brain.deine-domain.de"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# MCP Server mounten (StreamableHTTP Transport)
app.mount("/mcp", mcp.http_transport())


# ============================================================
# Auth Dependency
# ============================================================

async def verify_api_key(x_api_key: str = Header(...)):
    if x_api_key != settings.server_api_key:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return x_api_key


# ============================================================
# REST API Models
# ============================================================

class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000)
    top_k: int = Field(default=8, ge=1, le=20)
    source_type: Optional[str] = Field(default=None, pattern="^(file|confluence|mail)$")
    file_type: Optional[str] = None
    client_name: Optional[str] = None
    generate_answer: bool = Field(default=False, description="LLM-Antwort generieren via Claude Haiku")


class SearchResponse(BaseModel):
    query: str
    results: list
    answer: Optional[str] = None
    answer_model: Optional[str] = None


# ============================================================
# Endpoints
# ============================================================

@app.get("/health")
async def health():
    return {"status": "ok", "service": "ady-brain"}


@app.get("/api/v1/stats", dependencies=[Depends(verify_api_key)])
async def get_stats(search: ADYBrainSearch = Depends(get_search)):
    return search.get_stats()


@app.post("/api/v1/search", response_model=SearchResponse, dependencies=[Depends(verify_api_key)])
async def search_endpoint(
    request: SearchRequest,
    search: ADYBrainSearch = Depends(get_search),
):
    results = search.search(
        query=request.query,
        top_k=request.top_k,
        source_type=request.source_type,
        file_type=request.file_type,
        client_name=request.client_name,
    )

    result_dicts = [r.to_dict() for r in results]

    answer = None
    answer_model = None

    if request.generate_answer and results:
        answer, answer_model = await _generate_answer(request.query, results)

    return SearchResponse(
        query=request.query,
        results=result_dicts,
        answer=answer,
        answer_model=answer_model,
    )


async def _generate_answer(query: str, results) -> tuple[Optional[str], Optional[str]]:
    """Generiert LLM-Antwort via Claude Haiku basierend auf den Retrieval-Ergebnissen."""
    if not settings.anthropic_api_key:
        return None, None

    try:
        import anthropic

        context = "\n\n---\n\n".join([
            f"Quelle: {r.metadata.get('source_path', r.metadata.get('source_url', 'Unbekannt'))}\n\n{r.text}"
            for r in results[:5]  # Max 5 Chunks für Kontext
        ])

        client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
        message = client.messages.create(
            model=settings.claude_model,
            max_tokens=1024,
            system=(
                "Du bist ADY Brain, Saschas persönlicher Wissens-Assistent. "
                "Beantworte die Frage basierend auf den bereitgestellten Quellen. "
                "Antworte auf Deutsch. Sei präzise und nenne die Quellen."
            ),
            messages=[{
                "role": "user",
                "content": f"Frage: {query}\n\nQuellen:\n{context}"
            }],
        )
        return message.content[0].text, settings.claude_model

    except Exception as e:
        logger.error(f"LLM-Antwortgenerierung fehlgeschlagen: {e}")
        return None, None
