"""
SQLite State Tracking für den Indexer.
Trackt welche Dateien indexiert wurden, Hashes, Fehler, Lauf-Statistiken.
"""
import hashlib
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from enum import Enum
from pathlib import Path
from typing import Optional


class FileStatus(str, Enum):
    PENDING = "pending"
    INDEXED = "indexed"
    ERROR = "error"
    SKIPPED = "skipped"  # z.B. Duplikat oder zu groß


SCHEMA = """
CREATE TABLE IF NOT EXISTS files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT UNIQUE NOT NULL,
    content_hash TEXT,
    source_type TEXT NOT NULL DEFAULT 'file',
    indexed_at TIMESTAMP,
    last_modified TIMESTAMP,
    chunk_count INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    error_message TEXT,
    file_size_bytes INTEGER,
    canonical_path TEXT  -- Bei Duplikaten: Pfad der Original-Datei
);

CREATE TABLE IF NOT EXISTS runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at TIMESTAMP NOT NULL,
    finished_at TIMESTAMP,
    files_total INTEGER DEFAULT 0,
    files_indexed INTEGER DEFAULT 0,
    files_error INTEGER DEFAULT 0,
    files_skipped INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_files_hash ON files(content_hash);
CREATE INDEX IF NOT EXISTS idx_files_status ON files(status);
CREATE INDEX IF NOT EXISTS idx_files_source_type ON files(source_type);
"""


class StateDB:
    def __init__(self, db_path: Path):
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _init_db(self):
        with self._conn() as conn:
            conn.executescript(SCHEMA)

    @contextmanager
    def _conn(self):
        conn = sqlite3.connect(self.db_path, detect_types=sqlite3.PARSE_DECLTYPES)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def get_file(self, path: str) -> Optional[sqlite3.Row]:
        with self._conn() as conn:
            return conn.execute(
                "SELECT * FROM files WHERE path = ?", (path,)
            ).fetchone()

    def get_file_by_hash(self, content_hash: str) -> Optional[sqlite3.Row]:
        """Prüft ob ein File mit diesem Hash bereits indexiert ist (Dedup)."""
        with self._conn() as conn:
            return conn.execute(
                "SELECT * FROM files WHERE content_hash = ? AND status = 'indexed'",
                (content_hash,)
            ).fetchone()

    def upsert_file(
        self,
        path: str,
        content_hash: str,
        source_type: str = "file",
        last_modified: Optional[datetime] = None,
        file_size_bytes: Optional[int] = None,
        status: FileStatus = FileStatus.PENDING,
        chunk_count: int = 0,
        error_message: Optional[str] = None,
        canonical_path: Optional[str] = None,
    ):
        now = datetime.now(timezone.utc)
        with self._conn() as conn:
            conn.execute(
                """
                INSERT INTO files
                    (path, content_hash, source_type, last_modified, file_size_bytes,
                     status, chunk_count, error_message, canonical_path, indexed_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(path) DO UPDATE SET
                    content_hash = excluded.content_hash,
                    status = excluded.status,
                    chunk_count = excluded.chunk_count,
                    error_message = excluded.error_message,
                    canonical_path = excluded.canonical_path,
                    indexed_at = excluded.indexed_at,
                    file_size_bytes = excluded.file_size_bytes
                """,
                (path, content_hash, source_type, last_modified, file_size_bytes,
                 status.value, chunk_count, error_message, canonical_path, now),
            )

    def needs_reindex(self, path: str, current_hash: str) -> bool:
        """True wenn Datei neu oder geändert (Hash unterschiedlich)."""
        row = self.get_file(path)
        if row is None:
            return True
        if row["status"] == FileStatus.ERROR.value:
            return True  # Fehler-Dateien immer nochmal versuchen
        return row["content_hash"] != current_hash

    def start_run(self) -> int:
        with self._conn() as conn:
            cur = conn.execute(
                "INSERT INTO runs (started_at) VALUES (?)",
                (datetime.now(timezone.utc),)
            )
            return cur.lastrowid

    def finish_run(self, run_id: int, total: int, indexed: int, error: int, skipped: int):
        with self._conn() as conn:
            conn.execute(
                """UPDATE runs SET
                    finished_at = ?, files_total = ?, files_indexed = ?,
                    files_error = ?, files_skipped = ?
                WHERE id = ?""",
                (datetime.now(timezone.utc), total, indexed, error, skipped, run_id),
            )

    def get_run_summary(self, run_id: int) -> Optional[sqlite3.Row]:
        with self._conn() as conn:
            return conn.execute(
                "SELECT * FROM runs WHERE id = ?", (run_id,)
            ).fetchone()

    def get_error_files(self) -> list:
        with self._conn() as conn:
            return conn.execute(
                "SELECT path, error_message FROM files WHERE status = 'error'"
            ).fetchall()


def compute_file_hash(path: Path) -> str:
    """SHA256 Hash des Datei-Inhalts. Effizient über streaming."""
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return h.hexdigest()
