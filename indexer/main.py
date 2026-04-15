"""
ADY Brain Indexer – Entry Point.
Führt inkrementellen Index-Lauf durch.

Usage:
    python -m indexer.main              # Alle Quellen
    python -m indexer.main --source files
    python -m indexer.main --source confluence
    python -m indexer.main --dry-run    # Nur crawlen, nichts schreiben
"""
import argparse
import json
import logging
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from indexer.chunker.strategies import chunk_markdown
from indexer.config import settings
from indexer.crawlers.file_crawler import FileCrawler
from indexer.embedder.ollama_embedder import OllamaEmbedder
from indexer.parsers.docx_parser import parse_docx
from indexer.parsers.pdf_parser import parse_pdf
from indexer.parsers.xlsx_parser import parse_xlsx
from indexer.storage.qdrant_uploader import QdrantUploader
from indexer.storage.state import FileStatus, StateDB

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper()),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("ady_brain.indexer")


def parse_file(path: Path) -> Optional[str]:
    """Dispatcht Parsing basierend auf Extension."""
    ext = path.suffix.lower()
    if ext == ".pdf":
        return parse_pdf(path)
    elif ext == ".docx":
        return parse_docx(path)
    elif ext == ".xlsx":
        return parse_xlsx(path)
    elif ext in (".txt", ".md"):
        try:
            return path.read_text(encoding="utf-8", errors="replace")
        except Exception as e:
            logger.error(f"Text-Parsing fehlgeschlagen: {path.name} – {e}")
            return None
    return None


