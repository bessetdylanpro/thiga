-- Données de démo Taskflow : à lancer APRÈS schema.sql
begin;

insert into customers (name, plan, segment, arr_eur) values
  ('Atelier Nova', 'free', 'TPE', 0),
  ('Pixel & Co', 'free', 'TPE', 0),
  ('Bureau Lumen', 'free', 'TPE', 0),
  ('Studio Cobalt', 'free', 'TPE', 0),
  ('Collectif Mistral', 'free', 'PME', 0),
  ('Maison Épure', 'free', 'TPE', 0),
  ('Agence Pollen', 'free', 'TPE', 0),
  ('Les Créatifs Associés', 'free', 'PME', 0),
  ('Groupe Althéa', 'pro', 'PME', 4800),
  ('Cabinet Horizon', 'pro', 'TPE', 2400),
  ('Logistique Boréal', 'pro', 'PME', 9600),
  ('Éditions Sillage', 'pro', 'PME', 7200),
  ('Conseil Orbe', 'pro', 'TPE', 3600),
  ('Bâtiment Arpège', 'pro', 'PME', 12000),
  ('Formation Déclic', 'pro', 'PME', 5400),
  ('Comptoir Véra', 'pro', 'TPE', 1800),
  ('Réseau Kanso', 'pro', 'PME', 8400),
  ('Services Altitude', 'pro', 'PME', 14400),
  ('Mutuelle Solstice', 'enterprise', 'ETI', 78000),
  ('Industries Calypso', 'enterprise', 'ETI', 112000),
  ('Groupe Nébula', 'enterprise', 'ETI', 96000),
  ('Finances Opaline', 'enterprise', 'ETI', 54000),
  ('Réseau Terranova', 'enterprise', 'ETI', 120000),
  ('Studio Kéron', 'pro', 'TPE', 3000),
  ('Agence Traverse', 'pro', 'PME', 6600);

insert into features (title, problem, theme_id, stage, moscow) values
  ('Personnalisation des vues Kanban', 'Les utilisateurs ne peuvent pas suffisamment personnaliser leurs tableaux selon leurs méthodes de travail, notamment les colonnes, les regroupements et les informations affichées.', (select id from themes where name='Vues et tableaux'), 'priorise', 'should'),
  ('Rapports personnalisables et exports avancés', 'Les responsables doivent pouvoir construire des rapports adaptés à leurs besoins et exporter des données filtrées sans retraitement manuel.', (select id from themes where name='Reporting et exports'), 'story_a_relire', 'must'),
  ('Paramétrage des notifications', 'Les utilisateurs reçoivent trop de notifications et ne peuvent pas choisir précisément les événements et canaux qui les concernent.', (select id from themes where name='Notifications'), 'pret_pour_dev', 'should'),
  ('Optimisation des performances des tableaux', 'Les tableaux volumineux peuvent présenter des temps de chargement élevés et des ralentissements lors des interactions.', (select id from themes where name='Performance et fiabilité'), 'a_prioriser', null),
  ('Commentaires et mentions dans les tâches', 'Les échanges liés aux tâches manquent de visibilité et les utilisateurs souhaitent faciliter les discussions directement dans leur contexte de travail.', (select id from themes where name='Collaboration'), 'priorise', 'should'),
  ('Synchronisation avec les calendriers externes', 'Les équipes souhaitent retrouver leurs échéances Taskflow dans leur calendrier professionnel sans ressaisie manuelle.', (select id from themes where name='Intégrations'), 'a_prioriser', null),
  ('Amélioration de l''expérience mobile', 'Certaines actions courantes sont difficiles à effectuer depuis un smartphone, notamment la modification des tâches et la navigation entre les projets.', (select id from themes where name='Application mobile'), 'a_prioriser', null),
  ('Gestion avancée des rôles et permissions', 'Les administrateurs manquent de granularité pour contrôler les accès aux projets et aux informations sensibles.', (select id from themes where name='Droits et administration'), 'priorise', 'must'),
  ('Parcours de découverte et onboarding', 'Les nouveaux utilisateurs ont du mal à comprendre les fonctionnalités principales et à configurer leur premier espace de travail.', (select id from themes where name='Prise en main'), 'story_a_relire', 'could'),
  ('Gestion centralisée de la facturation', 'Les administrateurs souhaitent retrouver les factures, les moyens de paiement et les informations d''abonnement au même endroit.', (select id from themes where name='Offres et facturation'), 'pret_pour_dev', 'must'),
  ('Filtres avancés et vues sauvegardées', 'Les utilisateurs doivent reconstruire régulièrement les mêmes filtres et ne peuvent pas facilement retrouver leurs configurations de travail.', (select id from themes where name='Vues et tableaux'), 'priorise', 'should'),
  ('Historique des modifications et audit', 'Les organisations ont besoin de retracer les changements effectués sur les tâches et les projets pour faciliter le suivi et la conformité.', (select id from themes where name='Droits et administration'), 'a_prioriser', null);

