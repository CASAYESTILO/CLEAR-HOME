const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let client;

export function getSupabaseClient() {
  if (!supabaseUrl || !supabaseKey) return null;
  if (!client) {
    // Browser apps must use only the public anon/publishable key. Never put service_role here.
    client = createClient(supabaseUrl, supabaseKey);
  }
  return client;
}

import { createClient } from '@supabase/supabase-js';
