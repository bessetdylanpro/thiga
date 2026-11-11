// Écran 1 bis — Fiche d'une feature : preuves, score, décision, story
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AutoRefresh from '@/components/AutoRefresh';
import SubmitButton from '@/components/SubmitButton';
import { getFeatureDetail } from '@/lib/data';
import { suggestMoscow } from '@/lib/scoring';
import { n8nConfigured } from '@/lib/n8n';
import {
  acceptFeature, refuseFeature, markReviewed, requestEvaluation, requestStory, validateStory, rejectStory,
  overrideScore, saveNotes,
} from '../../actions';

const IMPACTS = [
  { v: 3, label: '3 · massif' }, { v: 2, label: '2 · fort' }, { v: 1, label: '1 · moyen' },
  { v: 0.5, label: '0,5 · faible' }, { v: 0.25, label: '0,25 · minime' },
];

// D'où vient la valeur affichée : le PO, l'agent, ou la valeur par défaut
function source(po: number | null, agent: number | null, unit = '') {
  if (po !== null) return <span className="badge ok">ajusté par le PO{agent !== null ? ` · agent : ${agent}${unit}` : ''}</span>;
  if (agent !== null) return <span className="muted">évalué par l’agent</span>;
  return <span className="muted">par défaut, en attente de l’agent</span>;
}

export const dynamic = 'force-dynamic';

const STAGE_LABEL: Record<string, string> = {
  a_prioriser: 'À prioriser', priorise: 'Priorisé', story_a_relire: 'Story à relire',
  pret_pour_dev: 'Prêt pour dev', refuse: 'Refusé',
};

function MoscowSelect({ defaultValue }: { defaultValue?: string | null }) {
  return (
    <select name="moscow" defaultValue={defaultValue ?? 'should'}>
      <option value="must">Must</option>
      <option value="should">Should</option>
      <option value="could">Could</option>
    </select>
  );
}

