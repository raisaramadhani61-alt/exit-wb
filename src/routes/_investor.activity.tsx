import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Handshake,
  History,
  Search,
  Tag,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/exit/AppHeader";
import { EmptyState, KeyValue, PageIntro, StatusBadge } from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ACTIVITY_CATEGORIES,
  ACTIVITY_STATUSES,
  activityCsv,
  filterActivities,
  type ActivityFilters,
} from "@/lib/exit/activity";
import { formatDate, formatDateTime, formatRupiah, formatTime } from "@/lib/exit/format";
import { useExit } from "@/lib/exit/store";
import type { Activity, ActivityCategory } from "@/lib/exit/types";

const TITLE = "Activity History — EXIT";
const DESCRIPTION =
  "Riwayat transaksi, penawaran, negosiasi, verifikasi, dan pembayaran investasi Anda di EXIT.";

export const Route = createFileRoute("/_investor/activity")({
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
  component: ActivityHistory,
});

const ICONS: Record<ActivityCategory, LucideIcon> = {
  Transaksi: FileText,
  Penawaran: Tag,
  Negosiasi: Handshake,
  Verifikasi: BadgeCheck,
  Pembayaran: Wallet,
};
const INITIAL_FILTERS: ActivityFilters = {
  query: "",
  category: "all",
  status: "all",
  from: "",
  to: "",
};
const PAGE_SIZE = 10;

function Amount({ activity }: { activity: Activity }) {
  if (activity.amount === undefined) return <span className="text-muted-foreground">—</span>;
  const Icon =
    activity.direction === "in"
      ? ArrowDownLeft
      : activity.direction === "out"
        ? ArrowUpRight
        : null;
  return (
    <span
      className={`num inline-flex items-center gap-1 whitespace-nowrap font-semibold ${activity.direction === "in" ? "text-success" : "text-navy"}`}
    >
      {Icon && (
        <Icon
          aria-label={activity.direction === "in" ? "Dana masuk" : "Dana keluar"}
          className="size-4"
        />
      )}
      {formatRupiah(activity.amount)}
    </span>
  );
}

