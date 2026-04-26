"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

type Cat =
  | "website"
  | "marketing"
  | "ai_automation"
  | "consulting"
  | "webshop"
  | "other";

const CAT_LABEL: Record<Cat, string> = {
  website: "Website",
  marketing: "Marketing",
  ai_automation: "KI",
  consulting: "Beratung",
  webshop: "Webshop",
  other: "Sonstiges",
};

const STATUS_OPTIONS = [
  "Neu",
  "Fokus",
  "Klärung",
  "Angebot offen",
  "Angebot raus",
  "Nachfassen",
];

function ReviewInner() {
  const params = useSearchParams();
  const isUpdate = !!params.get("for");

  const [title, setTitle] = useState("Müller GmbH – Website Relaunch");
  const [company, setCompany] = useState("Müller GmbH");
  const [cat, setCat] = useState<Cat>("website");
  const [status, setStatus] = useState("Angebot offen");
  const [statusOpen, setStatusOpen] = useState(false);
  const [priority, setPriority] = useState<"low" | "medium" | "high">("high");
  const [step, setStep] = useState("Angebot vorbereiten");
  const [date, setDate] = useState("Mo, 4. Mai");
  const [showRaw, setShowRaw] = useState(false);

  if (isUpdate) {
    return <UpdateReview />;
  }

  return (
    <main className="container-mobile px-5">
      <div className="flex items-center justify-between pt-6">
        <Link href="/capture" className="text-muted text-2xl -ml-2 px-2 leading-none">
          ✕
        </Link>
        <Link
          href="/"
          className="text-body font-semibold text-white bg-ink rounded-full px-4 py-2"
        >
          Übernehmen
        </Link>
      </div>

      <div className="mt-3">
        <h1 className="text-h1">Vorschlag prüfen</h1>
        <div className="text-meta text-muted mt-1">
          AI hat strukturiert. Tippen, falls etwas nicht stimmt.
        </div>
      </div>

      <Section label="Titel">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-surface border border-line rounded-xl px-4 py-3 text-body"
        />
      </Section>

      <Section label="Firma">
        <div className="flex items-center gap-2">
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="flex-1 bg-surface border border-line rounded-xl px-4 py-3 text-body"
          />
          <span className="text-meta text-ok shrink-0">✓ neu anlegen</span>
        </div>
      </Section>

      <Section label="Kategorie">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CAT_LABEL) as Cat[]).map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`chip ${cat === c ? "chip-active" : ""}`}
            >
              {CAT_LABEL[c]}
            </button>
          ))}
        </div>
      </Section>

      <Section label="Status">
        <button
          onClick={() => setStatusOpen((v) => !v)}
          className="w-full flex items-center justify-between bg-surface border border-line rounded-xl px-4 py-3 text-body"
        >
          <span>{status}</span>
          <span className="text-muted">⌄</span>
        </button>
        {statusOpen && (
          <div className="mt-2 bg-surface border border-line rounded-xl divide-y divide-line">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setStatus(s);
                  setStatusOpen(false);
                }}
                className={`w-full text-left px-4 py-3 text-body ${
                  s === status ? "font-semibold" : ""
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </Section>

      <Section label="Priorität">
        <div className="flex bg-surface border border-line rounded-full p-1">
          {(
            [
              ["low", "∘ niedrig"],
              ["medium", "• mittel"],
              ["high", "🔥 hoch"],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              onClick={() => setPriority(v)}
              className={`flex-1 text-meta py-2 rounded-full transition-colors ${
                priority === v ? "bg-ink text-white" : "text-muted"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </Section>

      <div className="mt-2 border-t border-line pt-2" />

      <Section label="Nächster Schritt">
        <input
          value={step}
          onChange={(e) => setStep(e.target.value)}
          className="w-full bg-surface border border-line rounded-xl px-4 py-3 text-body"
        />
      </Section>

      <Section label="Wann">
        <div className="flex flex-wrap gap-2">
          {["heute", "morgen", "+3 T.", "Mo"].map((q) => (
            <button
              key={q}
              onClick={() => setDate(q === "Mo" ? "Mo, 4. Mai" : q)}
              className={`chip ${date.includes(q) ? "chip-active" : ""}`}
            >
              {q}
            </button>
          ))}
        </div>
        <div className="mt-3 text-meta text-muted">
          📅 {date}{" "}
          <button className="underline ml-2">ändern</button>
        </div>
      </Section>

      <div className="mt-8 border-t border-line pt-4">
        <button
          onClick={() => setShowRaw((v) => !v)}
          className="text-meta text-muted"
        >
          {showRaw ? "▴" : "▾"} Originaleingabe
        </button>
        {showRaw && (
          <div className="mt-2 text-meta text-muted leading-relaxed italic">
            „Müller GmbH, Website Relaunch, gutes Gespräch, Angebot nächste
            Woche, wirkt heiß."
          </div>
        )}
        <div className="mt-3 flex items-center gap-2 text-meta text-muted">
          Confidence
          <span className="flex gap-0.5">
            <span className="h-2 w-2 rounded-full bg-ok" />
            <span className="h-2 w-2 rounded-full bg-ok" />
            <span className="h-2 w-2 rounded-full bg-ok" />
            <span className="h-2 w-2 rounded-full bg-ok" />
            <span className="h-2 w-2 rounded-full bg-line" />
          </span>
          <span>hoch</span>
        </div>
      </div>
    </main>
  );
}