export default async function FeaturePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await getFeatureDetail(id);
  if (!d) notFound();
  const { feature: f, evidence, story, arr, decisions } = d;
  const s = f.score;
  const clients = new Set(evidence.map((e) => e.customer?.id).filter(Boolean)).size;
  // Rang de cette feature parmi les features ouvertes, pour la suggestion MoSCoW
  const open = [f, ...d.others].filter((x) => x.stage !== 'refuse').sort((a, b) => b.score.rice - a.score.rice);
  const rank = open.findIndex((x) => x.id === f.id) + 1;
  const suggested = suggestMoscow(rank, open.length);

  return (
    <>
      <AutoRefresh seconds={5} />
      <p><Link href="/" className="back">← Pipeline</Link></p>
      <h1>{f.title}</h1>
      <div className="meta">
        <span className="badge">{STAGE_LABEL[f.stage]}</span>
        {f.theme && <span className="badge">{f.theme}</span>}
        {f.moscow && <span className={`badge ${f.moscow}`}>{f.moscow === 'wont' ? "Won't" : f.moscow.charAt(0).toUpperCase() + f.moscow.slice(1)}</span>}
      </div>
      {f.problem && <p className="muted" style={{ fontSize: 14, maxWidth: 820, marginTop: 8 }}>{f.problem}</p>}
      {f.needs_review && <div className="notice">Le score a fortement augmenté depuis la dernière décision : à revoir.</div>}

      <div className="stats">
        <div className="stat"><span>Score RICE</span><b>{s.rice}</b></div>
        <div className="stat"><span>Feedbacks</span><b>{s.feedbacks}</b></div>
        <div className="stat"><span>Clients identifiés</span><b>{clients}</b></div>
        <div className="stat"><span>ARR concerné</span><b>{arr.toLocaleString('fr-FR')} €</b></div>
      </div>

      <div className="grid2">
        <div>
          <div className="panel">
            <h3>Détail du score</h3>
            <table>
              <tbody>
                <tr><td>Reach</td><td>{s.reach}</td><td className="muted">clients distincts (calculé)</td></tr>
                <tr><td>Impact</td><td>{s.impact}</td><td>{source(f.impact_po, f.impact)}</td></tr>
                <tr><td>Confiance</td><td>{Math.round(s.confidence * 100)} %</td><td className="muted">selon le nombre de preuves (calculé)</td></tr>
                <tr><td>Effort</td><td>{s.effort} sem.</td><td>{source(f.effort_po, f.effort, ' sem.')}</td></tr>
                <tr><td><b>RICE</b></td><td><b>{s.rice}</b></td><td className="muted">Reach × Impact × Confiance ÷ Effort</td></tr>
              </tbody>
            </table>
            <details style={{ marginTop: 8 }}>
              <summary>Ajuster l’impact ou l’effort</summary>
              <p className="muted" style={{ marginTop: 6 }}>Ta valeur remplace celle de l’agent, même après une réévaluation. Laisse vide pour revenir à l’agent.</p>
              <form action={overrideScore} className="row">
                <input type="hidden" name="feature_id" value={f.id} />
                <select name="impact_po" defaultValue={f.impact_po ?? ''}>
                  <option value="">Impact : agent</option>
                  {IMPACTS.map((i) => <option key={i.v} value={i.v}>Impact {i.label}</option>)}
                </select>
                <input name="effort_po" type="number" step="0.5" min="0.5" placeholder="Effort (sem.)" defaultValue={f.effort_po ?? ''} style={{ width: 120 }} />
                <input name="reason" placeholder="Pourquoi ? (optionnel)" style={{ minWidth: 200 }} />
                <button>Enregistrer</button>
              </form>
            </details>
          </div>

          <div className="panel">
            <h3>Notes du PO</h3>
            <form action={saveNotes}>
              <input type="hidden" name="feature_id" value={f.id} />
              <textarea name="po_notes" defaultValue={f.po_notes ?? ''} rows={4} placeholder="Tes notes : contexte, échanges avec l’équipe, engagements clients…" style={{ width: '100%', resize: 'vertical', fontSize: 13 }} />
              <div className="row"><SubmitButton pendingLabel="Enregistrement…">Enregistrer les notes</SubmitButton></div>
            </form>
          </div>

          <div className="panel">
            <h3>Justification de l’agent</h3>
            <p>{f.justification ?? <span className="muted">Pas encore évaluée.</span>}</p>
            <form action={requestEvaluation}>
              <input type="hidden" name="feature_id" value={f.id} />
              <SubmitButton pendingLabel="Envoi à l’agent…">{f.justification ? 'Réévaluer' : 'Lancer l’évaluation'}</SubmitButton>
              {!n8nConfigured('evaluate') && <p className="notice" style={{ marginTop: 8 }}>Webhook d’évaluation non configuré : ajoute N8N_WEBHOOK_EVALUATE dans Vercel puis redéploie.</p>}
            </form>
          </div>

          <div className="panel">
            <h3>Décision</h3>
            {f.stage === 'a_prioriser' && (
              <>
                <p className="muted">
                  Suggestion : <b>{suggested.charAt(0).toUpperCase() + suggested.slice(1)}</b> ({rank}<sup>e</sup> score RICE sur {open.length} features ouvertes)
                </p>
                <form action={acceptFeature} className="row">
                  <input type="hidden" name="feature_id" value={f.id} />
                  <MoscowSelect defaultValue={suggested} />
                  <input name="reason" placeholder="Raison (optionnel)" />
                  <button className="primary">Accepter</button>
                </form>
                <form action={refuseFeature} className="row">
                  <input type="hidden" name="feature_id" value={f.id} />
                  <input name="reason" placeholder="Raison du refus" required />
                  <button>Refuser</button>
                </form>
              </>
            )}
            {f.needs_review && (
              <form action={markReviewed} className="row">
                <input type="hidden" name="feature_id" value={f.id} />
                <MoscowSelect defaultValue={f.moscow} />
                <input name="reason" placeholder="Raison (optionnel)" />
                <button className="primary">Marquer comme revue</button>
              </form>
            )}
            {f.stage === 'priorise' && (
              <form action={requestStory} className="row">
                <input type="hidden" name="feature_id" value={f.id} />
                <SubmitButton className="primary" pendingLabel="Envoi à l’agent…">Générer la user story</SubmitButton>
              </form>
            )}
            {f.stage === 'refuse' && <p className="muted">Feature refusée.</p>}
            {f.stage === 'pret_pour_dev' && <p className="muted">Prête pour le dev (export Linear / Jira : voir Intégrations).</p>}
          </div>

          {story && (
            <div className="panel">
              <h3>User story {story.status === 'validee' ? '(validée)' : '(à relire)'}</h3>
              <p><b>{story.as_a}</b>, {story.i_want}, {story.so_that}</p>
              <ul>
                {story.acceptance_criteria.map((c, i) => (
                  <li key={i}><b>Étant donné</b> {c.given}, <b>quand</b> {c.when}, <b>alors</b> {c.then}</li>
                ))}
              </ul>
              <p className="muted">{story.story_points} points · {story.complexity_reason}</p>
              {story.status !== 'validee' && (
                <>
                  <form action={validateStory} className="row">
                    <input type="hidden" name="story_id" value={story.id} />
                    <input type="hidden" name="feature_id" value={f.id} />
                    <button className="primary">Valider</button>
                  </form>
                  <form action={rejectStory} className="row">
                    <input type="hidden" name="story_id" value={story.id} />
                    <input type="hidden" name="feature_id" value={f.id} />
                    <input name="reason" placeholder="Ce qu’il faut corriger" required style={{ minWidth: 260 }} />
                    <button>Régénérer</button>
                  </form>
                </>
              )}
            </div>
          )}

          {decisions.length > 0 && (
            <div className="panel">
              <h3>Historique des décisions</h3>
              {decisions.map((x, i) => (
                <div key={i} className="muted">
                  {new Date(x.created_at).toLocaleString('fr-FR')} · {x.action}{x.reason ? ` · « ${x.reason} »` : ''}
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3>Preuves ({evidence.length})</h3>
          {evidence.length === 0 && <p className="muted">Aucun feedback rattaché pour l’instant.</p>}
          {evidence.map((e) => (
            <div key={e.id} className="panel">
              <div>{e.request}</div>
              <div className="muted">
                {e.message?.channel} · {e.customer ? `${e.customer.name} (${e.customer.plan}, ${e.customer.arr_eur.toLocaleString('fr-FR')} €)` : 'client inconnu'}
                {e.message && ` · ${new Date(e.message.received_at).toLocaleDateString('fr-FR')}`}
              </div>
              <details>
                <summary>Message d’origine</summary>
                <blockquote>{e.message?.body}</blockquote>
              </details>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
