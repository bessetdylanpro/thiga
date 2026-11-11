// Fiche d'un feedback à trier : le message complet, ce que l'agent en a compris, sa suggestion, et les actions du PO.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getFeedbackDetail } from '@/lib/data';
import { attachFeedback, createFeatureFromFeedback, discardFeedback } from '../../actions';

export const dynamic = 'force-dynamic';

const ACTION: Record<string, string> = {
  rattacher: 'Rattacher à une feature existante', creer: 'Créer une nouvelle feature',
  demander_infos: 'Demander des précisions au client', ecarter: 'Écarter',
};
const STATUS: Record<string, string> = {
  a_trier: 'À trier', rattache: 'Rattaché', infos_demandees: 'En attente d’infos', ecarte: 'Écarté',
};
const SEVERITY: Record<number, string> = { 1: 'Gêne légère', 2: 'Gêne régulière', 3: 'Bloquant' };

export default async function FeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await getFeedbackDetail(id);
  if (!d) notFound();
  const { feedback: fb, message: m, customer, suggested, features, themes } = d;
  const open = fb.status === 'a_trier';

  return (
    <>
      <p><Link href="/" className="back">← Pipeline</Link></p>
      <h1>{fb.request ?? m?.subject ?? 'Feedback'}</h1>
      <div className="meta">
        <span className="badge">{STATUS[fb.status] ?? fb.status}</span>
        {m && <span className="badge">{m.channel}</span>}
        {fb.missing_info && <span className="badge warn">infos manquantes</span>}
      </div>

      <div className="stats">
        <div className="stat"><span>Client</span><b style={{ fontSize: 16 }}>{customer?.name ?? 'Inconnu'}</b></div>
        <div className="stat"><span>Offre · ARR</span><b style={{ fontSize: 16 }}>{customer ? `${customer.plan} · ${customer.arr_eur.toLocaleString('fr-FR')} €` : '—'}</b></div>
        <div className="stat"><span>Sévérité</span><b style={{ fontSize: 16 }}>{fb.severity ? SEVERITY[fb.severity] : '—'}</b></div>
        <div className="stat"><span>Sentiment</span><b style={{ fontSize: 16 }}>{fb.sentiment ?? '—'}</b></div>
      </div>

      <div className="grid2">
        <div>
          <div className="panel">
            <h3>Suggestion de l’agent</h3>
            <p>
              <b>{fb.suggested_action ? ACTION[fb.suggested_action] : 'Aucune'}</b>
              {suggested && <> : « <Link href={`/feature/${suggested.id}`}>{suggested.title}</Link> »</>}
              {fb.suggestion_confidence !== null && <span className="muted"> · confiance {Math.round(fb.suggestion_confidence * 100)} %</span>}
            </p>
            {fb.suggestion_reason && <p className="muted" style={{ fontSize: 13 }}>{fb.suggestion_reason}</p>}
            {fb.missing_info && (
              <div className="notice" style={{ marginBottom: 0 }}><b>Ce qu’il manque pour agir :</b> {fb.missing_info}</div>
            )}
          </div>

          {open && (
            <div className="panel">
              <h3>Décision</h3>
              <form action={attachFeedback} className="row">
                <input type="hidden" name="feedback_id" value={fb.id} />
                <input type="hidden" name="back" value="1" />
                <select name="feature_id" defaultValue={suggested?.id ?? ''} required>
                  <option value="" disabled>Choisir une feature…</option>
                  {features.map((f) => <option key={f.id} value={f.id}>{f.title}</option>)}
                </select>
                <button className="primary">Rattacher</button>
              </form>
              <div className="row" style={{ marginTop: 10 }}>
                <form action={discardFeedback} className="row" style={{ marginTop: 0 }}>
                  <input type="hidden" name="feedback_id" value={fb.id} />
                  <input type="hidden" name="back" value="1" />
                  <button>Écarter</button>
                </form>
                <button type="button" disabled title="Bientôt : l’agent enverra au client 2 ou 3 questions précises par email, puis mettra la carte à jour avec sa réponse.">
                  Demander des infos <span className="badge soon">Bientôt</span>
                </button>
              </div>
              <details style={{ marginTop: 12 }}>
                <summary>Aucune feature ne correspond ? Créer une nouvelle feature</summary>
                <form action={createFeatureFromFeedback} className="row">
                  <input type="hidden" name="feedback_id" value={fb.id} />
                  <input type="hidden" name="back" value="1" />
                  <input name="title" placeholder="Titre de la nouvelle feature" required defaultValue={fb.suggested_action === 'creer' ? fb.request ?? '' : ''} style={{ minWidth: 260 }} />
                  <select name="theme_id" defaultValue="">
                    <option value="">Thème…</option>
                    {themes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  <button>Créer et rattacher</button>
                </form>
              </details>
            </div>
          )}

          <div className="panel">
            <h3>Ce que l’agent a compris</h3>
            <table>
              <tbody>
                <tr><td style={{ width: 120 }} className="muted">Demande</td><td>{fb.request ?? '—'}</td></tr>
                <tr><td className="muted">Problème</td><td>{fb.problem ?? '—'}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3>Message d’origine</h3>
          <div className="panel">
            <div className="muted" style={{ marginBottom: 8 }}>
              {m?.sender_name ?? 'Expéditeur inconnu'} · {m?.channel}
              {m && ` · ${new Date(m.received_at).toLocaleString('fr-FR')}`}
            </div>
            {m?.subject && <p><b>{m.subject}</b></p>}
            <blockquote>{m?.body}</blockquote>
          </div>
        </div>
      </div>
    </>
  );
}
