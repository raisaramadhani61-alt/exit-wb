import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  BriefcaseBusiness,
  CalendarClock,
  ChevronRight,
  Layers,
  Search,
  Store,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/exit/AppHeader";
import { AllocationDonut, PerformanceChart } from "@/components/exit/PortfolioCharts";
import {
  EmptyState,
  InstrumentBadge,
  PageIntro,
  Panel,
  SegmentTabs,
  SimulationNote,
  StatCard,
  StatusBadge,
} from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { formatDate, formatPercent, formatRupiah, formatRupiahShort } from "@/lib/exit/format";
import { projectImage } from "@/lib/exit/images";
import {
  POSITION_STATUSES,
  allocation,
  daysUntil,
  performanceSeries,
  type AllocationDimension,
} from "@/lib/exit/portfolio";
import { partnerName, portfolioSummary } from "@/lib/exit/selectors";
import { useExit } from "@/lib/exit/store";
import type { Instrument, Position } from "@/lib/exit/types";
import { cn } from "@/lib/utils";

const TITLE = "Portfolio — EXIT";
const DESCRIPTION =
  "Pantau nilai portofolio, alokasi, performa imbal hasil, dan seluruh posisi P2P Lending serta SCF Anda di EXIT.";

export const Route = createFileRoute("/_investor/portfolio/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Portfolio,
});

type Tab = "all" | Instrument;
type Period = 6 | 12;

const selectClass =
  "h-10 cursor-pointer rounded-lg border bg-card px-3 text-sm font-medium text-navy outline-none focus:border-gold/70";

function TenorCell({ p }: { p: Position }) {
  const done = p.tenorTotal ? ((p.tenorTotal - p.tenorRemaining) / p.tenorTotal) * 100 : 100;
  return (
    <div className="min-w-[96px]">
      <p className="num font-semibold text-navy">
        {p.tenorRemaining}{" "}
        <span className="font-normal text-muted-foreground">/ {p.tenorTotal} bln</span>
      </p>
      <div className="mt-1.5 h-1.5 rounded-full bg-muted">
        <div className="h-full rounded-full bg-gold" style={{ width: `${done}%` }} />
      </div>
    </div>
  );
}

