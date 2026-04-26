"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

const SAMPLE =
  "Müller GmbH, Website Relaunch, gutes Gespräch, Angebot nächste Woche, wirkt heiß.";

function CaptureInner() {
  const router = useRouter();
  const params = useSearchParams();
  const oppId = params.get("for");
  const [text, setText] = useState("");
  const [recording, setRecording] = useState(false);
  const [thinking, setThinking] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  const onSave = () => {
    if (!text.trim()) return;
    setThinking(true);
    const params = new URLSearchParams();
    if (oppId) params.set("for", oppId);
    setTimeout(() => {
      router.push(`/review?${params.toString()}`);
    }, 900);
  };

  const onMicDown = () => {
    setRecording(true);
  };

  const onMicUp = () => {
    if (!recording) return;
    setRecording(false);
    setText((t) => (t ? t + " " + SAMPLE : SAMPLE));
  };

  return (
    <main className="container-mobile px-5 pb-10">
      <div className="flex items-center justify-between pt-6">
        <Link href={oppId ? `/opp/${oppId}` : "/"} className="text-muted text-2xl -ml-2 px-2 leading-none">
          ✕
        </Link>
        <button
          onClick={onSave}
          disabled={!text.trim() || thinking}
          className={`text-body font-medium px-2 ${
            text.trim() && !thinking ? "text-ink" : "text-muted/60"
          }`}
        >
          {thinking ? "AI denkt…" : "Speichern"}
        </button>
      </div>

      <div className="mt-3">
        <h1 className="text-h1">
          {oppId ? "Update erfassen" : "Neue Situation"}
        </h1>
        {oppId && (
          <div className="inline-flex items-center mt-2 px-3 py-1 rounded-full bg-accent-soft text-warn text-meta">
            Update für: {oppId.replace(/-/g, " ")}
          </div>
        )}
      </div>

      <div className="mt-6">
        <textarea
          ref={ref}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          placeholder="Sprich oder tippe…"
          className="w-full resize-none bg-transparent border-0 outline-none text-body leading-relaxed placeholder:text-muted/70"
        />
      </div>

      <div className="mt-12 flex flex-col items-center">
        <button
          onMouseDown={onMicDown}
          onMouseUp={onMicUp}
          onMouseLeave={onMicUp}
          onTouchStart={onMicDown}
          onTouchEnd={onMicUp}
          className={`h-20 w-20 rounded-full flex items-center justify-center text-3xl transition-all ${
            recording
              ? "bg-accent text-white scale-110 shadow-[0_0_0_12px_rgba(232,90,44,0.18)]"
              : "bg-surface border border-line"
          }`}
          aria-label="Halten zum Sprechen"
        >
          🎙
        </button>
        <div className="mt-3 text-meta text-muted">
          {recording ? "höre zu…" : "halten zum sprechen"}
        </div>
      </div>

      {!text && (
        <p className="mt-12 text-meta text-muted leading-relaxed">
          Schreib einfach, was du weißt. Firma, Thema, Eindruck, was als
          Nächstes ansteht. Den Rest schlägt das Tool dir vor.
        </p>
      )}
    </main>
  );
}

export default function CaptureScreen() {
  return (
    <Suspense fallback={null}>
      <CaptureInner />
    </Suspense>
  );
}
