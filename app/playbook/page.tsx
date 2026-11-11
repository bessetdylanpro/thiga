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
  const capacity = settings.team_capacity ?? { points_per_sprint: 20 };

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
        <form action={saveSetting} className="row">
          <input type="hidden" name="key" value="team_capacity" />
          <b style={{ minWidth: 200 }}>Capacité de l’équipe</b>
          <input name="points_per_sprint" type="number" defaultValue={capacity.points_per_sprint} style={{ width: 70 }} /> points / sprint
          <button>Enregistrer</button>
        </form>
        <div className="row"><b style={{ minWidth: 200 }}>Poids du scoring</b><span className="muted">Formule RICE standard pour l’instant (réglage à venir).</span></div>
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

      <h2>Specs de référence du PO</h2>
      <div className="panel">
        <p className="muted">Les agents s’en inspirent pour le format des stories et l’estimation relative de la complexité.</p>
        <table>
          <thead><tr><th>Story</th><th>Points</th><th>Critères</th></tr></thead>
          <tbody>
            {((refs ?? []) as Story[]).map((s) => (
              <tr key={s.id}><td>{s.title}</td><td>{s.story_points}</td><td>{s.acceptance_criteria.length}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
