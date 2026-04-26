"use client";

import { Fab } from "@/components/fab";
import { OpportunityRow } from "@/components/opportunity-row";
import { TabBar } from "@/components/tab-bar";
import { TopBar } from "@/components/top-bar";
import { OPPS, STATUS_LABEL, Status } from "@/lib/mock";
import { useState } from "react";

const ORDER: Status[] = [
  "focus",
  "offer_to_make",
  "offer_sent",
  "follow_up",
  "clarifying",
  "new",
  "lost_paused",
  "won",
];

const DEFAULT_OPEN: Status[] = ["focus", "offer_to_make", "follow_up"];

export default function PipelineScreen() {
  const open = OPPS.filter(
    (o) => o.status !== "won" && o.status !== "lost_paused",
  );
  const hot = open.filter((o) => o.priority === "high").length;

  const [openSections, setOpenSections] = useState<Set<Status>>(
    new Set(DEFAULT_OPEN),
  );
  const [filterHot, setFilterHot] = useState(false);

  const toggle = (s: Status) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  };

  const groups = ORDER.map((s) => ({
    status: s,
    items: OPPS.filter(
      (o) =>
        o.status === s && (!filterHot || o.priority === "high"),
    ),
  })).filter((g) => g.items.length > 0);

  return (
    <main className="container-mobile px-5">
      <TopBar
        title="Pipeline"
        subtitle={`${open.length} offen · ${hot} heiß`}
        right={
          <button
            onClick={() => setFilterHot((v) => !v)}
            className={`chip ${filterHot ? "chip-accent" : ""}`}
          >
            🔥 nur heiß
          </button>
        }
      />

      <div className="mt-2">
        {groups.map(({ status, items }) => {
          const isOpen = openSections.has(status);
          return (
            <section key={status} className="border-t border-line">
              <button
                onClick={() => toggle(status)}
                className="w-full flex items-center justify-between py-4 text-left"
              >
                <div className="flex items-center gap-2">
                  <span className="text-muted">{isOpen ? "▾" : "▸"}</span>
                  <span className="section-label text-ink">
                    {STATUS_LABEL[status]}
                  </span>
                  <span className="text-meta text-muted">· {items.length}</span>
                </div>
              </button>
              {isOpen && (
                <div className="divide-y divide-line pb-2">
                  {items.map((o) => (
                    <OpportunityRow key={o.id} opp={o} variant="pipeline" />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <Fab />
      <TabBar />
    </main>
  );
}
