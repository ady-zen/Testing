import Section from "../components/Section";
import Reveal from "../components/Reveal";

const CARDS = [
  {
    no: "01",
    label: "Nachfolge",
    title: "Übergabe ohne Käufer.",
    text: "Ein Lebenswerk soll weitergeführt werden — aber es fehlt der Nachfolger, der Substanz, Region und Team gerecht wird. Der Verkauf an einen anonymen Investor fühlt sich falsch an.",
  },
  {
    no: "02",
    label: "Digitalisierung",
    title: "Digitalisierungsrückstand.",
    text: "Das Geschäft funktioniert, läuft aber auf veralteten Prozessen und am Inhaber selbst. Ohne digitale Struktur, Automatisierung und KI geraten Wert und Wettbewerbsfähigkeit unter Druck.",
  },
];

export default function Ausgangslage() {
  return (
    <Section id="ausgangslage" tone="paper" className="border-t border-line py-24 sm:py-28">
      <div className="shell">
        <Reveal>
          <p className="tag">01 — Ausgangslage</p>
          <h2 className="display mt-5 max-w-[18ch] text-[clamp(2rem,5vw,4rem)]">
            Zwei Wände, gleichzeitig.
          </h2>
          <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-ink-2">
            Substanz ist da, der Weg nach vorn ist blockiert. Genau dort setzen
            wir an — nicht mit einem Verkaufsprozess, sondern mit einer
            Partnerschaft.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          {CARDS.map((c, i) => (
            <Reveal key={c.no} delay={i * 120}>
              <article className="flex h-full flex-col border border-line bg-white p-8 sm:p-10">
                <div className="display text-[clamp(3rem,7vw,5rem)] leading-none text-line-2">
                  {c.no}
                </div>
                <p className="tag tag-accent mt-6">{c.label}</p>
                <h3 className="display mt-3 text-[clamp(1.4rem,2.6vw,2rem)]">
                  {c.title}
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-2">
                  {c.text}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}
