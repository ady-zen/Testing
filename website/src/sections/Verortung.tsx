import Section from "../components/Section";
import Reveal from "../components/Reveal";

export default function Verortung() {
  return (
    <Section id="verortung" tone="paper" className="border-t border-line py-24 sm:py-28">
      <div className="shell">
        <Reveal>
          <p className="tag">07 — Verortung</p>
          <h2 className="display mt-5 max-w-[18ch] text-[clamp(2rem,5vw,4rem)]">
            Verwurzelt, nicht entfernt.
          </h2>
          <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-ink-2">
            Beteiligungen entstehen aus Vertrauen und Nähe — nicht aus anonymen
            Bieterprozessen.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          <Reveal>
            <article className="flex h-full flex-col border border-line bg-white p-8 sm:p-10">
              <h3 className="display text-[clamp(1.4rem,2.6vw,2rem)]">
                Bodenseeraum als Heimatmarkt
              </h3>
              <p className="mt-4 leading-relaxed text-ink-2">
                Wir kennen die Unternehmen, die Menschen und die Mentalität der
                Region. Unser Fokus: Vorarlberg, Bodenseeraum und Süddeutschland.
              </p>
              <p className="tag mt-auto pt-8">
                // Vorarlberg · Bodensee · DACH-Süd
              </p>
            </article>
          </Reveal>

          <Reveal delay={120}>
            <article className="flex h-full flex-col border border-line bg-white p-8 sm:p-10">
              <div className="flex items-center gap-3">
                <h3 className="display text-[clamp(1.4rem,2.6vw,2rem)]">
                  Stadtgold 39
                </h3>
                <span className="border border-line-2 px-2 py-1 font-mono text-[10px] uppercase tracking-tag text-muted">
                  [Annahme] in Aktivierung
                </span>
              </div>
              <p className="mt-4 leading-relaxed text-ink-2">
                Unser Innovationshaus in Bregenz wird zum physischen Zentrum des
                Ökosystems — Ort für Beteiligungen, Partner und gelebte digitale
                Intelligenz.
              </p>
              <p className="tag mt-auto pt-8">
                // Bregenz · Innovationshaus &amp; Hub
              </p>
            </article>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
