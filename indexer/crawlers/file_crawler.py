"""
Windows Filesystem Crawler.
Rekursiv durch Root-Verzeichnis, Datei-Filter, Hash-Berechnung, Skip-Logic.
"""
import logging
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Generator, Optional

from indexer.config import settings
from indexer.storage.state import StateDB, compute_file_hash

logger = logging.getLogger(__name__)


@dataclass
class CrawlResult:
    path: Path
    content_hash: str
    last_modified: datetime
    file_size_bytes: int
    needs_index: bool
    skip_reason: Optional[str] = None


class FileCrawler:
    def __init__(self, db: StateDB, root_path: Optional[Path] = None):
        self.db = db
        self.root = root_path or settings.root_path
        self.include_exts = settings.include_extensions_set
        self.exclude_dirs = {d.lower() for d in settings.exclude_dirs}
        self.max_size = settings.max_file_size_bytes

    def crawl(self) -> Generator[CrawlResult, None, None]:
        """Yields CrawlResult für jede relevante Datei unter root."""
        logger.info(f"Starte Crawl: {self.root}")
        count = 0

        for path in self._walk(self.root):
            count += 1
            if count % 1000 == 0:
                logger.info(f"  {count} Dateien gescannt...")

            result = self._evaluate(path)
            yield result

        logger.info(f"Crawl fertig: {count} Dateien gescannt")

    def _walk(self, root: Path) -> Generator[Path, None, None]:
        """Rekursives Traversal mit Exclude-Filter."""
        try:
            for entry in root.iterdir():
                if entry.is_dir():
                    if entry.name.lower() in self.exclude_dirs:
                        logger.debug(f"Skip dir: {entry}")
                        continue
                    yield from self._walk(entry)
                elif entry.is_file():
                    if entry.suffix.lower() in self.include_exts:
                        yield entry
        except PermissionError:
            logger.warning(f"Kein Zugriff: {root}")
        except OSError as e:
            logger.warning(f"OS-Fehler bei {root}: {e}")

    def _evaluate(self, path: Path) -> CrawlResult:
        """Prüft ob Datei indexiert werden soll."""
        try:
            stat = path.stat()
        except OSError as e:
            return CrawlResult(
                path=path,
                content_hash="",
                last_modified=datetime.now(timezone.utc),
                file_size_bytes=0,
                needs_index=False,
                skip_reason=f"stat() fehler: {e}",
            )

        # Größen-Check
        if stat.st_size > self.max_size:
            return CrawlResult(
                path=path,
                content_hash="",
                last_modified=datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc),
                file_size_bytes=stat.st_size,
                needs_index=False,
                skip_reason=f"Zu groß: {stat.st_size / 1024 / 1024:.1f} MB",
            )

        # Hash berechnen (für Dedup + Change-Detection)
        content_hash = compute_file_hash(path)
        last_modified = datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc)

        needs_index = self.db.needs_reindex(str(path), content_hash)

        return CrawlResult(
            path=path,
            content_hash=content_hash,
            last_modified=last_modified,
            file_size_bytes=stat.st_size,
            needs_index=needs_index,
        )

    def extract_client_name(self, path: Path) -> Optional[str]:
        """
        Versucht Client-Namen aus Pfadstruktur abzuleiten.
        Annahme: C:\DATEN\Kunden\<ClientName>\...
        Anpassen an eigene Ordnerstruktur!
        """
        parts = path.parts
        try:
            kunden_idx = next(
                i for i, p in enumerate(parts)
                if p.lower() in ("kunden", "clients", "projekte", "projects")
            )
            if kunden_idx + 1 < len(parts):
                return parts[kunden_idx + 1]
        except StopIteration:
            pass
        return None
