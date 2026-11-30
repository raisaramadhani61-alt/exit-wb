import { Link, createFileRoute } from "@tanstack/react-router";
import { Layers, Percent, Repeat, Sparkles, Wallet } from "lucide-react";
import { useMemo } from "react";
import { AppHeader } from "@/components/exit/AppHeader";
import { InstrumentBadge, Panel, PanelLink, StatCard, StatusBadge } from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { formatDate, formatPercent, formatRupiah } from "@/lib/exit/format";
import { listingMatch, portfolioSummary } from "@/lib/exit/selectors";
import { useExit } from "@/lib/exit/store";

export const Route = createFileRoute("/_investor/overview")({
  head: () => ({
    meta: [
      { title: "Overview — EXIT" },
      { name: "description", content: "Ringkasan portofolio, peluang take-over, dan aktivitas investor EXIT." },
      { property: "og:title", content: "Overview — EXIT" },
      { property: "og:description", content: "Ringkasan portofolio, peluang take-over, dan aktivitas investor EXIT." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Overview,
});

function Overview() {
  const s = useExit();
  const sum = portfolioSummary(s);
  const top = useMemo(
    () =>
      s.listings
        .filter((l) => !l.mine && l.status === "Tersedia")
        .map((l) => ({ l, m: listingMatch(s, l) }))
        .sort((a, b) => b.m - a.m)
        .slice(0, 3),
    [s],
  );

  return (
    <>
      <AppHeader title="Overview" />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div>
          <h2 className="text-[28px] font-extrabold text-navy">Selamat Datang, {s.user.name.split(" ")[0]}! 👋</h2>
          <p className="text-foreground/75">Kelola portofolio, temukan peluang take over, dan jaga likuiditas investasi Anda di EXIT.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Layers} label="Total Nilai Investasi" value={formatRupiah(sum.totalInvested, { spaced: true })} />
          <StatCard icon={Wallet} label="Imbal Hasil Diterima" value={formatRupiah(sum.earned, { spaced: true })} />
          <StatCard icon={Percent} label="Imbal Hasil Rata-rata" value={`${formatPercent(sum.weightedRate)} p.a.`} />
          <StatCard icon={Repeat} label="Posisi Aktif" value={`${sum.activeCount} Investasi`} />
        </div>
        <div className="flex flex-col gap-4 rounded-2xl bg-sidebar-gradient p-6 text-on-navy sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold">Belum yakin memilih penawaran?</p>
            <p className="text-sm text-on-navy-muted">Ceritakan tujuan investasi Anda dan dapatkan rekomendasi AI beserta alasannya.</p>
          </div>
          <Button variant="gold" asChild>
            <Link to="/marketplace" search={{ ai: true }}>
              <Sparkles /> Rekomendasi AI
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <Panel title="Peluang Take Over Terbaru" action={<PanelLink to="/marketplace">Lihat Semua</PanelLink>}>
            <ul className="divide-y">
              {top.map(({ l, m }) => (
                <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 truncate font-semibold text-navy">
                      {l.title} <InstrumentBadge instrument={l.instrument} variant="soft" />
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Sisa Tenor {l.tenorRemaining} bulan | Imbal Hasil {formatPercent(l.returnRate)} p.a. | Cocok {m}%
                    </p>
                  </div>
                  <Link to="/marketplace/$listingId" params={{ listingId: l.id }} className="shrink-0 rounded-lg border border-gold/70 px-3 py-1.5 text-sm font-semibold text-gold-dark hover:bg-beige">
                    Lihat
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Aktivitas Terbaru">
            <ul className="divide-y">
              {s.activities.slice(0, 4).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-navy">{a.title}</p>
                    <p className="truncate text-sm text-muted-foreground">{a.project} • {formatDate(a.at)}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </main>
    </>
  );
}
