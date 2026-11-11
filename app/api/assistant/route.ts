// Relais entre le chat du hub et l'agent n8n (nœud "When chat message received").
// Le navigateur parle au hub, le hub parle à n8n côté serveur :
// pas de problème d'iframe ni de CORS, et l'adresse n8n reste privée.
export async function POST(req: Request) {
  const url = process.env.N8N_CHAT_URL;
  if (!url) return Response.json({ error: 'N8N_CHAT_URL non configuré' }, { status: 500 });

  const { sessionId, message } = await req.json();
  if (!sessionId || !message) return Response.json({ error: 'sessionId et message requis' }, { status: 400 });

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sendMessage', sessionId, chatInput: message }),
    });
    const text = await res.text();
    if (!res.ok) return Response.json({ error: `n8n a répondu ${res.status}` }, { status: 502 });
    let answer = text;
    try {
      const data = JSON.parse(text);
      answer = (Array.isArray(data) ? data[0] : data)?.output ?? (Array.isArray(data) ? data[0] : data)?.text ?? text;
    } catch {
      // réponse en texte brut : on la garde telle quelle
    }
    return Response.json({ answer });
  } catch {
    return Response.json({ error: 'n8n injoignable' }, { status: 502 });
  }
}
