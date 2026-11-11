// Écran 3 — Tendances : nombre de feedbacks par thème et par semaine
import { db } from '@/lib/supabase';
import { getThemes } from '@/lib/data';

export const dynamic = 'force-dynamic';

const WEEKS = 8;

function mondayOf(d: Date) {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = (x.getUTCDay() + 6) % 7;
  x.setUTCDate(x.getUTCDate() - day);
  return x.toISOString().slice(0, 10);
}

export default async function TrendsPage() {
  const [{ data: fbsRaw }, { data: featuresRaw }, { data: messagesRaw }, themes] = await Promise.all([
    db().from('feedbacks').select('feature_id,message_id').eq('status', 'rattache'),
    db().from('features').select('id,theme_id'),
    db().from('messages').select('id,received_at'),
    getThemes(),
  ]);
  const fbs = (fbsRaw ?? []) as { feature_id: string; message_id: string }[];
  const features = (featuresRaw ?? []) as { id: string; theme_id: string | null }[];
  const messages = (messagesRaw ?? []) as { id: string; received_at: string }[];

  // Semaines : les 8 dernières, à partir du message le plus récent
  const dates = messages.map((m) => new Date(m.received_at).getTime());
  const last = new Date(dates.length ? Math.max(...dates) : Date.now());
  const weeks: string[] = [];
  for (let i = WEEKS - 1; i >= 0; i--) weeks.push(mondayOf(new Date(last.getTime() - i * 7 * 86400000)));

  const themeOf = new Map(features.map((f) => [f.id, f.theme_id]));
  const dateOf = new Map(messages.map((m) => [m.id, m.received_at]));
  const grid = new Map<string, number[]>();
  for (const fb of fbs ?? []) {
    const theme = themeOf.get(fb.feature_id) ?? 'sans-theme';
    const date = dateOf.get(fb.message_id);
    if (!date) continue;
    const w = weeks.indexOf(mondayOf(new Date(date)));
    if (w < 0) continue;
    if (!grid.has(theme)) grid.set(theme, Array(WEEKS).fill(0));
    grid.get(theme)![w]++;
  }

  const rows = themes
    .map((t) => ({ name: t.name, counts: grid.get(t.id) ?? Array(WEEKS).fill(0) }))
    .filter((r) => r.counts.some((c) => c > 0));
  const max = Math.max(1, ...rows.flatMap((r) => r.counts));
  const trend = (c: number[]) => {
    const recent = c.slice(-3).reduce((a, b) => a + b, 0);
    const before = c.slice(-6, -3).reduce((a, b) => a + b, 0);
    if (recent > before) return { label: '↑ en hausse', cls: 'bad' };
    if (recent < before) return { label: '↓ en baisse', cls: 'ok' };
    return { label: '→ stable', cls: '' };
  };

  return (
    <>
      <h1>Tendances</h1>
      <p className="muted">Feedbacks rattachés, par thème et par semaine (date de réception du message). Tendance : 3 dernières semaines contre les 3 précédentes.</p>
      {rows.length === 0 ? (
        <p className="muted">Pas encore de feedback rattaché : lance l’analyse depuis le pipeline.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Thème</th>
              {weeks.map((w) => <th key={w}>{new Date(w).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}</th>)}
              <th>Total</th><th>Tendance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const t = trend(r.counts);
              return (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  {r.counts.map((c, i) => (
                    <td key={i} style={{ background: c ? `rgba(59, 91, 219, ${0.1 + (0.5 * c) / max})` : undefined }}>{c || ''}</td>
                  ))}
                  <td><b>{r.counts.reduce((a, b) => a + b, 0)}</b></td>
                  <td><span className={`badge ${t.cls}`}>{t.label}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
