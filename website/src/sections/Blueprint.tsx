import Section from "../components/Section";
import Reveal from "../components/Reveal";

const STEPS = [
  { no: "01", title: "Analyse & Audit" },
  { no: "02", title: "Architektur & Ziele" },
  { no: "03", title: "Digitalisierung & Tools" },
  { no: "04", title: "Marketing & Vertrieb" },
  { no: "05", title: "Delegation & Controlling" },
  { no: "06", title: "Skalierung & Pflege" },
];

export default function Blueprint() {
  return (
    <Section id="blueprint" tone="paper" className="border-t border-line py-24 sm:py-28">
      <div className="shell">
        <Reveal>
          <p className="tag">03 — Der Blueprint</p>
          <h2 className="display mt-5 max-w-[18ch] text-[clamp(2rem,5vw,4rem)]">
            Sechs Phasen, ein Pfad.
          </h2>
          <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-ink-2">
            Jede Beteiligung folgt demselben bewährten Weg — von der ersten
            Analyse bis zum selbststeuernden System. Kein Bauchgefühl.
            Architektur.
          </p>
        </Reveal>

        <Reveal delay={120} className="mt-14">
          <div className="flex items-center justify-between">
            <span className="tag tag-accent">START — Analyse</span>
            <span className="tag tag-accent">Ziel — Selbststeuernd</span>
          </div>

          {/* Pfad mit Knoten */}
          <ol className="relative mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
            <span
              className="pointer-events-none absolute left-0 right-0 top-[6px] hidden h-px bg-line-2 lg:block"
              aria-hidden="true"
            />
            {STEPS.map((s) => (
              <li key={s.no} className="group relative">
                <span
                  className="block h-3 w-3 border border-line-2 bg-paper transition-colors duration-300 group-hover:border-accent group-hover:bg-accent"
                  aria-hidden="true"
                />
                <div className="display mt-5 text-[clamp(2rem,4vw,3rem)] leading-none text-line-2 transition-colors duration-300 group-hover:text-accent">
                  {s.no}
                </div>
                <h3 className="mt-3 text-[15px] font-semibold leading-snug text-ink">
                  {s.title}
                </h3>
              </li>
            ))}
          </ol>

          <p className="tag mt-12">
            // Aktive Aufbauphase — definierter Zeitplan je Beteiligung
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
