// Lancer avec : npm test   (Node 22.6+ ; Node 23.6+ sans option)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeReach, computeConfidence, computeScore, needsReview } from '../lib/scoring.ts';

test('reach : un client qui écrit 5 fois compte pour 1', () => {
  assert.equal(computeReach(['a', 'a', 'a', 'a', 'a']), 1);
});

test('reach : clients distincts + feedbacks anonymes', () => {
  assert.equal(computeReach(['a', 'b', null, 'a', null]), 4);
});

test('confiance : 0 sans preuve, plafonnée à 1', () => {
  assert.equal(computeConfidence(0), 0);
  assert.equal(computeConfidence(1), 0.5);
  assert.equal(computeConfidence(3), 0.7);
  assert.equal(computeConfidence(20), 1);
});

test('RICE : formule standard', () => {
  // reach 4, impact 2, confiance 0.9 (5 feedbacks), effort 2 -> 4*2*0.9/2 = 3.6
  const s = computeScore({ customerIds: ['a', 'b', 'c', 'd', 'a'], impact: 2, effort: 2 });
  assert.equal(s.reach, 4);
  assert.equal(s.confidence, 0.9);
  assert.equal(s.rice, 3.6);
});

test('RICE : valeurs par défaut si l’agent n’a pas encore évalué', () => {
  const s = computeScore({ customerIds: ['a'], impact: null, effort: null });
  assert.equal(s.impact, 1);
  assert.equal(s.effort, 1);
  assert.equal(s.rice, 0.5);
});

test('biais "client bruyant" : 8 messages de 2 clients < 6 messages de 6 clients', () => {
  const bruyant = computeScore({ customerIds: ['x', 'x', 'x', 'x', 'y', 'y', 'y', 'y'], impact: 2, effort: 2 });
  const large = computeScore({ customerIds: ['a', 'b', 'c', 'd', 'e', 'f'], impact: 2, effort: 2 });
  assert.ok(large.rice > bruyant.rice);
});

test('à revoir : seulement si le score monte d’au moins 20 %', () => {
  assert.equal(needsReview(10, 11.9), false);
  assert.equal(needsReview(10, 12), true);
  assert.equal(needsReview(null, 50), false);
});

test('MoSCoW suggéré selon le rang', async () => {
  const { suggestMoscow } = await import('../lib/scoring.ts');
  assert.equal(suggestMoscow(1, 16), 'must');
  assert.equal(suggestMoscow(4, 16), 'must');
  assert.equal(suggestMoscow(5, 16), 'should');
  assert.equal(suggestMoscow(9, 16), 'should');
  assert.equal(suggestMoscow(10, 16), 'could');
});
