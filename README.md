# Hub PO — Taskflow 

Assistant du Product Owner : du feedback client brut à la user story prête pour le dev.

- **Hub** (ce projet) : Next.js, écrans du PO, calcul du score, enregistrement des décisions.
- **Supabase** : la base partagée (messages, feedbacks, features, stories, décisions, Playbook).
- **n8n** (en local) : les agents IA (tri, analyse, évaluation, rédaction), qui lisent et écrivent dans Supabase.

Le hub ne parle jamais directement à l'IA : il prévient n8n par webhook, n8n travaille et écrit le résultat dans Supabase, le hub relit la base toutes les 4 secondes.

## Installation (Mac)

```bash
npm install
cp .env.example .env.local   # puis remplir SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY
npm run dev                  # http://localhost:3000
npm test                     # tests du calcul de score
```

Base de données : coller `supabase/schema.sql` puis `supabase/seed.sql` dans Supabase > SQL Editor.

## Écrans

| Écran | Rôle |
|---|---|
| Pipeline | Kanban : Reçus → À trier → À prioriser → Priorisé → Story à relire → Prêt pour dev |
| Fiche feature | Preuves (verbatims), détail du score, justification, décision, story |
| Playbook | Modes des agents, consignes du PO, règles apprises, thèmes, specs de référence |
| Tendances | Feedbacks par thème et par semaine |
| Intégrations | Visuel des connecteurs prévus |

## Qui fait quoi

| Étape | Qui | Écrit dans |
|---|---|---|
| Message reçu (Gmail, démo) | n8n ingestion / bouton « Simuler » | `messages` (status `recu`) |
| Tri : est-ce un feedback ? | Agent n8n | `messages.triage_category`, `status` |
| Extraction + suggestion de rattachement | Agent n8n | `feedbacks` (status `a_trier`) |
| Rattacher / créer / demander des infos / écarter | **PO** dans le hub | `feedbacks`, `decisions` |
| Impact, effort, justification | Agent n8n | `features` |
| Score RICE | **Code du hub** (`lib/scoring.ts`) | `features.rice_score` |
| Accepter / refuser + MoSCoW | **PO** | `features`, `decisions` |
| User story + critères + points | Agent n8n | `stories`, `features.stage` |
| Valider ou faire corriger la story | **PO** | `stories`, `decisions` |

## Contrat avec n8n

### 1. `N8N_WEBHOOK_ANALYZE` — tri + analyse

Le hub envoie : `{ "message_ids": ["uuid", ...] }` (et passe ces messages en `en_analyse`).

Pour chaque message, le workflow :
1. lit le message (et son client) ;
2. **Agent de tri** → met à jour `messages` : `triage_category` (feedback, bug, support, commercial, spam, autre), `triage_reason`, et `status` = `traite` (feedback, ou bug récurrent) ou `hors_sujet` ;
3. si `traite`, **Agent analyste** → lit les features ouvertes, les thèmes actifs, les règles actives et les 10 dernières décisions sur des feedbacks, puis insère une ligne `feedbacks` par demande :
   `message_id, customer_id (celui du message), request, problem, sentiment, severity, missing_info, suggested_action (rattacher | creer | demander_infos | ecarter), suggested_feature_id, suggestion_confidence (0-1), suggestion_reason, status = 'a_trier'` ;
4. si le Playbook est en mode `auto` (`settings.mode_rattachement`) et que la confiance dépasse le seuil : appeler `POST {URL du hub}/api/attach` avec l'en-tête `x-hub-secret` et `{ "feedback_id", "feature_id" }`.

### 2. `N8N_WEBHOOK_EVALUATE` — évaluation d'une feature

Le hub envoie : `{ "feature_id": "uuid" }`.
Le workflow lit la feature, ses feedbacks rattachés, les clients concernés et les règles de priorisation, puis met à jour `features` : `impact` (0.25, 0.5, 1, 2 ou 3), `effort` (en semaines), `justification`.
Le score est recalculé par le hub, jamais par l'agent.

### 3. `N8N_WEBHOOK_WRITE_STORY` — rédaction

Le hub envoie : `{ "feature_id": "uuid", "feedback_from_po": "..." (optionnel, si le PO a demandé une correction) }`.
Le workflow lit la feature, ses preuves, les stories de référence (`stories.is_reference = true`) et les règles de rédaction, puis :
- insère une ligne `stories` : `feature_id, title, as_a, i_want, so_that, acceptance_criteria` (tableau JSON de `{given, when, then}`), `story_points` (1, 2, 3, 5, 8, 13), `complexity_reason`, `status = 'brouillon'` ;
- met `features.stage` à `story_a_relire`.

## Score

`RICE = Reach × Impact × Confiance ÷ Effort` (voir `lib/scoring.ts` et `tests/scoring.test.ts`).

- **Reach** : clients distincts (un client qui écrit 5 fois compte pour 1).
- **Confiance** : selon le nombre de preuves (0,5 pour 1 feedback, +0,1 par feedback, plafond 1).
- **Impact, Effort** : évalués par l'agent ; 1 par défaut tant qu'il n'est pas passé.
- **À revoir** : une feature déjà priorisée dont le score monte de 20 % ou plus.
