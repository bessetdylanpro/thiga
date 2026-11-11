// Connexion à Supabase, uniquement côté serveur.
// La clé service_role n'est jamais envoyée au navigateur : les pages lisent la base
// dans des composants serveur, et les actions du PO passent par des Server Actions.
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

export function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent être définis dans .env.local');
  }
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}
