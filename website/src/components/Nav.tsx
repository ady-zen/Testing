import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";

const LINKS = [
  { label: "Modell", to: "/#modell" },
  { label: "Vorgehen", to: "/#blueprint" },
  { label: "Kompetenzen", to: "/#module" },
  { label: "Sascha Moc", to: "/#sascha" },
  { label: "Investoren", to: "/#investoren" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  const update = useCallback(() => {
    setScrolled(window.scrollY > 8);
    // Probe-Linie knapp unter dem oberen Rand: welche Sektion liegt dort?
    const probe = 28;
    const sections = document.querySelectorAll<HTMLElement>("[data-theme]");
    let current: "light" | "dark" = "light";
    for (const el of sections) {
      const r = el.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) {
        current = (el.dataset.theme as "light" | "dark") ?? "light";
      }
    }
    setTheme(current);
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Nach Routenwechsel neu auswerten (Sektionen wechseln).
    const id = requestAnimationFrame(update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(id);
    };
  }, [update, pathname]);

  // Body-Scroll sperren, solange Mobile-Menü offen ist.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const dark = theme === "dark" && !menuOpen;
  const barBg = menuOpen
    ? "bg-transparent border-transparent"
    : scrolled
      ? dark
        ? "bg-ink/70 backdrop-blur-md border-white/10"
        : "bg-paper/85 backdrop-blur-md border-line"
      : "bg-transparent border-transparent";
  const textColor = dark ? "text-white" : "text-ink";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${barBg} ${textColor}`}
    >
      <nav
        className="shell flex h-[68px] items-center justify-between"
        aria-label="Hauptnavigation"
      >
        <Link
          to="/"
          aria-label="ADY Group — Startseite"
          onClick={() => setMenuOpen(false)}
          className="transition-opacity hover:opacity-70"
        >
          <Logo />
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-[14px] font-medium transition-opacity hover:opacity-60"
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/#kontakt"
            className="group inline-flex items-center gap-1.5 border border-current px-4 py-2 text-[13px] font-semibold transition-colors hover:bg-accent hover:border-accent hover:text-white"
          >
            Gespräch anfragen
          </Link>
        </div>

        {/* Mobile burger */}
        <button
          type="button"
          className="lg:hidden"
          aria-label={menuOpen ? "Menü schließen" : "Menü öffnen"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile overlay */}
      {menuOpen && (
        <div className="fixed inset-0 top-[68px] z-40 bg-paper text-ink lg:hidden">
          <div className="shell flex flex-col gap-1 py-8">
            {LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className="expanded border-b border-line py-4 font-display text-2xl font-bold tracking-display"
              >
                {l.label}
              </Link>
            ))}
            <Link
              to="/#kontakt"
              onClick={() => setMenuOpen(false)}
              className="mt-6 inline-flex items-center justify-center bg-accent px-5 py-4 text-[15px] font-semibold text-white"
            >
              Gespräch anfragen
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
