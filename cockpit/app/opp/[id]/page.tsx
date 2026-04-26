import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CATEGORY_LABEL,
  STATUS_LABEL,
  formatDateShort,
  formatRelative,
  getOpp,
} from "@/lib/mock";
import { TabBar } from "@/components/tab-bar";

export default function OppDetail({ params }: { params: { id: string } }) {
  const opp = getOpp(params.id);
  if (!opp) notFound();

  return (
    <main className="container-mobile px-5">
      <div className="flex items-center justify-between pt-6">
        <Link
          href="/"
          className="text-2xl text-muted -ml-2 px-2 leading-none"
          aria-label="Zurück"
        >
          ←
        </Link>
        <button className="text-meta text-muted">Mehr ▾</button>
      </div>

      <div className="mt-3">
        <h1 className="text-h1 leading-snug">{opp.title}</h1>
        <div className="mt-1 text-meta text-muted">
          {STATUS_LABEL[opp.status]}
          {opp.priority === "high" && (
            <span className="ml-2 text-warn">🔥 hoch</span>
          )}
        </div>
      </div>

      <div className="mt-6 card border border-line p-4">
        <div className="section-label">Nächster Schritt</div>
        {opp.next_step ? (
          <>
            <div className="mt-1 text-h1 leading-snug">{opp.next_step}</div>
            <div className="mt-1 text-meta text-muted">
              {opp.next_step_date ? `📅 ${formatDateShort(opp.next_step_date)}` : "ohne Datum"}
            </div>
            <div className="mt-4 flex gap-2">
              <button className="btn-primary text-meta">✓ erledigt</button>
              <button className="chip">verschieben</button>
            </div>
          </>
        ) : (
          <>
            <div className="mt-1 text-body text-warn">
              Noch kein nächster Schritt gesetzt.
            </div>
            <div className="mt-4">
              <Link href={`/capture?for=${opp.id}`} className="btn-primary text-meta">
                Schritt setzen
              </Link>
            </div>
          </>
        )}
      </div>

      <section className="mt-7">
        <div className="flex items-center justify-between">
          <div className="section-label">Stand</div>
          <button className="text-meta text-muted">↻ aktualisieren</button>
        </div>
        <p className="mt-2 text-body leading-relaxed">{opp.current_state}</p>
        <div className="mt-2 text-caption text-muted">
          letzte Aktualisierung · {formatRelative(opp.current_state_updated_at)}
        </div>
      </section>

      <section className="mt-7">
        <div className="section-label">Verlauf</div>
        <div className="mt-2 space-y-4">
          {opp.timeline.map((t, i) => (
            <div key={i} className="flex gap-3">
              <div className="w-1 bg-line rounded-full" />
              <div className="flex-1">
                <div className="text-meta text-muted">
                  {formatDateShort(t.date)} · {t.kind}
                </div>
                <div className="text-body mt-0.5 leading-relaxed">
                  {t.text}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-7">
        <div className="section-label">Fakten</div>
        <dl className="mt-2 grid grid-cols-[110px_1fr] gap-y-2 text-body">
          <dt className="text-muted text-meta self-center">Firma</dt>
          <dd>{opp.company}</dd>
          {opp.contact && (
            <>
              <dt className="text-muted text-meta self-center">Kontakt</dt>
              <dd>
                {opp.contact.name}
                {opp.contact.role && (
                  <span className="text-muted">, {opp.contact.role}</span>
                )}
              </dd>
            </>
          )}
          <dt className="text-muted text-meta self-center">Kategorie</dt>
          <dd>{CATEGORY_LABEL[opp.category]}</dd>
          {opp.potential_value && (
            <>
              <dt className="text-muted text-meta self-center">Potenzial</dt>
              <dd>~ {opp.potential_value.toLocaleString("de-DE")} €</dd>
            </>
          )}
          {opp.source && (
            <>
              <dt className="text-muted text-meta self-center">Quelle</dt>
              <dd>{opp.source}</dd>
            </>
          )}
        </dl>
      </section>

      <section className="mt-7">
        <div className="section-label">AI-Aktionen</div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button className="chip">💡 Vorschlag nächster Schritt</button>
          <button className="chip">✉ Follow-up-Mail</button>
          <button className="chip">💬 WhatsApp-Text</button>
        </div>
      </section>

      <div className="mt-12 mb-4 flex justify-center">
        <Link
          href={`/capture?for=${opp.id}`}
          className="btn-primary px-8"
        >
          ✍ Update
        </Link>
      </div>

      <TabBar />
    </main>
  );
}
