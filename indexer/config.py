"""
Indexer Configuration
Liest aus .env via pydantic-settings
"""
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class IndexerConfig(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Crawler
    root_path: Path = Path("C:/DATEN")
    include_extensions: List[str] = [".pdf", ".docx", ".xlsx", ".txt", ".md"]
    exclude_dirs: List[str] = [
        ".git", "node_modules", "__pycache__", ".trash", "$RECYCLE.BIN",
        "Windows", "AppData", "Program Files",
    ]
    max_file_size_mb: int = 500

    # Embedding
    ollama_local_url: str = "http://localhost:11434"
    ollama_embed_model: str = "bge-m3"
    embed_batch_size: int = 32

    # Chunking
    chunk_size_tokens: int = 512
    chunk_overlap_tokens: int = 50
    min_chunk_tokens: int = 100
    max_chunks_per_file: int = 500  # Sicherheits-Limit

    # Qdrant
    qdrant_url: str
    qdrant_api_key: str
    qdrant_collection: str = "ady_brain"
    qdrant_upload_batch_size: int = 64

    # State DB
    indexer_db_path: Path = Path("./indexer.db")

    # Logging
    log_dir: Path = Path("./logs")
    log_level: str = "INFO"

    # Confluence (Phase 2)
    confluence_url: str = ""
    confluence_username: str = ""
    confluence_api_token: str = ""
    confluence_space_keys: List[str] = []

    # Graph API Mail (Phase 3)
    graph_tenant_id: str = ""
    graph_client_id: str = ""
    graph_client_secret: str = ""
    graph_mailbox: str = ""

    @property
    def max_file_size_bytes(self) -> int:
        return self.max_file_size_mb * 1024 * 1024

    @property
    def include_extensions_set(self) -> set:
        return {ext.lower() for ext in self.include_extensions}


# Singleton
settings = IndexerConfig()