insert into stories (is_reference, title, as_a, i_want, so_that, acceptance_criteria, story_points, complexity_reason, status) values
  (true, 'Personnaliser les colonnes d''un tableau Kanban', 'En tant que chef de projet', 'je veux pouvoir renommer, ajouter et réorganiser les colonnes de mon tableau Kanban', 'afin d''adapter le suivi des tâches à notre processus métier.', '[{"given": "un utilisateur dispose des droits de modification sur un tableau", "when": "il ajoute une nouvelle colonne avec un nom valide", "then": "la colonne apparaît dans le tableau et peut recevoir des tâches"}, {"given": "un tableau contient plusieurs colonnes", "when": "l''utilisateur modifie l''ordre des colonnes", "then": "le nouvel ordre est conservé pour les prochains accès au tableau"}, {"given": "une colonne contient des tâches", "when": "l''utilisateur la renomme", "then": "le nouveau nom est affiché sans modifier les tâches associées"}, {"given": "un utilisateur ne possède que des droits de lecture", "when": "il consulte les paramètres du tableau", "then": "les actions de modification des colonnes ne sont pas accessibles"}]'::jsonb, 5, 'La fonctionnalité nécessite de gérer les droits, la persistance de la configuration et la compatibilité avec les tableaux existants.', 'validee'),
  (true, 'Configurer les notifications par événement', 'En tant que membre d''une équipe', 'je veux choisir les événements pour lesquels je souhaite recevoir une notification', 'afin de rester informé des informations importantes sans être submergé de messages.', '[{"given": "un utilisateur est connecté à son compte", "when": "il ouvre ses préférences de notification", "then": "il visualise la liste des événements configurables"}, {"given": "un utilisateur désactive les notifications liées aux commentaires", "when": "un commentaire est publié sur une tâche à laquelle il participe", "then": "il ne reçoit pas de notification pour cet événement"}, {"given": "un utilisateur modifie ses préférences", "when": "il quitte puis rouvre ses paramètres", "then": "ses choix précédents sont conservés"}]'::jsonb, 3, 'La logique métier est limitée mais nécessite de prendre en compte plusieurs types d''événements et de préserver les préférences individuelles.', 'validee'),
  (true, 'Exporter un rapport de suivi de projet', 'En tant que responsable de projet', 'je veux exporter un rapport contenant les tâches correspondant à mes filtres', 'afin de partager un état d''avancement avec des personnes qui n''utilisent pas Taskflow.', '[{"given": "un utilisateur consulte un projet contenant des tâches", "when": "il applique un ou plusieurs filtres", "then": "seules les tâches correspondant aux filtres sont prises en compte dans le rapport"}, {"given": "un utilisateur dispose de droits d''export", "when": "il demande un export au format CSV", "then": "un fichier CSV contenant les données visibles et les colonnes sélectionnées est généré"}, {"given": "aucune tâche ne correspond aux filtres sélectionnés", "when": "l''utilisateur lance un export", "then": "un message explicite indique qu''aucune donnée ne correspond à sa sélection"}, {"given": "un export contient des caractères accentués", "when": "le fichier est ouvert dans un tableur compatible", "then": "les caractères sont correctement encodés"}]'::jsonb, 8, 'Le périmètre implique la gestion des filtres, des permissions, de volumes de données variables et de la génération fiable de fichiers.', 'validee'),
  (true, 'Consulter les informations de son abonnement', 'En tant qu''administrateur de compte', 'je veux consulter le détail de mon offre et sa prochaine échéance de facturation', 'afin d''anticiper les renouvellements et de gérer mon abonnement en autonomie.', '[{"given": "un administrateur est connecté", "when": "il ouvre la page de facturation", "then": "il visualise le nom de son offre et son statut actuel"}, {"given": "un abonnement possède une prochaine échéance", "when": "l''administrateur consulte les informations de facturation", "then": "la date de prochaine échéance est affichée"}, {"given": "un utilisateur ne dispose pas des droits d''administration", "when": "il tente d''accéder à la gestion de l''abonnement", "then": "l''accès lui est refusé"}]'::jsonb, 1, 'La fonctionnalité repose principalement sur l''affichage de données d''abonnement déjà disponibles et sur une vérification simple des permissions.', 'validee');

