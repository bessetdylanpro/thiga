// Écran 4 — Intégrations (visuel uniquement : montre ce que le hub ferait une fois branché)
const INTEGRATIONS = [
  { name: 'Gmail', dir: 'Entrée', status: 'bientôt', what: 'Chaque email reçu sur feedback@ arrive dans « Reçus » (via n8n).' },
  { name: 'Zendesk', dir: 'Entrée', status: 'bientôt', what: 'Chaque nouveau ticket est envoyé au tri.' },
  { name: 'Intercom', dir: 'Entrée', status: 'bientôt', what: 'Conversations clients et commentaires NPS.' },
  { name: 'Slack', dir: 'Entrée / sortie', status: 'bientôt', what: 'Lit #feedback-clients ; notifie le PO des cartes « à revoir ».' },
  { name: 'App Store / Play Store', dir: 'Entrée', status: 'bientôt', what: 'Avis des applications mobiles.' },
  { name: 'Linear', dir: 'Sortie', status: 'bientôt', what: 'Une story validée devient un ticket dans le bon projet.' },
  { name: 'Jira', dir: 'Sortie', status: 'bientôt', what: 'Même adaptateur que Linear.' },
  { name: 'Notion', dir: 'Sortie', status: 'bientôt', what: 'Export des specs et des critères d’acceptation.' },
  { name: 'Relance automatique du client', dir: 'Sortie', status: 'bientôt', what: 'Quand un feedback est trop vague, un agent envoie au client 2 ou 3 questions précises par email, puis met la carte à jour avec sa réponse.' },
];

export default function IntegrationsPage() {
  return (
    <>
      <h1>Intégrations</h1>
      <p className="muted">Toutes les entrées passent par le même format de message, toutes les sorties partent d’une story validée : ajouter un outil, c’est ajouter un connecteur.</p>
      <div className="cards-grid">
        {INTEGRATIONS.map((i) => (
          <div key={i.name} className="panel">
            <h3>{i.name}</h3>
            <div className="badges" style={{ marginBottom: 8 }}>
              <span className={`badge ${i.status === 'connecté' ? 'ok' : 'soon'}`}>{i.status === 'connecté' ? 'Connecté' : 'Bientôt'}</span>
              <span className="badge">{i.dir}</span>
            </div>
            <p className="muted" style={{ marginBottom: 0 }}>{i.what}</p>
          </div>
        ))}
      </div>
    </>
  );
}
