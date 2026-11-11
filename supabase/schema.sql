-- =====================================================================
-- Hub PO — schéma Supabase (v1)
-- À coller dans Supabase > SQL Editor > Run
-- =====================================================================

-- 1. CLIENTS : qui nous parle (sert au Reach et à l'Impact du score)
create table customers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,                         -- "Acme"
  plan        text check (plan in ('free','pro','enterprise')),
  segment     text,                                   -- "PME", "ETI"…
  arr_eur     integer default 0,                      -- revenu annuel du client
  created_at  timestamptz default now()
);

-- 2. MESSAGES : tout ce qui arrive, brut (email, ticket, Slack…)
--    Colonne "Reçus" du pipeline.
create table messages (
  id            uuid primary key default gen_random_uuid(),
  channel       text not null check (channel in ('email','ticket','slack','nps','app_store','autre')),
  sender_name   text,
  sender_email  text,
  customer_id   uuid references customers(id),
  subject       text,
  body          text not null,
  received_at   timestamptz default now(),
  status        text not null default 'recu'
                check (status in ('recu','en_analyse','traite','hors_sujet')),
  triage_category text check (triage_category in ('feedback','bug','support','commercial','spam','autre')),
  triage_reason text,                                 -- pourquoi l'agent de tri l'a classé ainsi
  created_at    timestamptz default now()
);

-- 3. THEMES : liste fermée, gérée dans le Playbook
--    Les agents choisissent dans cette liste. Ils peuvent proposer un
--    nouveau thème (status 'propose'), que le PO valide ou non.
create table themes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,                   -- "Reporting et exports"
  description text,                                   -- aide l'agent à bien classer
  status      text not null default 'actif' check (status in ('actif','propose','archive')),
  created_at  timestamptz default now()
);

