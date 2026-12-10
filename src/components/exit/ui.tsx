import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Gem,
  Landmark,
  Leaf,
  ShieldCheck,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { MATCH_LABEL, matchLevel } from "@/lib/exit/matching";
import type { Instrument, Partner } from "@/lib/exit/types";

/* ---------------------------------------------------------------- cards */

export function Panel({
  title,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("exit-card", className)}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 px-5 pt-5">
          {typeof title === "string" ? (
            <h2 className="text-[17px] font-bold text-navy">{title}</h2>
          ) : (
            title
          )}
          {action}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function PanelLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark hover:text-gold"
    >
      {children}
      <ArrowRight className="size-4" />
    </Link>
  );
}

export function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  hint,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  delta?: ReactNode;
  hint?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("exit-card flex items-start gap-4 p-4 sm:p-5", className)}>
      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-beige text-gold">
        <Icon className="size-6" strokeWidth={1.75} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground/80">{label}</p>
        <p className="num mt-0.5 truncate text-[22px] font-extrabold leading-tight text-navy">
          {value}
        </p>
        {(delta || hint) && (
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            {delta && <span className="font-semibold text-success">{delta}</span>}
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

export function PageIntro({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[26px] font-extrabold leading-tight text-navy sm:text-[30px]">
          {title}
        </h1>
        {description && <p className="mt-1 text-[15px] text-foreground/75">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="grid size-14 place-items-center rounded-2xl bg-beige text-gold">
        <Icon className="size-7" strokeWidth={1.75} />
      </div>
      <p className="mt-4 font-bold text-navy">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- badges */

type Tone = "success" | "warning" | "danger" | "neutral" | "gold" | "steel";

const TONE: Record<Tone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-gold-dark",
  danger: "bg-danger-soft text-destructive",
  neutral: "bg-muted text-muted-foreground",
  gold: "bg-beige text-gold-dark",
  steel: "bg-steel-bg text-steel",
};

const STATUS_TONE: Record<string, Tone> = {
  Selesai: "success",
  Disepakati: "success",
  Diterima: "success",
  Dipublikasikan: "success",
  Lancar: "success",
  Aktif: "success",
  Terverifikasi: "success",
  Tersedia: "success",
  Terkirim: "success",
  Menunggu: "warning",
  "Menunggu Pembayaran": "warning",
  "Dalam Verifikasi": "gold",
  Diproses: "gold",
  "Menunggu Anda": "warning",
  "Menunggu Pihak Lain": "gold",
  "Dalam Negosiasi": "gold",
  Negosiasi: "gold",
  "Dalam Proses Take-Over": "gold",
  "Dalam Perhatian": "warning",
  Dipesan: "gold",
  Ditolak: "danger",
  Dibatalkan: "danger",
  Draft: "neutral",
  Dialihkan: "steel",
  Terjual: "neutral",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const tone = STATUS_TONE[status] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
        TONE[tone],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function ToneBadge({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold",
        TONE[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Instrument pill. solid = marketplace card style; soft = list style. */
export function InstrumentBadge({
  instrument,
  variant = "solid",
  className,
}: {
  instrument: Instrument;
  variant?: "solid" | "soft";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold tracking-wide",
        variant === "solid"
          ? "bg-steel text-ivory"
          : instrument === "SCF"
            ? "bg-steel-soft/60 text-steel"
            : "bg-gold-light/60 text-gold-dark",
        className,
      )}
    >
      {instrument}
    </span>
  );
}

export function MatchPill({ score, className }: { score: number; className?: string }) {
  const level = matchLevel(score);
  return (
    <span
      title={`${MATCH_LABEL[level]} — skor indikatif, bukan jaminan kesesuaian`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm backdrop-blur",
        level === "high" && "bg-success-soft/95 text-success",
        level === "moderate" && "bg-beige/95 text-gold-dark",
        level === "low" && "bg-warning-soft/95 text-warning",
        className,
      )}
    >
      <span className="size-2 rounded-full bg-current" />
      Kecocokan: {score}%
    </span>
  );
}

export function matchTextClass(score: number) {
  const level = matchLevel(score);
  return level === "high"
    ? "text-success"
    : level === "moderate"
      ? "text-gold-dark"
      : "text-warning";
}

export function matchBarClass(score: number) {
  const level = matchLevel(score);
  return level === "high" ? "bg-success" : level === "moderate" ? "bg-gold" : "bg-warning";
}

/* ---------------------------------------------------------------- partners */

const PARTNER_ICON: Record<Partner["icon"], LucideIcon> = {
  leaf: Leaf,
  landmark: Landmark,
  building: Building2,
  sprout: Sprout,
  shield: ShieldCheck,
  gem: Gem,
};

export function PartnerMark({
  partner,
  size = "md",
}: {
  partner: Partner;
  size?: "sm" | "md" | "lg";
}) {
  const Icon = PARTNER_ICON[partner.icon];
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-lg",
        partner.mark === "navy" && "bg-navy text-gold-light",
        partner.mark === "gold" && "bg-gold text-ivory",
        partner.mark === "steel" && "bg-steel text-ivory",
        size === "sm" && "size-6 rounded-md [&_svg]:size-3.5",
        size === "md" && "size-9 [&_svg]:size-5",
        size === "lg" && "size-14 rounded-xl [&_svg]:size-7",
      )}
    >
      <Icon strokeWidth={2} />
    </span>
  );
}

export function PartnerName({
  partner,
  className,
  showMark = false,
}: {
  partner: Partner;
  className?: string;
  showMark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      {showMark && <PartnerMark partner={partner} size="sm" />}
      <span className="font-semibold">{partner.name}</span>
      {partner.verified && (
        <BadgeCheck className="size-4 text-success" aria-label="Mitra terverifikasi" />
      )}
    </span>
  );
}

/* ---------------------------------------------------------------- misc */

export function SegmentTabs<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; count?: number }[];
  className?: string;
}) {
  return (
    <div className={cn("inline-flex flex-wrap gap-1 rounded-xl border bg-card p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
            value === o.value ? "bg-beige text-gold-dark" : "text-foreground/70 hover:bg-muted",
          )}
        >
          {o.label}
          {o.count !== undefined && (
            <span
              className={cn(
                "num rounded-full px-1.5 text-xs",
                value === o.value ? "bg-gold text-ivory" : "bg-muted text-muted-foreground",
              )}
            >
              {o.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function KeyValue({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="num mt-0.5 truncate font-bold text-navy">{value}</p>
    </div>
  );
}

export function SimulationNote({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground", className)}>
      {children}
    </p>
  );
}
