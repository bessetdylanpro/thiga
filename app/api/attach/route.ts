// API appelée par n8n quand le Playbook autorise le rattachement automatique
// (mode "auto" et confiance de l'agent au-dessus du seuil).
// Même logique que le bouton "Rattacher" du PO : score recalculé, décision tracée.
import { attach } from '@/lib/pipeline';

export async function POST(req: Request) {
  const secret = process.env.HUB_API_SECRET;
  if (!secret || req.headers.get('x-hub-secret') !== secret) {
    return Response.json({ error: 'non autorisé' }, { status: 401 });
  }
  const { feedback_id, feature_id } = await req.json();
  if (!feedback_id || !feature_id) {
    return Response.json({ error: 'feedback_id et feature_id requis' }, { status: 400 });
  }
  const ok = await attach(feedback_id, feature_id, 'regle');
  return Response.json({ ok });
}
