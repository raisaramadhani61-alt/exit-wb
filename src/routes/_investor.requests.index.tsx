import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, ChevronRight, Clock, FileText, Search, Store, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/exit/AppHeader";
import {
  EmptyState,
  InstrumentBadge,
  PageIntro,
  Panel,
  SegmentTabs,
  StatCard,
  StatusBadge,
} from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { formatDate, formatRupiah } from "@/lib/exit/format";
import { projectImage } from "@/lib/exit/images";
import { partnerName } from "@/lib/exit/selectors";
import { useExit } from "@/lib/exit/store";
import type { RequestStatus } from "@/lib/exit/types";

const TITLE = "My Requests — EXIT";
const DESCRIPTION =
  "Pantau permintaan take-over Anda atas posisi investasi investor lain, dari negosiasi hingga pembayaran escrow.";

export const Route = createFileRoute("/_investor/requests/")({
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
  component: RequestsPage,
});

type Tab = "all" | RequestStatus;
const STATUSES: RequestStatus[] = [
  "Menunggu",
  "Diterima",
  "Negosiasi",
  "Menunggu Pembayaran",
  "Selesai",
  "Ditolak",
];

function RequestsPage() {
  const s = useExit();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");

  const myRequests = useMemo(
    () => (s.session.userId ? s.requests.filter((r) => r.buyerId === s.session.userId) : []),
    [s.requests, s.session.userId],
  );
  const count = (st: RequestStatus) => myRequests.filter((r) => r.status === st).length;

  const rows = useMemo(
    () =>
      myRequests.filter(
        (r) =>
          (tab === "all" || r.status === tab) &&
          r.title.toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [myRequests, tab, q],
  );

  return (
    <>
      <AppHeader search={false} />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <PageIntro
          title="My Requests"
          description="Permintaan take-over yang Anda ajukan kepada penjual."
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
            icon={FileText}
            label="Total Permintaan"
            value={myRequests.length}
            hint="Semua status"
          />
          <StatCard
            icon={Clock}
            label="Menunggu"
            value={count("Menunggu") + count("Negosiasi")}
            hint="Menunggu respons / negosiasi"
          />
          <StatCard
            icon={CheckCircle2}
            label="Diterima"
            value={count("Diterima") + count("Menunggu Pembayaran") + count("Selesai")}
            hint="Termasuk yang sudah selesai"
          />
          <StatCard
            icon={XCircle}
            label="Ditolak"
            value={count("Ditolak")}
            hint="Ditolak atau dibatalkan"
          />
        </div>

        <Panel bodyClassName="p-0">
          <div className="flex flex-col gap-3 p-5 lg:flex-row lg:items-center lg:justify-between">
            <SegmentTabs
              value={tab}
              onChange={setTab}
              options={[
                { value: "all" as Tab, label: "Semua", count: myRequests.length },
                ...STATUSES.map((st) => ({ value: st as Tab, label: st, count: count(st) })),
              ]}
            />
            <label className="flex h-10 items-center gap-2 rounded-lg border bg-card px-3 lg:w-64">
              <Search className="size-4 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari permintaan"
                className="w-full bg-transparent text-sm outline-none"
              />
            </label>
          </div>
          {rows.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Belum ada permintaan"
              description="Ajukan take-over dari halaman detail penawaran di Marketplace."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead className="border-y bg-muted/50 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <tr>
                    {[
                      "Proyek",
                      "Penjual",
                      "Harga Ditawar",
                      "Sisa Pokok",
                      "Sisa Tenor",
                      "Tanggal",
                      "Status",
                      "",
                    ].map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() =>
                        navigate({ to: "/requests/$requestId", params: { requestId: r.id } })
                      }
                      className="cursor-pointer border-b last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={projectImage(r.image)}
                            alt=""
                            className="size-11 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-semibold text-navy">{r.title}</p>
                            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                              <InstrumentBadge instrument={r.instrument} />{" "}
                              {partnerName(s, r.partnerId)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-foreground/80">{r.sellerName}</td>
                      <td className="num px-4 py-3">
                        <p className="font-bold text-navy">
                          {formatRupiah(r.agreedPrice ?? r.offeredPrice)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Diminta {formatRupiah(r.askingPrice)}
                        </p>
                      </td>
                      <td className="num px-4 py-3">{formatRupiah(r.remainingPrincipal)}</td>
                      <td className="num px-4 py-3">{r.tenorRemaining} bln</td>
                      <td className="px-4 py-3 text-foreground/80">{formatDate(r.createdAt)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to="/requests/$requestId"
                          params={{ requestId: r.id }}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-gold-dark"
                        >
                          Detail <ChevronRight className="size-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </main>
    </>
  );
}
