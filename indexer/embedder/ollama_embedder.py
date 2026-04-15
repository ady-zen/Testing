"""
Ollama Embedding Wrapper.
Batched Embedding via Ollama REST API.
"""
import logging
import time
from typing import List

import httpx

from indexer.config import settings

logger = logging.getLogger(__name__)

VECTOR_DIM = 1024  # bge-m3


class OllamaEmbedder:
    def __init__(self):
        self.base_url = settings.ollama_local_url
        self.model = settings.ollama_embed_model
        self.batch_size = settings.embed_batch_size
        self._client = httpx.Client(timeout=120.0)

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        """Embeddet eine Liste von Texten in Batches. Gibt Liste von Vektoren zurück."""
        all_vectors = []

        for i in range(0, len(texts), self.batch_size):
            batch = texts[i:i + self.batch_size]
            vectors = self._embed_batch(batch)
            all_vectors.extend(vectors)

            if i + self.batch_size < len(texts):
                time.sleep(0.05)  # Kleines Throttle für lokales Ollama

        return all_vectors

    def _embed_batch(self, texts: List[str], retries: int = 3) -> List[List[float]]:
        """Einzelner Batch-Request an Ollama."""
        for attempt in range(retries):
            try:
                response = self._client.post(
                    f"{self.base_url}/api/embed",
                    json={"model": self.model, "input": texts},
                )
                response.raise_for_status()
                data = response.json()

                # Ollama API gibt "embeddings" (plural) zurück
                vectors = data.get("embeddings", [])
                if not vectors:
                    raise ValueError(f"Keine Embeddings in Response: {data}")

                return vectors

            except (httpx.HTTPError, ValueError) as e:
                if attempt == retries - 1:
                    logger.error(f"Embedding fehlgeschlagen nach {retries} Versuchen: {e}")
                    raise
                wait = 2 ** attempt  # Exponential backoff: 1s, 2s, 4s
                logger.warning(f"Embedding-Fehler (Versuch {attempt+1}/{retries}): {e}. Retry in {wait}s")
                time.sleep(wait)

        return []

    def embed_query(self, text: str) -> List[float]:
        """Einzelnes Query-Embedding (für Server-Side Inference)."""
        results = self._embed_batch([text])
        return results[0] if results else []

    def check_model_available(self) -> bool:
        """Prüft ob das Embedding-Modell in Ollama verfügbar ist."""
        try:
            response = self._client.get(f"{self.base_url}/api/tags")
            response.raise_for_status()
            models = [m["name"] for m in response.json().get("models", [])]
            available = any(self.model in m for m in models)
            if not available:
                logger.warning(
                    f"Modell '{self.model}' nicht gefunden. "
                    f"Verfügbar: {models}. "
                    f"Lade mit: ollama pull {self.model}"
                )
            return available
        except httpx.HTTPError as e:
            logger.error(f"Ollama nicht erreichbar unter {self.base_url}: {e}")
            return False

    def __del__(self):
        self._client.close()
