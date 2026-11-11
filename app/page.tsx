// Écran 1 — Pipeline (Kanban du PO)
import Link from 'next/link';
import AutoRefresh from '@/components/AutoRefresh';
import { getPipeline, getThemes, FeatureCard } from '@/lib/data';
import { n8nConfigured } from '@/lib/n8n';
import { DEMO_MESSAGES } from '@/lib/demo';
import {
  analyzeInbox, simulateDemo, attachFeedback, createFeatureFromFeedback, askMoreInfo, discardFeedback,
} from './actions';

export const dynamic = 'force-dynamic';

const STAGES = [
  { key: 'a_prioriser', label: 'À prioriser' },
  { key: 'priorise', label: 'Priorisé' },
  { key: 'story_a_relire', label: 'Story à relire' },
  { key: 'pret_pour_dev', label: 'Prêt pour dev' },
];

const MOSCOW: Record<string, string> = { must: 'Must', should: 'Should', could: 'Could', wont: "Won't" };

function FeatureCardView({ f }: { f: FeatureCard }) {
  return (
    <Link href={`/feature/${f.id}`} className="card">
      <div>{f.title}</div>
      <div className="muted">
        {f.score.feedbacks} feedbacks · {f.score.reach} clients · RICE {f.score.rice}
      </div>
      {f.theme && <span className="badge">{f.theme}</span>}
      {f.moscow && <span className="badge ok">{MOSCOW[f.moscow]}</span>}
      {f.impact === null && f.stage === 'a_prioriser' && <span className="badge">non évaluée</span>}
      {f.new_feedbacks > 0 && <span className="badge warn">+{f.new_feedbacks} nouveau{f.new_feedbacks > 1 ? 'x' : ''}</span>}
      {f.needs_review && <span className="badge bad">à revoir</span>}
    </Link>
  );
}

export default async function PipelinePage() {
  const [p, themes] = await Promise.all([getPipeline(), getThemes()]);
  const name = (id: string | null) => p.customers.find((c) => c.id === id)?.name ?? 'Client inconnu';
  const featureTitle = (id: string | null) => p.features.find((f) => f.id === id)?.title ?? null;
  const openFeatures = p.features.filter((f) => f.stage !== 'refuse');
  const analyzing = p.incoming.filter((m) => m.status === 'en_analyse').length;
  const received = p.incoming.length - analyzing;

  return (
    <>
      <AutoRefresh />
      {!n8nConfigured('analyze') && (
        <div className="notice">n8n n’est pas configuré : les messages restent dans « Reçus » tant que le webhook d’analyse n’est pas renseigné dans .env.local.</div>
      )}
      <div className="toolbar">
        <h1 style={{ margin: 0 }}>Pipeline</h1>
        <span className="spacer" />
        <form action={analyzeInbox}>
          <button className="primary" disabled={received === 0}>Analyser les {received} messages reçus</button>
        </form>
        {DEMO_MESSAGES.map((d) => (
          <form key={d.ref} action={simulateDemo}>
            <input type="hidden" name="ref" value={d.ref} />
            <button title={d.subject}>Simuler {d.ref} · {d.label}</button>
          </form>
        ))}
      </div>

      <div className="board">
        <section className="col">
          <div className="col-h"><span>Reçus</span><span>{p.incoming.length}</span></div>
          {analyzing > 0 && <div className="muted" style={{ margin: '0 2px 6px' }}>{analyzing} en cours d’analyse…</div>}
          {p.incoming.slice(0, 12).map((m) => (
            <div key={m.id} className="card">
              <div>{m.subject ?? m.body.slice(0, 60)}</div>
              <div className="muted">{m.channel} · {name(m.customer_id)}</div>
              {m.status === 'en_analyse' && <span className="badge warn">analyse en cours</span>}
            </div>
          ))}
          {p.incoming.length > 12 && <div className="muted">+ {p.incoming.length - 12} autres</div>}
        </section>

        <section className="col">
          <div className="col-h"><span>À trier</span><span>{p.toSort.length}</span></div>
          {p.toSort.map((fb) => {
            const suggested = featureTitle(fb.suggested_feature_id);
            return (
              <div key={fb.id} className="card">
                <div>{fb.request ?? fb.message?.subject}</div>
                <div className="muted">{fb.message?.channel} · {name(fb.customer_id)}</div>
                {fb.missing_info && <span className="badge warn">infos manquantes</span>}
                {fb.suggested_action && (
                  <div className="muted" style={{ marginTop: 4 }}>
                    Suggestion : {fb.suggested_action === 'rattacher' && suggested ? `rattacher à « ${suggested} »` : fb.suggested_action}
                    {fb.suggestion_confidence !== null && ` (${Math.round(fb.suggestion_confidence * 100)} %)`}
                  </div>
                )}
                <div className="row">
                  {fb.suggested_action === 'rattacher' && fb.suggested_feature_id && (
                    <form action={attachFeedback}>
                      <input type="hidden" name="feedback_id" value={fb.id} />
                      <input type="hidden" name="feature_id" value={fb.suggested_feature_id} />
                      <button className="primary">Rattacher</button>
                    </form>
                  )}
                  <form action={askMoreInfo}>
                    <input type="hidden" name="feedback_id" value={fb.id} />
                    <button>Plus d’infos</button>
                  </form>
                  <form action={discardFeedback}>
                    <input type="hidden" name="feedback_id" value={fb.id} />
                    <button>Écarter</button>
                  </form>
                </div>
                <details>
                  <summary>Voir le message · autres actions</summary>
                  {fb.suggestion_reason && <div className="muted">Raison de l’agent : {fb.suggestion_reason}</div>}
                  {fb.missing_info && <div className="muted">Manque : {fb.missing_info}</div>}
                  <blockquote>{fb.message?.body}</blockquote>
                  <form action={attachFeedback} className="row">
                    <input type="hidden" name="feedback_id" value={fb.id} />
                    <select name="feature_id" defaultValue="">
                      <option value="" disabled>Rattacher à…</option>
                      {openFeatures.map((f) => <option key={f.id} value={f.id}>{f.title}</option>)}
                    </select>
                    <button>OK</button>
                  </form>
                  <form action={createFeatureFromFeedback} className="row">
                    <input type="hidden" name="feedback_id" value={fb.id} />
                    <input name="title" placeholder="Titre de la nouvelle feature" defaultValue={fb.suggested_action === 'creer' ? fb.request ?? '' : ''} />
                    <select name="theme_id" defaultValue="">
                      <option value="">Thème…</option>
                      {themes.filter((t) => t.status === 'actif').map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <button>Créer</button>
                  </form>
                </details>
              </div>
            );
          })}
        </section>

        {STAGES.map((s) => {
          const items = p.features.filter((f) => f.stage === s.key);
          return (
            <section key={s.key} className="col">
              <div className="col-h"><span>{s.label}</span><span>{items.length}</span></div>
              {items.map((f) => <FeatureCardView key={f.id} f={f} />)}
            </section>
          );
        })}
      </div>

      <div className="footer-zones">
        <div className="zone">Hors sujet (tri) : {p.offTopic}</div>
        <div className="zone">Infos demandées : {p.waitingInfo}</div>
        <div className="zone">Écartés : {p.discarded}</div>
        <div className="zone">Refusés / Won’t : {p.features.filter((f) => f.stage === 'refuse').length}</div>
      </div>
    </>
  );
}
