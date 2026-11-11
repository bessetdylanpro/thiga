// Écran — Assistant du PO : un vrai agent n8n (il choisit lui-même ses outils),
// avec lequel le hub dialogue via /api/assistant.
import AssistantChat from '@/components/AssistantChat';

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
  const configured = !!process.env.N8N_CHAT_URL;
  return (
    <>
      <h1>Assistant</h1>
      <p className="muted">
        Pose une question sur ton backlog : l’agent va lire lui-même les scores, les preuves et tes décisions.
        Il ne modifie rien, il peut seulement proposer des règles, que tu valides dans le Playbook.
      </p>
      {configured ? (
        <AssistantChat suggestions={QUESTIONS} />
      ) : (
        <div className="notice">Chat non configuré : ajoute N8N_CHAT_URL (l’adresse du chat n8n) dans Vercel, puis redéploie.</div>
      )}
    </>
  );
}
