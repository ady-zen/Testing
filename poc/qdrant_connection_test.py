"""
PoC: Qdrant Verbindungstest und Collection-Setup.
Validiert ob Qdrant auf Hetzner erreichbar ist und Collection korrekt angelegt werden kann.

Ausführen: python poc/qdrant_connection_test.py
"""
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))


def test_connection():
    """Testet ob Qdrant erreichbar und API Key korrekt ist."""
    from qdrant_client import QdrantClient
    from qdrant_client.models import Distance, VectorParams

    qdrant_url = os.getenv("QDRANT_URL", "http://localhost:6333")
    qdrant_api_key = os.getenv("QDRANT_API_KEY", "")

    print(f"Verbinde mit Qdrant: {qdrant_url}")

    client = QdrantClient(url=qdrant_url, api_key=qdrant_api_key or None, timeout=10)

    # Health Check
    try:
        info = client.get_collections()
        print(f"✅ Verbindung erfolgreich!")
        print(f"   Bestehende Collections: {[c.name for c in info.collections]}")
    except Exception as e:
        print(f"❌ Verbindung fehlgeschlagen: {e}")
        return False

    # Test-Collection erstellen
    test_collection = "ady_brain_test"
    print(f"\nErstelle Test-Collection: '{test_collection}'")

    try:
        client.create_collection(
            collection_name=test_collection,
            vectors_config=VectorParams(size=1024, distance=Distance.COSINE),
        )
        print(f"✅ Collection erstellt")
    except Exception as e:
        if "already exists" in str(e).lower():
            print(f"⚠ Collection existiert bereits (OK)")
        else:
            print(f"❌ Collection-Erstellung fehlgeschlagen: {e}")
            return False

    # Test-Punkt inserieren
    from qdrant_client.models import PointStruct
    import random

    test_vector = [random.random() for _ in range(1024)]
    try:
        client.upsert(
            collection_name=test_collection,
            points=[PointStruct(
                id="test-point-1",
                vector=test_vector,
                payload={"text": "Test-Chunk", "source_type": "test"},
            )],
        )
        print(f"✅ Test-Punkt eingefügt")
    except Exception as e:
        print(f"❌ Insert fehlgeschlagen: {e}")
        return False

    # Suche testen
    try:
        results = client.search(
            collection_name=test_collection,
            query_vector=test_vector,
            limit=1,
        )
        print(f"✅ Suche funktioniert: {len(results)} Ergebnis(se)")
    except Exception as e:
        print(f"❌ Suche fehlgeschlagen: {e}")
        return False

    # Aufräumen
    client.delete_collection(test_collection)
    print(f"✅ Test-Collection gelöscht\n")

    # Collection-Info
    print("Qdrant Info:")
    try:
        from qdrant_client.http.models import models as qdrant_models
        cluster_info = client.get_locks()
        print(f"   Locks: {cluster_info}")
    except Exception:
        pass

    print("\n✅ Alle Tests bestanden – Qdrant ist einsatzbereit!")
    return True


def main():
    print("ADY Brain – Qdrant Verbindungstest")
    print("=" * 40)

    # Env-Vars checken
    if not os.getenv("QDRANT_URL"):
        print("ℹ QDRANT_URL nicht gesetzt, verwende localhost:6333")
    if not os.getenv("QDRANT_API_KEY"):
        print("ℹ QDRANT_API_KEY nicht gesetzt (OK für lokale Instanz ohne Auth)")

    success = test_connection()
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
