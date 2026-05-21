interface LogoProps {
  className?: string;
}

/**
 * Brand-Mark: drei Quadrate als Outline (stroke = aktuelle Textfarbe),
 * viertes Quadrat (13,13) gefüllt in accent. "Group aus Modulen, eines aktiv."
 * Daneben Wortmarke ADY.GROUP (Punkt in accent).
 */
export default function Logo({ className = "" }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="1" y="1" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <rect x="13" y="1" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <rect x="1" y="13" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <rect x="13" y="13" width="10" height="10" fill="#2A4DFF" />
      </svg>
      <span className="expanded font-display text-[15px] font-bold tracking-display">
        ADY<span className="text-accent">.</span>GROUP
      </span>
    </span>
  );
}
