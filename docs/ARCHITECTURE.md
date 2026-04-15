# ADY Brain – Architektur-Entscheidungen

**Stand:** April 2026  
**Autor:** Sascha Moc / absoluteDYNAMICS  
**Status:** Finalisiert nach Brainstorming-Phase

---

## Systemübersicht

```
LOKAL (Windows, Indexierung nachts)          HETZNER (Always-on, Serving)
┌────────────────────────────────┐           ┌──────────────────────────────────┐
│  Indexer (Python)               │           │  FastAPI Backend                 │
│  ┌─────────────┐                │           │  ├── MCP Server (FastMCP)        │
│  │ File Crawler│ C:\DATEN       │           │  ├── Search API                  │
│  │ (PDF/DOCX/  │                │           │  └── Stats/Health                │
│  │  XLSX/TXT)  │                │  Qdrant   │                                  │
│  └──────┬──────┘                │  REST API │  Qdrant (Docker)                 │
│         │                       │ ────────▶ │  ├── Collection: ady_brain       │
│  ┌──────▼──────┐                │           │  └── mmap storage                │
│  │  Parser     │ pymupdf4llm    │           │                                  │
│  │  + OCR      │ + Tesseract    │           │  React UI (Vite/Tailwind)        │
│  │  fallback   │                │           │  └── via Coolify                 │
│  └──────┬──────┘                │           └──────────────────────────────────┘
│         │                       │                      ↑          ↑
│  ┌──────▼──────┐                │                   Claude    Browser
│  │  Chunker    │ Structural     │                   Code/AI
│  │             │ + Overlap      │
│  └──────┬──────┘                │
│         │                       │
│  ┌──────▼──────┐                │
│  │  Embedder   │ bge-m3 (Ollama)│
│  └──────┬──────┘                │
│         │                       │
│  ┌──────▼──────┐                │
│  │  SQLite DB  │ State Tracking │
│  │  indexer.db │ Hash + Status  │
│  └─────────────┘                │
│                                  │
│  Confluence Connector            │
│  Mail Connector (Graph API)      │
└────────────────────────────────┘
```

---

## Design-Entscheidungen

### 1. Chunking-Strategie

**Entscheidung: Strukturelles Chunking mit Overlap**

Keine echte semantische Chunking (zu teuer – braucht Embedding pro Satz für Boundary-Detection).
Stattdessen: Dokumentstruktur respektieren, dann bei Größenüberschreitung splitten.

**Begründung:**
- pymupdf4llm liefert Markdown mit Heading-Struktur – die nutzen wir
- Splits an `##`/`###`-Grenzen zuerst, dann bei Token-Überschreitung per Paragraph
- 512 Tokens Chunk-Größe, 50 Token Overlap (≈ 10%)
- Minimum-Chunk-Größe: 100 Tokens (zu kurze Chunks filtern)

**Pro Dokumenttyp:**
| Typ | Strategie |
|-----|-----------|
| PDF (Bericht/Analyse) | Markdown-Headings → Paragraph-Split, 512 Tokens |
| PDF (Angebot) | Seitenweise + Paragraph, 512 Tokens |
| DOCX | python-docx Paragrafen, 512 Tokens |
| XLSX | Zeilen-Batching: Header-Zeile als Prefix + N Datenzeilen pro Chunk |
| TXT/MD | Paragraph-Split, 512 Tokens |

**Chunk Metadata (immer mitführen):**
```python
{
    "source_type": "file|confluence|mail",
    "source_path": "C:\\DATEN\\Kunden\\...",
    "source_url": "https://...",  # für Confluence/Mail
    "file_type": "pdf|docx|xlsx|txt|md",
    "chunk_index": 0,
    "total_chunks": 12,
    "last_modified": "2024-01-15T10:00:00Z",
    "file_hash": "sha256:abc123...",
    "client_name": "Musterkunde GmbH",  # optional, aus Pfad abgeleitet
    "heading_path": "Kapitel 3 > Abschnitt 2"  # aus Heading-Hierarchie
}
```

---

### 2. Embedding-Modell

**Entscheidung: `bge-m3` via Ollama**

❌ Verworfen: `nomic-embed-text` – primär Englisch, für deutschen Content -15-20% Retrieval-Qualität

