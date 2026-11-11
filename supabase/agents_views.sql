-- =====================================================================
-- Vues pour les agents n8n : la base prépare le contexte de chaque agent,
-- pour que n8n n'ait qu'une lecture simple à faire.
-- À coller dans Supabase > SQL Editor > Run (après schema.sql)
-- =====================================================================

-- Message + infos client (utilisé par le tri et l'analyste)
create or replace view v_messages as
select m.*, c.name as customer_name, c.plan as customer_plan, c.arr_eur as customer_arr
from messages m
left join customers c on c.id = m.customer_id;

-- Features ouvertes, avec le nom du thème (les cibles possibles d'un rattachement)
create or replace view v_open_features as
select f.id, f.title, f.problem, t.name as theme, f.stage
from features f
left join themes t on t.id = f.theme_id
where f.stage <> 'refuse';

-- Thèmes actifs (liste fermée)
create or replace view v_active_themes as
select name, description from themes where status = 'actif';

-- Règles actives pour l'analyse
create or replace view v_rules_analyse as
select text from rules where status = 'active' and applies_to in ('tous', 'analyse', 'tri');

-- Les 15 dernières décisions du PO sur des feedbacks : la mémoire de l'agent
create or replace view v_recent_feedback_decisions as
select
  d.created_at,
  d.action,
  d.reason,
  fb.request,
  sf.title as suggested_feature,
  ff.title as chosen_feature
from decisions d
join feedbacks fb on fb.id = d.object_id
left join features sf on sf.id = (d.agent_suggestion->>'feature_id')::uuid
left join features ff on ff.id = (d.final_value->>'feature_id')::uuid
where d.object_type = 'feedback'
order by d.created_at desc
limit 15;
