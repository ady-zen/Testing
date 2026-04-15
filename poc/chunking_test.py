"""
PoC: Chunking-Test auf echten Business-Texten.
Zeigt wie der Chunker mit typischen PDF-Strukturen umgeht.

Ausführen: python poc/chunking_test.py
Optional: python poc/chunking_test.py --pdf /pfad/zur/datei.pdf
"""
import argparse
import sys
from pathlib import Path

# Projekt-Root zum Python-Pfad hinzufügen
sys.path.insert(0, str(Path(__file__).parent.parent))

from indexer.chunker.strategies import chunk_markdown

# Beispiel-Markdown (typisch für einen pymupdf4llm PDF-Output eines Angebots)
SAMPLE_ANGEBOT = """
# Angebot: SEO & Content Marketing Retainer 2024
## Musterkunde GmbH | absoluteDYNAMICS

**Datum:** 15. Januar 2024
**Angebotsnummer:** ANG-2024-042

---

## 1. Ausgangssituation

Die Musterkunde GmbH ist ein mittelständisches E-Commerce-Unternehmen mit Fokus auf
Heimtextilien im DACH-Markt. Die organische Sichtbarkeit ist in den letzten 12 Monaten
um 18% gesunken. Hauptursachen sind technische SEO-Defizite und mangelnde Content-Tiefe
bei transaktionalen Keywords.

## 2. Leistungsumfang

### 2.1 Technisches SEO

Wir führen monatlich folgende technische Maßnahmen durch:
- Core Web Vitals Optimierung (LCP, CLS, INP)
- Crawling-Analyse und Fehlerkorrektur (404, Redirects, Canonical)
- Structured Data Implementierung (Schema.org Product, Review)
- Page Speed Optimierung für Mobile First Index

### 2.2 Content Marketing

Content-Produktion und -Optimierung:
- 4 SEO-optimierte Blogartikel pro Monat (1.500-2.500 Wörter)
- 2 Produkt-Kategorie-Seiten Optimierungen
- Keyword-Recherche und Content-Cluster-Aufbau
- Interne Verlinkungsoptimierung

### 2.3 Reporting & Kommunikation

- Monatliches Performance-Meeting (60 Min. via Teams)
- Monatlicher SEO-Report mit Rankings, Traffic, Conversions
- Quartals-Review mit strategischer Planung

## 3. Investition

| Leistung | Monatlich |
|----------|-----------|
| SEO-Retainer (Technisch + Content) | 3.500 EUR |
| Content-Produktion (4 Artikel) | 1.200 EUR |
| **Gesamt netto** | **4.700 EUR** |

Alle Preise zzgl. 19% MwSt.
Mindestlaufzeit: 12 Monate.
Kündigungsfrist: 3 Monate zum Monatsende.

## 4. Projektzeitplan

Kickoff und Onboarding erfolgen innerhalb von 5 Werktagen nach Auftragserteilung.
Die ersten messbaren Ergebnisse sind nach 3-6 Monaten zu erwarten.

## 5. Referenzen

Auf Anfrage stellen wir Ihnen Referenzkunden aus dem E-Commerce-Bereich vor.
"""

SAMPLE_BERICHT = """
# SEO Performance Bericht Q3 2024
## Erstellt für: Musterkunde GmbH

### Executive Summary

Der Q3 2024 zeigt eine positive Entwicklung in der organischen Sichtbarkeit.
Der organische Traffic ist um 23% gegenüber Q3 2023 gestiegen.
Die Conversion Rate aus organischem Traffic liegt bei 2.8% (Vorjahr: 2.1%).

### Traffic-Entwicklung

Im Vergleichszeitraum (Juli-September 2024 vs. Juli-September 2023):
- Organische Sessions: +23% (47.832 vs. 38.921)
- Organische Nutzer: +19% (34.221 vs. 28.714)
- Durchschnittliche Sitzungsdauer: +12% (3:42 vs. 3:19)

### Keyword-Performance

Die Top-20 Keywords zeigen folgende Entwicklung:
Durch gezielte Content-Cluster-Strategie konnten 8 neue Begriffe in die Top-3 gebracht werden.
Besonders stark: "heimtextilien günstig kaufen" von Position 11 auf Position 4.

### Ausblick Q4

Schwerpunkte für das Weihnachtsgeschäft:
1. Shopping-Kampagnen-Optimierung in Google Ads
2. Saisonale Landing Pages für Weihnachten und Neujahr
3. Linkbuilding-Kampagne mit 3 Kooperationspartnern
"""


