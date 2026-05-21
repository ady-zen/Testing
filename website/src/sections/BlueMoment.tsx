import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Section from "../components/Section";
import Reveal from "../components/Reveal";

export default function BlueMoment() {
  return (
    <Section id="bluemoment" tone="accent" className="py-24 sm:py-32">
      <div className="shell">
        <Reveal className="max-w-[24ch]">
          <p className="tag text-white/70">
            Der Unterschied zu klassischem Private Equity
          </p>
          <h2 className="display mt-6 text-[clamp(2.1rem,5.4vw,4.2rem)]">
            Kapital ist die Eintrittskarte. Umsetzung ist der Hebel.
          </h2>
        </Reveal>

        <Reveal delay={120} className="mt-8 max-w-[58ch]">
          <p className="text-[clamp(1.05rem,1.6vw,1.3rem)] leading-relaxed text-white/85">
            Andere bringen Geld.{" "}
            <span className="font-semibold text-white">
              Wir bringen die Umsetzung mit
            </span>{" "}
            — einen eigenen Unterbau aus Digitalisierung, KI und Marketing. Was
            Investoren extern einkaufen müssen, ist bei uns Teil des Systems.
          </p>
          <Link
            to="/#module"
            className="group mt-10 inline-flex items-center gap-2 bg-white px-6 py-3.5 text-[15px] font-semibold text-accent transition-colors hover:bg-paper"
          >
            Die fünf Module
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </Reveal>
      </div>
    </Section>
  );
}
