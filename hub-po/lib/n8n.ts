// Appels du hub vers les workflows n8n (webhooks).
// Le hub ne fait que prévenir n8n ; n8n lit et écrit lui-même dans Supabase.

type Hook = 'analyze' | 'evaluate' | 'write_story';

const URLS: Record<Hook, string | undefined> = {
  analyze: process.env.N8N_WEBHOOK_ANALYZE,
  evaluate: process.env.N8N_WEBHOOK_EVALUATE,
  write_story: process.env.N8N_WEBHOOK_WRITE_STORY,
};

export function n8nConfigured(hook: Hook): boolean {
  return !!URLS[hook];
}

export async function callN8n(hook: Hook, payload: Record<string, unknown>): Promise<boolean> {
  const url = URLS[hook];
  if (!url) {
    console.warn(`[n8n] webhook "${hook}" non configuré, appel ignoré`, payload);
    return false;
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) console.error(`[n8n] ${hook} a répondu ${res.status}`);
    return res.ok;
  } catch (e) {
    console.error(`[n8n] ${hook} injoignable (n8n est-il lancé ?)`, e);
    return false;
  }
}