function Portfolio() {
  const s = useExit();
  const navigate = useNavigate();
  const sum = portfolioSummary(s);
  const [tab, setTab] = useState<Tab>("all");
  const [status, setStatus] = useState<string>("all");
  const [q, setQ] = useState("");
  const [allocBy, setAllocBy] = useState<AllocationDimension>("instrument");
  const [period, setPeriod] = useState<Period>(6);

  const now = useMemo(() => new Date(), []);
  const slices = useMemo(() => allocation(s.positions, allocBy), [s.positions, allocBy]);
  const series = useMemo(
    () => performanceSeries(s.positions, period, now),
    [s.positions, period, now],
  );
  const growth = (series.at(-1)?.earned ?? 0) - (series[0]?.earned ?? 0);

  const counts = {
    all: s.positions.length,
    P2P: s.positions.filter((p) => p.instrument === "P2P").length,
    SCF: s.positions.filter((p) => p.instrument === "SCF").length,
  };

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return s.positions.filter(
      (p) =>
        (tab === "all" || p.instrument === tab) &&
        (status === "all" || p.status === status) &&
        (!term ||
          `${p.title} ${p.location} ${p.sector} ${partnerName(s, p.partnerId)}`
            .toLowerCase()
            .includes(term)),
    );
  }, [s, tab, status, q]);

  const upcoming = useMemo(
    () =>
      s.positions
        .filter(
          (p) =>
            (p.status === "Aktif" || p.status === "Dalam Proses Take-Over") &&
            p.nextPaymentAmount > 0,
        )
        .sort((a, b) => a.nextPaymentDate.localeCompare(b.nextPaymentDate))
        .slice(0, 4),
    [s.positions],
  );

  const inTakeover = s.positions.filter((p) => p.status === "Dalam Proses Take-Over").length;
  const open = (id: string) =>
    navigate({ to: "/portfolio/$positionId", params: { positionId: id } });

  return (
    <>
      <AppHeader search={false} />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <PageIntro
          title="Portfolio"
          description="Pantau seluruh investasi Anda di EXIT."
          actions={
            <Button variant="goldOutline" asChild>
              <Link to="/marketplace">
                <Store /> Cari Peluang Take-Over
              </Link>
            </Button>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Layers}
            label="Total Nilai Portofolio"
            value={formatRupiahShort(sum.portfolioValue)}
            hint="Sisa pokok + imbal hasil diterima"
          />
          <StatCard
            icon={Wallet}
            label="Modal Diinvestasikan"
            value={formatRupiahShort(sum.totalInvested)}
            hint={`Imbal hasil diterima ${formatRupiahShort(sum.earned)}`}
          />
          <StatCard
            icon={TrendingUp}
            label="Estimasi Imbal Hasil"
            value={formatRupiahShort(sum.estimatedReturn)}
            hint={`Rata-rata ${formatPercent(sum.weightedRate)} p.a. hingga jatuh tempo`}
          />
          <StatCard
            icon={BriefcaseBusiness}
            label="Posisi Aktif"
            value={`${sum.activeCount} Investasi`}
            hint={
              inTakeover ? `${inTakeover} dalam proses take-over` : "Tidak ada proses take-over"
            }
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <Panel
            title="Komposisi Portofolio"
            action={
              <SegmentTabs
                value={allocBy}
                onChange={setAllocBy}
                options={[
                  { value: "instrument", label: "Instrumen" },
                  { value: "sector", label: "Sektor" },
                ]}
              />
            }
          >
            <AllocationDonut
              slices={slices}
              centerValue={formatRupiahShort(sum.outstanding)}
              centerLabel="Sisa Pokok Aktif"
            />
          </Panel>
          <Panel
            title={
              <div>
                <h2 className="text-[17px] font-bold text-navy">Performa Portofolio</h2>
                <p className="text-xs text-muted-foreground">
                  Imbal hasil kumulatif yang telah diterima
                </p>
              </div>
            }
            action={
              <select
                aria-label="Periode performa"
                value={period}
                onChange={(e) => setPeriod(Number(e.target.value) as Period)}
                className={selectClass}
              >
                <option value={6}>6 Bulan</option>
                <option value={12}>12 Bulan</option>
              </select>
            }
          >
            <div className="mb-2 flex flex-wrap items-baseline gap-x-3">
              <p className="num text-2xl font-extrabold text-navy">
                {formatRupiah(sum.earned, { spaced: true })}
              </p>
              <p className="num text-sm font-semibold text-success">
                +{formatRupiahShort(growth)}{" "}
                <span className="font-normal text-muted-foreground">dalam {period} bulan</span>
              </p>
            </div>
            <PerformanceChart data={series} />
          </Panel>
        </div>

        <Panel title="Posisi Investasi" bodyClassName="p-0">
          <div className="flex flex-col gap-3 px-5 pb-4 pt-4 lg:flex-row lg:items-center lg:justify-between">
            <SegmentTabs
              value={tab}
              onChange={setTab}
              options={[
                { value: "all", label: "Semua", count: counts.all },
                { value: "P2P", label: "P2P Lending", count: counts.P2P },
                { value: "SCF", label: "SCF", count: counts.SCF },
              ]}
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="flex h-10 items-center gap-2 rounded-lg border bg-card px-3 focus-within:border-gold/70">
                <Search className="size-4 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Cari proyek atau mitra..."
                  aria-label="Cari posisi"
                  className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground sm:w-52"
                />
              </label>
              <select
                aria-label="Filter status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={selectClass}
              >
                <option value="all">Semua Status</option>
                {POSITION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {rows.length === 0 ? (
            <div className="border-t">
              <EmptyState
                icon={BriefcaseBusiness}
                title="Tidak ada posisi yang sesuai"
                description="Ubah tab, status, atau kata kunci pencarian untuk melihat posisi lainnya."
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto border-t scrollbar-thin md:block">
                <table className="w-full min-w-[1080px] text-sm">
                  <thead>
                    <tr className="bg-ivory text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      <th className="px-5 py-3">Proyek</th>
                      <th className="px-3 py-3">Mitra</th>
                      <th className="px-3 py-3">Instrumen</th>
                      <th className="px-3 py-3 text-right">Investasi Awal</th>
                      <th className="px-3 py-3 text-right">Sisa Pokok</th>
                      <th className="px-3 py-3 text-right">Imbal Hasil</th>
                      <th className="px-3 py-3">Sisa Tenor</th>
                      <th className="px-3 py-3">Pembayaran</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {rows.map((p) => (
                      <tr
                        key={p.id}
                        onClick={() => open(p.id)}
                        className={cn(
                          "cursor-pointer transition-colors hover:bg-beige/40",
                          p.status === "Dialihkan" && "opacity-70",
                        )}
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={projectImage(p.image)}
                              alt=""
                              width={1024}
                              height={640}
                              loading="lazy"
                              className="h-11 w-14 shrink-0 rounded-lg object-cover"
                            />
                            <div className="min-w-0">
                              <p className="max-w-[230px] truncate font-semibold text-navy">
                                {p.title}
                              </p>
                              <div className="mt-1">
                                <StatusBadge
                                  status={p.status}
                                  className="px-2 py-0.5 text-[11px]"
                                />
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 font-medium text-foreground/85">
                          {partnerName(s, p.partnerId)}
                        </td>
                        <td className="px-3 py-3.5">
                          <InstrumentBadge instrument={p.instrument} variant="soft" />
                        </td>
                        <td className="num px-3 py-3.5 text-right font-semibold text-navy">
                          {formatRupiah(p.invested)}
                        </td>
                        <td className="num px-3 py-3.5 text-right font-semibold text-navy">
                          {formatRupiah(p.outstanding)}
                        </td>
                        <td className="px-3 py-3.5 text-right">
                          <p className="num font-semibold text-navy">
                            {formatPercent(p.returnRate)} p.a.
                          </p>
                          <p className="num text-xs text-success">+{formatRupiah(p.earned)}</p>
                        </td>
                        <td className="px-3 py-3.5">
                          <TenorCell p={p} />
                        </td>
                        <td className="px-3 py-3.5">
                          <StatusBadge status={p.paymentStatus} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link
                            to="/portfolio/$positionId"
                            params={{ positionId: p.id }}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 rounded-lg border border-gold/70 px-3 py-1.5 text-sm font-semibold text-gold-dark hover:bg-beige"
                          >
                            Detail <ChevronRight className="size-4" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <ul className="divide-y border-t md:hidden">
                {rows.map((p) => (
                  <li key={p.id}>
                    <Link
                      to="/portfolio/$positionId"
                      params={{ positionId: p.id }}
                      className="block space-y-3 px-5 py-4 hover:bg-beige/40"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={projectImage(p.image)}
                          alt=""
                          width={1024}
                          height={640}
                          loading="lazy"
                          className="h-12 w-16 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-navy">{p.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {partnerName(s, p.partnerId)}
                          </p>
                        </div>
                        <InstrumentBadge instrument={p.instrument} variant="soft" />
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-muted-foreground">Investasi Awal</p>
                          <p className="num font-semibold text-navy">{formatRupiah(p.invested)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Sisa Pokok</p>
                          <p className="num font-semibold text-navy">
                            {formatRupiah(p.outstanding)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Imbal Hasil</p>
                          <p className="num font-semibold text-navy">
                            {formatPercent(p.returnRate)} p.a.
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Sisa Tenor</p>
                          <p className="num font-semibold text-navy">{p.tenorRemaining} bulan</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <StatusBadge status={p.status} />
                        <StatusBadge status={p.paymentStatus} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>

        <Panel title="Pembayaran Mendatang">
          {upcoming.length === 0 ? (
            <EmptyState icon={CalendarClock} title="Belum ada jadwal pembayaran" />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {upcoming.map((p) => {
                const d = daysUntil(p.nextPaymentDate, now);
                return (
                  <li key={p.id}>
                    <Link
                      to="/portfolio/$positionId"
                      params={{ positionId: p.id }}
                      className="block rounded-xl border bg-ivory p-4 transition-colors hover:border-gold/60"
                    >
                      <div className="flex items-center gap-2">
                        <span className="grid size-9 place-items-center rounded-lg bg-beige text-gold">
                          <CalendarClock className="size-5" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-navy">{p.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(p.nextPaymentDate)}
                          </p>
                        </div>
                      </div>
                      <p className="num mt-3 text-lg font-extrabold text-navy">
                        {formatRupiah(p.nextPaymentAmount)}
                      </p>
                      <p
                        className={cn(
                          "text-xs font-semibold",
                          d < 0
                            ? "text-destructive"
                            : d <= 7
                              ? "text-gold-dark"
                              : "text-muted-foreground",
                        )}
                      >
                        {d < 0
                          ? `Terlambat ${Math.abs(d)} hari`
                          : d === 0
                            ? "Jatuh tempo hari ini"
                            : `${d} hari lagi`}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <SimulationNote>
          Nilai dan grafik merupakan simulasi prototipe berdasarkan data posisi Anda, bukan laporan
          keuangan resmi.
        </SimulationNote>
      </main>
    </>
  );
}
