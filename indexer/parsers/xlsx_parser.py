"""
XLSX Parser via openpyxl.
Strategie: Header-Zeile als Kontext-Prefix + N Datenzeilen pro Chunk-Block.
"""
import logging
from pathlib import Path
from typing import Iterator, Optional

logger = logging.getLogger(__name__)

ROWS_PER_CHUNK = 20  # Datenzeilen pro Text-Block


def parse_xlsx(path: Path) -> Optional[str]:
    """
    Gibt kombinierten Text aller Sheets zurück.
    Jeder Sheet wird als eigener Abschnitt ausgegeben.
    """
    try:
        import openpyxl

        wb = openpyxl.load_workbook(str(path), read_only=True, data_only=True)
        sections = []

        for sheet_name in wb.sheetnames:
            ws = wb[sheet_name]
            sheet_text = _parse_sheet(ws, sheet_name)
            if sheet_text:
                sections.append(sheet_text)

        wb.close()
        result = "\n\n---\n\n".join(sections)
        return result if result.strip() else None

    except Exception as e:
        logger.error(f"XLSX-Parsing fehlgeschlagen: {path.name} – {e}")
        return None


def _parse_sheet(ws, sheet_name: str) -> str:
    """Extrahiert Sheet-Inhalt mit Header-Kontext."""
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        return ""

    # Leere Zeilen und None-Werte bereinigen
    cleaned_rows = []
    for row in rows:
        cleaned = [str(cell).strip() if cell is not None else "" for cell in row]
        if any(cleaned):  # Zeile nicht komplett leer
            cleaned_rows.append(cleaned)

    if not cleaned_rows:
        return ""

    lines = [f"## Sheet: {sheet_name}\n"]

    # Erste Zeile als Header behandeln
    header_row = cleaned_rows[0]
    data_rows = cleaned_rows[1:]

    if not data_rows:
        # Nur Header, keine Daten
        lines.append(" | ".join(header_row))
        return "\n".join(lines)

    # Daten in Blöcken ausgeben (für späteres Chunking)
    for i in range(0, len(data_rows), ROWS_PER_CHUNK):
        chunk_rows = data_rows[i:i + ROWS_PER_CHUNK]
        lines.append(f"\n[Zeilen {i+2}–{i+1+len(chunk_rows)}]")
        lines.append("Header: " + " | ".join(header_row))
        for row in chunk_rows:
            lines.append(" | ".join(row))

    return "\n".join(lines)
