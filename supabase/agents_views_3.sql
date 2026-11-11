-- =====================================================================
-- Vue pour l'agent 3 (rédaction). À coller dans Supabase > SQL Editor > Run
-- =====================================================================

-- Les stories de référence du PO (modèle de style + étalon de complexité)
create or replace view v_reference_stories as
select title, as_a, i_want, so_that, acceptance_criteria, story_points, complexity_reason
from stories
where is_reference = true;
