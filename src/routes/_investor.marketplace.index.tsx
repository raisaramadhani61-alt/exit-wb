import { createFileRoute } from "@tanstack/react-router";
import { Building, Info, LayoutGrid, Layers, List, SearchX, Sparkles, Target } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { fetchSharedOffers } from "@/lib/exit/integrations/shared-offers";
import { AppHeader, HeaderSearch } from "@/components/exit/AppHeader";
import { AiAdvisor } from "@/components/exit/AiAdvisor";
import { OfferCard } from "@/components/exit/OfferCard";
import { EmptyState } from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { listingMatch } from "@/lib/exit/selectors";
import { mergeSharedOffers, useExit } from "@/lib/exit/store";
import type { Instrument } from "@/lib/exit/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_investor/marketplace/")({
  validateSearch: (search: Record<string, unknown>): { q?: string; ai?: boolean } => ({
    ...(typeof search["q"] === "string" && search["q"] ? { q: search["q"] } : {}),
    ...(search["ai"] === true || search["ai"] === "1" ? { ai: true } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Marketplace — EXIT" },
      {
        name: "description",
        content:
          "Temukan peluang take-over posisi P2P Lending dan SCF dari platform mitra terpercaya EXIT.",
      },
      { property: "og:title", content: "Marketplace — EXIT" },
      {
        property: "og:description",
        content:
          "Temukan peluang take-over posisi P2P Lending dan SCF dari platform mitra terpercaya EXIT.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Marketplace,
});

type Category = "all" | Instrument;

const DEFAULT_FILTERS = {
  partner: "all",
  instruments: [] as Instrument[],
  sector: "all",
  risk: "all",
  minReturn: "0",
  tenor: "all",
  payment: "all",
  maxPrice: "0",
};

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold text-navy">{label}</p>
      {children}
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 w-full cursor-pointer rounded-lg border bg-card px-3 text-sm font-medium text-navy outline-none focus:border-gold/70"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function Marketplace() {
  const s = useExit();
    useEffect(() => {
    let active = true;

    async function loadSharedOffers() {
      try {
        const sharedOffers = await fetchSharedOffers();

if (!active) return;

mergeSharedOffers(sharedOffers);
console.log("Shared Offers berhasil dimuat:", sharedOffers.length);
      } catch (error) {
        console.error("Gagal mengambil Shared Offers:", error);
      }
    }

    void loadSharedOffers();

      return () => {
      active = false;
    };
  }, [s.session.userId]);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(search.q ?? "");
  const [category, setCategory] = useState<Category>("all");
  const [prioritize, setPrioritize] = useState(true);
  const [f, setF] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState<"grid" | "list">("grid");
  const aiOpen = search.ai === true;
  const setAiOpen = (v: boolean) =>
    navigate({
      search: (prev) => ({ ...(prev.q ? { q: prev.q } : {}), ...(v ? { ai: true } : {}) }),
      replace: true,
    });

  const update = <K extends keyof typeof DEFAULT_FILTERS>(k: K, v: (typeof DEFAULT_FILTERS)[K]) =>
    setF((prev) => ({ ...prev, [k]: v }));

  const available = useMemo(() => {
    const buyerId = s.session.userId;

    const appliedListingIds = new Set(
      s.requests
        .filter((r) => r.buyerId === buyerId && !["Ditolak", "Selesai"].includes(r.status))
        .map((r) => r.listingId)
        .filter((id): id is string => Boolean(id)),
    );

    return s.listings.filter((l) => l.status !== "Terjual" && !appliedListingIds.has(l.id));
  }, [s.listings, s.requests, s.session.userId]);
  const counts = useMemo(
    () => ({
      all: available.length,
      P2P: available.filter((l) => l.instrument === "P2P").length,
      SCF: available.filter((l) => l.instrument === "SCF").length,
    }),
    [available],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = available
      .map((l) => ({ l, match: listingMatch(s, l) }))
      .filter(({ l }) => {
        if (category !== "all" && l.instrument !== category) return false;
        if (f.instruments.length && !f.instruments.includes(l.instrument)) return false;
        if (f.partner !== "all" && l.partnerId !== f.partner) return false;
        if (f.sector !== "all" && l.sector !== f.sector) return false;
        if (f.risk !== "all" && l.riskLevel !== f.risk) return false;
        if (Number(f.minReturn) && l.returnRate < Number(f.minReturn)) return false;
        if (f.tenor === "lt6" && l.tenorRemaining >= 6) return false;
        if (f.tenor === "6to12" && (l.tenorRemaining < 6 || l.tenorRemaining > 12)) return false;
        if (f.tenor === "gt12" && l.tenorRemaining <= 12) return false;
        if (f.payment !== "all" && l.paymentStatus !== f.payment) return false;
        if (Number(f.maxPrice) && l.transferPrice > Number(f.maxPrice)) return false;
        if (q) {
          const partner = s.partners.find((p) => p.id === l.partnerId)?.name ?? "";
          const hay = `${l.title} ${l.sector} ${l.location} ${partner} ${l.issuer}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    const sorters: Record<string, (a: (typeof list)[number], b: (typeof list)[number]) => number> =
      {
        newest: (a, b) => b.l.listedAt.localeCompare(a.l.listedAt),
        return: (a, b) => b.l.returnRate - a.l.returnRate,
        price: (a, b) => a.l.transferPrice - b.l.transferPrice,
        tenor: (a, b) => a.l.tenorRemaining - b.l.tenorRemaining,
        match: (a, b) => b.match - a.match,
      };
    list.sort((a, b) => (prioritize ? b.match - a.match : 0) || sorters[sort]!(a, b));
    return list;
  }, [available, category, f, query, prioritize, sort, s]);

  const reset = () => {
    setF(DEFAULT_FILTERS);
    setCategory("all");
    setPrioritize(false);
    setQuery("");
  };

  const tabs: { value: Category; label: string; icon: typeof Layers }[] = [
    { value: "all", label: "Semua Penawaran", icon: LayoutGrid },
    { value: "P2P", label: "P2P Lending", icon: Layers },
    { value: "SCF", label: "SCF (Securities Crowdfunding)", icon: Building },
  ];

  return (
    <>
      <AppHeader search={false} />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h1 className="text-[30px] font-extrabold leading-tight text-navy sm:text-[34px]">
              Marketplace
            </h1>
            <p className="mt-1 text-[15px] text-foreground/80">
              Temukan peluang take over investasi dari platform mitra terpercaya di EXIT.
            </p>
          </div>
          <HeaderSearch
            value={query}
            onChange={setQuery}
            placeholder="Cari proyek, sektor, lokasi, atau platform mitra..."
            className="h-12 w-full rounded-xl xl:w-[min(620px,44vw)]"
          />
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-thin">
            {tabs.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setCategory(t.value)}
                className={cn(
                  "flex h-14 shrink-0 items-center gap-3 rounded-xl border px-6 text-[15px] font-bold transition-colors",
                  category === t.value
                    ? "border-gold-light bg-beige text-navy shadow-gold"
                    : "border-border bg-card text-navy hover:border-gold/40",
                )}
              >
                <t.icon className="size-5 text-gold" />
                {t.label}
                <span className="num rounded-full bg-card px-2 py-0.5 text-xs text-gold-dark">
                  {counts[t.value]}
                </span>
              </button>
            ))}
          </div>
          <Button
            variant="default"
            size="lg"
            onClick={() => setAiOpen(true)}
            className="shrink-0 rounded-xl"
          >
            <Sparkles className="text-gold-light" /> Rekomendasi AI
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
          <aside className="exit-card h-fit space-y-5 p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-navy">Filter Penawaran</h2>
              <button
                type="button"
                onClick={reset}
                className="text-sm font-bold text-gold-dark hover:text-gold"
              >
                Reset
              </button>
            </div>

            <div className="space-y-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-beige p-3">
                <Target className="size-6 shrink-0 text-gold-dark" />
                <span className="flex-1 text-sm font-semibold leading-snug text-navy">
                  Prioritaskan yang Sesuai dengan Profil Saya
                </span>
                <Switch
                  checked={prioritize}
                  onCheckedChange={setPrioritize}
                  aria-label="Prioritaskan yang sesuai dengan profil saya"
                  className="data-[state=checked]:bg-gold"
                />
              </label>
              <p className="flex gap-1 text-xs leading-relaxed text-muted-foreground">
                Menampilkan penawaran yang paling relevan dengan profil risiko Anda (
                {s.user.riskProfile}).
                <Info
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-label="Skor kecocokan bersifat indikatif"
                />
              </p>
            </div>

            <FilterGroup label="Platform Mitra">
              <FilterSelect
                label="Platform mitra"
                value={f.partner}
                onChange={(v) => update("partner", v)}
                options={[
                  { value: "all", label: "Semua Mitra" },
                  ...s.partners.map((p) => ({ value: p.id, label: p.name })),
                ]}
              />
            </FilterGroup>

            <FilterGroup label="Jenis Instrumen">
              {(["P2P", "SCF"] as Instrument[]).map((i) => (
                <label
                  key={i}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground/85"
                >
                  <input
                    type="checkbox"
                    checked={f.instruments.includes(i)}
                    onChange={(e) =>
                      update(
                        "instruments",
                        e.target.checked
                          ? [...f.instruments, i]
                          : f.instruments.filter((x) => x !== i),
                      )
                    }
                    className="size-[18px] cursor-pointer accent-gold"
                  />
                  {i === "P2P" ? "P2P Lending" : "SCF (Securities Crowdfunding)"}
                </label>
              ))}
            </FilterGroup>

            <FilterGroup label="Sektor">
              <FilterSelect
                label="Sektor"
                value={f.sector}
                onChange={(v) => update("sector", v)}
                options={[
                  { value: "all", label: "Semua Sektor" },
                  { value: "Properti", label: "Properti" },
                  { value: "Infrastruktur", label: "Infrastruktur" },
                  { value: "Agribisnis", label: "Agribisnis" },
                  { value: "UMKM", label: "Bisnis & UMKM" },
                  { value: "Logistik", label: "Logistik" },
                  { value: "Kesehatan", label: "Kesehatan" },
                ]}
              />
            </FilterGroup>

            <FilterGroup label="Tingkat Risiko">
              <FilterSelect
                label="Tingkat risiko"
                value={f.risk}
                onChange={(v) => update("risk", v)}
                options={[
                  { value: "all", label: "Semua Tingkat Risiko" },
                  { value: "Rendah", label: "Rendah" },
                  { value: "Sedang", label: "Sedang" },
                  { value: "Tinggi", label: "Tinggi" },
                ]}
              />
            </FilterGroup>

            <div className="grid grid-cols-2 gap-3">
              <FilterGroup label="Imbal Hasil">
                <FilterSelect
                  label="Minimal imbal hasil"
                  value={f.minReturn}
                  onChange={(v) => update("minReturn", v)}
                  options={[
                    { value: "0", label: "Semua" },
                    { value: "10", label: "≥ 10%" },
                    { value: "11", label: "≥ 11%" },
                    { value: "12", label: "≥ 12%" },
                  ]}
                />
              </FilterGroup>
              <FilterGroup label="Nilai Posisi">
                <FilterSelect
                  label="Maksimal nilai posisi"
                  value={f.maxPrice}
                  onChange={(v) => update("maxPrice", v)}
                  options={[
                    { value: "0", label: "Semua" },
                    { value: "25000000", label: "≤ Rp25 jt" },
                    { value: "50000000", label: "≤ Rp50 jt" },
                    { value: "100000000", label: "≤ Rp100 jt" },
                  ]}
                />
              </FilterGroup>
            </div>

            <FilterGroup label="Sisa Tenor">
              <FilterSelect
                label="Sisa tenor"
                value={f.tenor}
                onChange={(v) => update("tenor", v)}
                options={[
                  { value: "all", label: "Semua Tenor" },
                  { value: "lt6", label: "Di bawah 6 bulan" },
                  { value: "6to12", label: "6–12 bulan" },
                  { value: "gt12", label: "Di atas 12 bulan" },
                ]}
              />
            </FilterGroup>

            <FilterGroup label="Status Pembayaran">
              <FilterSelect
                label="Status pembayaran"
                value={f.payment}
                onChange={(v) => update("payment", v)}
                options={[
                  { value: "all", label: "Semua Status" },
                  { value: "Lancar", label: "Lancar" },
                  { value: "Dalam Perhatian", label: "Dalam Perhatian" },
                ]}
              />
            </FilterGroup>
          </aside>

          <section className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold text-navy">
                <span className="num">{results.length}</span> Penawaran Tersedia
              </h2>
              <div className="flex items-center gap-2">
                <label htmlFor="sort" className="text-sm font-medium text-foreground/80">
                  Urutkan:
                </label>
                <select
                  id="sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="h-10 cursor-pointer rounded-lg border bg-card px-3 text-sm font-semibold text-navy outline-none focus:border-gold/70"
                >
                  <option value="newest">Terbaru</option>
                  <option value="match">Kecocokan Tertinggi</option>
                  <option value="return">Imbal Hasil Tertinggi</option>
                  <option value="price">Harga Terendah</option>
                  <option value="tenor">Tenor Terpendek</option>
                </select>
                <div className="flex gap-1">
                  {(["grid", "list"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-label={v === "grid" ? "Tampilan grid" : "Tampilan daftar"}
                      aria-pressed={view === v}
                      onClick={() => setView(v)}
                      className={cn(
                        "grid size-10 place-items-center rounded-lg",
                        view === v ? "bg-gold text-ivory" : "bg-card text-navy hover:bg-muted",
                      )}
                    >
                      {v === "grid" ? (
                        <LayoutGrid className="size-5" />
                      ) : (
                        <List className="size-5" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {results.length === 0 ? (
              <div className="exit-card">
                <EmptyState
                  icon={SearchX}
                  title="Tidak ada penawaran yang sesuai"
                  description="Coba ubah kata kunci atau reset filter untuk melihat semua penawaran."
                  action={
                    <Button variant="goldOutline" onClick={reset}>
                      Reset Filter
                    </Button>
                  }
                />
              </div>
            ) : (
              <div
                className={cn(
                  "grid gap-4",
                  view === "grid" ? "sm:grid-cols-2 2xl:grid-cols-3" : "grid-cols-1",
                )}
              >
                {results.map(({ l, match }) => (
                  <OfferCard
                    key={l.id}
                    listing={l}
                    partner={s.partners.find((p) => p.id === l.partnerId)}
                    match={match}
                    favorite={s.favorites.includes(l.id)}
                    layout={view}
                  />
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Persentase kecocokan adalah skor indikatif berdasarkan profil risiko, tenor, status
              pembayaran, dan karakteristik investasi — bukan jaminan kesesuaian atau kinerja
              investasi.
            </p>
          </section>
        </div>
      </main>
      <AiAdvisor open={aiOpen} onOpenChange={setAiOpen} />
    </>
  );
}