-- 3 bis. FEATURES : les cartes du pipeline (opportunités du backlog)
create table features (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,                        -- "Export PDF des rapports"
  problem       text,                                 -- le besoin sous-jacent
  theme_id      uuid references themes(id),           -- un thème de la liste (sert aux tendances)
  stage         text not null default 'a_prioriser'
                check (stage in ('a_prioriser','priorise','story_a_relire','pret_pour_dev','refuse')),
  moscow        text check (moscow in ('must','should','could','wont')),
  -- éléments du score
  reach         integer default 0,                    -- nb de clients distincts (calculé par le hub)
  impact        numeric,                              -- évalué par l'agent (ex. 0.5 à 3)
  confidence    numeric,                              -- 0 à 1, calculé par le hub
  effort        numeric,                              -- évalué par l'agent (ex. en semaines)
  rice_score    numeric,                              -- calculé par le hub
  justification text,                                 -- explication de l'agent
  impact_po     numeric,                              -- impact corrigé par le PO (prime sur l'agent)
  effort_po     numeric,                              -- effort corrigé par le PO (prime sur l'agent)
  po_notes      text,                                 -- bloc-notes du PO
  -- suivi des nouveaux feedbacks
  new_feedbacks integer default 0,                    -- badge "+N nouveaux"
  needs_review  boolean default false,                -- badge "à revoir"
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- 4. FEEDBACKS : ce que l'agent extrait de chaque message
--    Un message peut donner plusieurs feedbacks. Colonne "À trier".
create table feedbacks (
  id              uuid primary key default gen_random_uuid(),
  message_id      uuid not null references messages(id) on delete cascade,
  customer_id     uuid references customers(id),
  request         text,                               -- ce que le client demande
  problem         text,                               -- le problème derrière la demande
  sentiment       text check (sentiment in ('positif','neutre','negatif')),
  severity        integer check (severity between 1 and 3),
  missing_info    text,                               -- rempli si l'agent de complétude juge qu'il manque des infos
  -- suggestion de l'agent
  suggested_action     text check (suggested_action in ('rattacher','creer','demander_infos','ecarter')),
  suggested_feature_id uuid references features(id),
  suggestion_confidence numeric,                      -- 0 à 1 (ex. 0.92)
  suggestion_reason    text,
  -- décision finale
  status          text not null default 'a_trier'
                  check (status in ('a_trier','rattache','infos_demandees','ecarte')),
  feature_id      uuid references features(id),       -- la feature à laquelle il est rattaché
  created_at      timestamptz default now()
);

-- 5. STORIES : user stories générées… et specs importées du PO (exemples)
create table stories (
  id                  uuid primary key default gen_random_uuid(),
  feature_id          uuid references features(id) on delete cascade,  -- vide pour une spec importée
  is_reference        boolean default false,          -- true = spec importée du PO, sert d'exemple aux agents
  title               text,
  as_a                text,                           -- "En tant que…"
  i_want              text,                           -- "je veux…"
  so_that             text,                           -- "afin de…"
  acceptance_criteria jsonb default '[]',             -- [{ "given": "", "when": "", "then": "" }]
  story_points        integer check (story_points in (1,2,3,5,8,13)),
  complexity_reason   text,
  status              text not null default 'brouillon'
                      check (status in ('brouillon','validee')),
  created_at          timestamptz default now()
);

-- 6. DECISIONS : chaque choix du PO = la mémoire des agents
create table decisions (
  id            uuid primary key default gen_random_uuid(),
  object_type   text not null check (object_type in ('feedback','feature','story')),
  object_id     uuid not null,
  action        text not null,                        -- rattacher, creer, ecarter, accepter, refuser, modifier, valider…
  agent_suggestion jsonb,                             -- ce que l'agent avait proposé
  final_value   jsonb,                                -- ce que le PO a finalement choisi
  reason        text,                                 -- la raison donnée par le PO
  decided_by    text default 'po' check (decided_by in ('po','regle')),
  created_at    timestamptz default now()
);

-- 7. SETTINGS : réglages du Playbook (poids du score, capacité, modes des agents…)
create table settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz default now()
);

-- 8. RULES : consignes du PO + règles apprises
create table rules (
  id          uuid primary key default gen_random_uuid(),
  text        text not null,                          -- "Ne jamais prioriser une demande d'un seul client sans validation"
  source      text not null check (source in ('po','apprise')),
  status      text not null default 'active' check (status in ('active','proposee','desactivee')),
  applies_to  text default 'tous',                    -- tri, analyse, priorisation, redaction, tous
  created_at  timestamptz default now()
);

-- Thèmes de départ (SaaS de gestion de projet)
insert into themes (name, description) values
  ('Vues et tableaux',        'Kanban, Gantt, calendrier, listes, filtres, affichage des projets'),
  ('Reporting et exports',    'Tableaux de bord, rapports, exports PDF/Excel, statistiques'),
  ('Notifications',           'Alertes, emails, rappels, notifications push'),
  ('Performance et fiabilité','Lenteurs, chargements, plantages, disponibilité'),
  ('Collaboration',           'Commentaires, mentions, partage, invités, travail en équipe'),
  ('Intégrations',            'Slack, Google, Outlook, Jira, API, imports de données'),
  ('Application mobile',      'Usage sur smartphone et tablette'),
  ('Droits et administration','Rôles, permissions, SSO, sécurité, gestion des utilisateurs'),
  ('Prise en main',           'Onboarding, ergonomie, clarté de l''interface, aide'),
  ('Offres et facturation',   'Prix, plans, factures, limites des offres');

-- Réglages par défaut du Playbook
insert into settings (key, value) values
  ('scoring_weights',   '{"reach": 1, "impact": 1, "confidence": 1, "effort": 1}'),
  ('team_capacity',     '{"points_per_sprint": 20}'),
  ('mode_rattachement', '{"mode": "validation", "auto_threshold": 0.9}'),
  ('mode_redaction',    '{"mode": "validation", "only_for": ["must","should"]}');

-- Sécurité : RLS activé, aucun accès public.
-- Le hub lit et écrit côté serveur avec la clé "service_role" ; n8n aussi.
alter table customers enable row level security;
alter table themes    enable row level security;
alter table messages  enable row level security;
alter table features  enable row level security;
alter table feedbacks enable row level security;
alter table stories   enable row level security;
alter table decisions enable row level security;
alter table settings  enable row level security;
alter table rules     enable row level security;
