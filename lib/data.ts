// Lecture des données pour les écrans. Une fonction par besoin, rien de caché.
import { db } from './supabase';
import { computeScore, Score } from './scoring';

export type Theme = { id: string; name: string; description: string | null; status: string };
export type Customer = { id: string; name: string; plan: string | null; arr_eur: number };
export type Message = {
  id: string; channel: string; sender_name: string | null; customer_id: string | null;
  subject: string | null; body: string; received_at: string; status: string;
  triage_category: string | null; triage_reason: string | null;
};
export type Feedback = {
  id: string; message_id: string; customer_id: string | null; request: string | null;
  problem: string | null; sentiment: string | null; severity: number | null; missing_info: string | null;
  suggested_action: string | null; suggested_feature_id: string | null;
  suggestion_confidence: number | null; suggestion_reason: string | null;
  status: string; feature_id: string | null; created_at: string;
};
export type Feature = {
  id: string; title: string; problem: string | null; theme_id: string | null; stage: string;
  moscow: string | null; impact: number | null; effort: number | null; justification: string | null;
  impact_po: number | null; effort_po: number | null; po_notes: string | null;
  rice_score: number | null; new_feedbacks: number; needs_review: boolean; updated_at: string;
};
export type Story = {
  id: string; feature_id: string | null; is_reference: boolean; title: string | null;
  as_a: string | null; i_want: string | null; so_that: string | null;
  acceptance_criteria: { given: string; when: string; then: string }[];
  story_points: number | null; complexity_reason: string | null; status: string;
};

export type FeatureCard = Feature & { theme: string | null; score: Score };

async function all<T>(query: PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getThemes() {
  return all<Theme>(db().from('themes').select('*').order('name'));
}

export async function getCustomers() {
  return all<Customer>(db().from('customers').select('id,name,plan,arr_eur'));
}

// Toutes les features avec leur score calculé à partir des feedbacks rattachés.
export async function getFeatureCards(): Promise<FeatureCard[]> {
  const [features, themes, attached] = await Promise.all([
    all<Feature>(db().from('features').select('*')),
    getThemes(),
    all<{ feature_id: string; customer_id: string | null }>(
      db().from('feedbacks').select('feature_id,customer_id').eq('status', 'rattache'),
    ),
  ]);
  const themeName = new Map(themes.map((t) => [t.id, t.name]));
  return features
    .map((f) => ({
      ...f,
      theme: f.theme_id ? themeName.get(f.theme_id) ?? null : null,
      score: computeScore({
        customerIds: attached.filter((a) => a.feature_id === f.id).map((a) => a.customer_id),
        impact: f.impact_po ?? f.impact,
        effort: f.effort_po ?? f.effort,
      }),
    }))
    .sort((a, b) => b.score.rice - a.score.rice);
}

export async function getPipeline() {
  const [incoming, toSort, features, customers, counts] = await Promise.all([
    all<Message>(
      db().from('messages').select('*').in('status', ['recu', 'en_analyse']).order('received_at', { ascending: false }),
    ),
    all<Feedback>(db().from('feedbacks').select('*').eq('status', 'a_trier').order('created_at')),
    getFeatureCards(),
    getCustomers(),
    Promise.all([
      db().from('messages').select('id', { count: 'exact', head: true }).eq('status', 'hors_sujet'),
      db().from('feedbacks').select('id', { count: 'exact', head: true }).eq('status', 'ecarte'),
      db().from('feedbacks').select('id,request').eq('status', 'infos_demandees').order('created_at', { ascending: false }),
    ]),
  ]);
  const messageIds = toSort.map((f) => f.message_id);
  const messages = messageIds.length
    ? await all<Message>(db().from('messages').select('*').in('id', messageIds))
    : [];
  return {
    incoming,
    toSort: toSort.map((f) => ({ ...f, message: messages.find((m) => m.id === f.message_id) ?? null })),
    features,
    customers,
    offTopic: counts[0].count ?? 0,
    discarded: counts[1].count ?? 0,
    waiting: ((counts[2].data ?? []) as { id: string; request: string | null }[]),
  };
}

export async function getFeatureDetail(id: string) {
  const cards = await getFeatureCards();
  const feature = cards.find((f) => f.id === id);
  if (!feature) return null;
  const [feedbacks, stories, customers, decisions] = await Promise.all([
    all<Feedback>(db().from('feedbacks').select('*').eq('feature_id', id).eq('status', 'rattache')),
    all<Story>(db().from('stories').select('*').eq('feature_id', id).order('created_at', { ascending: false })),
    getCustomers(),
    all<{ action: string; reason: string | null; created_at: string; decided_by: string }>(
      db().from('decisions').select('action,reason,created_at,decided_by').eq('object_id', id).order('created_at', { ascending: false }),
    ),
  ]);
  const messages = feedbacks.length
    ? await all<Message>(db().from('messages').select('*').in('id', feedbacks.map((f) => f.message_id)))
    : [];
  const evidence = feedbacks
    .map((f) => ({
      ...f,
      message: messages.find((m) => m.id === f.message_id) ?? null,
      customer: customers.find((c) => c.id === f.customer_id) ?? null,
    }))
    .sort((a, b) => (b.message?.received_at ?? '').localeCompare(a.message?.received_at ?? ''));
  const clientIds = new Set(evidence.map((e) => e.customer?.id).filter(Boolean));
  const arr = customers.filter((c) => clientIds.has(c.id)).reduce((s, c) => s + c.arr_eur, 0);
  return { feature, evidence, story: stories[0] ?? null, arr, decisions, others: cards.filter((c) => c.id !== id) };
}

// Fiche d'un feedback (colonne « À trier ») : le message complet, l'extraction et la suggestion de l'agent.
export async function getFeedbackDetail(id: string) {
  const { data: fb } = await db().from('feedbacks').select('*').eq('id', id).maybeSingle();
  if (!fb) return null;
  const feedback = fb as Feedback;
  const [{ data: msg }, features, customers, themes] = await Promise.all([
    db().from('messages').select('*').eq('id', feedback.message_id).maybeSingle(),
    getFeatureCards(),
    getCustomers(),
    getThemes(),
  ]);
  return {
    feedback,
    message: (msg ?? null) as Message | null,
    customer: customers.find((c) => c.id === feedback.customer_id) ?? null,
    suggested: features.find((f) => f.id === feedback.suggested_feature_id) ?? null,
    features: features.filter((f) => f.stage !== 'refuse'),
    themes: themes.filter((t) => t.status === 'actif'),
  };
}
