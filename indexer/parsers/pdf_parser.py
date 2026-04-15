"""
PDF Parser mit OCR-Fallback.
Primär: pymupdf4llm (Markdown-Output, schnell)
Fallback: ocrmypdf + nochmal pymupdf4llm (für gescannte PDFs)
"""
import logging
import subprocess
import tempfile
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)

# OCR-Threshold: Weniger als N Zeichen pro Seite → wahrscheinlich gescannt
OCR_THRESHOLD_CHARS_PER_PAGE = 50


def parse_pdf(path: Path) -> Optional[str]:
    """
    Parst PDF zu Markdown-String.
    Gibt None zurück wenn Parsing komplett fehlschlägt.
    """
    try:
        import pymupdf4llm
        import pymupdf

        doc = pymupdf.open(str(path))
        page_count = len(doc)
        doc.close()

        text = pymupdf4llm.to_markdown(str(path))

        # Scanned PDF Detection
        if page_count > 0 and len(text) / page_count < OCR_THRESHOLD_CHARS_PER_PAGE:
            logger.info(f"Scanned PDF erkannt ({len(text)/page_count:.0f} chars/page): {path.name}")
            text = _ocr_fallback(path)

        if not text or len(text.strip()) < 10:
            logger.warning(f"PDF leer nach Parsing: {path.name}")
            return None

        return text

    except Exception as e:
        logger.error(f"PDF-Parsing fehlgeschlagen: {path.name} – {e}")
        return None


def _ocr_fallback(path: Path) -> str:
    """
    OCR via ocrmypdf: erzeugt text-layer PDF, dann nochmal pymupdf4llm.
    Fallback auf pytesseract wenn ocrmypdf nicht verfügbar.
    """
    try:
        return _ocr_via_ocrmypdf(path)
    except (FileNotFoundError, subprocess.CalledProcessError):
        logger.warning("ocrmypdf nicht verfügbar, versuche pytesseract direkt")
        return _ocr_via_pytesseract(path)


def _ocr_via_ocrmypdf(path: Path) -> str:
    """ocrmypdf erzeugt searchable PDF, dann pymupdf4llm extrahiert Text."""
    import pymupdf4llm

    with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
        tmp_path = Path(tmp.name)

    try:
        result = subprocess.run(
            [
                "ocrmypdf",
                "--language", "deu+eng",
                "--output-type", "pdf",
                "--skip-text",          # Seiten mit Text-Layer überspringen
                "--quiet",
                str(path),
                str(tmp_path),
            ],
            capture_output=True,
            timeout=300,  # 5 Min max pro PDF
            check=True,
        )
        text = pymupdf4llm.to_markdown(str(tmp_path))
        return text

    finally:
        tmp_path.unlink(missing_ok=True)


def _ocr_via_pytesseract(path: Path) -> str:
    """Direktes Tesseract via pytesseract + pdf2image als Fallback."""
    try:
        import pytesseract
        from pdf2image import convert_from_path

        pages = convert_from_path(str(path), dpi=200)
        texts = []
        for i, page_img in enumerate(pages):
            text = pytesseract.image_to_string(
                page_img,
                lang="deu+eng",
                config="--psm 3",
            )
            texts.append(f"\n\n## Seite {i+1}\n\n{text}")
        return "\n".join(texts)

    except ImportError:
        logger.error("Weder ocrmypdf noch pytesseract verfügbar – OCR nicht möglich")
        return ""
    except Exception as e:
        logger.error(f"pytesseract OCR fehlgeschlagen: {e}")
        return ""
