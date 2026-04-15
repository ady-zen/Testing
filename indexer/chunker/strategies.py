"""
Strukturelles Chunking mit Overlap.
Respektiert Markdown-Heading-Grenzen, splittet danach bei Token-Überschreitung.
"""
import re
from dataclasses import dataclass, field
from typing import List, Optional

# Einfache Token-Schätzung: ~4 Zeichen = 1 Token (ausreichend für Chunking)
CHARS_PER_TOKEN = 4


@dataclass
class Chunk:
    text: str
    chunk_index: int
    heading_path: str = ""  # z.B. "Kapitel 3 > Analyse > Ergebnis"
    token_estimate: int = 0

    def __post_init__(self):
        self.token_estimate = len(self.text) // CHARS_PER_TOKEN


def chunk_markdown(
    text: str,
    chunk_size_tokens: int = 512,
    overlap_tokens: int = 50,
    min_chunk_tokens: int = 100,
    max_chunks: int = 500,
) -> List[Chunk]:
    """
    Splittet Markdown-Text in Chunks.
    1. Trennt an Heading-Grenzen (##, ###)
    2. Falls Abschnitt zu groß: weiter nach Paragraphen splitten
    3. Overlap: letzten N Tokens des vorherigen Chunks prependen
    """
    chunk_size_chars = chunk_size_tokens * CHARS_PER_TOKEN
    overlap_chars = overlap_tokens * CHARS_PER_TOKEN
    min_chars = min_chunk_tokens * CHARS_PER_TOKEN

    # In Heading-Sections aufteilen
    sections = _split_by_headings(text)

    chunks = []
    previous_tail = ""

    for section_text, heading_path in sections:
        # Section klein genug für einen Chunk?
        if len(section_text) <= chunk_size_chars:
            combined = (previous_tail + "\n\n" + section_text).strip() if previous_tail else section_text
            if len(combined) >= min_chars:
                chunks.append(Chunk(
                    text=combined,
                    chunk_index=len(chunks),
                    heading_path=heading_path,
                ))
                previous_tail = section_text[-overlap_chars:] if len(section_text) > overlap_chars else section_text
            # Zu kleine Sections: zum nächsten Chunk akkumulieren
            else:
                previous_tail = (previous_tail + "\n\n" + section_text).strip()
        else:
            # Section zu groß: nach Paragraphen splitten
            paragraphs = _split_by_paragraphs(section_text)
            current = previous_tail

            for para in paragraphs:
                if len(current) + len(para) + 2 <= chunk_size_chars:
                    current = (current + "\n\n" + para).strip() if current else para
                else:
                    if len(current) >= min_chars:
                        chunks.append(Chunk(
                            text=current,
                            chunk_index=len(chunks),
                            heading_path=heading_path,
                        ))
                        if len(chunks) >= max_chunks:
                            return chunks
                        # Overlap: Ende des letzten Chunks mitnehmen
                        previous_tail = current[-overlap_chars:] if len(current) > overlap_chars else current
                        current = (previous_tail + "\n\n" + para).strip()
                    else:
                        current = (current + "\n\n" + para).strip()

            # Restinhalt
            if len(current) >= min_chars:
                chunks.append(Chunk(
                    text=current,
                    chunk_index=len(chunks),
                    heading_path=heading_path,
                ))
                previous_tail = current[-overlap_chars:] if len(current) > overlap_chars else current
            else:
                previous_tail = current

        if len(chunks) >= max_chunks:
            break

    # Letzter Restinhalt (falls noch nicht als Chunk)
    if previous_tail and len(previous_tail) >= min_chars and len(chunks) < max_chunks:
        # Nur wenn nicht identisch mit letztem Chunk
        if not chunks or chunks[-1].text != previous_tail:
            chunks.append(Chunk(
                text=previous_tail,
                chunk_index=len(chunks),
                heading_path="",
            ))

    # chunk_index korrigieren
    for i, chunk in enumerate(chunks):
        chunk.chunk_index = i

    return chunks


def _split_by_headings(text: str) -> List[tuple[str, str]]:
    """
    Splittet Text an Heading-Grenzen (## und ###).
    Gibt Liste von (section_text, heading_path) zurück.
    """
    lines = text.split("\n")
    sections = []
    current_lines = []
    current_h1 = ""
    current_h2 = ""
    current_h3 = ""

    def get_heading_path():
        parts = [p for p in [current_h1, current_h2, current_h3] if p]
        return " > ".join(parts)

    for line in lines:
        if line.startswith("# ") and not line.startswith("## "):
            if current_lines:
                sections.append(("\n".join(current_lines), get_heading_path()))
            current_h1 = line[2:].strip()
            current_h2 = ""
            current_h3 = ""
            current_lines = [line]
        elif line.startswith("## ") and not line.startswith("### "):
            if current_lines:
                sections.append(("\n".join(current_lines), get_heading_path()))
            current_h2 = line[3:].strip()
            current_h3 = ""
            current_lines = [line]
        elif line.startswith("### "):
            if current_lines:
                sections.append(("\n".join(current_lines), get_heading_path()))
            current_h3 = line[4:].strip()
            current_lines = [line]
        else:
            current_lines.append(line)

    if current_lines:
        sections.append(("\n".join(current_lines), get_heading_path()))

    return [(s, h) for s, h in sections if s.strip()]


def _split_by_paragraphs(text: str) -> List[str]:
    """Splittet Text an Doppel-Zeilenumbrüchen (Paragraphen)."""
    paragraphs = re.split(r"\n\n+", text)
    return [p.strip() for p in paragraphs if p.strip()]
