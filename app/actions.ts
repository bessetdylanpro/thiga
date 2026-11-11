'use server';
// Toutes les actions du PO. Chaque décision est enregistrée dans la table
// "decisions" : c'est la mémoire que les agents relisent avant de travailler.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase';
import { callN8n } from '@/lib/n8n';
import { DEMO_MESSAGES } from '@/lib/demo';
import { attach, logDecision, recomputeFeature } from '@/lib/pipeline';

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === 'string' && v.trim() ? v.trim() : null;
};

// Depuis la fiche d'un feedback, on revient au pipeline après l'action.
const done = (fd: FormData) => {
  revalidatePath('/');
  if (str(fd, 'back')) redirect('/');
};

// ---------- Colonne "À trier" ----------

export async function attachFeedback(fd: FormData) {
  const feedbackId = str(fd, 'feedback_id');
  const featureId = str(fd, 'feature_id');
  if (!feedbackId || !featureId) return;
  await attach(feedbackId, featureId, 'po');
  done(fd);
}

export async function createFeatureFromFeedback(fd: FormData) {
  const feedbackId = str(fd, 'feedback_id')!;
  const title = str(fd, 'title');
  if (!title) return;
  const { data: fb } = await db().from('feedbacks').select('*').eq('id', feedbackId).single();
  const { data: feature } = await db().from('features')
    .insert({ title, problem: fb?.problem ?? fb?.request, theme_id: str(fd, 'theme_id'), stage: 'a_prioriser' })
    .select().single();
  if (!feature) return;
  await db().from('feedbacks').update({ status: 'rattache', feature_id: feature.id }).eq('id', feedbackId);
  await logDecision({
    object_type: 'feedback', object_id: feedbackId, action: 'creer',
    agent_suggestion: { action: fb?.suggested_action, feature_id: fb?.suggested_feature_id },
    final_value: { feature_id: feature.id, title },
  });
  await recomputeFeature(feature.id, false);
  await callN8n('evaluate', { feature_id: feature.id });
  done(fd);
}

export async function discardFeedback(fd: FormData) {
  const feedbackId = str(fd, 'feedback_id')!;
  await db().from('feedbacks').update({ status: 'ecarte' }).eq('id', feedbackId);
  await logDecision({ object_type: 'feedback', object_id: feedbackId, action: 'ecarter', reason: str(fd, 'reason') });
  done(fd);
}

// ---------- Features ----------

export async function acceptFeature(fd: FormData) {
  const id = str(fd, 'feature_id')!;
  const moscow = str(fd, 'moscow') ?? 'should';
  await db().from('features').update({ stage: 'priorise', moscow, needs_review: false, new_feedbacks: 0 }).eq('id', id);
  await logDecision({ object_type: 'feature', object_id: id, action: 'accepter', final_value: { moscow }, reason: str(fd, 'reason') });
  revalidatePath('/');
  revalidatePath(`/feature/${id}`);
}

export async function refuseFeature(fd: FormData) {
  const id = str(fd, 'feature_id')!;
  await db().from('features').update({ stage: 'refuse', moscow: 'wont' }).eq('id', id);
  await logDecision({ object_type: 'feature', object_id: id, action: 'refuser', reason: str(fd, 'reason') });
  revalidatePath('/');
  redirect('/');
}

export async function markReviewed(fd: FormData) {
  const id = str(fd, 'feature_id')!;
  const moscow = str(fd, 'moscow');
  await db().from('features').update({ needs_review: false, new_feedbacks: 0, ...(moscow ? { moscow } : {}) }).eq('id', id);
  await logDecision({ object_type: 'feature', object_id: id, action: 'revoir', final_value: { moscow }, reason: str(fd, 'reason') });
  revalidatePath('/');
  revalidatePath(`/feature/${id}`);
}

// Le PO corrige l'impact et/ou l'effort : sa valeur prime sur celle de l'agent, même après une réévaluation.
export async function overrideScore(fd: FormData) {
  const id = str(fd, 'feature_id')!;
  const num = (k: string) => { const v = str(fd, k); return v === null ? null : Number(v.replace(',', '.')); };
  const impact_po = num('impact_po');
  const effort_po = num('effort_po');
  const { data: f } = await db().from('features').select('impact,effort').eq('id', id).single();
  await db().from('features').update({ impact_po, effort_po }).eq('id', id);
  await logDecision({
    object_type: 'feature', object_id: id, action: 'ajuster_score',
    agent_suggestion: { impact: f?.impact, effort: f?.effort },
    final_value: { impact: impact_po, effort: effort_po },
    reason: str(fd, 'reason'),
  });
  await recomputeFeature(id, false);
  revalidatePath('/');
  revalidatePath(`/feature/${id}`);
}