def test_chunking(markdown_text: str, label: str, chunk_size: int = 512, overlap: int = 50):
    print(f"\n{'='*60}")
    print(f"TEST: {label}")
    print(f"Input: {len(markdown_text)} Zeichen, ~{len(markdown_text)//4} Tokens (geschätzt)")
    print(f"Config: chunk_size={chunk_size}, overlap={overlap}")
    print(f"{'='*60}")

    chunks = chunk_markdown(
        markdown_text,
        chunk_size_tokens=chunk_size,
        overlap_tokens=overlap,
        min_chunk_tokens=100,
    )

    print(f"\nErgebnis: {len(chunks)} Chunks")
    print(f"{'─'*60}")

    for chunk in chunks:
        token_est = len(chunk.text) // 4
        print(f"\n[Chunk {chunk.chunk_index}] ~{token_est} Tokens")
        if chunk.heading_path:
            print(f"Heading: {chunk.heading_path}")
        # Ersten 200 Zeichen anzeigen
        preview = chunk.text[:200].replace('\n', ' ')
        print(f"Text: {preview}{'...' if len(chunk.text) > 200 else ''}")

    # Statistiken
    token_counts = [len(c.text) // 4 for c in chunks]
    avg_tokens = sum(token_counts) / len(token_counts) if token_counts else 0
    print(f"\n📊 Stats:")
    print(f"   Min Tokens: {min(token_counts, default=0)}")
    print(f"   Max Tokens: {max(token_counts, default=0)}")
    print(f"   Avg Tokens: {avg_tokens:.0f}")
    print(f"   Chunks gesamt: {len(chunks)}")

    return chunks


def test_with_real_pdf(pdf_path: Path):
    """Testet mit einer echten PDF-Datei."""
    print(f"\n{'='*60}")
    print(f"PDF TEST: {pdf_path.name}")
    print(f"{'='*60}")

    try:
        import pymupdf4llm
        markdown = pymupdf4llm.to_markdown(str(pdf_path))
        print(f"PDF geparst: {len(markdown)} Zeichen")
        test_chunking(markdown, f"PDF: {pdf_path.name}")
    except ImportError:
        print("pymupdf4llm nicht installiert. Ausführen: pip install pymupdf4llm")
    except Exception as e:
        print(f"Fehler: {e}")


def main():
    parser = argparse.ArgumentParser(description="Chunking-Test")
    parser.add_argument("--pdf", type=Path, help="Pfad zu einer echten PDF-Datei")
    parser.add_argument("--chunk-size", type=int, default=512)
    parser.add_argument("--overlap", type=int, default=50)
    args = parser.parse_args()

    # Synthetische Tests
    test_chunking(SAMPLE_ANGEBOT, "Angebot (typisches Geschäftsdokument)",
                  args.chunk_size, args.overlap)
    test_chunking(SAMPLE_BERICHT, "Quarterly Report / Kurzbericht",
                  args.chunk_size, args.overlap)

    # Test mit echter PDF falls angegeben
    if args.pdf:
        if args.pdf.exists():
            test_with_real_pdf(args.pdf)
        else:
            print(f"PDF nicht gefunden: {args.pdf}")

    print(f"\n{'='*60}")
    print("FAZIT: Prüfe ob die Chunks sinnvoll sind:")
    print("  ✅ Chunks respektieren Sektionsgrenzen")
    print("  ✅ Kein Chunk zu kurz (<100 Tokens)")
    print("  ✅ Heading-Path ist aussagekräftig")
    print("  ✅ Overlap verhindert Context-Loss an Grenzen")
    print(f"{'='*60}")


if __name__ == "__main__":
    main()
