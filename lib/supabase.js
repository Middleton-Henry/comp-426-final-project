import { createClient } from "@supabase/supabase-js";

// API keys with fallback (so it renders even when not online)
const url = import.meta.env.VITE_SUPABASE_URL ?? "http://localhost:54321";
const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "placeholder-key";

export const supabase = createClient(url, key);