import Section from "../components/Section";
import Reveal from "../components/Reveal";

const PRINCIPLES = [
  {
    no: "01",
    title: "Systembeteiligung",
    text: "Nicht nur Kapital — Struktur, Technologie und Umsetzung. Eine reproduzierbare Systemarchitektur, die das Unternehmen vom Personenaufwand entkoppelt.",
  },
  {
    no: "02",
    title: "Augenhöhe",
    text: "Unternehmer zu Unternehmer. Diskret, verbindlich, ohne Konzern-Distanz. Bestehende Führung wird gestärkt, nicht ersetzt.",
  },
  {
    no: "03",
    title: "Langfristiger Aufbau",
    text: "Nachhaltige Wertsteigerung statt schnellem Exit. Aktiver Bauherr auf Zeit — danach Eigentümer im Hintergrund.",
  },
];

export default function Modell() {
  return (
    <Section id="modell" tone="ink" className="py-24 sm:py-32">
      <div className="shell">
        <Reveal>
          <p className="tag">02 — Das Modell</p>
          <h2 className="display mt-5 text-[clamp(2.2rem,6vw,4.5rem)]">
            Smart Equity.
          </h2>
          <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-white/70">
            Wir beteiligen uns aktiv. Der Unternehmer bleibt eingebunden, die
            Geschäftsführung wird ergänzt — nicht ausgetauscht.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-px border border-white/10 bg-white/10 lg:grid-cols-3">
          {PRINCIPLES.map((p, i) => (
            <Reveal key={p.no} delay={i * 100} className="bg-ink">
              <div className="flex h-full flex-col p-8 sm:p-10">
                <p className="tag tag-accent">Prinzip {p.no}</p>
                <h3 className="display mt-4 text-[clamp(1.4rem,2.4vw,1.9rem)]">
                  {p.title}
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-white/65">
                  {p.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}
