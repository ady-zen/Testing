"""
MCP Tools für ADY Brain.
Wird in FastAPI via FastMCP gemountet.

Tools:
- search: Volltext-Suche über alle Quellen
- search_by_source: Suche auf bestimmte Quelle beschränkt
- list_sources: Statistiken und verfügbare Quellen
"""
import logging
from typing import Annotated, Optional

from fastmcp import FastMCP

from server.search.qdrant_client import get_search

logger = logging.getLogger(__name__)

mcp = FastMCP(
    name="ady-brain",
    instructions="""
    ADY Brain ist Saschas persönliches Wissenssystem.
    Es indexiert Dateien von C:\\DATEN (PDFs, DOCX, XLSX, TXT),
    Confluence-Seiten und E-Mails.

    Nutze `search` für allgemeine Suchanfragen über alle Quellen.
    Nutze `search_by_source` für quell-spezifische Suchen.
    Nutze `list_sources` für einen Überblick über indexierte Inhalte.

    Antworten gib auf Deutsch, außer der User fragt auf Englisch.
    """,
)


@mcp.tool()
def search(
    query: Annotated[str, "Suchanfrage in natürlicher Sprache (Deutsch oder Englisch)"],
    top_k: Annotated[int, "Anzahl Ergebnisse (1-20)"] = 8,
) -> str:
    """
    Durchsucht Saschas gesamtes Wissen: Dateien, Confluence, E-Mails.
    Gibt die relevantesten Textausschnitte mit Quellenangabe zurück.
    """
    try:
        searcher = get_search()
        results = searcher.search(query, top_k=min(top_k, 20))

        if not results:
            return f"Keine Ergebnisse für: '{query}'\n\nHinweis: Prüfe ob der Indexer gelaufen ist."

        output = [f"**Suchergebnisse für: '{query}'**\n"]
        for i, result in enumerate(results, 1):
            meta = result.metadata
            source = meta.get("source_path") or meta.get("source_url", "Unbekannte Quelle")
            source_type = meta.get("source_type", "")
            client = meta.get("client_name", "")
            heading = meta.get("heading_path", "")
            last_mod = meta.get("last_modified", "")[:10] if meta.get("last_modified") else ""

            output.append(f"---\n**[{i}] Score: {result.score:.3f}** | {source_type.upper()}")
            if client:
                output.append(f"Client: {client}")
            output.append(f"Quelle: {source}")
            if heading:
                output.append(f"Abschnitt: {heading}")
            if last_mod:
                output.append(f"Stand: {last_mod}")
            output.append(f"\n{result.text}")

        return "\n".join(output)

    except Exception as e:
        logger.error(f"Search-Tool Fehler: {e}", exc_info=True)
        return f"Fehler bei der Suche: {e}"


@mcp.tool()
def search_by_source(
    query: Annotated[str, "Suchanfrage"],
    source_type: Annotated[str, "Quelle: 'file', 'confluence' oder 'mail'"],
    client_name: Annotated[Optional[str], "Optional: Kunden-Filter (z.B. 'Musterkunde GmbH')"] = None,
    top_k: Annotated[int, "Anzahl Ergebnisse"] = 5,
) -> str:
    """
    Sucht in einer bestimmten Quelle (nur Dateien, nur Confluence, nur Mails).
    Optional nach Kundenname filtern.
    """
    try:
        if source_type not in ("file", "confluence", "mail"):
            return f"Ungültiger source_type: '{source_type}'. Erlaubt: file, confluence, mail"

        searcher = get_search()
        results = searcher.search(
            query=query,
            top_k=min(top_k, 20),
            source_type=source_type,
            client_name=client_name,
        )

        if not results:
            filter_info = f" in '{source_type}'"
            if client_name:
                filter_info += f" (Kunde: {client_name})"
            return f"Keine Ergebnisse für: '{query}'{filter_info}"

        output = [f"**Suche in {source_type.upper()}: '{query}'**\n"]
        for i, result in enumerate(results, 1):
            meta = result.metadata
            source = meta.get("source_path") or meta.get("source_url", "")
            heading = meta.get("heading_path", "")

            output.append(f"---\n**[{i}]** Score: {result.score:.3f}")
            output.append(f"Quelle: {source}")
            if heading:
                output.append(f"Abschnitt: {heading}")
            output.append(f"\n{result.text}")

        return "\n".join(output)

    except Exception as e:
        logger.error(f"Search-by-source Fehler: {e}", exc_info=True)
        return f"Fehler: {e}"


@mcp.tool()
def list_sources() -> str:
    """
    Zeigt Statistiken zu indexierten Inhalten:
    Anzahl Vektoren, Collection-Status, verfügbare Quellen.
    """
    try:
        searcher = get_search()
        stats = searcher.get_stats()

        output = ["**ADY Brain – Indexierungs-Status**\n"]
        output.append(f"Collection: `{stats.get('collection', 'N/A')}`")
        output.append(f"Status: {stats.get('status', 'N/A')}")
        output.append(f"Gespeicherte Chunks: {stats.get('points_count', 0):,}")
        output.append(f"Vektoren: {stats.get('vectors_count', 0):,}")

        if "error" in stats:
            output.append(f"\n⚠ Fehler: {stats['error']}")

        return "\n".join(output)

    except Exception as e:
        return f"Fehler beim Abrufen der Statistiken: {e}"
