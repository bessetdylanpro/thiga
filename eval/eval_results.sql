-- =====================================================================
-- ÉVALUATION DE L'AGENT D'ANALYSE — résultats
-- À lancer quand l'analyse des 20 messages [EVAL] est terminée.
-- Deux résultats : le détail message par message, puis le résumé.
-- =====================================================================

-- Détail par message
with got as (
  select
    substring(m.sender_name from '\[EVAL (M\d+)\]') as ref,
    m.triage_category,
    m.status,
    coalesce(array_agg(f.title) filter (where f.title is not null), '{}') as suggested_features,
    count(fb.id) as nb_feedbacks,
    bool_or(fb.suggested_action = 'demander_infos' or fb.missing_info is not null) as flagged_missing
  from messages m
  left join feedbacks fb on fb.message_id = m.id
  left join features f on f.id = fb.suggested_feature_id
  where m.sender_name like '%[EVAL M%'
  group by m.id
)
select
  e.ref,
  e.category as categorie_attendue,
  g.triage_category as categorie_agent,
  (e.category = g.triage_category) as categorie_ok,
  (e.is_signal = (g.status = 'traite')) as signal_ok,
  e.expected_features as features_attendues,
  g.suggested_features as features_suggerees,
  (e.expected_features <@ g.suggested_features) as rattachement_ok,
  e.missing_info as vague_attendu,
  coalesce(g.flagged_missing, false) as vague_detecte
from eval_expected e
left join got g on g.ref = e.ref
order by e.ref;

-- Résumé
with got as (
  select
    substring(m.sender_name from '\[EVAL (M\d+)\]') as ref,
    m.triage_category, m.status,
    coalesce(array_agg(f.title) filter (where f.title is not null), '{}') as suggested_features,
    bool_or(fb.suggested_action = 'demander_infos' or fb.missing_info is not null) as flagged_missing
  from messages m
  left join feedbacks fb on fb.message_id = m.id
  left join features f on f.id = fb.suggested_feature_id
  where m.sender_name like '%[EVAL M%'
  group by m.id
), j as (
  select e.*, g.triage_category, g.status, g.suggested_features, coalesce(g.flagged_missing, false) as flagged
  from eval_expected e left join got g on g.ref = e.ref
), feats as (
  select j.ref, x.feat, x.feat = any(j.suggested_features) as ok
  from j, unnest(j.expected_features) as x(feat)
)
select 'Messages analysés' as mesure, (select count(*) from j where status in ('traite','hors_sujet'))::text || ' / ' || (select count(*) from j) as resultat
union all
select 'Tri : bonne catégorie', round(100.0 * avg((category = triage_category)::int))::text || ' %' from j
union all
select 'Tri : bon choix pipeline oui/non', round(100.0 * avg((is_signal = (status = 'traite'))::int))::text || ' %' from j
union all
select 'Rattachement : bonne feature suggérée', round(100.0 * avg(ok::int))::text || ' % (' || count(*) filter (where ok) || ' / ' || count(*) || ' demandes)' from feats
union all
select 'Messages vagues détectés (parmi les signaux produit)', count(*) filter (where missing_info and is_signal and flagged)::text || ' / ' || count(*) filter (where missing_info and is_signal) from j
union all
select 'Fausses alertes « vague »', count(*) filter (where not missing_info and flagged and is_signal)::text || ' / ' || count(*) filter (where not missing_info and is_signal) from j;