insert into messages (channel, sender_name, sender_email, customer_id, subject, body, received_at) values
  ('email', 'Élodie Vincent', 'elodie.vincent@exemple.fr', (select id from customers where name='Groupe Althéa'), 'Trop de notifications depuis notre arrivée', 'Bonjour, depuis quelques semaines je reçois énormément de mails Taskflow. Chaque commentaire, chaque déplacement de tâche, chaque petite modification déclenche quelque chose. Est-ce qu''on pourrait choisir ce qu''on reçoit ? Je voudrais garder les notifications importantes, notamment les assignations et les échéances, mais couper le reste. Merci !', '2026-09-14T09:12:00+02:00'),
  ('ticket', 'Paul Mercier', 'paul.mercier@exemple.fr', (select id from customers where name='Cabinet Horizon'), 'Impossible de retrouver mes filtres', 'Bonjour, je dois recréer tous les matins les mêmes filtres sur mon tableau. Filtre par personne, puis par statut. Il serait vraiment pratique de pouvoir enregistrer cette configuration et la retrouver directement.', '2026-09-14T10:34:00+02:00'),
  ('email', 'Manon Lefèvre', 'manon.lefevre@exemple.fr', (select id from customers where name='Logistique Boréal'), 'Notifications beaucoup trop nombreuses', 'Bonjour l''équipe,

Nos collaborateurs commencent à se plaindre du volume de notifications. Certains finissent par tout désactiver, ce qui est dommage car ils ratent ensuite les informations importantes. Peut-on avoir une configuration individuelle pour sélectionner les notifications reçues ?

Bonne journée.', '2026-09-15T11:05:00+02:00'),
  ('slack', 'Maxime Renaud', 'maxime.renaud@exemple.fr', null, null, 'Retour démo Atelier Nova : ils demandent si on peut changer les noms des colonnes Kanban et choisir leur ordre. Ils ont un process commercial qui ne colle pas aux colonnes actuelles.', '2026-09-15T14:22:00+02:00'),
  ('nps', 'Julie Morel', 'julie.morel@exemple.fr', (select id from customers where name='Bureau Lumen'), null, 'L''outil est bien mais je reçois beaucoup trop de mails. Je ne veux pas être avertie de chaque petite modification faite par mes collègues.', '2026-09-16T08:40:00+02:00'),
  ('ticket', 'Antoine Blanc', 'antoine.blanc@exemple.fr', (select id from customers where name='Maison Épure'), 'Question sur la récupération de mon compte', 'Bonjour, j''ai oublié mon mot de passe et je ne parviens plus à me connecter. Pouvez-vous m''aider à récupérer mon accès ?', '2026-09-16T09:15:00+02:00'),
  ('email', 'Laura Millet', 'laura.millet@exemple.fr', (select id from customers where name='Mutuelle Solstice'), 'Besoin d''un historique détaillé des actions', 'Bonjour,

Dans le cadre de nos contrôles internes, nous devons pouvoir savoir qui a modifié une tâche, à quelle date et quelle était sa valeur précédente. Aujourd''hui, nous ne pouvons pas reconstituer correctement l''historique d''un projet.

Nous aimerions disposer d''un journal d''audit consultable et exportable, avec les changements effectués par chaque collaborateur.

Est-ce quelque chose de prévu ?', '2026-09-17T10:20:00+02:00'),
  ('app_store', 'Utilisateur Taskflow', 'mobile-feedback@exemple.fr', null, null, 'Application sympa mais modifier une tâche depuis mon téléphone est une galère. Je dois parfois passer par plusieurs écrans pour faire une simple modification.', '2026-09-18T17:42:00+02:00'),
  ('email', 'Lucas Bonnet', 'lucas.bonnet@exemple.fr', (select id from customers where name='Bâtiment Arpège'), 'Ajouter des permissions plus fines', 'Bonjour,

Nous avons plusieurs équipes et tous les utilisateurs ne doivent pas avoir accès aux mêmes informations. Actuellement les rôles disponibles sont trop limités. Nous aimerions pouvoir gérer les permissions à un niveau plus précis, par exemple autoriser la consultation d''un projet sans permettre sa modification.

Merci pour votre retour.', '2026-09-21T09:30:00+02:00'),
  ('ticket', 'Sarah Chevalier', 'sarah.chevalier@exemple.fr', (select id from customers where name='Agence Pollen'), 'Bug : les notifications ne s''arrêtent pas', 'Bonjour, j''ai désactivé les notifications par email dans mes paramètres hier soir mais je continue à recevoir les emails de commentaires ce matin. J''ai vérifié, le paramètre est toujours désactivé. Merci de regarder.', '2026-09-21T10:18:00+02:00'),
  ('nps', 'Thomas Garnier', 'thomas.garnier@exemple.fr', (select id from customers where name='Pixel & Co'), null, 'Je voudrais pouvoir retrouver directement mes vues enregistrées au lieu de refaire les mêmes recherches chaque fois.', '2026-09-22T13:45:00+02:00'),
  ('email', 'Marine Chevalier', 'marine.chevalier@exemple.fr', (select id from customers where name='Groupe Nébula'), 'Notifications et organisation des vues', 'Bonjour,

Deux remarques de nos équipes :
1. Elles souhaitent choisir les notifications qu''elles reçoivent, notamment ne plus être averties des simples changements de statut.
2. Elles aimeraient enregistrer leurs filtres de tâches pour retrouver facilement leurs vues quotidiennes.

Ces deux sujets reviennent régulièrement dans nos réunions internes.

Cordialement.', '2026-09-23T09:05:00+02:00'),
  ('ticket', 'Maxime André', 'maxime.andre@exemple.fr', (select id from customers where name='Les Créatifs Associés'), 'Problème de synchronisation', 'Bonjour, ma synchronisation ne marche plus. J''ai essayé plusieurs fois, rien à faire.', '2026-09-23T11:32:00+02:00'),
  ('slack', 'Claire Martin', 'claire.martin@exemple.fr', null, null, 'Retour support Cabinet Horizon : ils passent beaucoup de temps à refaire les mêmes filtres. Demande d''enregistrer une vue avec les critères et de pouvoir la partager aux collègues.', '2026-09-24T15:10:00+02:00'),
  ('email', 'Nicolas Faure', 'nicolas.faure@exemple.fr', (select id from customers where name='Studio Cobalt'), 'Suggestion : améliorer l''application mobile', 'Bonjour,

Je travaille souvent en déplacement. Il manque la possibilité de modifier rapidement les dates d''échéance et les personnes assignées depuis l''application mobile. Pour l''instant je dois sortir mon téléphone et utiliser la version navigateur, ce n''est pas très pratique.

Merci.', '2026-09-25T08:55:00+02:00'),
  ('ticket', 'Hugo Fontaine', 'hugo.fontaine@exemple.fr', (select id from customers where name='Éditions Sillage'), 'Question : importer nos utilisateurs', 'Bonjour, comment ajouter plusieurs utilisateurs en même temps à notre espace ? Nous avons une trentaine de personnes à inviter et je voudrais éviter de saisir les adresses une par une.', '2026-09-25T14:05:00+02:00'),
  ('nps', 'Emma François', 'emma.francois@exemple.fr', (select id from customers where name='Formation Déclic'), null, 'Les notifications sont vraiment trop présentes. J''ai parfois 40 mails dans la journée pour des choses qui ne me concernent pas directement. Pouvoir sélectionner les types d''alertes serait un vrai plus.', '2026-09-28T09:20:00+02:00'),
  ('email', 'Inès Lambert', 'ines.lambert@exemple.fr', (select id from customers where name='Conseil Orbe'), 'Synchronisation calendrier', 'Bonjour,

Nous utilisons quotidiennement un calendrier externe pour organiser les rendez-vous et les échéances. Il serait très utile que les dates des tâches Taskflow puissent apparaître automatiquement dans notre calendrier, sans devoir les recopier.

Une synchronisation avec Google Calendar ou Outlook serait idéale.

Bonne journée.', '2026-09-28T10:40:00+02:00'),
  ('email', 'Romain Pelletier', 'romain.pelletier@exemple.fr', (select id from customers where name='Finances Opaline'), 'Demande spécifique : export d''audit avec signature', 'Bonjour,

Nous devons répondre à des exigences internes de traçabilité. Nous souhaitons disposer d''un export PDF du journal d''activité, avec une signature numérique vérifiable, un horodatage certifié et une empreinte cryptographique pour chaque événement.

Cette fonctionnalité est essentielle à notre processus de validation documentaire. Nous sommes prêts à échanger sur les modalités techniques.

Cordialement.', '2026-09-29T11:15:00+02:00'),
  ('ticket', 'Baptiste Colin', 'baptiste.colin@exemple.fr', (select id from customers where name='Studio Kéron'), 'Erreur lors de la modification d''une tâche', 'Depuis ce matin, quand je change le responsable d''une tâche, la page se recharge mais l''ancien responsable reste affiché. Si je reviens sur la tâche après quelques minutes, la modification n''a pas été enregistrée. J''ai testé sur Chrome et Safari.', '2026-09-30T09:48:00+02:00'),
  ('slack', 'Julien Perrin', 'julien.perrin@exemple.fr', null, null, 'Démo avec Réseau Terranova : demande de pouvoir exporter un audit détaillé avec signature électronique et preuve d''intégrité des événements. À garder en tête, c''est une exigence très spécifique de leur conformité interne.', '2026-10-01T16:30:00+02:00'),
  ('email', 'Chloé Giraud', 'chloe.giraud@exemple.fr', (select id from customers where name='Réseau Kanso'), 'Pouvoir enregistrer plusieurs vues', 'Bonjour,

Nous utilisons différents tableaux selon les équipes. Chaque responsable applique des filtres différents et doit tout refaire lorsqu''il revient sur le projet. Nous aimerions enregistrer plusieurs configurations et pouvoir leur donner un nom.

Merci pour votre aide.', '2026-10-02T09:17:00+02:00'),
  ('ticket', 'Camille Roux', 'camille.roux@exemple.fr', (select id from customers where name='Collectif Mistral'), 'Comment fonctionne la facturation annuelle ?', 'Bonjour, je souhaite savoir si nous pouvons passer d''un abonnement mensuel à un abonnement annuel et comment se calcule le montant restant. Merci.', '2026-10-02T14:28:00+02:00'),
  ('email', 'Sophie Caron', 'sophie.caron@exemple.fr', (select id from customers where name='Réseau Terranova'), 'Relance concernant notre besoin d''audit', 'Bonjour,

Je reviens vers vous concernant notre demande d''export d''audit avec signature numérique et preuve cryptographique. Notre équipe conformité confirme que le besoin concerne l''ensemble des événements, y compris les changements de permissions et les suppressions.

Nous aimerions savoir si vous envisagez cette évolution.

Bien cordialement.', '2026-10-05T10:05:00+02:00'),
  ('email', 'Manon Lefèvre', 'manon.lefevre@exemple.fr', (select id from customers where name='Logistique Boréal'), 'Depuis la dernière mise à jour, les tableaux sont lents', 'Bonjour,

Depuis la mise à jour du 12 octobre, nos tableaux mettent beaucoup plus de temps à s''ouvrir. Certains prennent presque 15 secondes alors qu''avant c''était instantané. Nous avons plusieurs centaines de tâches par projet. Cela devient pénalisant pour les équipes.

Pouvez-vous regarder ?', '2026-10-13T08:42:00+02:00'),
  ('ticket', 'Paul Mercier', 'paul.mercier@exemple.fr', (select id from customers where name='Cabinet Horizon'), 'Gros ralentissements sur les tableaux', 'Depuis hier c''est devenu inutilisable. Quand je passe d''une colonne à l''autre ou que je déplace une tâche, il y a plusieurs secondes de latence. Avant la mise à jour du 12 octobre tout fonctionnait normalement. Nous avons testé sur deux ordinateurs.', '2026-10-13T09:10:00+02:00'),
  ('email', 'Élodie Vincent', 'elodie.vincent@exemple.fr', (select id from customers where name='Groupe Althéa'), 'Problème de performances depuis la release', 'Bonjour,

Nous avons remarqué une forte dégradation des performances depuis votre dernière livraison. L''ouverture des projets est beaucoup plus lente, particulièrement sur les espaces contenant plusieurs tableaux. Plusieurs collaborateurs nous ont déjà remonté le problème.

Est-ce identifié de votre côté ?', '2026-10-13T10:25:00+02:00'),
  ('ticket', 'Alexandre Girard', 'alexandre.girard@exemple.fr', (select id from customers where name='Industries Calypso'), 'Bug critique : déplacements de tâches bloqués', 'Bonjour, depuis la mise à jour d''hier, lorsque nous déplaçons une tâche vers une autre colonne, le déplacement met plusieurs secondes à s''afficher et parfois la tâche revient dans sa colonne initiale. Cela concerne plusieurs projets et plusieurs utilisateurs. Le problème est reproductible.', '2026-10-13T11:02:00+02:00'),
  ('slack', 'Claire Martin', 'claire.martin@exemple.fr', null, null, 'Urgent : depuis la release, plusieurs clients remontent des lenteurs importantes sur les Kanban. Logistique Boréal, Althéa et Horizon sont concernés. À investiguer rapidement, ça semble corrélé à la livraison du 12/10.', '2026-10-13T11:35:00+02:00'),
  ('email', 'Marine Chevalier', 'marine.chevalier@exemple.fr', (select id from customers where name='Groupe Nébula'), 'Plusieurs anomalies après la mise à jour', 'Bonjour,

Nous rencontrons plusieurs difficultés depuis la dernière livraison :
- Les tableaux sont nettement plus lents à charger.
- Les déplacements de tâches prennent parfois plusieurs secondes.
- Les notifications de commentaires arrivent parfois en double.

Ces problèmes perturbent le travail quotidien de nos équipes. Merci de nous indiquer si une correction est prévue.', '2026-10-13T14:20:00+02:00'),
  ('nps', 'Laura Millet', 'laura.millet@exemple.fr', (select id from customers where name='Mutuelle Solstice'), null, 'Très déçue par la dernière mise à jour. Les tableaux sont devenus extrêmement lents. On a parfois l''impression que rien ne se passe quand on clique. C''est vraiment gênant avec nos équipes.', '2026-10-14T08:30:00+02:00'),
  ('ticket', 'Thomas Garnier', 'thomas.garnier@exemple.fr', (select id from customers where name='Pixel & Co'), 'Taskflow est lent', 'C''est lent depuis la mise à jour. Chaque action prend un temps fou. Il faut faire quelque chose.', '2026-10-14T09:05:00+02:00'),
  ('email', 'Lucas Bonnet', 'lucas.bonnet@exemple.fr', (select id from customers where name='Bâtiment Arpège'), 'Dégradation de la vitesse d''affichage', 'Bonjour,

Nous avons constaté que les tableaux de suivi chantier sont beaucoup plus longs à charger depuis votre dernière mise à jour. La navigation entre les vues est également moins fluide. Cela représente une perte de temps importante pour nos chefs de projet qui consultent les tableaux plusieurs dizaines de fois par jour.

Merci de nous tenir informés.', '2026-10-14T10:12:00+02:00'),
  ('app_store', 'Utilisateur Taskflow', 'mobile-feedback@exemple.fr', null, null, 'Depuis la dernière mise à jour, l''application rame énormément. Les listes mettent une éternité à s''afficher et parfois ça freeze.', '2026-10-14T12:40:00+02:00'),
  ('email', 'Romain Pelletier', 'romain.pelletier@exemple.fr', (select id from customers where name='Finances Opaline'), 'Évolution de l''export d''audit', 'Bonjour,

Nous souhaitons confirmer notre besoin d''export PDF signé avec une empreinte cryptographique par événement. Nous avons commencé à étudier une alternative si ce besoin ne peut pas être couvert dans les prochains mois.

Nous avons déjà évoqué ce point lors de nos précédents échanges.

Cordialement.', '2026-10-15T09:40:00+02:00'),
  ('ticket', 'Nicolas Faure', 'nicolas.faure@exemple.fr', (select id from customers where name='Studio Cobalt'), 'L''application mobile plante à l''ouverture', 'Bonjour, depuis la dernière mise à jour de l''application iOS, elle se ferme toute seule au lancement. J''ai redémarré mon téléphone et réinstallé l''application, le problème persiste. iPhone récent, dernière version d''iOS.', '2026-10-15T10:22:00+02:00'),
  ('slack', 'Maxime Renaud', 'maxime.renaud@exemple.fr', null, null, 'Support : nouvelle vague de plaintes sur les performances post-release. Les clients mentionnent les temps de chargement, les changements de colonnes et les déplacements de cartes. Ce n''est pas juste un cas isolé.', '2026-10-15T14:50:00+02:00'),
  ('email', 'Clara Aubert', 'clara.aubert@exemple.fr', (select id from customers where name='Agence Traverse'), 'Possibilité de synchroniser avec Outlook ?', 'Bonjour,

Notre équipe utilise Outlook pour organiser ses semaines. Nous aimerions que les échéances des tâches apparaissent automatiquement dans nos agendas. Une synchronisation bidirectionnelle serait intéressante, mais une simple synchronisation Taskflow vers Outlook serait déjà un bon début.

Merci.', '2026-10-16T08:55:00+02:00'),
  ('ticket', 'Baptiste Colin', 'baptiste.colin@exemple.fr', (select id from customers where name='Studio Kéron'), 'Chargement infini sur un tableau', 'Bonjour, depuis la release du 12 octobre, un de nos tableaux reste parfois bloqué sur le chargement. Nous avons environ 200 tâches dessus. En actualisant plusieurs fois, il finit par s''ouvrir, mais c''est très aléatoire.', '2026-10-16T11:18:00+02:00'),
  ('email', 'Sophie Caron', 'sophie.caron@exemple.fr', (select id from customers where name='Réseau Terranova'), 'Toujours en attente de notre fonctionnalité d''audit', 'Bonjour,

Nous avons besoin de savoir si vous pourrez développer l''export d''audit avec signature numérique et preuve cryptographique. Cette demande est spécifique à notre organisation et à nos processus de conformité. Elle est suivie par notre direction des risques.

Sans visibilité sur cette évolution, il nous sera difficile de justifier le maintien de Taskflow dans notre prochain renouvellement.

Bien cordialement.', '2026-10-16T15:30:00+02:00'),
  ('email', 'Manon Lefèvre', 'manon.lefevre@exemple.fr', (select id from customers where name='Logistique Boréal'), 'Les lenteurs persistent sur nos projets', 'Bonjour,

Je reviens vers vous car les lenteurs constatées depuis le 12 octobre sont toujours présentes. Le chargement de nos gros tableaux prend entre 10 et 20 secondes. Nos équipes perdent beaucoup de temps sur des opérations pourtant simples.

Avez-vous identifié l''origine du problème ?', '2026-10-19T08:42:00+02:00'),
  ('ticket', 'Paul Mercier', 'paul.mercier@exemple.fr', (select id from customers where name='Cabinet Horizon'), 'Nouveau bug après correction', 'Bonjour, les tableaux sont un peu plus rapides qu''en début de semaine mais maintenant certaines tâches disparaissent temporairement après un déplacement. Elles réapparaissent après actualisation. Cela arrive surtout sur les tableaux avec beaucoup de colonnes.', '2026-10-19T10:16:00+02:00'),
  ('nps', 'Lucas Bonnet', 'lucas.bonnet@exemple.fr', (select id from customers where name='Bâtiment Arpège'), null, 'Le produit est globalement très bien mais les temps de chargement depuis la dernière version sont devenus vraiment pénibles. On a besoin que ce soit fluide, nos chefs de chantier l''utilisent toute la journée.', '2026-10-19T14:20:00+02:00'),
  ('email', 'Élodie Vincent', 'elodie.vincent@exemple.fr', (select id from customers where name='Groupe Althéa'), 'Réduire les notifications automatiques', 'Bonjour,

Petite précision concernant notre demande initiale : nous avons surtout besoin de pouvoir désactiver les alertes liées aux changements de statut et aux commentaires. Les notifications d''assignation et de mention doivent rester actives.

Merci !', '2026-10-20T09:10:00+02:00'),
  ('ticket', 'Thomas Garnier', 'thomas.garnier@exemple.fr', (select id from customers where name='Pixel & Co'), 'Impossible de charger mon tableau', 'Depuis la mise à jour du 12/10, mon tableau reste parfois blanc pendant plusieurs secondes avant de s''afficher. J''ai 85 tâches et 6 colonnes. Le problème arrive surtout le matin. Sur mon autre projet, plus petit, tout fonctionne normalement.', '2026-10-20T11:05:00+02:00'),
  ('email', 'Chloé Giraud', 'chloe.giraud@exemple.fr', (select id from customers where name='Réseau Kanso'), 'Export Excel des tâches filtrées', 'Bonjour,

Nous aimerions pouvoir exporter nos tâches au format Excel en conservant les filtres appliqués. Aujourd''hui nous exportons tout puis nous devons refaire le tri dans Excel. Ce serait un vrai gain de temps pour nos responsables.

Merci.', '2026-10-21T08:50:00+02:00'),
  ('slack', 'Claire Martin', 'claire.martin@exemple.fr', null, null, 'Retour démo Groupe Althéa : ils ont apprécié les derniers échanges mais attendent toujours la possibilité de choisir leurs notifications. Le besoin reste important, mais moins urgent qu''en septembre selon leur responsable.', '2026-10-21T10:30:00+02:00'),
  ('email', 'Inès Lambert', 'ines.lambert@exemple.fr', (select id from customers where name='Conseil Orbe'), 'Partager une vue avec mes collaborateurs', 'Bonjour,

Nous avons plusieurs vues enregistrées dans notre organisation. Le problème est que chaque collaborateur doit reconstruire les mêmes filtres. Il serait intéressant de pouvoir partager une vue sauvegardée avec toute une équipe ou avec certains collègues.

Bonne journée.', '2026-10-22T09:25:00+02:00'),
  ('ticket', 'Emma François', 'emma.francois@exemple.fr', (select id from customers where name='Formation Déclic'), 'Les rapports sont difficiles à exploiter', 'Bonjour, nous avons besoin de rapports différents selon les formations. Il faudrait pouvoir choisir les indicateurs à afficher, par exemple le nombre de tâches terminées, le retard moyen et la charge par formateur. Aujourd''hui les rapports proposés sont trop génériques.', '2026-10-22T14:15:00+02:00'),
  ('email', 'Marine Chevalier', 'marine.chevalier@exemple.fr', (select id from customers where name='Groupe Nébula'), 'Nouvelle anomalie sur les tableaux', 'Bonjour,

Nous rencontrons encore des problèmes de performance. Certains tableaux mettent plus de 12 secondes à charger et les filtres ne répondent pas immédiatement. La situation est meilleure qu''au lancement de la release, mais reste loin de ce que nous avions auparavant.

Cordialement.', '2026-10-23T08:35:00+02:00'),
  ('app_store', 'Utilisateur Taskflow', 'mobile-feedback@exemple.fr', null, null, 'L''appli est pas mal mais on ne peut toujours pas modifier facilement les dates des tâches. Obligé d''ouvrir le navigateur, dommage.', '2026-10-23T12:18:00+02:00'),
  ('ticket', 'Baptiste Colin', 'baptiste.colin@exemple.fr', (select id from customers where name='Studio Kéron'), 'Erreur 500 à l''ouverture d''un projet', 'Bonjour, j''obtiens une erreur 500 quand j''ouvre un projet contenant environ 300 tâches. Les projets avec moins de 50 tâches fonctionnent. J''ai reproduit le problème trois fois aujourd''hui.', '2026-10-26T09:05:00+01:00'),
  ('email', 'Sophie Caron', 'sophie.caron@exemple.fr', (select id from customers where name='Réseau Terranova'), 'Nouvelle précision sur notre besoin d''audit', 'Bonjour,

Nous avons également besoin que l''export signé puisse être déclenché automatiquement chaque mois et transmis à notre service conformité. Il faudrait conserver les preuves cryptographiques associées à chaque événement.

Cette automatisation fait partie du même besoin de traçabilité que nos précédentes demandes.

Cordialement.', '2026-10-26T10:40:00+01:00'),
  ('nps', 'Sarah Chevalier', 'sarah.chevalier@exemple.fr', (select id from customers where name='Agence Pollen'), null, 'On reçoit encore trop de mails, mais je reconnais que ça s''est amélioré. J''aimerais juste choisir les notifications vraiment utiles pour moi.', '2026-10-26T13:10:00+01:00'),
  ('email', 'Hugo Fontaine', 'hugo.fontaine@exemple.fr', (select id from customers where name='Éditions Sillage'), 'Ajouter des pièces jointes aux commentaires', 'Bonjour,

Nous échangeons beaucoup dans les commentaires des tâches. Il serait très utile de pouvoir joindre directement un fichier ou une image à un commentaire, plutôt que de devoir déposer un lien vers un espace de stockage externe.

Est-ce envisageable ?', '2026-10-27T09:15:00+01:00'),
  ('ticket', 'Alexandre Girard', 'alexandre.girard@exemple.fr', (select id from customers where name='Industries Calypso'), 'Les tableaux mettent toujours trop de temps à charger', 'Bonjour, malgré les améliorations récentes, nos tableaux de production sont encore très lents. Nous avons des projets avec 500 à 700 tâches et il faut parfois attendre 18 secondes pour pouvoir travailler. Cela concerne plusieurs utilisateurs.', '2026-10-27T11:20:00+01:00'),
  ('email', 'Julie Morel', 'julie.morel@exemple.fr', (select id from customers where name='Bureau Lumen'), 'Peut-on modifier les colonnes ?', 'Bonjour,

Nous aimerions adapter les colonnes du Kanban à notre fonctionnement. En particulier, pouvoir créer une colonne "En validation client" entre "En cours" et "Terminé". Aujourd''hui nous utilisons des étiquettes pour contourner cette limite.

Merci.', '2026-10-28T08:45:00+01:00'),
  ('slack', 'Maxime Renaud', 'maxime.renaud@exemple.fr', null, null, 'Le support confirme une baisse des tickets liés aux notifications depuis septembre. Le sujet reste présent mais on reçoit beaucoup moins de réclamations depuis les derniers échanges avec les clients.', '2026-10-28T10:05:00+01:00'),
  ('email', 'Laura Millet', 'laura.millet@exemple.fr', (select id from customers where name='Mutuelle Solstice'), 'Gestion des accès par équipe', 'Bonjour,

Nous aimerions pouvoir définir des permissions différentes selon les équipes. Par exemple, les managers pourraient modifier les tâches tandis que les collaborateurs externes auraient uniquement accès à la consultation. Aujourd''hui les rôles proposés ne couvrent pas tous nos cas d''usage.

Merci.', '2026-10-29T09:35:00+01:00'),
  ('ticket', 'Nicolas Faure', 'nicolas.faure@exemple.fr', (select id from customers where name='Studio Cobalt'), 'Application mobile : déconnexion régulière', 'Bonjour, l''application mobile me déconnecte plusieurs fois par jour. Je dois ressaisir mon mot de passe à chaque fois. J''utilise l''application Android sur un téléphone récent et je n''ai pas ce problème sur le navigateur.', '2026-10-29T14:12:00+01:00'),
  ('email', 'Clara Aubert', 'clara.aubert@exemple.fr', (select id from customers where name='Agence Traverse'), 'Améliorer les rapports de projet', 'Bonjour,

Nous aimerions créer des rapports personnalisés par projet avec des indicateurs choisis librement. Il nous manque notamment la possibilité de comparer le nombre de tâches terminées d''un mois à l''autre et de récupérer ces chiffres dans un fichier Excel.

Merci d''avance.', '2026-10-30T08:50:00+01:00'),
  ('nps', 'Élodie Vincent', 'elodie.vincent@exemple.fr', (select id from customers where name='Groupe Althéa'), null, 'Les notifications sont mieux depuis quelque temps. Je souhaiterais quand même avoir la main sur les types de messages reçus, car certains ne sont pas utiles à mon travail.', '2026-10-30T11:10:00+01:00'),
  ('email', 'Romain Pelletier', 'romain.pelletier@exemple.fr', (select id from customers where name='Finances Opaline'), 'Relance finale : export d''audit certifié', 'Bonjour,

Nous avons besoin d''une réponse ferme sur l''export d''audit signé. Nous devons pouvoir produire un document PDF avec signature numérique et preuve cryptographique pour chaque événement. À défaut d''une solution adaptée, nous devrons réévaluer notre contrat au prochain renouvellement.

Merci de nous faire un retour rapidement.', '2026-11-02T09:20:00+01:00'),
  ('ticket', 'Paul Mercier', 'paul.mercier@exemple.fr', (select id from customers where name='Cabinet Horizon'), 'Le chargement des vues est toujours lent', 'Bonjour, le chargement des vues enregistrées prend encore plusieurs secondes. C''est surtout visible quand on passe d''une vue à l''autre. Les filtres eux-mêmes fonctionnent correctement, c''est l''affichage qui est lent.', '2026-11-02T10:45:00+01:00'),
  ('email', 'Manon Lefèvre', 'manon.lefevre@exemple.fr', (select id from customers where name='Logistique Boréal'), 'Export des données pour notre reporting', 'Bonjour,

Nous aimerions pouvoir sélectionner les colonnes à exporter et choisir entre CSV et Excel. Aujourd''hui nous devons supprimer manuellement beaucoup d''informations après l''export. Une sélection des données avant génération serait idéale.

Bonne journée.', '2026-11-03T08:55:00+01:00'),
  ('slack', 'Claire Martin', 'claire.martin@exemple.fr', null, null, 'Point support : les retours sur les performances restent nombreux mais commencent à diminuer. La correction déployée la semaine dernière a visiblement amélioré les temps de chargement, sans tout résoudre sur les gros tableaux.', '2026-11-03T11:30:00+01:00'),
  ('email', 'Inès Lambert', 'ines.lambert@exemple.fr', (select id from customers where name='Conseil Orbe'), 'Ajouter une date de fin aux commentaires', 'Bonjour,

Dans nos projets, certains commentaires concernent des informations temporaires. Nous aimerions pouvoir définir une date d''expiration pour un commentaire afin qu''il soit automatiquement masqué après une période donnée.

Ce serait utile pour éviter que les informations obsolètes restent visibles trop longtemps.', '2026-11-04T09:05:00+01:00'),
  ('email', 'Sophie Caron', 'sophie.caron@exemple.fr', (select id from customers where name='Réseau Terranova'), 'Confirmation de notre besoin de signature numérique', 'Bonjour,

Notre direction confirme que l''export signé reste une exigence pour le renouvellement. Nous souhaitons également pouvoir sélectionner une période et un périmètre organisationnel avant de générer le rapport d''audit. Les signatures et preuves d''intégrité doivent être conservées.

Bien cordialement.', '2026-11-04T11:45:00+01:00'),
  ('ticket', 'Lucas Bonnet', 'lucas.bonnet@exemple.fr', (select id from customers where name='Bâtiment Arpège'), 'Bug : les filtres ne sont plus appliqués correctement', 'Bonjour, lorsque je sélectionne un filtre sur le responsable d''une tâche, certaines tâches appartenant à d''autres responsables restent visibles. Le problème est apparu après la dernière correction. J''ai testé avec plusieurs responsables et le résultat est incohérent.', '2026-11-05T08:40:00+01:00'),
  ('email', 'Élodie Vincent', 'elodie.vincent@exemple.fr', (select id from customers where name='Groupe Althéa'), 'Dernier retour sur les notifications', 'Bonjour,

Nous avons encore quelques demandes sur les notifications mais le sujet est nettement moins remonté par les équipes. La possibilité de choisir les événements reçus reste intéressante, sans être aujourd''hui notre priorité numéro un.

Merci.', '2026-11-05T10:15:00+01:00'),
  ('nps', 'Manon Lefèvre', 'manon.lefevre@exemple.fr', (select id from customers where name='Logistique Boréal'), null, 'Les tableaux sont encore un peu lents, surtout les gros projets. On a quand même retrouvé une expérience acceptable depuis les dernières corrections.', '2026-11-05T14:20:00+01:00'),
  ('email', 'Emma François', 'emma.francois@exemple.fr', (select id from customers where name='Formation Déclic'), 'Suggestion pour les rapports', 'Bonjour,

Serait-il possible de créer un rapport hebdomadaire automatique envoyé chaque lundi aux responsables de formation ? Il contiendrait le nombre de tâches terminées, les retards et les tâches à venir.

Cela éviterait de devoir générer manuellement le même rapport chaque semaine.

Merci.', '2026-11-06T09:00:00+01:00'),
  ('email', 'Julie Morel', 'julie.morel@exemple.fr', (select id from customers where name='Bureau Lumen'), 'Pouvoir dupliquer un tableau', 'Bonjour,

Nous utilisons régulièrement les mêmes structures de tableaux pour différents clients. Nous aimerions pouvoir dupliquer un tableau complet avec ses colonnes et ses paramètres, sans devoir tout reconstruire à chaque fois.

Merci.', '2026-11-06T11:25:00+01:00'),
  ('ticket', 'Antoine Blanc', 'antoine.blanc@exemple.fr', (select id from customers where name='Maison Épure'), 'Impossible de recevoir l''email de validation', 'Bonjour, je souhaite inviter un nouveau collaborateur mais il ne reçoit pas l''email de validation. Nous avons vérifié les spams et essayé avec une autre adresse. Pouvez-vous vérifier ?', '2026-11-06T15:10:00+01:00'),
  ('slack', 'Maxime Renaud', 'maxime.renaud@exemple.fr', null, null, 'Les remontées notifications sont en baisse depuis septembre. À surveiller mais pas de signal d''urgence cette semaine. Côté perf, encore quelques tickets sur les gros espaces, mais beaucoup moins qu''à la mi-octobre.', '2026-11-07T09:35:00+01:00'),
  ('email', 'Laura Millet', 'laura.millet@exemple.fr', (select id from customers where name='Mutuelle Solstice'), 'Plus de contrôle sur les accès externes', 'Bonjour,

Nous aimerions pouvoir inviter des utilisateurs externes avec des droits limités à certains projets uniquement. Aujourd''hui, nous devons créer des comptes avec des permissions trop larges ou renoncer à leur donner accès.

Il faudrait pouvoir définir précisément les projets visibles pour chaque profil externe.', '2026-11-07T11:05:00+01:00'),
  ('email', 'Service communication', 'newsletter@exemple.fr', null, 'La newsletter Taskflow de novembre', 'Découvrez nos nouveautés du mois : astuces pour organiser vos projets, conseils de productivité et témoignage client. Retrouvez notre guide gratuit sur le travail collaboratif.', '2026-11-07T14:00:00+01:00'),
  ('email', 'Chloé Giraud', 'chloe.giraud@exemple.fr', (select id from customers where name='Réseau Kanso'), 'Plusieurs demandes de notre équipe', 'Bonjour,

Nous avons trois besoins qui reviennent :
- Pouvoir enregistrer les filtres utilisés chaque semaine.
- Exporter uniquement les colonnes utiles au format Excel.
- Recevoir une notification lorsqu''une tâche dont nous sommes responsables arrive à échéance.

Merci de prendre ces sujets en compte.', '2026-11-08T08:35:00+01:00'),
  ('email', 'Service commercial partenaire', 'offres@exemple.fr', null, 'Proposition de partenariat', 'Bonjour, nous accompagnons les éditeurs SaaS dans leur stratégie d''acquisition et souhaitons vous proposer un échange de 30 minutes pour vous présenter nos services. Seriez-vous disponible cette semaine ?', '2026-11-08T09:45:00+01:00'),
  ('ticket', 'Maxime André', 'maxime.andre@exemple.fr', (select id from customers where name='Les Créatifs Associés'), 'Ça ne fonctionne pas', 'Bonjour, depuis quelques jours ça ne fonctionne plus correctement. C''est assez pénible pour notre équipe. Pouvez-vous regarder ?', '2026-11-08T11:20:00+01:00');

commit;
