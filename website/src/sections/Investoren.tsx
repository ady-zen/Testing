import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Section from "../components/Section";
import Reveal from "../components/Reveal";

const ROWS = [
  {
    no: "01",
    title: "Operativ unterlegt.",
    text: "Wir bringen nicht nur Kapital, sondern ein eigenes Umsetzungs-Team mit. Das senkt Risiko und beschleunigt Wertaufbau.",
  },
  {
    no: "02",
    title: "Reproduzierbar.",
    text: "Seit 2021 intern erprobt — derselbe Blueprint über mehrere Beteiligungen hinweg.",
  },
  {
    no: "03",
    title: "Regional verankert.",
    text: "Tiefer Zugang zu Mittelstand und Nachfolge im Bodenseeraum — Deal-Sourcing aus echtem Netzwerk.",
  },
  {
    no: "04",
    title: "Diskret.",
    text: "Vertraulichkeit ist Grundprinzip, nicht Zusatzleistung.",
  },
];

export default function Investoren() {
  return (
    <Section id="investoren" tone="ink" className="py-24 sm:py-32">
      <div className="shell">
        <Reveal>
          <p className="tag">06 — Für Co-Investoren</p>
          <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-white/70">
            Family Offices und Co-Investoren, die operativ unterlegtes
            Beteiligungs-Engagement im Mittelstand suchen.
          </p>
          <h2 className="display mt-10 text-[clamp(2.4rem,7vw,5.5rem)]">
            Capital
            <br />
            <span className="text-accent">meets Structure.</span>
          </h2>
        </Reveal>

        <div className="mt-16 border-t border-white/10">
          {ROWS.map((r, i) => (
            <Reveal key={r.no} delay={i * 80}>
              <div className="grid items-baseline gap-4 border-b border-white/10 py-7 sm:grid-cols-[auto_1fr] sm:gap-8">
                <div className="flex items-baseline gap-4">
                  <span className="display text-[clamp(1.6rem,3vw,2.4rem)] leading-none text-accent">
                    {r.no}
                  </span>
                  <h3 className="display text-[clamp(1.4rem,2.6vw,2rem)] sm:hidden">
                    {r.title}
                  </h3>
                </div>
                <div className="sm:grid sm:grid-cols-[1fr_1.4fr] sm:gap-8">
                  <h3 className="display hidden text-[clamp(1.4rem,2.6vw,2rem)] sm:block">
                    {r.title}
                  </h3>
                  <p className="leading-relaxed text-white/65">{r.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <Link
            to="/#kontakt"
            className="group mt-10 inline-flex items-center gap-2 text-[15px] font-semibold text-white"
          >
            Vertrauliches Gespräch anfragen
            <ArrowRight
              size={18}
              className="text-accent transition-transform group-hover:translate-x-1"
            />
          </Link>
        </Reveal>
      </div>
    </Section>
  );
}
