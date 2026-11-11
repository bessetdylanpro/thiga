// Calcul du score RICE — en code pur, sans IA, pour qu'il soit fiable et testable.
// Les agents n8n fournissent seulement les évaluations qualitatives (impact, effort).
// Le hub calcule tout le reste à partir des données.

export type ScoreInput = {
  customerIds: (string | null)[]; // un élément par feedback rattaché
  impact: number | null;          // 0.25 à 3, donné par l'agent d'évaluation
  effort: number | null;          // en semaines, donné par l'agent d'évaluation
};

export type Score = {
  feedbacks: number;
  reach: number;
  impact: number;
  confidence: number;
  effort: number;
  rice: number;
};

// Reach : nombre de clients distincts concernés.
// Un feedback sans client identifié (avis store, note interne) compte pour 1.
export function computeReach(customerIds: (string | null)[]): number {
  const known = new Set(customerIds.filter((id): id is string => !!id));
  const anonymous = customerIds.filter((id) => !id).length;
  return known.size + anonymous;
}

// Confiance : plus il y a de preuves, plus on est sûr. 0 feedback = 0.
// 1 feedback = 0.5, puis +0.1 par feedback, plafonné à 1.
export function computeConfidence(feedbackCount: number): number {
  if (feedbackCount <= 0) return 0;
  return Math.min(1, Math.round((0.4 + 0.1 * feedbackCount) * 100) / 100);
}

// RICE = (Reach × Impact × Confiance) / Effort
// Valeurs par défaut tant que l'agent n'a pas évalué : impact 1, effort 1.
export function computeScore(input: ScoreInput): Score {
  const feedbacks = input.customerIds.length;
  const reach = computeReach(input.customerIds);
  const impact = input.impact ?? 1;
  const effort = input.effort && input.effort > 0 ? input.effort : 1;
  const confidence = computeConfidence(feedbacks);
  const rice = Math.round(((reach * impact * confidence) / effort) * 10) / 10;
  return { feedbacks, reach, impact, confidence, effort, rice };
}

// Suggestion MoSCoW à partir du classement RICE parmi les features ouvertes.
// Le premier quart est proposé en Must, jusqu'à 60 % en Should, le reste en Could.
// Ce n'est qu'une suggestion : le PO choisit.
export function suggestMoscow(rank: number, total: number): 'must' | 'should' | 'could' {
  if (total <= 0) return 'should';
  const p = rank / total; // rank commence à 1
  if (p <= 0.25) return 'must';
  if (p <= 0.6) return 'should';
  return 'could';
}

// Une feature déjà priorisée passe "à revoir" si son score monte d'au moins 20 %.
export const REVIEW_THRESHOLD = 0.2;
export function needsReview(oldRice: number | null, newRice: number): boolean {
  if (!oldRice || oldRice <= 0) return false;
  return (newRice - oldRice) / oldRice >= REVIEW_THRESHOLD;
}
