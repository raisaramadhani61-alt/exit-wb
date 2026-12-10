import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  UserCog,
  LifeBuoy,
  CheckCheck,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { SidebarContent } from "./AppSidebar";
import { Logo } from "./Logo";
import { markAllNotificationsRead, markNotificationRead, useExit } from "@/lib/exit/store";
import { formatDateTime, initials } from "@/lib/exit/format";
import { unreadCount } from "@/lib/exit/selectors";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useSidebarState } from "./SidebarState";
import { signOutFromApp } from "@/lib/auth";
import { toast } from "sonner";

export function HeaderSearch({
  value,
  onChange,
  placeholder = "Cari peluang investasi, penawaran, atau mitra...",
  className,
  onSubmit,
}: {
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  className?: string;
  onSubmit?: (v: string) => void;
}) {
  const [local, setLocal] = useState("");
  const v = value ?? local;
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(v);
      }}
      className={cn(
        "flex h-11 items-center gap-2.5 rounded-full border bg-card px-4 shadow-[0_1px_2px_oklch(0.229_0.043_249.1/0.04)] focus-within:border-gold/60",
        className,
      )}
    >
      <Search className="size-[18px] shrink-0 text-muted-foreground" />
      <input
        value={v}
        onChange={(e) => (onChange ? onChange(e.target.value) : setLocal(e.target.value))}
        placeholder={placeholder}
        aria-label="Cari"
        className="h-full w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
    </form>
  );
}

function Notifications() {
  const s = useExit();
  const navigate = useNavigate();
  const unread = unreadCount(s);
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ""}`}
          className="relative grid size-11 place-items-center rounded-full text-navy hover:bg-muted"
        >
          <Bell className="size-[22px]" strokeWidth={1.7} />
          {unread > 0 && (
            <span className="absolute right-2 top-2 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold leading-4 text-ivory ring-2 ring-background">
              {unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[360px] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="font-bold text-navy">Notifikasi</p>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark hover:text-gold"
          >
            <CheckCheck className="size-3.5" /> Tandai semua dibaca
          </button>
        </div>
        <ul className="max-h-[380px] overflow-y-auto scrollbar-thin">
          {s.notifications.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground">
              Belum ada notifikasi.
            </li>
          )}
          {s.notifications.slice(0, 12).map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  markNotificationRead(n.id);
                  setOpen(false);
                  if (n.to) navigate({ to: n.to });
                }}
                className={cn(
                  "flex w-full gap-3 border-b px-4 py-3 text-left last:border-0 hover:bg-muted/60",
                  !n.read && "bg-beige/40",
                )}
              >
                <span
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full",
                    n.read ? "bg-border" : "bg-gold",
                  )}
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-navy">{n.title}</span>
                  <span className="block text-sm text-foreground/75">{n.body}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {formatDateTime(n.at)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function AccountMenu() {
  const s = useExit();
  const navigate = useNavigate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-3 rounded-full py-1 pl-1 pr-2 hover:bg-muted"
        >
          <span className="grid size-11 place-items-center rounded-full bg-gold-gradient text-lg font-bold text-ivory">
            {initials(s.user.name).slice(0, 1)}
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-[15px] font-bold leading-tight text-navy">
              {s.user.name}
            </span>
            <span className="block text-xs text-muted-foreground">Investor</span>
          </span>
          <ChevronDown className="hidden size-4 text-navy sm:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <span className="block text-sm font-bold text-navy">{s.user.name}</span>
          <span className="block text-xs font-normal text-muted-foreground">{s.user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate({ to: "/profile" })}>
          <UserCog className="size-4" /> Profile & Settings
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate({ to: "/help" })}>
          <LifeBuoy className="size-4" /> Help & Support
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            void signOutFromApp()
              .then(() => navigate({ to: "/login" }))
              .catch((cause: unknown) => {
                toast.error(cause instanceof Error ? cause.message : "Gagal keluar.");
              });
          }}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="size-4" /> Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Investor header. Pass `title` to render the page title in the bar (Overview style);
 * omit it to render only the action cluster (Marketplace style, title lives in the page).
 */
export function AppHeader({ title, search }: { title?: ReactNode; search?: ReactNode | false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { collapsed, toggle } = useSidebarState();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6 lg:h-[80px] lg:px-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMenuOpen(true)}
          aria-label="Buka menu"
          aria-expanded={menuOpen}
          className="grid size-10 place-items-center rounded-lg text-navy hover:bg-muted lg:hidden"
        >
          <Menu className="size-6" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          aria-label={collapsed ? "Perluas sidebar" : "Ringkas sidebar"}
          title={collapsed ? "Perluas sidebar" : "Ringkas sidebar"}
          aria-expanded={!collapsed}
          className="hidden shrink-0 text-navy lg:inline-flex"
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>
        <Link to="/overview" className="lg:hidden" aria-label="EXIT">
          <Logo tone="dark" withTagline={false} className="w-[84px]" />
        </Link>
        {title && (
          <h1 className="hidden text-[26px] font-extrabold tracking-tight text-navy lg:block">
            {title}
          </h1>
        )}
        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          {search === undefined ? (
            <HeaderSearch
              className="hidden w-[min(480px,36vw)] md:flex"
              onSubmit={(q) => navigate({ to: "/marketplace", search: { q } })}
            />
          ) : (
            search
          )}
          <Notifications />
          <AccountMenu />
        </div>
      </div>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="exit-dashboard w-[280px] border-0 p-0">
          <SheetTitle className="sr-only">Navigasi EXIT</SheetTitle>
          <SidebarContent onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>
    </header>
  );
}
