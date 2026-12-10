import { useState, type MouseEvent, type ReactNode } from "react";
import { ArrowRight, Building2, Layers, Network, Search, ShieldCheck, Users } from "lucide-react";
import { AppHeader } from "./AppHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useExit } from "@/lib/exit/store";
import type { Partner } from "@/lib/exit/types";
import tower from "@/assets/login-tower.jpg";

// Presentation-only extension: preserve the stored partner records unchanged.
type PartnerView = Partner & { logoUrl?: string; status?: string };
function partnerStatus(partner: PartnerView) {
  return partner.status ?? (partner.verified ? partner.license : "Belum terverifikasi");
}
function moveBackground(event: MouseEvent<HTMLElement>, banner = false) {
  if (
    window.matchMedia("(max-width: 767px), (hover: none), (prefers-reduced-motion: reduce)").matches
  )
    return;
  const box = event.currentTarget.getBoundingClientRect();
  const x = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width) * 2 - 1));
  const y = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height) * 2 - 1));
  event.currentTarget.style.setProperty(
    banner ? "--partner-pan" : "--partner-y",
    `${x * (banner ? 8 : 4)}${banner ? "px" : "deg"}`,
  );
  if (!banner) event.currentTarget.style.setProperty("--partner-x", `${-y * 4}deg`);
}
function resetBackground(event: MouseEvent<HTMLElement>) {
  for (const key of ["--partner-pan", "--partner-x", "--partner-y"])
    event.currentTarget.style.removeProperty(key);
}
function DepthCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <article
      className={`partner-depth ${className}`}
      onMouseMove={(e) => moveBackground(e)}
      onMouseLeave={resetBackground}
    >
      <span className="partner-depth-bg" aria-hidden="true" />
      {children}
    </article>
  );
}
function Wordmark({ partner }: { partner: PartnerView }) {
  return partner.logoUrl ? (
    <img className="partner-logo" src={partner.logoUrl} alt={partner.name} />
  ) : (
    <div className={`partner-wordmark partner-wordmark-${partner.mark}`}>
      <Building2 strokeWidth={1.4} aria-hidden="true" />
      <span>{partner.name}</span>
    </div>
  );
}
function InstrumentTags({ partner }: { partner: Partner }) {
  return (
    <div className="partner-tags">
      {partner.instruments.map((instrument) => (
        <span
          key={instrument}
          className={instrument === "P2P" ? "bg-steel-bg text-steel" : "bg-beige text-gold-dark"}
        >
          {instrument === "P2P" ? "P2P Lending" : "SCF"}
        </span>
      ))}
    </div>
  );
}

