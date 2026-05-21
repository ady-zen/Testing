import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Section from "../components/Section";
import LivingGrid from "../components/LivingGrid";
import Ticker from "../components/Ticker";

const TICKER = [
  "SMART EQUITY",
  "BETEILIGUNG STATT PROJEKTGESCHÄFT",
  "SEIT 2021 INTERN GELEBT",
  "WIR FÜHREN WEITER, NICHT UM",
  "CAPITAL MEETS STRUCTURE",
];

export default function Hero() {
  return (
    <Section
      id="hero"
      tone="ink"
      className="relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* Living-Grid Hintergrund */}
      <div className="absolute inset-0">
        <LivingGrid />
      </div>
      {/* Lesbarkeits-Verläufe */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/40 to-ink/90"
        aria-hidden="true"
      />

      <div className="shell relative flex flex-1 flex-col pt-28 pb-8">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="tag tag-accent">
            ADY Group — Architects of Digital Intelligence
          </span>
          <span className="tag">Bregenz · Bodensee</span>
        </div>

        {/* H1 */}
        <div className="flex flex-1 flex-col justify-center py-10">
          <h1 className="display max-w-[16ch] text-[clamp(2.6rem,8vw,6.5rem)]">
            <span className="clip-line">
              <span style={{ animationDelay: "0.05s" }}>Aus Struktur</span>
            </span>
            <span className="clip-line">
              <span style={{ animationDelay: "0.18s" }}>entsteht</span>
            </span>
            <span className="clip-line">
              <span style={{ animationDelay: "0.31s" }} className="text-accent">
                Wohlstand.
              </span>
            </span>
          </h1>

          <p className="reveal is-visible mt-8 max-w-[60ch] text-[clamp(1.05rem,1.6vw,1.35rem)] leading-relaxed text-white/75">
            Wir beteiligen uns an gesunden Unternehmen im Bodenseeraum, die einen
            Nachfolger suchen oder digital zurückliegen — und entwickeln sie mit
            Kapital, System und digitaler Intelligenz zu stabilen,
            selbstführenden Organisationen.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/#kontakt"
              className="group inline-flex items-center justify-center gap-2 bg-accent px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-accent-ink"
            >
              Unternehmen übergeben
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link
              to="/#investoren"
              className="inline-flex items-center justify-center gap-2 border border-white/30 px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:border-white hover:bg-white/5"
            >
              Als Investor mitwirken
            </Link>
          </div>
        </div>
      </div>

      {/* Ticker */}
      <div className="relative border-t border-white/10 py-4">
        <Ticker items={TICKER} />
      </div>
    </Section>
  );
}
