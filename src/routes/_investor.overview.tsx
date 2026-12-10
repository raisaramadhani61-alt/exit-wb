import { Link, createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Handshake,
  Info,
  Layers,
  Percent,
  Repeat,
  Search,
  Wallet,
} from "lucide-react";
import type { MouseEvent, ReactNode } from "react";
import { AppHeader, HeaderSearch } from "@/components/exit/AppHeader";
import {
  OverviewDonut,
  OverviewNumber,
  OverviewPerformance,
} from "@/components/exit/OverviewCharts";
import { InstrumentBadge, StatusBadge } from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { useOverviewData } from "@/hooks/useOverviewData";
import { formatDate } from "@/lib/exit/format";
import { overviewFormat } from "@/lib/exit/overview";
import { useKycStatus } from "@/lib/kyc";
import "@/components/exit/overview.css";

export const Route = createFileRoute("/_investor/overview")({
  head: () => ({
    meta: [
      { title: "Overview — EXIT" },
      {
        name: "description",
        content:
          "Ringkasan portofolio, performa investasi, peluang take-over, dan aktivitas investor EXIT.",
      },
      { property: "og:title", content: "Overview — EXIT" },
      {
        property: "og:description",
        content: "Pantau portofolio, performa investasi, dan aktivitas terbaru Anda di EXIT.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Overview,
});

function Frame({
  title,
  action,
  children,
}: {
  title: ReactNode;
  action: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overview-panel">
      <div className="overview-panel-header">
        <h3>{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}
function EmptyInvestment() {
  return (
    <div className="overview-empty">
      <Layers className="size-10 text-gold" strokeWidth={1.4} />
      <p className="text-sm font-semibold">Belum ada investasi</p>
      <Button asChild variant="goldOutline" size="sm">
        <Link to="/marketplace">
          Jelajahi Marketplace <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
function tilt(e: MouseEvent<HTMLDivElement>) {
  if (window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)").matches) return;
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty(
    "--overview-x",
    `${(0.5 - (e.clientY - rect.top) / rect.height) * 8}deg`,
  );
  e.currentTarget.style.setProperty(
    "--overview-y",
    `${((e.clientX - rect.left) / rect.width - 0.5) * 8}deg`,
  );
}
function Overview() {
  const data = useOverviewData();
  const kyc = useKycStatus();
  const { summary } = data;
  const kycLabel = kyc.error
    ? "Tidak dapat dimuat"
    : kyc.status === "approved"
      ? "Disetujui"
      : kyc.status === "rejected"
        ? "Ditolak"
        : "Menunggu";
  const stats = [
    {
      label: "Total Nilai Investasi",
      icon: Layers,
      value: summary.totalInvested,
      kind: "money" as const,
      suffix: "",
    },
    {
      label: "Return Aktual",
      icon: Wallet,
      value: summary.earned,
      kind: "money" as const,
      suffix: "",
    },
    {
      label: "Imbal Hasil Rata-rata",
      icon: Percent,
      value: summary.weightedRate,
      kind: "percent" as const,
      suffix: " p.a.",
    },
    {
      label: "Posisi Aktif",
      icon: Repeat,
      value: summary.activeCount,
      kind: "count" as const,
      suffix: " Investasi",
    },
  ];
  return (
    <div className="exit-overview">
      <AppHeader
        title="Overview"
        search={
          <HeaderSearch
            value={data.query}
            onChange={data.setQuery}
            placeholder="Cari peluang atau aktivitas..."
            className="hidden w-[min(400px,30vw)] md:flex"
          />
        }
      />
      <main className="overview-main">
        <div className="overview-welcome">
          <h2>Selamat Datang, {data.firstName}! 👋</h2>
          <p>
            Kelola portofolio, temukan peluang take over, dan jaga likuiditas investasi Anda di
            EXIT.
          </p>
        </div>
        <section
          role={kyc.error ? "alert" : "status"}
          className={`mt-4 rounded-xl border p-4 ${kyc.status === "approved" ? "border-success/30 bg-success-soft" : kyc.status === "rejected" || kyc.error ? "border-destructive/30 bg-danger-soft" : "border-gold/30 bg-beige"}`}
        >
          <div className="flex items-start gap-3">
            {kyc.error ? (
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
            ) : (
              <CheckCircle2
                className={`mt-0.5 size-5 shrink-0 ${kyc.status === "approved" ? "text-success" : kyc.status === "rejected" ? "text-destructive" : "text-gold-dark"}`}
              />
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold text-navy">Status KYC: {kycLabel}</p>
              <p className="mt-1 text-sm text-foreground/75">
                {kyc.error
                  ? kyc.error
                  : kyc.status === "approved"
                    ? "Identitas Anda telah disetujui. Aksi transaksi tersedia."
                    : kyc.status === "rejected"
                      ? `Permohonan ditolak${kyc.row?.rejection_reason ? `: ${kyc.row.rejection_reason}` : "."}`
                      : "Verifikasi identitas sedang menunggu persetujuan. Aksi transaksi belum tersedia."}
              </p>
              {kyc.error && (
                <Button variant="link" size="sm" className="mt-1" onClick={() => void kyc.reload()}>
                  Coba lagi
                </Button>
              )}
            </div>
          </div>
        </section>
        <div className="mt-4 md:hidden">
          <HeaderSearch
            value={data.query}
            onChange={data.setQuery}
            placeholder="Cari peluang atau aktivitas..."
          />
        </div>
        <div className="overview-stats">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="overview-stat"
              onMouseMove={tilt}
              onMouseLeave={(e) => {
                e.currentTarget.style.setProperty("--overview-x", "0deg");
                e.currentTarget.style.setProperty("--overview-y", "0deg");
              }}
            >
              <div className="overview-stat-bg" aria-hidden="true" />
              <span className="overview-stat-icon">
                <stat.icon className="size-7" strokeWidth={1.6} />
              </span>
              <div className="min-w-0">
                <p className="overview-stat-label">{stat.label}</p>
                <p className="overview-stat-value">
                  <OverviewNumber value={stat.value} kind={stat.kind} suffix={stat.suffix} />
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="overview-grid">
          <Frame
            title="Ringkasan Portofolio"
            action={
              <Button asChild variant="link" size="sm">
                <Link to="/portfolio">
                  Lihat Portofolio <ArrowRight />
                </Link>
              </Button>
            }
          >
            {data.hasInvestments ? <OverviewDonut data={data} /> : <EmptyInvestment />}
          </Frame>
          <Frame
            title={
              <span className="flex items-center gap-2">
                Performa Investasi{" "}
                <Info
                  className="size-4 text-muted-foreground"
                  aria-label="Grafik berdasarkan modal dan estimasi akumulasi imbal hasil"
                >
                  <title>
                    Modal dan estimasi akumulasi imbal hasil; riwayat saldo bulanan belum tersedia.
                  </title>
                </Info>
              </span>
            }
            action={
              <select
                aria-label="Periode performa investasi"
                className="overview-period"
                value={data.months}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (value === 3 || value === 6 || value === 12) data.setMonths(value);
                }}
              >
                <option value={3}>3 Bulan</option>
                <option value={6}>6 Bulan</option>
                <option value={12}>12 Bulan</option>
              </select>
            }
          >
            {data.hasInvestments ? <OverviewPerformance data={data} /> : <EmptyInvestment />}
          </Frame>
          <Frame
            title="Peluang Take Over Terbaru"
            action={
              <Button asChild variant="link" size="sm">
                <Link to="/marketplace">
                  Lihat Semua <ArrowRight />
                </Link>
              </Button>
            }
          >
            <ul>
              {data.opportunities.map((listing) => (
                <li key={listing.id} className="overview-row">
                  <span className="overview-row-icon">
                    <Building2 className="size-6" strokeWidth={1.5} />
                  </span>
                  <div className="overview-row-content">
                    <div className="overview-row-title">
                      {listing.title}{" "}
                      <InstrumentBadge instrument={listing.instrument} variant="soft" />
                    </div>
                    <p className="overview-row-meta">
                      Sisa Tenor {listing.tenorRemaining} bulan | Imbal Hasil{" "}
                      {overviewFormat(listing.returnRate, "percent")} p.a.
                    </p>
                  </div>
                  <span className="overview-row-price">
                    {overviewFormat(listing.transferPrice)}
                  </span>
                  <Button asChild variant="goldOutline" size="sm" className="h-7 px-3 text-xs">
                    <Link to="/marketplace/$listingId" params={{ listingId: listing.id }}>
                      Lihat
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
            {data.opportunities.length === 0 && (
              <div className="overview-empty">
                <Search className="size-8 text-gold" />
                <p className="text-sm text-muted-foreground">
                  {data.query ? "Tidak ada peluang yang cocok." : "Belum ada peluang tersedia."}
                </p>
              </div>
            )}
          </Frame>
          <Frame
            title="Aktivitas Terbaru"
            action={
              <Button asChild variant="link" size="sm">
                <Link to="/activity">
                  Lihat Semua <ArrowRight />
                </Link>
              </Button>
            }
          >
            <ul>
              {data.activities.map((activity) => {
                const Icon =
                  activity.category === "Transaksi" || activity.category === "Negosiasi"
                    ? Handshake
                    : activity.category === "Verifikasi"
                      ? CheckCircle2
                      : FileText;
                return (
                  <li key={activity.id} className="overview-row">
                    <span className="overview-row-icon">
                      <Icon className="size-6" strokeWidth={1.5} />
                    </span>
                    <div className="overview-row-content">
                      <p className="overview-row-title">{activity.title}</p>
                      <p className="overview-row-meta">
                        {activity.project} · {formatDate(activity.at)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      {activity.amount !== undefined && (
                        <p
                          className={`mb-1 text-xs font-bold ${activity.direction === "in" ? "text-success" : "text-navy"}`}
                        >
                          {activity.direction === "in" ? "+ " : "− "}
                          {overviewFormat(activity.amount)}
                        </p>
                      )}
                      <StatusBadge status={activity.status} />
                    </div>
                  </li>
                );
              })}
            </ul>
            {data.activities.length === 0 && (
              <div className="overview-empty">
                <FileText className="size-8 text-gold" />
                <p className="text-sm text-muted-foreground">
                  {data.query ? "Tidak ada aktivitas yang cocok." : "Belum ada aktivitas."}
                </p>
              </div>
            )}
          </Frame>
        </div>
      </main>
    </div>
  );
}
