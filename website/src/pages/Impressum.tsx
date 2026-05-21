import Section from "../components/Section";
import { site } from "../config/site";

export default function Impressum() {
  return (
    <Section tone="paper" className="min-h-screen pb-24 pt-32">
      <div className="shell max-w-[760px]">
        <p className="tag">Rechtliches</p>
        <h1 className="display mt-4 text-[clamp(2.2rem,6vw,4rem)]">Impressum</h1>

        <div className="mt-8 border-l-2 border-accent bg-paper-2 p-5">
          <p className="font-mono text-[11.5px] uppercase tracking-tag text-accent">
            [Annahme / To-Fix]
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
            Angaben vor Live-Gang gegen aktuellen Firmenbuchauszug prüfen.
          </p>
        </div>

        <div className="mt-12 space-y-10 leading-relaxed text-ink-2">
          <section>
            <h2 className="tag tag-accent">
              Medieninhaber &amp; Diensteanbieter
            </h2>
            <p className="mt-3">
              {site.legalName}
              <br />
              {site.contact.street}
              <br />
              {site.contact.city}, Österreich
            </p>
          </section>

          <section>
            <h2 className="tag tag-accent">Unternehmensdaten</h2>
            <dl className="mt-3 grid grid-cols-1 gap-y-2 sm:grid-cols-[200px_1fr]">
              <dt className="font-semibold text-ink">Firmenbuchnummer</dt>
              <dd>{site.legal.firmenbuchnummer}</dd>
              <dt className="font-semibold text-ink">UID</dt>
              <dd>{site.legal.uid}</dd>
              <dt className="font-semibold text-ink">Geschäftsführer</dt>
              <dd>{site.legal.geschaeftsfuehrer}</dd>
              <dt className="font-semibold text-ink">Firmenbuchgericht</dt>
              <dd>{site.legal.firmenbuchgericht} [Annahme]</dd>
            </dl>
          </section>

          <section>
            <h2 className="tag tag-accent">Kontakt</h2>
            <p className="mt-3">
              <a
                href={`mailto:${site.contact.email}`}
                className="text-accent hover:text-accent-ink"
              >
                {site.contact.email}
              </a>
              <br />
              <a
                href={site.contact.phoneHref}
                className="text-accent hover:text-accent-ink"
              >
                {site.contact.phoneDisplay}
              </a>{" "}
              [Annahme] prüfen
            </p>
          </section>

          <section>
            <h2 className="tag tag-accent">Rechtsgrundlage</h2>
            <p className="mt-3">
              Informationspflicht gemäß § 5 ECG und § 25 MedienG.
            </p>
          </section>
        </div>
      </div>
    </Section>
  );
}
