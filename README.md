# ADY Brain

Persönliches RAG-System für Sascha Moc / absoluteDYNAMICS.
Durchsucht und beantwortet Fragen über Dateien, Confluence und E-Mails.

## Architektur

Siehe [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) für alle Design-Entscheidungen.

## Projektstruktur

```
ady-brain/
├── indexer/          # Lokaler Indexer (läuft auf Windows nachts)
├── server/           # FastAPI + MCP Server (Hetzner)
├── ui/               # React Frontend (Hetzner/Coolify) – Phase 3
├── docker/           # Docker Compose für Hetzner
├── poc/              # Proof-of-Concepts und Tests
└── docs/             # Architektur-Dokumentation
```

## Quick Start

### 1. Voraussetzungen

**Lokal (Windows):**
- Python 3.12+
- [Ollama](https://ollama.ai) mit `bge-m3`: `ollama pull bge-m3`
- Tesseract (für OCR): [Installer](https://github.com/UB-Mannheim/tesseract/wiki)

**Hetzner:**
- Docker + Docker Compose
- Qdrant läuft (via docker-compose.yml)

### 2. Konfiguration

```bash
cp .env.example .env
# .env bearbeiten: QDRANT_URL, QDRANT_API_KEY, OLLAMA_LOCAL_URL
```

### 3. Qdrant testen

```bash
pip install qdrant-client
python poc/qdrant_connection_test.py
```

### 4. Chunking testen

```bash
pip install -r indexer/requirements.txt
python poc/chunking_test.py
python poc/chunking_test.py --pdf /pfad/zur/datei.pdf
```

### 5. Embedding-Modelle vergleichen

```bash
# Modelle laden:
ollama pull bge-m3
ollama pull nomic-embed-text

python poc/embedding_comparison.py
```

### 6. Indexer starten (Phase 1)

```bash
cd /pfad/zum/projekt
pip install -r indexer/requirements.txt
python -m indexer.main --dry-run     # Test ohne Upload
python -m indexer.main               # Vollständiger Lauf
python -m indexer.main --source files
```

### 7. Server deployen (Hetzner)

```bash
cd docker/
docker compose up -d
```

## Implementierungs-Roadmap

| Phase | Inhalt | Status |
|-------|--------|--------|
| Phase 1 | Core Pipeline: Crawler, Parser, Embedding, Qdrant, MCP | 🏗 In Arbeit |
| Phase 2 | Qualität: Inkrementell, OCR, Hybrid Search, Monitoring | ⏳ Geplant |
| Phase 3 | Confluence, React UI, LLM-Antworten | ⏳ Geplant |
| Phase 4 | Mail, Re-Ranking, Optimierungen | ⏳ Geplant |

## Technologie-Entscheidungen

| Komponente | Entscheidung | Begründung |
|------------|-------------|------------|
| Embedding | `bge-m3` via Ollama | Multilingual, 1024-dim, hybrid-ready |
| Vektordatenbank | Qdrant (self-hosted) | Bereits vorhanden, exzellent |
| PDF Parsing | pymupdf4llm + ocrmypdf | Markdown-Output, OCR-Fallback |
| Chunking | Strukturell + Overlap | Respektiert Dokumentstruktur |
| Backend | FastAPI + FastMCP | Ein Service für MCP + REST |
| UI LLM | Claude Haiku API | €0.001/Query, beste Qualität |
