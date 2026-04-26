export function SectionHeader({
  label,
  count,
  tone = "neutral",
}: {
  label: string;
  count?: number;
  tone?: "neutral" | "warn" | "accent";
}) {
  const colorClass =
    tone === "warn"
      ? "text-warn"
      : tone === "accent"
        ? "text-accent"
        : "text-muted";
  return (
    <div className="flex items-baseline justify-between mt-7 mb-1">
      <div className={`section-label ${colorClass}`}>{label}</div>
      {typeof count === "number" && (
        <div className="text-meta text-muted">{count}</div>
      )}
    </div>
  );
}