export function PartnersPage() {
  const { partners } = useExit();
  const [query, setQuery] = useState("");
  const [instrument, setInstrument] = useState("all");
  const [selected, setSelected] = useState<PartnerView | null>(null);
  const normalized = query.trim().toLocaleLowerCase("id");
  const filtered = partners.filter(
    (partner) =>
      (instrument === "all" || partner.instruments.some((value) => value === instrument)) &&
      `${partner.name} ${partner.description} ${partner.tagline}`
        .toLocaleLowerCase("id")
        .includes(normalized),
  );
  const instrumentCount = new Set(partners.flatMap((partner) => partner.instruments)).size;
  const licensedCount = partners.filter(
    (partner) => partner.verified && partner.licenseNo && /OJK/i.test(partner.license),
  ).length;
  const stats = [
    {
      icon: Users,
      value: String(partners.length),
      label: "Platform Mitra",
      hint: "Terintegrasi dalam EXIT",
    },
    {
      icon: Layers,
      value: `${instrumentCount} Jenis Instrumen`,
      label: "P2P Lending dan SCF",
      hint: "Pilihan investasi",
    },
    {
      icon: Network,
      value: "Satu Ekosistem",
      label: "Investasi, Take-over, dan Monitoring",
      hint: "Terhubung dalam EXIT",
    },
    {
      icon: ShieldCheck,
      value: "Mitra Berizin OJK",
      label: `${licensedCount} mitra dengan izin pada data platform`,
      hint: "Berdasarkan data mitra",
    },
  ];
  return (
    <div className="exit-partners">
      <AppHeader title="Our Partners" search={false} />
      <main className="partners-main">
        <div className="partners-intro">
          <h1>Our Partners</h1>
          <p>Mitra platform investasi yang terintegrasi dengan EXIT.</p>
        </div>
        <section
          className="partners-banner"
          onMouseMove={(e) => moveBackground(e, true)}
          onMouseLeave={resetBackground}
        >
          <div className="partners-banner-media" aria-hidden="true">
            <img src={tower} alt="" />
          </div>
          <div className="partners-banner-arc" aria-hidden="true" />
          <div className="partners-banner-copy">
            <span className="partners-eyebrow">
              <Network className="size-4" /> EKOSISTEM EXIT
            </span>
            <h2>Jaringan Mitra Investasi Terpercaya</h2>
            <p>
              EXIT terintegrasi dengan berbagai platform investasi untuk memberikan lebih banyak
              pilihan investasi dan likuiditas bagi Anda.
            </p>
          </div>
        </section>
        <div className="partners-stats">
          {stats.map((stat) => (
            <DepthCard key={stat.value} className="partner-stat">
              <span className="partner-stat-icon">
                <stat.icon strokeWidth={1.6} />
              </span>
              <div>
                <strong>{stat.value}</strong>
                <p>{stat.label}</p>
                <span>{stat.hint}</span>
              </div>
            </DepthCard>
          ))}
        </div>
        <section className="partners-directory">
          <div className="partners-directory-header">
            <div>
              <h2>Daftar Mitra EXIT</h2>
              <p>{filtered.length} platform mitra</p>
            </div>
            <div className="partners-filters">
              <div className="partner-search">
                <Search className="size-4" />
                <Input
                  aria-label="Cari mitra"
                  placeholder="Cari mitra..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <Select value={instrument} onValueChange={setInstrument}>
                <SelectTrigger aria-label="Filter instrumen mitra">
                  <SelectValue placeholder="Semua Instrumen" />
                </SelectTrigger>
                <SelectContent className="exit-dashboard">
                  <SelectItem value="all">Semua Instrumen</SelectItem>
                  <SelectItem value="P2P">P2P Lending</SelectItem>
                  <SelectItem value="SCF">SCF</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="partners-grid">
            {filtered.map((partner) => (
              <DepthCard key={partner.id} className="partner-card">
                <span className="partner-status">
                  <ShieldCheck className="size-3" />
                  {partnerStatus(partner)}
                </span>

                <Wordmark partner={partner} />
                <InstrumentTags partner={partner} />

                <p className="partner-description">{partner.description}</p>

                <div className="partner-actions">
                  <Button
                    variant="goldOutline"
                    className="partner-detail"
                    onClick={() => setSelected(partner)}
                  >
                    Baca Selengkapnya <ArrowRight />
                  </Button>

                  <Button
                    variant="goldOutline"
                    className="partner-detail"
                    onClick={() => {
                      const website = partner.website?.trim();
                      if (!website) return;
                      const url = /^https?:\/\//i.test(website) ? website : `https://${website}`;
                      window.open(url, "_blank", "noopener,noreferrer");
                    }}
                  >
                    Kunjungi Platform <ArrowRight />
                  </Button>
                </div>
              </DepthCard>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="partners-empty">
              <Search className="size-9 text-gold" />
              <h3>Mitra tidak ditemukan</h3>
              <p>Tidak ada mitra yang sesuai dengan pencarian ini.</p>
              <Button
                variant="goldOutline"
                onClick={() => {
                  setQuery("");
                  setInstrument("all");
                }}
              >
                Reset filter
              </Button>
            </div>
          )}
        </section>
      </main>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="exit-dashboard partner-dialog">
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
            <DialogDescription>{selected?.tagline}</DialogDescription>
          </DialogHeader>
          {selected && (
            <>
              <Wordmark partner={selected} />
              <InstrumentTags partner={selected} />
              <p className="text-sm leading-7 text-muted-foreground">{selected.description}</p>
              <div className="partner-dialog-status">
                <ShieldCheck className="size-4" />
                {partnerStatus(selected)}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
