// Écran 2 — Playbook : la mémoire et les réglages des agents, éditables par le PO
import { db } from '@/lib/supabase';
import { getThemes, Story } from '@/lib/data';
import { saveSetting, addRule, setRuleStatus, addTheme, setThemeStatus } from '../actions';

export const dynamic = 'force-dynamic';

type Rule = { id: string; text: string; source: string; status: string; applies_to: string };

export default async function PlaybookPage() {
  const [{ data: settingsRows }, { data: rules }, themes, { data: refs }] = await Promise.all([
    db().from('settings').select('*'),
    db().from('rules').select('*').order('created_at', { ascending: false }),
    getThemes(),
    db().from('stories').select('*').eq('is_reference', true),
  ]);
  const settings = Object.fromEntries(((settingsRows ?? []) as { key: string; value: any }[]).map((r) => [r.key, r.value]));
  const rattachement = settings.mode_rattachement ?? { mode: 'validation', auto_threshold: 0.9 };
  const redaction = settings.mode_redaction ?? { mode: 'validation', only_for: ['must', 'should'] };

  return (
    <>
      <h1>Playbook</h1>
      <p className="muted">Ce que les agents lisent avant chaque travail. Le PO règle des paramètres métier, jamais des prompts.</p>

      <h2>Modes des agents</h2>
      <div className="panel">
        <form action={saveSetting} className="row">
          <input type="hidden" name="key" value="mode_rattachement" />
          <b style={{ minWidth: 200 }}>Rattachement des feedbacks</b>
          <select name="mode" defaultValue={rattachement.mode}>
            <option value="validation">Toujours valider</option>
            <option value="auto">Automatique si l’agent est sûr</option>
          </select>
          seuil
          <input name="auto_threshold" type="number" step="0.05" min="0.5" max="1" defaultValue={rattachement.auto_threshold} style={{ width: 70 }} />
          <button>Enregistrer</button>
        </form>
        <form action={saveSetting} className="row">
          <input type="hidden" name="key" value="mode_redaction" />
          <b style={{ minWidth: 200 }}>Rédaction des stories</b>
          <select name="mode" defaultValue={redaction.mode}>
            <option value="validation">Sur demande du PO</option>
            <option value="auto">Automatique après priorisation</option>
          </select>
          pour
          {['must', 'should', 'could'].map((m) => (
            <label key={m}><input type="checkbox" name="only_for" value={m} defaultChecked={redaction.only_for?.includes(m)} /> {m}</label>
          ))}
          <button>Enregistrer</button>
        </form>
      </div>

      <h2>Consignes et règles apprises</h2>
      <div className="panel">
        <form action={addRule} className="row">
          <input name="text" placeholder="Ex. : ne jamais prioriser une demande d’un seul client sans validation" style={{ flex: 1, minWidth: 320 }} />
          <select name="applies_to" defaultValue="tous">
            <option value="tous">Tous les agents</option>
            <option value="tri">Tri</option>
            <option value="analyse">Analyse</option>
            <option value="priorisation">Priorisation</option>
            <option value="redaction">Rédaction</option>
          </select>
          <button className="primary">Ajouter</button>
        </form>
        <table style={{ marginTop: 10 }}>
          <thead><tr><th>Règle</th><th>Origine</th><th>Agent</th><th>Statut</th><th /></tr></thead>
          <tbody>
            {((rules ?? []) as Rule[]).map((r) => (
              <tr key={r.id}>
                <td>{r.text}</td>
                <td>{r.source === 'apprise' ? <span className="badge warn">apprise</span> : 'PO'}</td>
                <td>{r.applies_to}</td>
                <td>{r.status}</td>
                <td>
                  <form action={setRuleStatus} className="row" style={{ marginTop: 0 }}>
                    <input type="hidden" name="id" value={r.id} />
                    {r.status !== 'active' && <button name="status" value="active">Activer</button>}
                    {r.status !== 'desactivee' && <button name="status" value="desactivee">Désactiver</button>}
                  </form>
                </td>
              </tr>
            ))}
            {!rules?.length && <tr><td colSpan={5} className="muted">Aucune règle pour l’instant.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2>Thèmes</h2>
      <div className="panel">
        <table>
          <thead><tr><th>Thème</th><th>Description (aide l’agent à classer)</th><th>Statut</th><th /></tr></thead>
          <tbody>
            {themes.map((t) => (
              <tr key={t.id}>
                <td>{t.name}</td>
                <td className="muted">{t.description}</td>
                <td>{t.status === 'propose' ? <span className="badge warn">proposé par l’agent</span> : t.status}</td>
                <td>
                  <form action={setThemeStatus} className="row" style={{ marginTop: 0 }}>
                    <input type="hidden" name="id" value={t.id} />
                    {t.status !== 'actif' && <button name="status" value="actif">Activer</button>}
                    {t.status !== 'archive' && <button name="status" value="archive">Archiver</button>}
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <form action={addTheme} className="row" style={{ marginTop: 10 }}>
          <input name="name" placeholder="Nouveau thème" />
          <input name="description" placeholder="Description" style={{ flex: 1 }} />
          <button>Ajouter</button>
        </form>
      </div>

      <div className="toolbar" style={{ marginTop: 32, marginBottom: 10 }}>
        <h2 style={{ margin: 0 }}>Stories de référence du PO</h2>
        <span className="spacer" />
        <button type="button" disabled title="Bientôt : importer des specs existantes (CSV, Markdown, Notion, Jira) pour que les agents s’en inspirent.">
          Importer des stories <span className="badge soon">Bientôt</span>
        </button>
      </div>
      <div className="panel">
        <p className="muted" style={{ fontSize: 13 }}>
          Des user stories déjà écrites et estimées par le PO. L’agent rédacteur s’en sert de modèle :
          il reprend leur format et leur niveau de détail, et estime les points d’une nouvelle story <b>par comparaison</b>
          (« plus simple que l’export, à 8 points »). Ici, elles sont importées avec le jeu de données ;
          dans un vrai projet, le PO importerait ses propres specs.
        </p>
        {((refs ?? []) as Story[]).map((s) => (
          <details key={s.id} style={{ borderTop: '1px solid var(--line)', padding: '8px 0' }}>
            <summary style={{ marginTop: 0, fontSize: 13, color: 'var(--text)' }}>
              <b style={{ fontWeight: 500 }}>{s.title}</b>
            </summary>
            <p style={{ marginTop: 8 }}><b>{s.as_a}</b>, {s.i_want}, {s.so_that}</p>
            <ul style={{ margin: '0 0 6px', paddingLeft: 18 }}>
              {s.acceptance_criteria.map((c, i) => <li key={i} className="muted" style={{ fontSize: 13 }}><b>Étant donné</b> {c.given}, <b>quand</b> {c.when}, <b>alors</b> {c.then}</li>)}
            </ul>
            <p className="muted">{s.complexity_reason}</p>
          </details>
        ))}
      </div>
    </>
  );
}
