import Section from "../components/Section";
import Reveal from "../components/Reveal";

export default function Manifest() {
  return (
    <Section id="manifest" tone="paper" className="py-24 sm:py-32 lg:py-40">
      <div className="shell">
        <Reveal>
          <p className="display max-w-[22ch] text-[clamp(1.9rem,4.4vw,3.6rem)]">
            Wir kaufen nicht, um zu verwalten.{" "}
            <span className="text-muted">
              Wir bauen, um Wert zu schaffen
            </span>{" "}
            — und führen weiter, nicht um.
          </p>
        </Reveal>
        <Reveal delay={120}>
          <p className="tag mt-10">
            // Operating- &amp; Beteiligungsplattform · Vorarlberg · Bodensee ·
            DACH-Süd
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
