"""Server Configuration (Hetzner FastAPI + MCP)."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class ServerConfig(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # API Security
    server_api_key: str

    # Qdrant
    qdrant_url: str
    qdrant_api_key: str
    qdrant_collection: str = "ady_brain"

    # Ollama (für Query-time Embedding)
    ollama_server_url: str = "http://ollama:11434"
    ollama_embed_model: str = "bge-m3"

    # Claude API (für React UI Antwortgenerierung)
    anthropic_api_key: str = ""
    claude_model: str = "claude-haiku-4-5-20251001"

    # Server
    server_host: str = "0.0.0.0"
    server_port: int = 8000
    server_debug: bool = False

    # Search
    search_top_k: int = 8
    search_score_threshold: float = 0.6


settings = ServerConfig()
