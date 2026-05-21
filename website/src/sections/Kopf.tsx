import Section from "../components/Section";
import Reveal from "../components/Reveal";
import { site } from "../config/site";

const CHIPS = ["Großes Netzwerk", "Unkonventionell", "Hands-on", "Auf Augenhöhe"];

export default function Kopf() {
  return (
    <Section id="sascha" tone="paper" className="border-t border-line py-24 sm:py-28">
      <div className="shell grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Foto-Platzhalter */}
        <Reveal>
          <figure className="relative">
            {site.founder.photo ? (
              <img
                src={site.founder.photo}
                alt={`${site.founder.name}, Gründer & Eigentümer der ADY Group`}
                className="aspect-[4/5] w-full object-cover"
              />
            ) : (
              <div
                className="relative flex aspect-[4/5] w-full items-end overflow-hidden border-2 border-dashed border-line-2 bg-ink"
                role="img"
                aria-label="Platzhalter: Portrait von Sascha Moc folgt"
              >
                {/* Raster */}
                <div
                  className="absolute inset-0 opacity-30"
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      "linear-gradient(#FFFFFF14 1px, transparent 1px), linear-gradient(90deg, #FFFFFF14 1px, transparent 1px)",
                    backgroundSize: "30px 30px",
                  }}
                />
                <span className="absolute right-4 top-4 border border-white/25 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-tag text-white/70">
                  [Annahme] Portrait folgt
                </span>
                <figcaption className="relative p-6 font-mono text-[11.5px] uppercase tracking-tag text-white/60">
                  // authentisch &amp; nahbar — Käppi statt Studio-Anzug //
                  Fotoshooting offen
                </figcaption>
              </div>
            )}
          </figure>
        </Reveal>

        {/* Inhalt */}
        <Reveal delay={120}>
          <p className="tag">05 — Der Kopf</p>
          <h2 className="display mt-5 text-[clamp(2rem,5vw,3.6rem)]">
            Sascha Moc.
          </h2>
          <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-ink-2">
            Kein Investor im Anzug. Ein Unternehmer mit Hands-on-Mentalität — und
            einer der profiliertesten Köpfe für Digitalisierung und KI in der
            Region.
          </p>

          <h3 className="display mt-12 text-[clamp(1.5rem,2.6vw,2rem)]">
            Gründer &amp; Eigentümer.
          </h3>
          <p className="tag tag-accent mt-3">Digitalisierung &amp; KI · Bodenseeraum</p>

          <p className="mt-6 max-w-[56ch] leading-relaxed text-ink-2">
            Sascha geht mit Kapital <strong className="text-ink">und</strong>{" "}
            Asset in ein Unternehmen — Infrastruktur, System und digitale
            Expertise. Er baut in einer aktiven Phase Wert auf, tritt dann
            operativ zurück und hält die Beteiligung langfristig.
          </p>
          <p className="mt-4 max-w-[56ch] leading-relaxed text-ink-2">
            Aktiver Bauherr auf Zeit, danach Partner im Hintergrund.
            Glaubwürdigkeit kommt aus Haltung und Umsetzung — nicht aus
            Statussymbolen.
          </p>

          <ul className="mt-8 flex flex-wrap gap-2">
            {CHIPS.map((c) => (
              <li
                key={c}
                className="border border-line-2 px-3 py-1.5 font-mono text-[11.5px] uppercase tracking-tag text-ink-2"
              >
                {c}
              </li>
            ))}
          </ul>

          <figure className="mt-10 border-l-2 border-accent pl-6">
            <blockquote className="display text-[clamp(1.4rem,2.6vw,2rem)] leading-tight">
              „Ich investiere nicht in Zufälle. Ich investiere in Strukturen."
            </blockquote>
            <figcaption className="mt-3 font-mono text-[10.5px] uppercase tracking-tag text-muted">
              [Annahme] Zitat-Entwurf
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </Section>
  );
}
