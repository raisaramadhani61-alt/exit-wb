import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"] || "https://hoshnqmmmwgqjysioweq.supabase.co";
const supabaseKey =
  import.meta.env["VITE_SUPABASE_ANON_KEY"] ||
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhvc2hucW1tbXdncWp5c2lvd2VxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2ODQ4ODEsImV4cCI6MjExMjI2MDg4MX0.qCa9c_T2QCzQNbVFkiEXVwKOeQ3B39U0vxJJA2ejDts";

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseKey);

export function requireSupabaseConfig() {}

export const supabase = createClient<Database>(
  supabaseUrl,
  supabaseKey,
  { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true } },
);
