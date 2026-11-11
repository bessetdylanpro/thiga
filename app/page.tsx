// Écran 1 — Pipeline (Kanban du PO)
import Link from 'next/link';
import AutoRefresh from '@/components/AutoRefresh';
import { getPipeline, FeatureCard } from '@/lib/data';
import { n8nConfigured } from '@/lib/n8n';
import { DEMO_MESSAGES } from '@/lib/demo';
import {
  analyzeInbox, simulateDemo, attachFeedback, discardFeedback,
} from './actions';

export const dynamic = 'force-dynamic';

const STAGES = [
  { key: 'a_prioriser', label: 'À prioriser', color: '#d9730d' },
  { key: 'priorise', label: 'Priorisé', color: '#2383e2' },
  { key: 'story_a_relire', label: 'Story à relire', color: '#9065b0' },
  { key: 'pret_pour_dev', label: 'Prêt pour dev', color: '#448361' },
];

const ACTION: Record<string, string> = {
  rattacher: 'rattacher', creer: 'créer une feature', demander_infos: 'demander des précisions', ecarter: 'écarter',
};

function ColHeader({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className="col-h"><span className="dot" style={{ background: color }} /><span>{label}</span><span className="count">{count}</span></div>
  );
}

const MOSCOW: Record<string, string> = { must: 'Must', should: 'Should', could: 'Could', wont: "Won't" };

function FeatureCardView({ f }: { f: FeatureCard }) {
  return (
    <Link href={`/feature/${f.id}`} className="card">
      <div className="card-title">{f.title}</div>
      <div className="muted">
        RICE <b style={{ color: 'var(--text)' }}>{f.score.rice}</b> · {f.score.feedbacks} feedbacks · {f.score.reach} clients
      </div>
      <div className="badges">
        {f.moscow && <span className={`badge ${f.moscow}`}>{MOSCOW[f.moscow]}</span>}
        {f.theme && <span className="badge">{f.theme}</span>}
        {f.impact === null && f.impact_po === null && f.stage === 'a_prioriser' && <span className="badge">non évaluée</span>}
        {f.new_feedbacks > 0 && <span className="badge warn">+{f.new_feedbacks} nouveau{f.new_feedbacks > 1 ? 'x' : ''}</span>}
        {f.needs_review && <span className="badge bad">à revoir</span>}
      </div>
    </Link>
  );
}

export default async function PipelinePage() {
  const p = await getPipeline();
  const name = (id: string | null) => p.customers.find((c) => c.id === id)?.name ?? 'Client inconnu';
  const featureTitle = (id: string | null) => p.features.find((f) => f.id === id)?.title ?? null;
  const analyzing = p.incoming.filter((m) => m.status === 'en_analyse').length;
  const received = p.incoming.length - analyzing;

  return (
    <>
      <AutoRefresh />
      {!n8nConfigured('analyze') && (
        <div className="notice">n8n n’est pas configuré : les messages restent dans « Reçus » tant que le webhook d’analyse n’est pas renseigné dans .env.local.</div>
      )}
      <div className="toolbar">
        <div>
          <h1>Pipeline</h1>
          <div className="muted" style={{ fontSize: 14 }}>Du feedback client à la story prête pour le dev. Les agents proposent, tu décides.</div>
        </div>
        <span className="spacer" />
        <div className="btn-group">
          <span className="label">Simuler un email</span>
          {DEMO_MESSAGES.map((d) => (
            <form key={d.ref} action={simulateDemo}>
              <input type="hidden" name="ref" value={d.ref} />
              <button className="ghost" title={d.subject}>{d.ref} · {d.label}</button>
            </form>
          ))}
        </div>
        {received > 0 && (
          <form action={analyzeInbox}>
            <button className="primary">Analyser les {received} messages reçus</button>
          </form>
        )}
      </div>

      <div className="board">
        <section className="col">
          <ColHeader label="Reçus" count={p.incoming.length} color="#9b9a97" />
          {analyzing > 0 && <div className="muted" style={{ margin: '0 2px 6px' }}>{analyzing} en cours d’analyse…</div>}
          {p.incoming.slice(0, 12).map((m) => (
            <div key={m.id} className="card">
              <div className="card-title">{m.subject ?? m.body.slice(0, 60)}</div>
              <div className="muted">{m.channel} · {name(m.customer_id)}</div>
              {m.status === 'en_analyse' && <div className="badges"><span className="badge warn">analyse en cours…</span></div>}
            </div>
          ))}
          {p.incoming.length > 12 && <div className="muted">+ {p.incoming.length - 12} autres</div>}
        </section>

        <section className="col">
          <ColHeader label="À trier" count={p.toSort.length} color="#cb912f" />
          {p.toSort.map((fb) => {
            const suggested = featureTitle(fb.suggested_feature_id);
            return (
              <div key={fb.id} className="card clickable">
                <Link href={`/feedback/${fb.id}`} className="card-title card-link">{fb.request ?? fb.message?.subject}</Link>
                <div className="muted">{fb.message?.channel} · {name(fb.customer_id)}</div>
                {fb.missing_info && <div className="badges"><span className="badge warn">infos manquantes</span></div>}
                {fb.suggested_action && (
                  <div className="suggest">
                    Suggestion de l’agent : <b style={{ color: 'var(--text)', fontWeight: 500 }}>{fb.suggested_action === 'rattacher' && suggested ? `rattacher à « ${suggested} »` : ACTION[fb.suggested_action] ?? fb.suggested_action}</b>
                    {fb.suggestion_confidence !== null && ` · ${Math.round(fb.suggestion_confidence * 100)} %`}
                  </div>
                )}
                <div className="row actions">
                  {fb.suggested_feature_id ? (
                    <form action={attachFeedback}>
                      <input type="hidden" name="feedback_id" value={fb.id} />
                      <input type="hidden" name="feature_id" value={fb.suggested_feature_id} />
                      <button className="primary">Rattacher</button>
                    </form>
                  ) : (
                    <Link href={`/feedback/${fb.id}`} className="btn">Rattacher…</Link>
                  )}
                  <form action={discardFeedback}>
                    <input type="hidden" name="feedback_id" value={fb.id} />
                    <button>Écarter</button>
                  </form>
                  <button type="button" disabled title="Bientôt : l’agent enverra au client 2 ou 3 questions précises par email, puis mettra la carte à jour avec sa réponse.">
                    Demander des infos <span className="badge soon">Bientôt</span>
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {STAGES.map((s) => {
          const items = p.features.filter((f) => f.stage === s.key);
          return (
            <section key={s.key} className="col">
              <ColHeader label={s.label} count={items.length} color={s.color} />
              {items.map((f) => <FeatureCardView key={f.id} f={f} />)}
            </section>
          );
        })}
      </div>

      <div className="footer-zones">
        <div className="zone">Hors sujet (tri) · <b>{p.offTopic}</b></div>
        <div className="zone">Écartés · <b>{p.discarded}</b></div>
        <div className="zone">Refusés / Won’t · <b>{p.features.filter((f) => f.stage === 'refuse').length}</b></div>
      </div>
    </>
  );
}
