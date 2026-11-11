// Logique partagée entre les actions du PO (boutons du hub) et l'API appelée par n8n.
import { db } from './supabase';
import { computeScore, needsReview } from './scoring';

export async function logDecision(d: {
  object_type: 'feedback' | 'feature' | 'story'; object_id: string; action: string;
  agent_suggestion?: unknown; final_value?: unknown; reason?: string | null; decided_by?: 'po' | 'regle';
}) {
  await db().from('decisions').insert({ decided_by: 'po', ...d });
}

// Recalcule le score d'une feature et gère les badges "+N nouveaux" / "à revoir".
export async function recomputeFeature(featureId: string, newFeedback: boolean) {
  const { data: f } = await db().from('features').select('*').eq('id', featureId).single();
  if (!f) return;
  const { data: fbs } = await db().from('feedbacks').select('customer_id').eq('feature_id', featureId).eq('status', 'rattache');
  const s = computeScore({
    customerIds: ((fbs ?? []) as { customer_id: string | null }[]).map((x) => x.customer_id),
    impact: f.impact_po ?? f.impact,
    effort: f.effort_po ?? f.effort,
  });
  const alreadyPrioritized = f.stage !== 'a_prioriser' && f.stage !== 'refuse';
  await db().from('features').update({
    reach: s.reach,
    confidence: s.confidence,
    rice_score: s.rice,
    new_feedbacks: newFeedback && alreadyPrioritized ? f.new_feedbacks + 1 : f.new_feedbacks,
    needs_review: f.needs_review || (newFeedback && alreadyPrioritized && needsReview(f.rice_score, s.rice)),
    updated_at: new Date().toISOString(),
  }).eq('id', featureId);
}

// Rattache un feedback à une feature : par le PO (bouton) ou par une règle du Playbook (n8n).
export async function attach(feedbackId: string, featureId: string, decidedBy: 'po' | 'regle' = 'po') {
  const { data: fb } = await db().from('feedbacks').select('*').eq('id', feedbackId).single();
  if (!fb) return false;
  await db().from('feedbacks').update({ status: 'rattache', feature_id: featureId }).eq('id', feedbackId);
  await logDecision({
    object_type: 'feedback', object_id: feedbackId, action: 'rattacher', decided_by: decidedBy,
    agent_suggestion: { action: fb.suggested_action, feature_id: fb.suggested_feature_id, confidence: fb.suggestion_confidence },
    final_value: { feature_id: featureId },
  });
  await recomputeFeature(featureId, true);
  return true;
}
