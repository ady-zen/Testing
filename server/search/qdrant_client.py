"""
Qdrant Query-Logik für den Server.
Nimmt einen Query-String, embedded ihn, sucht in Qdrant.
"""
import logging
from typing import Any, Dict, List, Optional

import httpx
from qdrant_client import QdrantClient
from qdrant_client.models import Filter, FieldCondition, MatchValue, SearchRequest

from server.config import settings

logger = logging.getLogger(__name__)


class SearchResult:
    def __init__(self, text: str, score: float, metadata: Dict[str, Any]):
        self.text = text
        self.score = score
        self.metadata = metadata

    def to_dict(self) -> Dict[str, Any]:
        return {
            "text": self.text,
            "score": round(self.score, 4),
            "source_type": self.metadata.get("source_type", "unknown"),
            "source_path": self.metadata.get("source_path", ""),
            "source_url": self.metadata.get("source_url", ""),
            "file_type": self.metadata.get("file_type", ""),
            "last_modified": self.metadata.get("last_modified", ""),
            "heading_path": self.metadata.get("heading_path", ""),
            "client_name": self.metadata.get("client_name", ""),
            "chunk_index": self.metadata.get("chunk_index", 0),
            "total_chunks": self.metadata.get("total_chunks", 0),
        }


class ADYBrainSearch:
    def __init__(self):
        self._qdrant = QdrantClient(
            url=settings.qdrant_url,
            api_key=settings.qdrant_api_key,
            timeout=30,
        )
        self._http = httpx.Client(timeout=30.0)

    def embed_query(self, query: str) -> List[float]:
        """Embedded den Query-String via Ollama auf Hetzner."""
        response = self._http.post(
            f"{settings.ollama_server_url}/api/embed",
            json={"model": settings.ollama_embed_model, "input": [query]},
        )
        response.raise_for_status()
        return response.json()["embeddings"][0]

    def search(
        self,
        query: str,
        top_k: Optional[int] = None,
        source_type: Optional[str] = None,
        file_type: Optional[str] = None,
        client_name: Optional[str] = None,
    ) -> List[SearchResult]:
        """
        Hauptsuch-Funktion.
        Optional: Filtern nach source_type, file_type, client_name.
        """
        k = top_k or settings.search_top_k

        # Query embedden
        query_vector = self.embed_query(query)

        # Filter bauen
        must_conditions = []
        if source_type:
            must_conditions.append(
                FieldCondition(key="source_type", match=MatchValue(value=source_type))
            )
        if file_type:
            must_conditions.append(
                FieldCondition(key="file_type", match=MatchValue(value=file_type))
            )
        if client_name:
            must_conditions.append(
                FieldCondition(key="client_name", match=MatchValue(value=client_name))
            )

        query_filter = Filter(must=must_conditions) if must_conditions else None

        # Qdrant Suche
        hits = self._qdrant.search(
            collection_name=settings.qdrant_collection,
            query_vector=query_vector,
            limit=k,
            query_filter=query_filter,
            score_threshold=settings.search_score_threshold,
            with_payload=True,
        )

        results = []
        for hit in hits:
            payload = hit.payload or {}
            text = payload.pop("text", "")  # Text aus Payload extrahieren
            results.append(SearchResult(
                text=text,
                score=hit.score,
                metadata=payload,
            ))

        return results

    def get_stats(self) -> Dict[str, Any]:
        """Collection-Statistiken für den Stats-Endpoint."""
        try:
            info = self._qdrant.get_collection(settings.qdrant_collection)
            return {
                "collection": settings.qdrant_collection,
                "vectors_count": info.vectors_count,
                "points_count": info.points_count,
                "status": str(info.status),
            }
        except Exception as e:
            return {"error": str(e)}

    def __del__(self):
        self._http.close()


# Singleton für FastAPI Dependency Injection
_search_instance: Optional[ADYBrainSearch] = None


def get_search() -> ADYBrainSearch:
    global _search_instance
    if _search_instance is None:
        _search_instance = ADYBrainSearch()
    return _search_instance
