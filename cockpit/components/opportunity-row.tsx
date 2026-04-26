import Link from "next/link";
import {
  CATEGORY_LABEL,
  Opportunity,
  daysSince,
  formatDateShort,
  isOverdue,
} from "@/lib/mock";

export function OpportunityRow({
  opp,
  variant = "today",
}: {
  opp: Opportunity;
  variant?: "today" | "pipeline" | "hot-no-step";
}) {
  const overdue = isOverdue(opp);
  const dateLabel = opp.next_step_date
    ? overdue
      ? `vor ${daysSince(opp.next_step_date)} T.`
      : formatDateShort(opp.next_step_date)
    : null;

  return (
    <Link
      href={`/opp/${opp.id}`}
      className="block py-3 active:bg-line/40 -mx-2 px-2 rounded-xl transition-colors"
    >
      <div className="flex items-start gap-3">
        <div className="pt-0.5 w-5 shrink-0 text-center">
          {opp.priority === "high" ? (
            <span aria-label="hoch">🔥</span>
          ) : opp.priority === "medium" ? (
            <span className="text-muted">·</span>
          ) : (
            <span className="text-line">·</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-body font-medium truncate">{opp.title}</div>
          <div className="mt-0.5 text-meta text-muted truncate">
            {variant === "hot-no-step" ? (
              <span className="text-warn">Schritt setzen →</span>
            ) : (
              <>
                {opp.next_step ?? "kein nächster Schritt"}
                {dateLabel && (
                  <>
                    <span className="mx-1.5 text-line">·</span>
                    <span className={overdue ? "text-warn" : ""}>
                      {dateLabel}
                    </span>
                  </>
                )}
                {variant === "pipeline" && (
                  <>
                    <span className="mx-1.5 text-line">·</span>
                    <span>{CATEGORY_LABEL[opp.category]}</span>
                  </>
                )}
              </>
            )}
          </div>
        </div>
        <div className="text-line text-xl leading-none pt-1">›</div>
      </div>
    </Link>
  );
}
