-- =====================================================================
-- Vues pour l'agent 2 (évaluation). À coller dans Supabase > SQL Editor > Run
-- =====================================================================

-- Les preuves d'une feature : chaque feedback rattaché, avec son client et son canal
create or replace view v_feature_evidence as
select
  fb.feature_id,
  fb.request,
  fb.problem,
  fb.severity,
  fb.sentiment,
  c.name    as customer_name,
  c.plan    as customer_plan,
  c.arr_eur as customer_arr,
  m.channel,
  m.received_at
from feedbacks fb
join messages m on m.id = fb.message_id
left join customers c on c.id = fb.customer_id
where fb.status = 'rattache';

-- Règles actives pour la priorisation
create or replace view v_rules_priorisation as
select text from rules where status = 'active' and applies_to in ('tous', 'priorisation');
