-- =====================================================================
-- Vues pour l'assistant du PO (agent n8n). À coller dans Supabase > SQL Editor > Run
-- =====================================================================

-- Le backlog complet, avec le score RICE calculé exactement comme dans le hub
-- (lib/scoring.ts) et la tendance : feedbacks des 3 dernières semaines contre les 3 précédentes.
create or replace view v_backlog as
with fb as (
  select f.feature_id, f.customer_id, m.received_at
  from feedbacks f
  join messages m on m.id = f.message_id
  where f.status = 'rattache'
),
lastd as (select max(received_at) as d from messages),
agg as (
  select
    feature_id,
    count(*) as n,
    count(distinct customer_id) + count(*) filter (where customer_id is null) as reach,
    count(*) filter (where received_at > (select d from lastd) - interval '21 days') as recent_3w,
    count(*) filter (where received_at <= (select d from lastd) - interval '21 days'
                       and received_at > (select d from lastd) - interval '42 days') as previous_3w
  from fb group by feature_id
),
arr as (
  select x.feature_id, sum(c.arr_eur) as arr
  from (select distinct feature_id, customer_id from fb where customer_id is not null) x
  join customers c on c.id = x.customer_id
  group by x.feature_id
),
base as (
  select
    f.id, f.title, t.name as theme, f.stage, f.moscow, f.problem, f.justification,
    coalesce(a.n, 0) as feedbacks,
    coalesce(a.reach, 0) as reach,
    coalesce(arr.arr, 0) as arr_concerne,
    coalesce(f.impact_po, f.impact, 1) as impact,
    case when coalesce(f.effort_po, f.effort) > 0 then coalesce(f.effort_po, f.effort) else 1 end as effort,
    (f.impact is not null or f.impact_po is not null) as evaluee,
    case when coalesce(a.n, 0) = 0 then 0 else least(1, round(0.4 + 0.1 * a.n, 2)) end as confiance,
    coalesce(a.recent_3w, 0) as feedbacks_3_dernieres_semaines,
    coalesce(a.previous_3w, 0) as feedbacks_3_semaines_precedentes
  from features f
  left join themes t on t.id = f.theme_id
  left join agg a on a.feature_id = f.id
  left join arr on arr.feature_id = f.id
)
select *, round(reach * impact * confiance / effort, 1) as rice
from base
order by rice desc;

-- Les preuves avec le titre de la feature (pour chercher par feature ou par client)
create or replace view v_evidence_full as
select
  e.*,
  f.title as feature_title
from v_feature_evidence e
join features f on f.id = e.feature_id;

-- Les 50 dernières décisions du PO, lisibles
create or replace view v_po_decisions as
select
  d.created_at,
  d.object_type,
  d.action,
  d.reason,
  d.decided_by,
  coalesce(f1.title, f2.title, f3.title) as feature,
  fb.request as feedback
from decisions d
left join features f1 on d.object_type = 'feature' and f1.id = d.object_id
left join feedbacks fb on d.object_type = 'feedback' and fb.id = d.object_id
left join features f2 on f2.id = fb.feature_id
left join stories s on d.object_type = 'story' and s.id = d.object_id
left join features f3 on f3.id = s.feature_id
order by d.created_at desc
limit 50;