def run_file_indexing(db: StateDB, embedder: OllamaEmbedder, uploader: QdrantUploader, dry_run: bool):
    """Haupt-Indexierungs-Logik für lokale Dateien."""
    crawler = FileCrawler(db)
    run_id = db.start_run()

    stats = {"total": 0, "indexed": 0, "skipped": 0, "error": 0}

    for crawl_result in crawler.crawl():
        stats["total"] += 1

        if not crawl_result.needs_index:
            if crawl_result.skip_reason:
                db.upsert_file(
                    path=str(crawl_result.path),
                    content_hash=crawl_result.content_hash,
                    status=FileStatus.SKIPPED,
                    error_message=crawl_result.skip_reason,
                    file_size_bytes=crawl_result.file_size_bytes,
                )
            stats["skipped"] += 1
            continue

        # Duplikat-Check
        duplicate = db.get_file_by_hash(crawl_result.content_hash)
        if duplicate and str(crawl_result.path) != duplicate["path"]:
            logger.info(f"Duplikat übersprungen: {crawl_result.path.name} "
                        f"(bereits als {Path(duplicate['path']).name})")
            db.upsert_file(
                path=str(crawl_result.path),
                content_hash=crawl_result.content_hash,
                status=FileStatus.SKIPPED,
                error_message=f"Duplikat von: {duplicate['path']}",
                canonical_path=duplicate["path"],
                file_size_bytes=crawl_result.file_size_bytes,
            )
            stats["skipped"] += 1
            continue

        logger.info(f"Indexiere: {crawl_result.path.name}")

        try:
            # Parsing
            text = parse_file(crawl_result.path)
            if not text:
                raise ValueError("Parsing lieferte leeren Text")

            # Chunking
            client_name = crawler.extract_client_name(crawl_result.path)
            chunks = chunk_markdown(
                text,
                chunk_size_tokens=settings.chunk_size_tokens,
                overlap_tokens=settings.chunk_overlap_tokens,
                min_chunk_tokens=settings.min_chunk_tokens,
                max_chunks=settings.max_chunks_per_file,
            )

            if not chunks:
                raise ValueError("Chunking lieferte keine Chunks")

            # Metadata bauen
            metadata_list = []
            for chunk in chunks:
                metadata_list.append({
                    "source_type": "file",
                    "source_path": str(crawl_result.path),
                    "file_type": crawl_result.path.suffix.lstrip(".").lower(),
                    "file_hash": crawl_result.content_hash,
                    "chunk_index": chunk.chunk_index,
                    "total_chunks": len(chunks),
                    "heading_path": chunk.heading_path,
                    "last_modified": crawl_result.last_modified.isoformat(),
                    "file_size_bytes": crawl_result.file_size_bytes,
                    "client_name": client_name,
                })

            if dry_run:
                logger.info(f"  [DRY RUN] {len(chunks)} Chunks, kein Upload")
                stats["indexed"] += 1
                continue

            # Embedding
            texts = [c.text for c in chunks]
            vectors = embedder.embed_texts(texts)

            # Alte Chunks löschen (bei Re-Indexierung)
            uploader.delete_chunks_for_file(str(crawl_result.path))

            # Upload
            uploaded = uploader.upsert_chunks(texts, vectors, metadata_list)

            db.upsert_file(
                path=str(crawl_result.path),
                content_hash=crawl_result.content_hash,
                last_modified=crawl_result.last_modified,
                file_size_bytes=crawl_result.file_size_bytes,
                status=FileStatus.INDEXED,
                chunk_count=uploaded,
            )
            stats["indexed"] += 1
            logger.info(f"  OK: {uploaded} Chunks indexiert")

        except Exception as e:
            logger.error(f"  FEHLER: {crawl_result.path.name} – {e}", exc_info=True)
            db.upsert_file(
                path=str(crawl_result.path),
                content_hash=crawl_result.content_hash,
                file_size_bytes=crawl_result.file_size_bytes,
                status=FileStatus.ERROR,
                error_message=str(e),
            )
            stats["error"] += 1

    db.finish_run(run_id, **stats)

    # Run-Summary
    summary = {
        "run_id": run_id,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        **stats,
    }

    settings.log_dir.mkdir(parents=True, exist_ok=True)
    log_file = settings.log_dir / f"run_{datetime.now().strftime('%Y-%m-%d_%H-%M')}.json"
    log_file.write_text(json.dumps(summary, indent=2))

    print(f"\n{'='*50}")
    print(f"ADY Brain Indexer – Run #{run_id} abgeschlossen")
    print(f"  Total:     {stats['total']}")
    print(f"  Indexiert: {stats['indexed']}")
    print(f"  Übersprungen: {stats['skipped']}")
    print(f"  Fehler:    {stats['error']}")
    print(f"{'='*50}\n")

    if stats["error"] > 0:
        print(f"Fehler-Details in: {log_file}")
        error_files = db.get_error_files()
        for ef in error_files[:10]:  # Max 10 anzeigen
            print(f"  ERROR: {ef['path']}: {ef['error_message']}")
        if len(error_files) > 10:
            print(f"  ... und {len(error_files) - 10} weitere")


def main():
    parser = argparse.ArgumentParser(description="ADY Brain Indexer")
    parser.add_argument("--source", choices=["files", "confluence", "mail", "all"], default="all")
    parser.add_argument("--dry-run", action="store_true", help="Nur crawlen, kein Upload")
    args = parser.parse_args()

    db = StateDB(settings.indexer_db_path)

    if args.dry_run:
        logger.info("DRY RUN – kein Upload, kein DB-Update für indexierte Dateien")
        run_file_indexing(db, embedder=None, uploader=None, dry_run=True)
        return

    embedder = OllamaEmbedder()
    if not embedder.check_model_available():
        print(f"ERROR: Ollama-Modell '{settings.ollama_embed_model}' nicht verfügbar.")
        print(f"Bitte ausführen: ollama pull {settings.ollama_embed_model}")
        sys.exit(1)

    uploader = QdrantUploader()
    uploader.ensure_collection()

    if args.source in ("files", "all"):
        run_file_indexing(db, embedder, uploader, dry_run=False)

    if args.source in ("confluence", "all") and settings.confluence_url:
        logger.info("Confluence-Indexierung: Phase 2 – noch nicht implementiert")

    if args.source in ("mail", "all") and settings.graph_tenant_id:
        logger.info("Mail-Indexierung: Phase 3 – noch nicht implementiert")


if __name__ == "__main__":
    main()