function ActivityHistory() {
  const s = useExit();
  const [filters, setFilters] = useState<ActivityFilters>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Activity | null>(null);
  const rows = useMemo(() => filterActivities(s.activities, filters), [s.activities, filters]);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const invalidDates = Boolean(filters.from && filters.to && filters.from > filters.to);
  const active =
    filters.query !== "" ||
    filters.category !== "all" ||
    filters.status !== "all" ||
    filters.from !== "" ||
    filters.to !== "";
  const change = (patch: Partial<ActivityFilters>) => {
    setFilters((previous) => ({ ...previous, ...patch }));
    setPage(1);
  };
  const reset = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };
  const exportCsv = () => {
    const url = URL.createObjectURL(
      new Blob([activityCsv(rows)], { type: "text/csv;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "exit-activity-history.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <AppHeader search={false} />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <PageIntro
          title="Activity History"
          description="Lihat seluruh riwayat aktivitas dan transaksi Anda."
          actions={
            <Button variant="goldOutline" onClick={exportCsv} disabled={rows.length === 0}>
              <Download /> Ekspor CSV
            </Button>
          }
        />

        <div className="flex flex-wrap gap-1 border-b pb-3" aria-label="Kategori aktivitas">
          <Button
            variant={filters.category === "all" ? "secondary" : "ghost"}
            aria-pressed={filters.category === "all"}
            onClick={() => change({ category: "all" })}
          >
            <History /> Semua Aktivitas{" "}
            <span className="num text-xs text-muted-foreground">{s.activities.length}</span>
          </Button>
          {ACTIVITY_CATEGORIES.map((category) => {
            const Icon = ICONS[category];
            return (
              <Button
                key={category}
                variant={filters.category === category ? "secondary" : "ghost"}
                aria-pressed={filters.category === category}
                onClick={() => change({ category })}
              >
                <Icon /> {category}
              </Button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(200px,1fr)_170px_160px_160px]">
          <label className="flex h-10 items-center gap-2 rounded-lg border bg-card px-3 focus-within:ring-2 focus-within:ring-ring">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              aria-label="Cari aktivitas"
              placeholder="Cari aktivitas, proyek, referensi..."
              value={filters.query}
              onChange={(e) => change({ query: e.target.value })}
              className="min-w-0 w-full bg-transparent text-sm outline-none"
            />
          </label>
          <select
            aria-label="Status aktivitas"
            value={filters.status}
            onChange={(e) => {
              const status = ACTIVITY_STATUSES.find((value) => value === e.target.value) ?? "all";
              change({ status });
            }}
            className="h-10 min-w-0 rounded-lg border bg-card px-3 text-sm focus:ring-2 focus:ring-ring"
          >
            <option value="all">Semua Status</option>
            {ACTIVITY_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
          <label className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            Dari
            <input
              type="date"
              aria-label="Dari tanggal"
              value={filters.from}
              max={filters.to || undefined}
              onChange={(e) => change({ from: e.target.value })}
              className="h-10 min-w-0 w-full rounded-lg border bg-card px-2 text-sm text-foreground focus:ring-2 focus:ring-ring"
            />
          </label>
          <label className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
            Sampai
            <input
              type="date"
              aria-label="Sampai tanggal"
              value={filters.to}
              min={filters.from || undefined}
              onChange={(e) => change({ to: e.target.value })}
              className="h-10 min-w-0 w-full rounded-lg border bg-card px-2 text-sm text-foreground focus:ring-2 focus:ring-ring"
            />
          </label>
        </div>
        {invalidDates && (
          <p role="alert" className="text-sm text-destructive">
            Tanggal akhir harus sama atau setelah tanggal awal.
          </p>
        )}
        <div className="flex items-center justify-between gap-3 text-sm">
          <p aria-live="polite" className="text-muted-foreground">
            <span className="num font-semibold text-navy">{rows.length}</span> aktivitas
            {active ? ` dari ${s.activities.length}` : ""}
          </p>
          {active && (
            <Button variant="ghost" size="sm" onClick={reset}>
              Reset Filter
            </Button>
          )}
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={History}
            title={
              s.activities.length === 0 ? "Belum ada aktivitas" : "Tidak ada aktivitas ditemukan"
            }
            description={
              s.activities.length === 0
                ? "Riwayat transaksi Anda akan muncul di sini."
                : "Tidak ada catatan yang sesuai dengan pencarian dan filter Anda."
            }
            action={
              active ? (
                <Button variant="goldOutline" onClick={reset}>
                  Reset Filter
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-y bg-muted/60 text-xs text-muted-foreground">
                  <tr>
                    {[
                      "Aktivitas / Proyek",
                      "Tanggal & Waktu",
                      "Referensi",
                      "Nominal",
                      "Status",
                      "",
                    ].map((title) => (
                      <th key={title} className="px-3 py-3 font-semibold">
                        {title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {visible.map((activity) => {
                    const Icon = ICONS[activity.category];
                    return (
                      <tr key={activity.id} className="transition-colors hover:bg-muted/40">
                        <td className="max-w-[300px] py-4 pl-3 pr-4">
                          <div className="flex items-start gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-beige text-gold-dark">
                              <Icon className="size-[18px]" />
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-navy">{activity.title}</p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {activity.project}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4">
                          <time dateTime={activity.at}>{formatDate(activity.at)}</time>
                          <p className="num mt-1 text-xs text-muted-foreground">
                            {formatTime(activity.at)}
                          </p>
                        </td>
                        <td className="num whitespace-nowrap px-3 py-4 text-xs text-muted-foreground">
                          {activity.ref}
                        </td>
                        <td className="px-3 py-4">
                          <Amount activity={activity} />
                        </td>
                        <td className="px-3 py-4">
                          <StatusBadge status={activity.status} />
                        </td>
                        <td className="px-1 py-4">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Detail ${activity.ref}`}
                            title="Detail aktivitas"
                            onClick={() => setSelected(activity)}
                          >
                            <ChevronRight />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <ul className="divide-y border-y md:hidden">
              {visible.map((activity) => {
                const Icon = ICONS[activity.category];
                return (
                  <li key={activity.id} className="space-y-3 py-4">
                    <div className="flex items-start gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-beige text-gold-dark">
                        <Icon className="size-[18px]" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-navy">{activity.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{activity.project}</p>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Detail ${activity.ref}`}
                        onClick={() => setSelected(activity)}
                      >
                        <ChevronRight />
                      </Button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <Amount activity={activity} />
                      <StatusBadge status={activity.status} />
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                      <time dateTime={activity.at}>{formatDateTime(activity.at)}</time>
                      <span className="num">{activity.ref}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
              <p className="num">
                Menampilkan {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, rows.length)} dari {rows.length} aktivitas
              </p>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Halaman sebelumnya"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                >
                  <ChevronLeft />
                </Button>
                <span className="num">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Halaman berikutnya"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(currentPage + 1)}
                >
                  <ChevronRight />
                </Button>
              </div>
            </div>
          </>
        )}
      </main>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[85vh] w-[calc(100%-2rem)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Aktivitas</DialogTitle>
            <DialogDescription>{selected?.ref}</DialogDescription>
          </DialogHeader>
          {selected && (
            <>
              <h3 className="pr-4 font-bold text-navy">{selected.title}</h3>
              <div>
                <StatusBadge status={selected.status} />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <KeyValue label="Kategori" value={selected.category} />
                <KeyValue label="Tanggal & Waktu" value={formatDateTime(selected.at)} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Proyek Terkait</p>
                <p className="mt-1 font-semibold text-navy">{selected.project}</p>
              </div>
              {selected.amount !== undefined && (
                <div className="border-t pt-4">
                  <p className="mb-1 text-xs text-muted-foreground">Nominal</p>
                  <Amount activity={selected} />
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
