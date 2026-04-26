import Link from "next/link";

export function TopBar({
  title,
  subtitle,
  back,
  right,
}: {
  title: string;
  subtitle?: string;
  back?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="pt-6 pb-3">
      <div className="flex items-center justify-between min-h-8">
        {back ? (
          <Link
            href={back}
            className="text-2xl text-muted -ml-2 px-2 py-1 leading-none"
            aria-label="Zurück"
          >
            ←
          </Link>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-3">{right}</div>
      </div>
      <div className="mt-2">
        <h1 className="text-display tracking-tight">{title}</h1>
        {subtitle && (
          <div className="text-meta text-muted mt-1">{subtitle}</div>
        )}
      </div>
    </div>
  );
}
