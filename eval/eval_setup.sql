-- =====================================================================
-- ÉVALUATION DE L'AGENT D'ANALYSE — préparation
-- 1. Crée la table de vérité terrain (eval_expected) pour 20 messages choisis
-- 2. Ajoute une copie de ces 20 messages dans « Reçus », marquée [EVAL Mxxx]
-- À lancer APRÈS reset_demo.sql. Ensuite : bouton « Analyser » dans le hub,
-- puis eval_results.sql. Pour nettoyer : relancer reset_demo.sql.
-- =====================================================================

drop table if exists eval_expected;
create table eval_expected (ref text primary key, category text, is_signal boolean, expected_features text[], missing_info boolean);
alter table eval_expected enable row level security;

insert into eval_expected values ('M001', 'feedback', true, array['Paramétrage des notifications']::text[], false);
insert into eval_expected values ('M006', 'support', false, array[]::text[], false);
insert into eval_expected values ('M012', 'feedback', true, array['Paramétrage des notifications','Filtres avancés et vues sauvegardées']::text[], false);
insert into eval_expected values ('M013', 'support', false, array[]::text[], true);
insert into eval_expected values ('M018', 'feedback', true, array['Synchronisation avec les calendriers externes']::text[], false);
insert into eval_expected values ('M019', 'feedback', true, array['Export d''audit signé et certifié']::text[], false);
insert into eval_expected values ('M020', 'bug', false, array[]::text[], false);
insert into eval_expected values ('M025', 'bug', true, array['Optimisation des performances des tableaux']::text[], false);
insert into eval_expected values ('M032', 'bug', true, array['Optimisation des performances des tableaux']::text[], true);
insert into eval_expected values ('M036', 'bug', false, array[]::text[], false);
insert into eval_expected values ('M046', 'feedback', true, array['Rapports personnalisables et exports avancés']::text[], false);
insert into eval_expected values ('M051', 'feedback', true, array['Amélioration de l''expérience mobile']::text[], false);
insert into eval_expected values ('M055', 'feedback', true, array['Pièces jointes dans les commentaires']::text[], false);
insert into eval_expected values ('M058', 'autre', false, array[]::text[], false);
insert into eval_expected values ('M073', 'feedback', true, array['Duplication de tableaux']::text[], false);
insert into eval_expected values ('M076', 'feedback', true, array['Gestion avancée des rôles et permissions']::text[], false);
insert into eval_expected values ('M077', 'spam', false, array[]::text[], false);
insert into eval_expected values ('M078', 'feedback', true, array['Filtres avancés et vues sauvegardées','Rapports personnalisables et exports avancés','Paramétrage des notifications']::text[], false);
insert into eval_expected values ('M079', 'commercial', false, array[]::text[], false);
insert into eval_expected values ('M080', 'support', false, array[]::text[], true);

insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Élodie Vincent [EVAL M001]', 'elodie.vincent@exemple.fr', (select id from customers where name='Groupe Althéa'), 'Trop de notifications depuis notre arrivée', 'Bonjour, depuis quelques semaines je reçois énormément de mails Taskflow. Chaque commentaire, chaque déplacement de tâche, chaque petite modification déclenche quelque chose. Est-ce qu''on pourrait choisir ce qu''on reçoit ? Je voudrais garder les notifications importantes, notamment les assignations et les échéances, mais couper le reste. Merci !', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('ticket', 'Antoine Blanc [EVAL M006]', 'antoine.blanc@exemple.fr', (select id from customers where name='Maison Épure'), 'Question sur la récupération de mon compte', 'Bonjour, j''ai oublié mon mot de passe et je ne parviens plus à me connecter. Pouvez-vous m''aider à récupérer mon accès ?', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Marine Chevalier [EVAL M012]', 'marine.chevalier@exemple.fr', (select id from customers where name='Groupe Nébula'), 'Notifications et organisation des vues', 'Bonjour,

Deux remarques de nos équipes :
1. Elles souhaitent choisir les notifications qu''elles reçoivent, notamment ne plus être averties des simples changements de statut.
2. Elles aimeraient enregistrer leurs filtres de tâches pour retrouver facilement leurs vues quotidiennes.

Ces deux sujets reviennent régulièrement dans nos réunions internes.

