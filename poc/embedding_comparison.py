"""
PoC: Embedding-Modell Vergleich für deutschen Content.
Testet bge-m3, nomic-embed-text und multilingual-e5-base
auf typischen DACH-Business-Texten.

Voraussetzungen:
  ollama pull bge-m3
  ollama pull nomic-embed-text
  ollama pull mxbai-embed-large  # Optional

Ausführen: python poc/embedding_comparison.py
"""
import json
import math
import time
from typing import List

import httpx

OLLAMA_URL = "http://localhost:11434"

# Typische Business-Texte aus dem DACH-Marketing-Kontext
CORPUS = [
    "Die SEO-Strategie für Q1 2024 fokussiert auf informationelle Keywords mit hohem Suchvolumen im DACH-Raum.",
    "Google Ads Kampagne: Performance-Max mit Asset-Gruppen für E-Commerce-Kunden in Deutschland und Österreich.",
    "Confluence-Seite: Onboarding-Prozess für neue Kunden – Schritt 1: Kickoff-Meeting, Schritt 2: Analyse, Schritt 3: Strategie.",
    "Angebot für Musterkunde GmbH: SEO-Retainer 12 Monate, monatliches Budget 3.500 EUR zzgl. MwSt.",
    "Backlink-Analyse zeigt: 42 neue Domains verlinken seit letztem Quartal, DA-Durchschnitt 35.",
    "E-Mail von Markus Müller: Bitte schickt mir die aktuelle Keyword-Performance für unsere Kampagne.",
    "n8n Workflow: Automatischer Report-Versand jeden Montag 8:00 Uhr via Gmail API.",
    "Core Web Vitals: LCP 2.1s, CLS 0.05, INP 180ms – alle Metriken im grünen Bereich.",
    "The quarterly review shows a 23% increase in organic traffic from Germany and DACH region.",
    "Content-Cluster Strategie: Pillar Page + 8 Supporting Pages rund um das Thema 'SEO Agentur'.",
]

# Test-Queries (unterschiedliche Schwierigkeitsgrade)
QUERIES = [
    ("Wie läuft der Onboarding-Prozess ab?", 2),          # Sollte Corpus[2] finden
    ("Was kostet der SEO-Retainer?", 3),                   # Sollte Corpus[3] finden
    ("Google Ads Performance Max", 1),                     # Sollte Corpus[1] finden
    ("Backlinks neue Domains", 4),                         # Sollte Corpus[4] finden
    ("Core Web Vitals LCP", 7),                            # Sollte Corpus[7] finden
    ("organic traffic increase germany", 8),               # Englische Query, Sollte Corpus[8]
    ("n8n automation monday report", 6),                   # Englische Query, Sollte Corpus[6]
]

MODELS = [
    "bge-m3",
    "nomic-embed-text",
    # "mxbai-embed-large",  # Einkommentieren wenn gezogen
]


def embed(texts: List[str], model: str, client: httpx.Client) -> List[List[float]]:
    response = client.post(
        f"{OLLAMA_URL}/api/embed",
        json={"model": model, "input": texts},
        timeout=120.0,
    )
    response.raise_for_status()
    return response.json()["embeddings"]


def cosine_similarity(a: List[float], b: List[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def evaluate_model(model: str, client: httpx.Client) -> dict:
    print(f"\n{'='*60}")
    print(f"Evaluiere Modell: {model}")
    print(f"{'='*60}")

    # Corpus embedden
    t_start = time.time()
    corpus_vectors = embed(CORPUS, model, client)
    embed_time = time.time() - t_start
    dim = len(corpus_vectors[0])
    print(f"Dimensionen: {dim}, Embedding-Zeit ({len(CORPUS)} Texte): {embed_time:.2f}s")

    correct = 0
    results = []

    for query_text, expected_idx in QUERIES:
        query_vec = embed([query_text], model, client)[0]

        # Alle Scores berechnen
        scores = [(cosine_similarity(query_vec, cv), i) for i, cv in enumerate(corpus_vectors)]
        scores.sort(reverse=True)

        top1_idx = scores[0][1]
        top1_score = scores[0][0]
        expected_score = cosine_similarity(query_vec, corpus_vectors[expected_idx])

        hit = top1_idx == expected_idx
        if hit:
            correct += 1

        status = "✅" if hit else "❌"
        print(f"\n{status} Query: '{query_text}'")
        print(f"   Erwartet: [{expected_idx}] Score={expected_score:.4f}")
        print(f"   Top-1:    [{top1_idx}] Score={top1_score:.4f} – '{CORPUS[top1_idx][:60]}...'")

        results.append({
            "query": query_text,
            "expected_idx": expected_idx,
            "top1_idx": top1_idx,
            "hit": hit,
            "expected_score": expected_score,
            "top1_score": top1_score,
        })

    accuracy = correct / len(QUERIES) * 100
    print(f"\n📊 Accuracy: {correct}/{len(QUERIES)} = {accuracy:.0f}%")
    print(f"📏 Embedding-Dimensionen: {dim}")
    print(f"⏱  Embedding-Geschwindigkeit: {len(CORPUS)/embed_time:.1f} Texte/s")

    return {
        "model": model,
        "accuracy": accuracy,
        "correct": correct,
        "total": len(QUERIES),
        "dimensions": dim,
        "embed_time_s": embed_time,
        "texts_per_second": len(CORPUS) / embed_time,
        "details": results,
    }


def main():
    client = httpx.Client()

    all_results = []
    for model in MODELS:
        try:
            result = evaluate_model(model, client)
            all_results.append(result)
        except httpx.HTTPError as e:
            print(f"❌ Modell '{model}' nicht verfügbar: {e}")
            print(f"   Lade mit: ollama pull {model}")

    # Zusammenfassung
    if len(all_results) > 1:
        print(f"\n{'='*60}")
        print("ZUSAMMENFASSUNG")
        print(f"{'='*60}")
        print(f"{'Modell':<30} {'Accuracy':<12} {'Dim':<8} {'Texte/s'}")
        print("-" * 60)
        for r in sorted(all_results, key=lambda x: x["accuracy"], reverse=True):
            print(
                f"{r['model']:<30} {r['accuracy']:>6.0f}%      "
                f"{r['dimensions']:<8} {r['texts_per_second']:.1f}"
            )

    # Ergebnisse als JSON speichern
    with open("poc/embedding_comparison_results.json", "w") as f:
        json.dump(all_results, f, indent=2, ensure_ascii=False)
    print("\nErgebnisse gespeichert: poc/embedding_comparison_results.json")

    client.close()


if __name__ == "__main__":
    main()
