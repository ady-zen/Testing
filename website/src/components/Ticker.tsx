interface TickerProps {
  items: string[];
  className?: string;
}

/**
 * Laufender Mono-Ticker. Pausiert bei prefers-reduced-motion (CSS in globals).
 * Inhalt wird verdoppelt für nahtlose -50%-Schleife.
 */
export default function Ticker({ items, className = "" }: TickerProps) {
  const sequence = items.join("    ·    ");
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className="ticker-track animate-ticker">
        <span className="tag tag-accent pr-0">{sequence}</span>
        <span className="tag tag-accent px-4" aria-hidden="true">
          ·
        </span>
        <span className="tag tag-accent pr-0" aria-hidden="true">
          {sequence}
        </span>
        <span className="tag tag-accent px-4" aria-hidden="true">
          ·
        </span>
      </div>
    </div>
  );
}
