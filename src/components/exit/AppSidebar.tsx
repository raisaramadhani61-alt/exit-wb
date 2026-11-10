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
import { logout, useExit } from "@/lib/exit/store";
import { initials } from "@/lib/exit/format";
import { cn } from "@/lib/utils";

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

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: (() => void) | undefined }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      className="group flex h-11 items-center gap-3.5 rounded-xl px-4 text-[15px] font-medium text-on-navy/90 transition-colors hover:bg-navy-soft hover:text-on-navy"
      activeProps={{
        className: "bg-nav-active !text-on-navy shadow-[inset_0_1px_0_oklch(1_0_0/0.12)]",
      }}
    >
      <Icon className="size-[20px] shrink-0" strokeWidth={1.6} />
      <span>{item.label}</span>
    </Link>
  );
}

/** Sidebar swoosh decoration from the approved design. */
function Swoosh() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 280 200"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full"
    >
      <defs>
        <linearGradient id="exit-swoosh-gold" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="var(--gold)" stopOpacity="0" />
          <stop offset="0.45" stopColor="var(--gold-light)" stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--gold)" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="exit-swoosh-navy" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="var(--navy-line)" stopOpacity="0.85" />
          <stop offset="1" stopColor="var(--navy-soft)" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path d="M0 120 C 90 60, 190 50, 280 70 L280 200 L0 200 Z" fill="url(#exit-swoosh-navy)" />
      <path d="M0 196 C 70 120, 170 80, 280 82" fill="none" stroke="url(#exit-swoosh-gold)" strokeWidth="3" />
    </svg>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: (() => void) | undefined }) {
  const s = useExit();
  const navigate = useNavigate();
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-sidebar-gradient text-on-navy">
      <Swoosh />
      <div className="relative px-6 pb-6 pt-7">
        <Link to="/overview" onClick={onNavigate} aria-label="EXIT Overview">
          <Logo tone="light" className="w-[188px]" />
        </Link>
      </div>
      <nav className="relative flex-1 space-y-1 overflow-y-auto px-4 scrollbar-thin">
        {PRIMARY_NAV.map((i) => (
          <NavLink key={i.to} item={i} onNavigate={onNavigate} />
        ))}
        <div className="mx-3 my-4 h-px bg-on-navy/15" />
        {SECONDARY_NAV.map((i) => (
          <NavLink key={i.to} item={i} onNavigate={onNavigate} />
        ))}
      </nav>
      <div className="relative space-y-1 px-4 pb-5 pt-4">
        <Link
          to="/profile"
          onClick={onNavigate}
          className="mb-2 flex items-center gap-3 rounded-xl border border-on-navy/10 bg-navy-deep/60 p-3 backdrop-blur hover:border-gold/40"
        >
          <span className="grid size-9 place-items-center rounded-full bg-gold-gradient text-sm font-bold text-navy">
            {initials(s.user.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{s.user.name}</span>
            <span className="block text-xs text-on-navy-muted">Investor · {s.user.riskProfile}</span>
          </span>
        </Link>
        <NavLink item={{ to: "/profile", label: "Profile & Settings", icon: UserCog }} onNavigate={onNavigate} />
        <button
          type="button"
          onClick={() => {
            logout();
            onNavigate?.();
            navigate({ to: "/login" });
          }}
          className="flex h-11 w-full items-center gap-3.5 rounded-xl px-4 text-[15px] font-medium text-on-navy/90 transition-colors hover:bg-navy-soft"
        >
          <LogOut className="size-[20px]" strokeWidth={1.6} />
          Keluar
        </button>
      </div>
    </div>
  );
}

export function AppSidebar({ className }: { className?: string }) {
  return (
    <aside className={cn("fixed inset-y-0 left-0 z-30 hidden w-[264px] lg:block", className)}>
      <SidebarContent />
    </aside>
  );
}
