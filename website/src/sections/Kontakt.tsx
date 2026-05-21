import { Mail, Phone } from "lucide-react";
import Section from "../components/Section";
import Reveal from "../components/Reveal";
import { site } from "../config/site";

export default function Kontakt() {
  return (
    <Section id="kontakt" tone="ink" className="py-24 sm:py-32">
      <div className="shell text-center">
        <Reveal className="mx-auto max-w-[24ch]">
          <h2 className="display text-[clamp(2.1rem,5.6vw,4.4rem)]">
            Reden wir über die Zukunft <span className="text-accent">deines</span>{" "}
            Unternehmens.
          </h2>
        </Reveal>
        <Reveal delay={120} className="mx-auto max-w-[60ch]">
          <p className="mt-7 text-lg leading-relaxed text-white/70">
            Ob Übergabe, Digitalisierung oder Co-Investment — der erste Schritt
            ist ein vertrauliches Gespräch. Unverbindlich, auf Augenhöhe.
          </p>
        </Reveal>

        <Reveal delay={200}>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={`mailto:${site.contact.email}`}
              className="inline-flex items-center gap-2.5 bg-accent px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-accent-ink"
            >
              <Mail size={18} />
              {site.contact.email}
            </a>
            <a
              href={site.contact.phoneHref}
              className="inline-flex items-center gap-2.5 border border-white/30 px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:border-white hover:bg-white/5"
            >
              <Phone size={18} />
              {site.contact.phoneDisplay}
            </a>
          </div>
          <p className="mt-5 font-mono text-[10.5px] uppercase tracking-tag text-white/45">
            [Annahme] Telefonnummer prüfen
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
