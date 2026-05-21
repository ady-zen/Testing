import Section from "../components/Section";
import { site } from "../config/site";

export default function Datenschutz() {
  return (
    <Section tone="paper" className="min-h-screen pb-24 pt-32">
      <div className="shell max-w-[760px]">
        <p className="tag">Rechtliches</p>
        <h1 className="display mt-4 text-[clamp(2.2rem,6vw,4rem)]">
          Datenschutz
        </h1>

        <div className="mt-8 border-l-2 border-accent bg-paper-2 p-5">
          <p className="font-mono text-[11.5px] uppercase tracking-tag text-accent">
            [Annahme / To-Fix]
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
            Platzhalter-Gerüst. Vor Live-Gang vollständige DSGVO-Erklärung
            einsetzen: Verantwortlicher, Zwecke, Rechtsgrundlagen, Hosting,
            Tracking, Kontaktformular, Betroffenenrechte, Beschwerderecht.
          </p>
        </div>

        <div className="mt-12 space-y-10 leading-relaxed text-ink-2">
          <section>
            <h2 className="tag tag-accent">Verantwortlicher</h2>
            <p className="mt-3">
              {site.legalName}
              <br />
              {site.contact.street}, {site.contact.city}
              <br />
              <a
                href={`mailto:${site.contact.email}`}
                className="text-accent hover:text-accent-ink"
              >
                {site.contact.email}
              </a>
            </p>
          </section>

          <section>
            <h2 className="tag tag-accent">Ihre Rechte</h2>
            <p className="mt-3">
              Sie haben das Recht auf Auskunft, Berichtigung, Löschung,
              Einschränkung, Datenübertragbarkeit und Widerspruch. Zudem besteht
              ein Beschwerderecht bei der österreichischen Datenschutzbehörde
              (
              <a
                href="https://www.dsb.gv.at"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:text-accent-ink"
              >
                dsb.gv.at
              </a>
              ).
            </p>
          </section>

          <section>
            <h2 className="tag tag-accent">Noch zu ergänzen</h2>
            {/* TODO(ady): Vollständige DSGVO-Erklärung durch Rechtsberatung ergänzen. */}
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>Zwecke und Rechtsgrundlagen der Verarbeitung</li>
              <li>Hosting &amp; Server-Logfiles</li>
              <li>Tracking / Analyse (sofern eingesetzt)</li>
              <li>Kontaktaufnahme per E-Mail / Formular</li>
              <li>Speicherdauer &amp; Empfänger</li>
            </ul>
          </section>
        </div>
      </div>
    </Section>
  );
}
