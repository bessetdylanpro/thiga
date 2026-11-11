-- =====================================================================
-- Ajout : notes du PO et correction de l'impact / de l'effort par le PO.
-- À coller dans Supabase > SQL Editor > Run (une seule fois).
-- =====================================================================

alter table features add column if not exists po_notes  text;     -- bloc-notes du PO
alter table features add column if not exists impact_po numeric;  -- impact corrigé par le PO (prime sur celui de l'agent)
alter table features add column if not exists effort_po numeric;  -- effort corrigé par le PO (prime sur celui de l'agent)

-- La vue de l'assistant utilise désormais la valeur du PO quand elle existe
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
