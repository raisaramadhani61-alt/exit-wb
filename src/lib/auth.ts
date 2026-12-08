import { requireSupabaseConfig, supabase } from "@/integrations/supabase/client";
import { logout } from "@/lib/exit/store";

export async function signOutFromApp() {
  requireSupabaseConfig();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  logout();
}
