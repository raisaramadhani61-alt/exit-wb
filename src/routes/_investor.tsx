import { Outlet, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/exit/AppSidebar";
import { SidebarProvider, useSidebarState } from "@/components/exit/SidebarState";
import { processScheduled, useExit } from "@/lib/exit/store";

export const Route = createFileRoute("/_investor")({
  component: InvestorLayout,
});

function InvestorLayout() {
  return <SidebarProvider><InvestorContent /></SidebarProvider>;
}

function InvestorContent() {
  const { collapsed } = useSidebarState();
  const s = useExit();
  const navigate = useNavigate();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  // Prototype session guard (simulated login stored in the browser).
  useEffect(() => {
    if (hydrated && !s.session.loggedIn) navigate({ to: "/login", replace: true });
  }, [hydrated, s.session.loggedIn, navigate]);

  // Drives simulated counterparty responses, verification and escrow steps.
  useEffect(() => {
    processScheduled();
    const t = window.setInterval(processScheduled, 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="exit-dashboard min-h-screen bg-background">
      <AppSidebar />
      <div className={`exit-dashboard-content ${collapsed ? "is-collapsed" : ""}`}>
        <Outlet />
      </div>
    </div>
  );
}
