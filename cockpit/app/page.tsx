import { TabBar } from "@/components/tab-bar";
import { Fab } from "@/components/fab";
import { TopBar } from "@/components/top-bar";
import { SectionHeader } from "@/components/section-header";
import { OpportunityRow } from "@/components/opportunity-row";
import {
  OPPS,
  TODAY,
  isHotWithoutStep,
  isOverdue,
  isToday,
  daysSince,
} from "@/lib/mock";

function todayHumanDate(): string {
  const d = new Date(TODAY);
  const days = [
    "Sonntag",
    "Montag",
    "Dienstag",
    "Mittwoch",
    "Donnerstag",
    "Freitag",
    "Samstag",
  ];
  const months = [
    "Januar",
    "Februar",
    "März",
    "April",
    "Mai",
    "Juni",
    "Juli",
    "August",
    "September",
    "Oktober",
    "November",
    "Dezember",
  ];
  return `${days[d.getDay()].slice(0, 2)} · ${d.getDate()}. ${months[d.getMonth()]}`;
}

export default function HeuteScreen() {
  const overdue = OPPS.filter(isOverdue);
  const today = OPPS.filter(isToday);
  const hotNoStep = OPPS.filter(isHotWithoutStep);
  const dormant = OPPS.filter(
    (o) =>
      o.status !== "won" &&
      o.status !== "lost_paused" &&
      daysSince(o.last_touched) >= 14,
  );

  return (
    <main className="container-mobile px-5">
      <TopBar title="Heute" subtitle={todayHumanDate()} />

      {overdue.length > 0 && (
        <section>
          <SectionHeader label="Überfällig" count={overdue.length} tone="warn" />
          <div className="divide-y divide-line">
            {overdue.map((o) => (
              <OpportunityRow key={o.id} opp={o} />
            ))}
          </div>
        </section>
      )}

      {today.length > 0 && (
        <section>
          <SectionHeader label="Heute" count={today.length} />
          <div className="divide-y divide-line">
            {today.map((o) => (
              <OpportunityRow key={o.id} opp={o} />
            ))}
          </div>
        </section>
      )}

      {hotNoStep.length > 0 && (
        <section>
          <SectionHeader
            label="Heiß, ohne nächsten Schritt"
            count={hotNoStep.length}
            tone="accent"
          />
          <div className="divide-y divide-line">
            {hotNoStep.map((o) => (
              <OpportunityRow key={o.id} opp={o} variant="hot-no-step" />
            ))}
          </div>
        </section>
      )}

      {dormant.length > 0 && (
        <section className="mt-7">
          <details className="group">
            <summary className="flex items-center justify-between cursor-pointer list-none">
              <span className="section-label">
                Ruht seit &gt; 14 Tagen
              </span>
              <span className="text-meta text-muted group-open:hidden">
                {dormant.length} ▾
              </span>
              <span className="text-meta text-muted hidden group-open:inline">
                {dormant.length} ▴
              </span>
            </summary>
            <div className="divide-y divide-line mt-1">
              {dormant.map((o) => (
                <OpportunityRow key={o.id} opp={o} />
              ))}
            </div>
          </details>
        </section>
      )}

      {overdue.length === 0 && today.length === 0 && hotNoStep.length === 0 && (
        <div className="mt-16 text-center text-muted">
          <div className="text-h1 text-ink">Nichts zu tun heute.</div>
          <div className="mt-2">Kein Druck. ☕</div>
        </div>
      )}

      <Fab />
      <TabBar />
    </main>
  );
}
