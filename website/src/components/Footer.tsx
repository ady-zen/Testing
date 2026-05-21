import { Link } from "react-router-dom";
import Logo from "./Logo";
import Section from "./Section";
import { site } from "../config/site";

const NAV = [
  { label: "Modell", to: "/#modell" },
  { label: "Vorgehen", to: "/#blueprint" },
  { label: "Kompetenzen", to: "/#module" },
  { label: "Sascha Moc", to: "/#sascha" },
  { label: "Investoren", to: "/#investoren" },
];

export default function Footer() {
  return (
    <Section as="footer" tone="ink" className="border-t border-white/10 py-16">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <Logo />
            <p className="mt-5 max-w-[42ch] leading-relaxed text-white/60">
              Unternehmergeführte Beteiligungs- und Digitalisierungsplattform.
              Aus Struktur entsteht Wohlstand.
            </p>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer-Navigation">
            <p className="tag">Navigation</p>
            <ul className="mt-4 space-y-2.5">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link
                    to={n.to}
                    className="text-white/70 transition-colors hover:text-white"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Kontakt */}
          <div>
            <p className="tag">Kontakt</p>
            <address className="mt-4 space-y-2.5 not-italic text-white/70">
              <p>
                {site.contact.street}
                <br />
                {site.contact.city}, {site.contact.country}
              </p>
              <p>
                <a
                  href={`mailto:${site.contact.email}`}
                  className="transition-colors hover:text-white"
                >
                  {site.contact.email}
                </a>
              </p>
              <p>
                <a
                  href={site.contact.phoneHref}
                  className="transition-colors hover:text-white"
                >
                  {site.contact.phoneDisplay}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
            © 2026 {site.legalName.toUpperCase()} · {site.legal.firmenbuchnummer.toUpperCase()}
          </p>
          <div className="flex gap-6">
            <Link
              to="/impressum"
              className="text-[14px] text-white/60 transition-colors hover:text-white"
            >
              Impressum
            </Link>
            <Link
              to="/datenschutz"
              className="text-[14px] text-white/60 transition-colors hover:text-white"
            >
              Datenschutz
            </Link>
          </div>
        </div>
      </div>
    </Section>
  );
}
