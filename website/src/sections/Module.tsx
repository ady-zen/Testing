import Section from "../components/Section";
import Reveal from "../components/Reveal";

interface ModuleItem {
  name: string;
  label: string;
  role: string;
  text: string;
  span: string;
}

// Modul-Rollen sind verbindlich (Spec §04) — nicht verändern.
const MODULES: ModuleItem[] = [
  {
    name: "ADYX",
    label: "B2B · LinkedIn",
    role: "B2B- & LinkedIn-Agentur",
    text: "Sichtbarkeit, Positionierung und Lead-Generierung im B2B-Umfeld — damit aus Substanz Wahrnehmung und Pipeline wird.",
    span: "lg:col-span-6",
  },
  {
    name: "ADYZEN",
    label: "KI · Automation",
    role: "KI-Agentur & KI-Lösungen",
    text: "Individuelle KI-Agenten, automatisierte Workflows und intelligente Prozesse — der Kern unserer digitalen Intelligenz.",
    span: "lg:col-span-6",
  },
  {
    name: "scaleDYNAMICS",
    label: "Consulting",
    role: "Unternehmensberatung",
    text: "Strategie, Struktur und Steuerung — die beraterische Klammer, die Digitalisierung in messbares Wachstum übersetzt.",
    span: "lg:col-span-4",
  },
  {
    name: "absoluteDYNAMICS",
    label: "Online-Marketing",
    role: "Online-Marketing-Agentur",
    text: "Performance-Marketing, SEO/SEA und digitale Reichweite — die Wachstumsmaschine für Umsatz und Markt.",
    span: "lg:col-span-4",
  },
  {
    name: "XALE",
    label: "E-Commerce",
    role: "E-Commerce & ERP",
    text: "Shop-Systeme, ERP-Anbindung und Prozessarchitektur — das technische Fundament zum Skalieren.",
    span: "lg:col-span-4",
  },
];

function Glyph() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="none" stroke="#CECCC3" strokeWidth="1.5" />
      <rect x="14" y="1" width="9" height="9" fill="none" stroke="#CECCC3" strokeWidth="1.5" />
      <rect x="1" y="14" width="9" height="9" fill="none" stroke="#CECCC3" strokeWidth="1.5" />
      <rect x="14" y="14" width="9" height="9" fill="#2A4DFF" />
    </svg>
  );
}

export default function Module() {
  return (
    <Section id="module" tone="paper2" className="py-24 sm:py-28">
      <div className="shell">
        <Reveal>
          <p className="tag">04 — Die operative Basis</p>
          <h2 className="display mt-5 max-w-[18ch] text-[clamp(2rem,5vw,4rem)]">
            Fünf Module, ein System.
          </h2>
          <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-ink-2">
            Was klassische Investoren extern einkaufen, haben wir im Haus. Jede
            Einheit ist ein Modul der Group — und ein Werkzeug, mit dem wir Wert
            schaffen.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {MODULES.map((m, i) => (
            <Reveal key={m.name} delay={(i % 3) * 100} className={m.span}>
              <article className="flex h-full flex-col border border-line bg-white p-8">
                <Glyph />
                <h3 className="display mt-5 text-[clamp(1.4rem,2.4vw,1.9rem)]">
                  {m.name}
                </h3>
                <p className="tag tag-accent mt-2">{m.label}</p>
                <p className="mt-4 font-semibold text-ink">{m.role}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
                  {m.text}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <p className="tag mt-10 max-w-[80ch] leading-relaxed">
            // Diese Kompetenzen sind unser Werkzeug — nicht unser
            Geschäftsmodell. Wir verkaufen keine Projekte. Wir investieren.
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
