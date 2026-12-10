import { Link, useNavigate } from "@tanstack/react-router";
import {
  BriefcaseBusiness,
  FileText,
  Handshake,
  Headphones,
  History,
  Layers,
  LogOut,
  Store,
  Tag,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "./Logo";
import { useExit } from "@/lib/exit/store";
import { initials } from "@/lib/exit/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useSidebarState } from "./SidebarState";
import { signOutFromApp } from "@/lib/auth";
import { toast } from "sonner";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}
export const PRIMARY_NAV: NavItem[] = [
  { to: "/overview", label: "Overview", icon: Layers },
  { to: "/marketplace", label: "Marketplace", icon: Store },
  { to: "/portfolio", label: "Portfolio", icon: BriefcaseBusiness },
  { to: "/offers", label: "My Offers", icon: Tag },
  { to: "/requests", label: "My Requests", icon: FileText },
  { to: "/negotiations", label: "Negotiations", icon: Handshake },
  { to: "/activity", label: "Activity History", icon: History },
];
export const SECONDARY_NAV: NavItem[] = [
  { to: "/partners", label: "Our Partners", icon: Users },
  { to: "/help", label: "Help & Support", icon: Headphones },
];
function NavLink({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: (() => void) | undefined;
}) {
  const Icon = item.icon;
  const link = (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-label={item.label}
      className="exit-nav-link"
      activeProps={{ className: "exit-nav-active" }}
    >
      <Icon className="size-5 shrink-0" strokeWidth={1.6} />
      <span className="exit-nav-label">{item.label}</span>
    </Link>
  );
  return collapsed ? (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  ) : (
    link
  );
}
export function SidebarContent({
  onNavigate,
  collapsed = false,
}: {
  onNavigate?: (() => void) | undefined;
  collapsed?: boolean;
}) {
  const s = useExit();
  const navigate = useNavigate();
  return (
    <TooltipProvider delayDuration={150}>
      <div className={cn("exit-sidebar-inner", collapsed && "is-collapsed")}>
        <div className="exit-sidebar-brand">
          <Link to="/overview" onClick={onNavigate} aria-label="EXIT Overview">
            <Logo
              tone="dark"
              withTagline={!collapsed}
              className={collapsed ? "w-12" : "w-[188px]"}
            />
          </Link>
        </div>
        <nav aria-label="Menu utama" className="exit-sidebar-nav scrollbar-thin">
          {PRIMARY_NAV.map((item) => (
            <NavLink key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
          ))}
          <div className="exit-sidebar-divider" />
          {SECONDARY_NAV.map((item) => (
            <NavLink key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
          ))}
        </nav>
        <div className="exit-sidebar-footer">
          <Link
            to="/profile"
            onClick={onNavigate}
            aria-label={s.user.name}
            title={collapsed ? s.user.name : undefined}
            className="exit-sidebar-profile"
          >
            <span className="exit-sidebar-avatar">{initials(s.user.name)}</span>
            <span className="exit-nav-label min-w-0">
              <span className="block truncate text-sm font-semibold">{s.user.name}</span>
              <span className="block text-xs text-muted-foreground">
                Investor · {s.user.riskProfile}
              </span>
            </span>
          </Link>
          <NavLink
            item={{ to: "/profile", label: "Profile & Settings", icon: UserCog }}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                aria-label="Keluar"
                onClick={() => {
                  void signOutFromApp()
                    .then(() => {
                      onNavigate?.();
                      void navigate({ to: "/login" });
                    })
                    .catch((cause: unknown) =>
                      toast.error(cause instanceof Error ? cause.message : "Gagal keluar."),
                    );
                }}
                className="exit-nav-link w-full justify-start"
              >
                <LogOut className="size-5 shrink-0" strokeWidth={1.6} />
                <span className="exit-nav-label">Keluar</span>
              </Button>
            </TooltipTrigger>
            {collapsed && <TooltipContent side="right">Keluar</TooltipContent>}
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}
export function AppSidebar({ className }: { className?: string }) {
  const { collapsed } = useSidebarState();
  return (
    <aside
      className={cn(
        "exit-app-sidebar fixed inset-y-0 left-0 z-30 hidden lg:block",
        collapsed && "is-collapsed",
        className,
      )}
    >
      <SidebarContent collapsed={collapsed} />
    </aside>
  );
}
