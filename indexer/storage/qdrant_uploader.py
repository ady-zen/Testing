"""
Qdrant Uploader.
Pushed Chunks + Vektoren + Metadata an Qdrant auf Hetzner.
"""
import logging
import uuid
from typing import Any, Dict, List

from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    HnswConfigDiff,
    PointStruct,
    VectorParams,
)

from indexer.config import settings

logger = logging.getLogger(__name__)


class QdrantUploader:
    def __init__(self):
        self.client = QdrantClient(
            url=settings.qdrant_url,
            api_key=settings.qdrant_api_key,
            timeout=60,
        )
        self.collection = settings.qdrant_collection
        self.batch_size = settings.qdrant_upload_batch_size

    def ensure_collection(self):
        """Erstellt Collection falls noch nicht vorhanden."""
        existing = [c.name for c in self.client.get_collections().collections]
        if self.collection in existing:
            logger.info(f"Collection '{self.collection}' bereits vorhanden")
            return

        logger.info(f"Erstelle Collection '{self.collection}'...")
        self.client.create_collection(
            collection_name=self.collection,
            vectors_config=VectorParams(
                size=1024,  # bge-m3 Dimensionen
                distance=Distance.COSINE,
            ),
            hnsw_config=HnswConfigDiff(
                m=16,
                ef_construct=100,
            ),
            on_disk_payload=True,  # Payload auf Disk (spart RAM auf CPX31)
        )
        logger.info(f"Collection '{self.collection}' erstellt")

    def upsert_chunks(
        self,
        texts: List[str],
        vectors: List[List[float]],
        metadata: List[Dict[str, Any]],
    ) -> int:
        """
        Upserted Chunks in Qdrant.
        Gibt Anzahl erfolgreich uploadeter Chunks zurück.
        """
        if len(texts) != len(vectors) != len(metadata):
            raise ValueError("texts, vectors und metadata müssen gleich lang sein")

        points = []
        for text, vector, meta in zip(texts, vectors, metadata):
            # Stabile ID aus file_hash + chunk_index (für Idempotenz bei Re-Indexierung)
            point_id = str(uuid.uuid5(
                uuid.NAMESPACE_URL,
                f"{meta.get('file_hash', '')}:{meta.get('chunk_index', 0)}"
            ))

            points.append(PointStruct(
                id=point_id,
                vector=vector,
                payload={
                    "text": text,  # Originaltext für Retrieval
                    **meta,
                },
            ))

        # In Batches uploaden
        total_uploaded = 0
        for i in range(0, len(points), self.batch_size):
            batch = points[i:i + self.batch_size]
            self.client.upsert(
                collection_name=self.collection,
                points=batch,
                wait=True,
            )
            total_uploaded += len(batch)
            logger.debug(f"  Batch {i//self.batch_size + 1}: {len(batch)} Punkte uploadet")

        return total_uploaded

    def delete_chunks_for_file(self, file_path: str):
        """Löscht alle Chunks einer Datei (vor Re-Indexierung)."""
        from qdrant_client.models import Filter, FieldCondition, MatchValue
        self.client.delete(
            collection_name=self.collection,
            points_selector=Filter(
                must=[FieldCondition(
                    key="source_path",
                    match=MatchValue(value=file_path)
                )]
            ),
        )

    def get_collection_stats(self) -> Dict[str, Any]:
        info = self.client.get_collection(self.collection)
        return {
            "vectors_count": info.vectors_count,
            "points_count": info.points_count,
            "status": info.status,
        }
