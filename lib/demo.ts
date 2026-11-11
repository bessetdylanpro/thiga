// Les 3 messages de démo, injectés en direct pendant la présentation.
export const DEMO_MESSAGES = [
  {
    ref: 'D1',
    label: 'Lenteurs (gros sujet existant)',
    channel: 'email',
    sender_name: 'Manon Lefèvre',
    sender_email: 'manon.lefevre@exemple.fr',
    customer_name: 'Logistique Boréal',
    subject: 'Nos tableaux sont toujours trop lents',
    body: "Bonjour,\n\nJe vous contacte car nos équipes rencontrent toujours des difficultés depuis votre mise à jour du 12 octobre. Nous avons plusieurs projets avec beaucoup de tâches et certains tableaux mettent plus de 15 secondes à s'afficher. Les déplacements de cartes sont également très lents. Avant cette livraison, nous n'avions aucun problème de ce type.\n\nC'est devenu un vrai frein à notre utilisation quotidienne. Pouvez-vous nous confirmer que le sujet est pris en charge et nous donner de la visibilité sur une correction ?\n\nMerci d'avance.",
  },
  {
    ref: 'D2',
    label: 'Client enterprise qui menace de partir',
    channel: 'email',
    sender_name: 'Alexandre Girard',
    sender_email: 'alexandre.girard@exemple.fr',
    customer_name: 'Industries Calypso',
    subject: 'Renouvellement de notre contrat et gestion des permissions',
    body: "Bonjour,\n\nNous utilisons Taskflow dans plusieurs départements et nous avons besoin de permissions beaucoup plus granulaires pour nos équipes et nos prestataires externes.\n\nAujourd'hui, nous ne pouvons pas suffisamment limiter les accès aux projets sensibles. Ce point est bloquant pour notre organisation et nous avons déjà commencé à étudier des solutions concurrentes.\n\nSi vous ne pouvez pas nous proposer une solution ou une feuille de route crédible avant notre prochain renouvellement, nous devrons sérieusement envisager de quitter Taskflow.\n\nNous attendons un retour rapide de votre part.\n\nCordialement.",
  },
  {
    ref: 'D3',
    label: 'Message trop vague',
    channel: 'email',
    sender_name: 'Camille Roux',
    sender_email: 'camille.roux@exemple.fr',
    customer_name: 'Collectif Mistral',
    subject: 'Une amélioration serait vraiment utile',
    body: "Bonjour,\n\nJe voulais vous faire part d'un petit souci avec Taskflow. Ce n'est pas très pratique dans certaines situations et plusieurs personnes de l'équipe m'en ont parlé. Est-ce que vous pourriez améliorer cela ?\n\nMerci.",
  },
] as const;
