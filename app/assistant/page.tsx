// Écran — Assistant du PO : le chat de l'agent n8n, intégré dans le hub.
export const dynamic = 'force-dynamic';

const QUESTIONS = [
  'Quelles sont les 3 features à traiter en priorité, et pourquoi ?',
  'Pourquoi les performances passent-elles avant l’export d’audit ?',
  'Quels clients enterprise se plaignent des lenteurs ?',
  'Quels sujets montent depuis 3 semaines ?',
  'Y a-t-il des biais dans mon backlog ?',
  'Que peux-tu déduire de mes dernières décisions ?',
];

export default function AssistantPage() {
  const url = process.env.N8N_CHAT_URL;
  return (
    <>
      <div className="toolbar">
        <h1 style={{ margin: 0 }}>Assistant</h1>
        <span className="spacer" />
        {url && <a href={url} target="_blank" rel="noreferrer">Ouvrir dans un nouvel onglet ↗</a>}
      </div>
      <p className="muted">
        Pose une question sur ton backlog : l’agent va lire lui-même les scores, les preuves et tes décisions.
        Il ne modifie rien, il peut seulement proposer des règles, que tu valides dans le Playbook.
      </p>
      {!url ? (
        <div className="notice">Chat non configuré : ajoute N8N_CHAT_URL (l’adresse du chat n8n) dans Vercel, puis redéploie.</div>
      ) : (
        <div className="grid2" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)' }}>
          <iframe src={url} title="Assistant du PO" style={{ width: '100%', height: '70vh', border: '1px solid var(--line)', borderRadius: 8, background: '#fff' }} />
          <div className="panel">
            <h3>Idées de questions</h3>
            <ul>{QUESTIONS.map((q) => <li key={q} style={{ marginBottom: 6 }}>{q}</li>)}</ul>
          </div>
        </div>
      )}
    </>
  );
}