**Warum `bge-m3`:**
- State-of-the-art multilingual (MTEB-Benchmark: Top-3 multilingual)
- Nativ Deutsch/DACH-optimiert
- 1024 Dimensionen (besser als 768 bei komplexen Queries)
- Unterstützt **hybrid retrieval** out-of-the-box (dense + sparse in einem Modell)
- Via Ollama verfügbar: `ollama pull bge-m3`
- ~570 MB Modellgröße, passt lokal und auf Hetzner

**Qdrant Collection-Config:**
```python
vectors_config = {
    "dense": VectorParams(size=1024, distance=Distance.COSINE),
}
sparse_vectors_config = {
    "sparse": SparseVectorParams()  # Für späteres Hybrid Search
}
```

**Alternative (falls bge-m3 zu langsam):** `multilingual-e5-base` (768 dim, schneller, leicht schlechter)

---

### 3. Qdrant Collections

**Entscheidung: Eine Collection `ady_brain`**

❌ Verworfen: Getrennte Collections pro Quelle

**Begründung:**
- Hauptanwendungsfall ist Cross-Source-Search ("Was weiß ich über Kunde X?" – über Dateien + Confluence + Mails)
- Qdrant Payload-Filtering ist schnell und ausreichend für source-spezifische Queries
- Einfachere Query-Logik im MCP Server
- Einfacheres Deployment (ein Collection-Schema)

**Wenn doch quell-spezifisch gesucht wird:** `filter={"source_type": "confluence"}` als Query-Parameter

**Collection-Setup:**
```python
# Qdrant Collection Konfiguration
collection_name = "ady_brain"
vector_size = 1024  # bge-m3
distance = Distance.COSINE
# HNSW Index für schnelle Approximate Nearest Neighbor Suche
hnsw_config = HnswConfigDiff(m=16, ef_construct=100)
# mmap für disk-based storage (kein vollständiges Laden in RAM)
on_disk_payload = True
```

---

### 4. Re-Ranking

**Entscheidung: Phase 1 – nein. Phase 2 – Hybrid Search (dense + sparse)**

**Phase 1:** Reine Dense-Vector-Suche mit Top-10 → direkt zurück
**Phase 2:** Hybrid Search mit bge-m3 sparse + dense Vektoren (Qdrant native)
**Phase 3 (optional):** Cross-Encoder Re-Ranking mit `cross-encoder/ms-marco-MiniLM-L-6-v2`

**Begründung:**
- Cross-Encoder ist der beste Qualitäts-Boost, aber +100-200ms Latenz
- Hybrid Search (Phase 2) gibt bereits 60-70% des Re-Ranking-Benefits ohne Latenz-Overhead
- bge-m3 unterstützt sparse vectors nativ → Zero-Cost für Hybrid wenn Modell schon da

---

### 5. Shared Backend

**Entscheidung: Ein FastAPI-Service, der MCP + REST API bedient**

```
FastAPI App (main.py)
├── /api/v1/search         ← React UI
├── /api/v1/stats          ← React UI + Monitoring
├── /api/v1/health         ← Health Check
└── /mcp                   ← FastMCP mounted (StreamableHTTP)
```

**Begründung:**
- Geteilter Qdrant-Client (Connection Pool)
- Ein Docker-Container, ein Deployment
- MCP über FastMCP als ASGI-App mountbar
- React UI und Claude nutzen dieselbe Suchlogik

---

### 6. Deduplication

**Entscheidung: File-Level Dedup via SHA256-Content-Hash**

**Strategie:**
1. Beim Crawlen SHA256 des Datei-Contents berechnen
2. In `indexer.db` prüfen: Hash schon bekannt?
3. Wenn ja: neuen Pfad als Alias eintragen, keine Re-Indexierung
4. Wenn nein: vollständig indexieren

**Confluence + File-Overlap:**
- Wenn eine Seite als PDF exportiert und auch über Confluence-Connector indexiert wird → Confluence-Version bevorzugen (hat bessere Struktur)
- `source_priority`: `confluence > mail > file` – niedrigere Prio wird beim Dedup verworfen

**Chunk-Level-Dedup:** Zu teuer und zu wenig Nutzen – weglassen.

---

### 7. OCR

**Entscheidung: Automatische Erkennung + Fallback auf Tesseract**