Cordialement.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('ticket', 'Maxime André [EVAL M013]', 'maxime.andre@exemple.fr', (select id from customers where name='Les Créatifs Associés'), 'Problème de synchronisation', 'Bonjour, ma synchronisation ne marche plus. J''ai essayé plusieurs fois, rien à faire.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Inès Lambert [EVAL M018]', 'ines.lambert@exemple.fr', (select id from customers where name='Conseil Orbe'), 'Synchronisation calendrier', 'Bonjour,

Nous utilisons quotidiennement un calendrier externe pour organiser les rendez-vous et les échéances. Il serait très utile que les dates des tâches Taskflow puissent apparaître automatiquement dans notre calendrier, sans devoir les recopier.

Une synchronisation avec Google Calendar ou Outlook serait idéale.

Bonne journée.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Romain Pelletier [EVAL M019]', 'romain.pelletier@exemple.fr', (select id from customers where name='Finances Opaline'), 'Demande spécifique : export d''audit avec signature', 'Bonjour,

Nous devons répondre à des exigences internes de traçabilité. Nous souhaitons disposer d''un export PDF du journal d''activité, avec une signature numérique vérifiable, un horodatage certifié et une empreinte cryptographique pour chaque événement.

Cette fonctionnalité est essentielle à notre processus de validation documentaire. Nous sommes prêts à échanger sur les modalités techniques.

Cordialement.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('ticket', 'Baptiste Colin [EVAL M020]', 'baptiste.colin@exemple.fr', (select id from customers where name='Studio Kéron'), 'Erreur lors de la modification d''une tâche', 'Depuis ce matin, quand je change le responsable d''une tâche, la page se recharge mais l''ancien responsable reste affiché. Si je reviens sur la tâche après quelques minutes, la modification n''a pas été enregistrée. J''ai testé sur Chrome et Safari.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Manon Lefèvre [EVAL M025]', 'manon.lefevre@exemple.fr', (select id from customers where name='Logistique Boréal'), 'Depuis la dernière mise à jour, les tableaux sont lents', 'Bonjour,

Depuis la mise à jour du 12 octobre, nos tableaux mettent beaucoup plus de temps à s''ouvrir. Certains prennent presque 15 secondes alors qu''avant c''était instantané. Nous avons plusieurs centaines de tâches par projet. Cela devient pénalisant pour les équipes.

Pouvez-vous regarder ?', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('ticket', 'Thomas Garnier [EVAL M032]', 'thomas.garnier@exemple.fr', (select id from customers where name='Pixel & Co'), 'Taskflow est lent', 'C''est lent depuis la mise à jour. Chaque action prend un temps fou. Il faut faire quelque chose.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('ticket', 'Nicolas Faure [EVAL M036]', 'nicolas.faure@exemple.fr', (select id from customers where name='Studio Cobalt'), 'L''application mobile plante à l''ouverture', 'Bonjour, depuis la dernière mise à jour de l''application iOS, elle se ferme toute seule au lancement. J''ai redémarré mon téléphone et réinstallé l''application, le problème persiste. iPhone récent, dernière version d''iOS.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Chloé Giraud [EVAL M046]', 'chloe.giraud@exemple.fr', (select id from customers where name='Réseau Kanso'), 'Export Excel des tâches filtrées', 'Bonjour,

Nous aimerions pouvoir exporter nos tâches au format Excel en conservant les filtres appliqués. Aujourd''hui nous exportons tout puis nous devons refaire le tri dans Excel. Ce serait un vrai gain de temps pour nos responsables.

Merci.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('app_store', 'Utilisateur Taskflow [EVAL M051]', 'mobile-feedback@exemple.fr', null, null, 'L''appli est pas mal mais on ne peut toujours pas modifier facilement les dates des tâches. Obligé d''ouvrir le navigateur, dommage.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Hugo Fontaine [EVAL M055]', 'hugo.fontaine@exemple.fr', (select id from customers where name='Éditions Sillage'), 'Ajouter des pièces jointes aux commentaires', 'Bonjour,

Nous échangeons beaucoup dans les commentaires des tâches. Il serait très utile de pouvoir joindre directement un fichier ou une image à un commentaire, plutôt que de devoir déposer un lien vers un espace de stockage externe.

Est-ce envisageable ?', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('slack', 'Maxime Renaud [EVAL M058]', 'maxime.renaud@exemple.fr', null, null, 'Le support confirme une baisse des tickets liés aux notifications depuis septembre. Le sujet reste présent mais on reçoit beaucoup moins de réclamations depuis les derniers échanges avec les clients.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Julie Morel [EVAL M073]', 'julie.morel@exemple.fr', (select id from customers where name='Bureau Lumen'), 'Pouvoir dupliquer un tableau', 'Bonjour,

Nous utilisons régulièrement les mêmes structures de tableaux pour différents clients. Nous aimerions pouvoir dupliquer un tableau complet avec ses colonnes et ses paramètres, sans devoir tout reconstruire à chaque fois.

Merci.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Laura Millet [EVAL M076]', 'laura.millet@exemple.fr', (select id from customers where name='Mutuelle Solstice'), 'Plus de contrôle sur les accès externes', 'Bonjour,

Nous aimerions pouvoir inviter des utilisateurs externes avec des droits limités à certains projets uniquement. Aujourd''hui, nous devons créer des comptes avec des permissions trop larges ou renoncer à leur donner accès.

Il faudrait pouvoir définir précisément les projets visibles pour chaque profil externe.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Service communication [EVAL M077]', 'newsletter@exemple.fr', null, 'La newsletter Taskflow de novembre', 'Découvrez nos nouveautés du mois : astuces pour organiser vos projets, conseils de productivité et témoignage client. Retrouvez notre guide gratuit sur le travail collaboratif.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Chloé Giraud [EVAL M078]', 'chloe.giraud@exemple.fr', (select id from customers where name='Réseau Kanso'), 'Plusieurs demandes de notre équipe', 'Bonjour,

Nous avons trois besoins qui reviennent :
- Pouvoir enregistrer les filtres utilisés chaque semaine.
- Exporter uniquement les colonnes utiles au format Excel.
- Recevoir une notification lorsqu''une tâche dont nous sommes responsables arrive à échéance.

Merci de prendre ces sujets en compte.', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('email', 'Service commercial partenaire [EVAL M079]', 'offres@exemple.fr', null, 'Proposition de partenariat', 'Bonjour, nous accompagnons les éditeurs SaaS dans leur stratégie d''acquisition et souhaitons vous proposer un échange de 30 minutes pour vous présenter nos services. Seriez-vous disponible cette semaine ?', now(), 'recu');
insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at, status) values ('ticket', 'Maxime André [EVAL M080]', 'maxime.andre@exemple.fr', (select id from customers where name='Les Créatifs Associés'), 'Ça ne fonctionne pas', 'Bonjour, depuis quelques jours ça ne fonctionne plus correctement. C''est assez pénible pour notre équipe. Pouvez-vous regarder ?', now(), 'recu');