function UpdateReview() {
  const params = useSearchParams();
  const oppId = params.get("for") ?? "";
  const [applyTimeline, setApplyTimeline] = useState(true);
  const [applyStatus, setApplyStatus] = useState(true);
  const [applyStep, setApplyStep] = useState(true);

  return (
    <main className="container-mobile px-5">
      <div className="flex items-center justify-between pt-6">
        <Link href={`/opp/${oppId}`} className="text-muted text-2xl -ml-2 px-2 leading-none">
          ✕
        </Link>
        <Link
          href={`/opp/${oppId}`}
          className="text-body font-semibold text-white bg-ink rounded-full px-4 py-2"
        >
          Übernehmen
        </Link>
      </div>

      <div className="mt-3">
        <h1 className="text-h1">Update prüfen</h1>
        <div className="text-meta text-muted mt-1">
          AI-Vorschlag basierend auf deiner Eingabe.
        </div>
      </div>

      <div className="section-label mt-7">Vorschläge</div>

      <UpdateCard
        active={applyTimeline}
        onToggle={() => setApplyTimeline((v) => !v)}
        title="Verlaufseintrag"
        body={`„Angebot versendet, Antwort bis Freitag erwartet."`}
      />
      <UpdateCard
        active={applyStatus}
        onToggle={() => setApplyStatus((v) => !v)}
        title="Status ändern"
        body="Angebot offen → Angebot raus"
      />
      <UpdateCard
        active={applyStep}
        onToggle={() => setApplyStep((v) => !v)}
        title="Nächster Schritt"
        body="Nachfassen · Fr, 1. Mai"
      />
    </main>
  );
}

function UpdateCard({
  active,
  onToggle,
  title,
  body,
}: {
  active: boolean;
  onToggle: () => void;
  title: string;
  body: string;
}) {
  return (
    <button
      onClick={onToggle}
      className={`w-full text-left mt-3 p-4 rounded-2xl border transition-colors ${
        active ? "bg-surface border-ink/15" : "bg-bg border-line opacity-60"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center text-xs ${
            active ? "bg-ink border-ink text-white" : "border-muted/50 text-transparent"
          }`}
        >
          ✓
        </span>
        <div className="flex-1">
          <div className="text-meta text-muted">{title}</div>
          <div className="text-body mt-0.5">{body}</div>
        </div>
      </div>
    </button>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5">
      <div className="section-label mb-2">{label}</div>
      {children}
    </div>
  );
}

export default function ReviewScreen() {
  return (
    <Suspense fallback={null}>
      <ReviewInner />
    </Suspense>
  );
}