export async function saveNotes(fd: FormData) {
  const id = str(fd, 'feature_id')!;
  await db().from('features').update({ po_notes: str(fd, 'po_notes') }).eq('id', id);
  revalidatePath(`/feature/${id}`);
}

export async function requestEvaluation(fd: FormData) {
  await callN8n('evaluate', { feature_id: str(fd, 'feature_id') });
  revalidatePath(`/feature/${str(fd, 'feature_id')}`);
}

export async function requestStory(fd: FormData) {
  const id = str(fd, 'feature_id')!;
  await callN8n('write_story', { feature_id: id });
  await logDecision({ object_type: 'feature', object_id: id, action: 'demander_story' });
  revalidatePath(`/feature/${id}`);
}

export async function validateStory(fd: FormData) {
  const storyId = str(fd, 'story_id')!;
  const featureId = str(fd, 'feature_id')!;
  await db().from('stories').update({ status: 'validee' }).eq('id', storyId);
  await db().from('features').update({ stage: 'pret_pour_dev' }).eq('id', featureId);
  await logDecision({ object_type: 'story', object_id: storyId, action: 'valider' });
  revalidatePath('/');
  revalidatePath(`/feature/${featureId}`);
}

export async function rejectStory(fd: FormData) {
  const storyId = str(fd, 'story_id')!;
  const featureId = str(fd, 'feature_id')!;
  const reason = str(fd, 'reason');
  await logDecision({ object_type: 'story', object_id: storyId, action: 'corriger', reason });
  await db().from('stories').delete().eq('id', storyId);
  await db().from('features').update({ stage: 'priorise' }).eq('id', featureId);
  await callN8n('write_story', { feature_id: featureId, feedback_from_po: reason });
  revalidatePath('/');
  revalidatePath(`/feature/${featureId}`);
}

// ---------- Démo et analyse ----------

export async function analyzeInbox() {
  const { data } = await db().from('messages').select('id').eq('status', 'recu');
  const ids = ((data ?? []) as { id: string }[]).map((m) => m.id);
  if (!ids.length) return;
  const sent = await callN8n('analyze', { message_ids: ids });
  if (sent) await db().from('messages').update({ status: 'en_analyse' }).in('id', ids);
  revalidatePath('/');
}

export async function simulateDemo(fd: FormData) {
  const demo = DEMO_MESSAGES.find((d) => d.ref === str(fd, 'ref'));
  if (!demo) return;
  const { data: customer } = await db().from('customers').select('id').eq('name', demo.customer_name).maybeSingle();
  const { data: msg } = await db().from('messages').insert({
    channel: demo.channel, sender_name: demo.sender_name, sender_email: demo.sender_email,
    customer_id: customer?.id ?? null, subject: demo.subject, body: demo.body,
  }).select('id').single();
  if (msg) {
    const sent = await callN8n('analyze', { message_ids: [msg.id] });
    if (sent) await db().from('messages').update({ status: 'en_analyse' }).eq('id', msg.id);
  }
  revalidatePath('/');
}

// ---------- Playbook ----------

export async function saveSetting(fd: FormData) {
  const key = str(fd, 'key')!;
  const value: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) {
    if (k === 'key' || k.startsWith('$')) continue;
    const s = String(v);
    value[k] = s !== '' && !isNaN(Number(s)) ? Number(s) : s;
  }
  // cases à cocher multiples (ex. only_for)
  const multi = fd.getAll('only_for');
  if (multi.length) value.only_for = multi.map(String);
  await db().from('settings').upsert({ key, value, updated_at: new Date().toISOString() });
  revalidatePath('/playbook');
}

export async function addRule(fd: FormData) {
  const text = str(fd, 'text');
  if (!text) return;
  await db().from('rules').insert({ text, source: 'po', status: 'active', applies_to: str(fd, 'applies_to') ?? 'tous' });
  revalidatePath('/playbook');
}

export async function setRuleStatus(fd: FormData) {
  await db().from('rules').update({ status: str(fd, 'status') }).eq('id', str(fd, 'id'));
  revalidatePath('/playbook');
}

export async function addTheme(fd: FormData) {
  const name = str(fd, 'name');
  if (!name) return;
  await db().from('themes').insert({ name, description: str(fd, 'description'), status: 'actif' });
  revalidatePath('/playbook');
}

export async function setThemeStatus(fd: FormData) {
  await db().from('themes').update({ status: str(fd, 'status') }).eq('id', str(fd, 'id'));
  revalidatePath('/playbook');
}