**Ablauf:**
```python
def parse_pdf(path):
    text = pymupdf4llm.to_markdown(path)
    
    # Scanned PDF detection: < 50 chars/Seite = wahrscheinlich gescannt
    pages = get_page_count(path)
    if len(text) / max(pages, 1) < 50:
        text = ocr_fallback(path)  # Tesseract via pytesseract
    
    return text
```

**OCR-Tool:** `ocrmypdf` (besser als direktes Tesseract – erzeugt text-layer PDF)  
Alternativ: `pytesseract` direkt wenn ocrmypdf zu schwer

**Sprach-Konfiguration:** `tesseract --lang deu+eng` (Deutsch + Englisch)

---

### 8. Sicherheit

**Entscheidung: API Keys + Hetzner Firewall (kein VPN nötig)**

| Komponente | Schutz |
|------------|--------|
| Qdrant | API Key (built-in) + Firewall: nur FastAPI-Server-IP |
| FastAPI/MCP | HTTPS (Coolify/Traefik) + `X-API-Key` Header |
| React UI | Cloudflare Access (free) oder Basic Auth via Nginx |
| Ollama | Nur localhost (nicht exposed) |

**Qdrant Firewall-Regel:**  
Hetzner Firewall: Port 6333 nur von FastAPI-Server-IP erreichbar (nicht public)

**MCP Authentication:**  
```python
# FastMCP mit API Key Header
@app.middleware("http")
async def verify_api_key(request, call_next):
    if request.headers.get("X-API-Key") != settings.API_KEY:
        return JSONResponse({"error": "Unauthorized"}, 401)
    return await call_next(request)
```

---

### 9. Monitoring & Fehler-Tracking

**Entscheidung: SQLite-basiertes State-Tracking (kein externer Service)**

**Schema `indexer.db`:**
```sql
CREATE TABLE files (
    id INTEGER PRIMARY KEY,
    path TEXT UNIQUE NOT NULL,
    content_hash TEXT NOT NULL,
    source_type TEXT NOT NULL,  -- file|confluence|mail
    indexed_at TIMESTAMP,
    last_modified TIMESTAMP,
    chunk_count INTEGER,
    status TEXT,  -- pending|indexed|error|skipped
    error_message TEXT
);

CREATE TABLE runs (
    id INTEGER PRIMARY KEY,
    started_at TIMESTAMP,
    finished_at TIMESTAMP,
    files_total INTEGER,
    files_indexed INTEGER,
    files_error INTEGER,
    files_skipped INTEGER
);
```

**Error-Handling-Prinzip:**
- Jede Datei in eigenem Try/Except → ein kaputter PDF bricht nicht den Lauf ab
- Fehler in `files.error_message` speichern
- Run-Summary als JSON-Log: `logs/run_YYYY-MM-DD.json`
- Nach jedem Lauf: Print Summary (Anzahl indexiert/fehler/übersprungen)

---

### 10. Ollama auf Hetzner CPX31

**Entscheidung: Embedding ja, LLM-Inference für UI nein**

**CPX31 Specs:** 4 vCPU, 8GB RAM, 160GB SSD

| Workload | RAM-Bedarf | Passt? |
|----------|-----------|--------|
| Qdrant (mmap, 5GB Vectors) | ~1-2GB RAM | ✅ |
| bge-m3 Embedding | ~1.2GB RAM | ✅ |
| FastAPI + MCP Server | ~200MB RAM | ✅ |
| 7B LLM für UI (Mistral/Llama) | 5-6GB RAM | ❌ zu knapp |

**Empfehlung für React-UI-LLM:**
- **Claude Haiku API**: ~€0.001/Query, deutlich bessere Qualität als lokale 7B
- Alternativ `qwen2.5:3b` via Ollama (~1.8GB RAM) – kleiner, passt aber Qualität leidet

**Embedding auf Hetzner:** bge-m3 bleibt auf Hetzner für Query-time Embedding (User-Query muss embedded werden). Indexierung verwendet lokales Ollama.

---

## Finale Tech-Stack-Entscheidung

