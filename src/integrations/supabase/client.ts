import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"];
const supabaseKey = import.meta.env["VITE_SUPABASE_ANON_KEY"] ?? import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseKey);

export function requireSupabaseConfig() {
  if (!hasSupabaseConfig) {
    throw new Error("Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.");
  }
}

export const supabase = createClient<Database>(
  supabaseUrl || "http://127.0.0.1:54321",
  supabaseKey || "missing-supabase-anon-key",
  { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true } },
);
