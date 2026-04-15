"""DOCX Parser via python-docx. Gibt Markdown-ähnlichen Text zurück."""
import logging
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


def parse_docx(path: Path) -> Optional[str]:
    try:
        from docx import Document
        from docx.oxml.ns import qn

        doc = Document(str(path))
        lines = []

        for para in doc.paragraphs:
            style = para.style.name if para.style else ""
            text = para.text.strip()
            if not text:
                continue

            # Headings in Markdown konvertieren
            if style.startswith("Heading 1"):
                lines.append(f"# {text}")
            elif style.startswith("Heading 2"):
                lines.append(f"## {text}")
            elif style.startswith("Heading 3"):
                lines.append(f"### {text}")
            else:
                lines.append(text)

        # Tabellen extrahieren
        for table in doc.tables:
            table_lines = []
            for i, row in enumerate(table.rows):
                cells = [cell.text.strip().replace("\n", " ") for cell in row.cells]
                table_lines.append("| " + " | ".join(cells) + " |")
                if i == 0:
                    table_lines.append("|" + "---|" * len(cells))
            lines.extend(table_lines)
            lines.append("")

        result = "\n\n".join(lines)
        return result if result.strip() else None

    except Exception as e:
        logger.error(f"DOCX-Parsing fehlgeschlagen: {path.name} – {e}")
        return None