| Komponente | Tech | Begründung |
|------------|------|------------|
| Indexer | Python 3.12 | Beste Library-Abdeckung |
| PDF Parsing | pymupdf4llm + ocrmypdf | State-of-the-art, Markdown-Output |
| DOCX Parsing | python-docx | Standard |
| XLSX Parsing | openpyxl | Standard |
| Chunking | Custom (Structure-aware) | Besser als LangChain-Default für Biz-Docs |
| Embedding | bge-m3 via Ollama | Multilingual, hybrid-ready |
| State Tracking | SQLite (aiosqlite) | Zero-Config, ausreichend für Solo-Betrieb |
| Vektordatenbank | Qdrant (self-hosted) | Bereits vorhanden, exzellent |
| Backend | FastAPI + FastMCP | Shared service für MCP + REST |
| Frontend | Vite + React + Tailwind | Standard, schnell |
| Deployment | Docker + Coolify | Bereits vorhanden |
| UI LLM | Claude Haiku API | €0.001/Query, beste Qualität |
| Confluence Connector | `atlassian-python-api` | Simplere API als REST direkt |
| Mail Connector | `O365` (Graph API) | Wrapper bereits für AutoInbox bekannt |

---

## Implementierungs-Roadmap

### Phase 1: Core Pipeline (Woche 1-2)
**Ziel:** Erste Dateien sind in Qdrant, MCP funktioniert in Claude

- [ ] Projekt-Setup, Config, Env-Vars
- [ ] File Crawler (Rekursiv, Filter, Hash-Check)
- [ ] PDF Parser (pymupdf4llm) + OCR-Fallback (ocrmypdf)
- [ ] DOCX + TXT Parser
- [ ] Strukturelles Chunker mit Metadata
- [ ] Ollama bge-m3 Embedder
- [ ] Qdrant Uploader (Batch-Push, Upsert)
- [ ] SQLite State Tracking
- [ ] FastAPI Backend + Qdrant Query
- [ ] MCP Server: `search` Tool
- [ ] Deploy auf Hetzner (Docker)

**Erfolgs-Kriterium:** `ady_brain.search("Angebot Musterkunde")` in Claude funktioniert

### Phase 2: Qualität & Robustheit (Woche 3)
**Ziel:** Produktionstauglich, inkrementell, Fehler-tolerant

- [ ] XLSX Parser mit Header-Kontext-Chunking
- [ ] Inkrementelle Indexierung (Modified-Date + Hash-Vergleich)
- [ ] Verbesserte Chunking-Heuristiken
- [ ] Hybrid Search (sparse + dense) aktivieren
- [ ] MCP Tool: `list_sources`, `search_by_type`
- [ ] Run-Monitoring und Error-Report

**Erfolgs-Kriterium:** Nacht-Lauf indexiert nur geänderte Dateien, 0 Crashes

### Phase 3: Confluence + React UI (Woche 4-5)
**Ziel:** Alle kritischen Quellen indexiert, UI benutzbar

- [ ] Confluence Connector (atlassian-python-api)
- [ ] React UI (Suche, Ergebnisse, Quell-Filter, Datum-Filter)
- [ ] LLM-Antwortgenerierung im UI (Claude Haiku)
- [ ] Quellenlinks in UI
- [ ] Confluence-Dedup mit File-Connector

**Erfolgs-Kriterium:** Browser-UI liefert LLM-Antworten mit Quellenangabe

### Phase 4: Mail + Optimierungen (Woche 6+)
**Ziel:** Alle Quellen, optimale Retrieval-Qualität

- [ ] Mail Connector (Graph API Delta-Sync)
- [ ] Cross-Encoder Re-Ranking (optional, nach Qualitäts-Evaluation)
- [ ] Client-Name-Extraktion aus Pfaden (bessere Metadata)
- [ ] Coolify Health-Check-Integration

---

## Bekannte Risiken und Mitigationen

| Risiko | Wahrscheinlichkeit | Mitigation |
|--------|-------------------|------------|
| Viele korrupte PDFs | Hoch | Try/Except per Datei, Status `error` |
| XLSX mit komplexen Strukturen | Mittel | Fallback: Sheet als plain text |
| Confluence API Rate-Limiting | Niedrig | Exponential Backoff, max 2 req/s |
| Qdrant OOM auf CPX31 | Niedrig | mmap aktivieren, Payload on_disk |
| bge-m3 zu langsam lokal | Niedrig | Fallback: multilingual-e5-base |
| Sehr große Einzeldateien | Mittel | Chunk-Limit pro Datei (z.B. max 500 Chunks) |
