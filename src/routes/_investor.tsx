import { Outlet, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/exit/AppSidebar";
import { SidebarProvider, useSidebarState } from "@/components/exit/SidebarState";
import { processScheduled, updateProfile } from "@/lib/exit/store";
import { hasSupabaseConfig, supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_investor")({
  component: InvestorLayout,
});

function InvestorLayout() {
  return (
    <SidebarProvider>
      <InvestorContent />
    </SidebarProvider>
  );
}

function InvestorContent() {
  const { collapsed } = useSidebarState();
  const navigate = useNavigate();
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    if (!hasSupabaseConfig) {
      setAuthReady(true);
      return;
    }

    let active = true;
    const {
      data: { subscription },
     } = supabase.auth.onAuthStateChange((_event, session) => {
  if (active) {
    setAuthenticated(Boolean(session?.user.email_confirmed_at));

    const email = session?.user.email?.trim().toLowerCase();
    if (email) updateProfile({ email });
  }
});
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active) {
  setAuthenticated(Boolean(data.session?.user.email_confirmed_at));

  const email = data.session?.user.email?.trim().toLowerCase();
  if (email) updateProfile({ email });
}
})
      .catch((error: unknown) => {
        console.error("Gagal memeriksa sesi Supabase:", error);
        if (active) setAuthenticated(false);
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (authReady && !authenticated) void navigate({ to: "/login", replace: true });
  }, [authReady, authenticated, navigate]);

  useEffect(() => {
    if (!authenticated) return;
    processScheduled();
    const t = window.setInterval(processScheduled, 1000);
    return () => window.clearInterval(t);
  }, [authenticated]);

  if (!authReady || !authenticated) return null;

  return (
    <div className="exit-dashboard min-h-screen bg-background">
      <AppSidebar />
      <div className={`exit-dashboard-content ${collapsed ? "is-collapsed" : ""}`}>
        <Outlet />
      </div>
    </div>
  );
}
