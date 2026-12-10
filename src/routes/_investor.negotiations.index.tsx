import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Handshake, Hourglass, MessagesSquare } from "lucide-react";
import { useState } from "react";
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
import { formatDateTime, formatRupiah } from "@/lib/exit/format";
import { partnerName } from "@/lib/exit/selectors";
import { useExit } from "@/lib/exit/store";
import type { Negotiation } from "@/lib/exit/types";

const TITLE = "Negotiations — EXIT";
const DESCRIPTION =
  "Kelola negosiasi harga take-over dengan pembeli dan penjual: chat, counter-offer, terima, atau tolak.";

export const Route = createFileRoute("/_investor/negotiations/")({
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
  component: NegotiationsPage,
});

type Tab = "active" | "waiting" | "done" | "buyer" | "seller";
const isActive = (n: Negotiation) =>
  n.status === "Menunggu Anda" || n.status === "Menunggu Pihak Lain";

function NegotiationsPage() {
  const s = useExit();
  const [tab, setTab] = useState<Tab>("active");
  const list = [...s.negotiations].sort((a, b) => b.lastActivity.localeCompare(a.lastActivity));
  const filters: Record<Tab, (n: Negotiation) => boolean> = {
    active: isActive,
    waiting: (n) => n.status === "Menunggu Anda",
    done: (n) => !isActive(n),
    buyer: (n) => n.role === "buyer",
    seller: (n) => n.role === "seller",
  };
  const rows = list.filter(filters[tab]);

  return (
    <>
      <AppHeader search={false} />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <PageIntro
          title="Negotiations"
          description="Negosiasikan harga take-over secara langsung dengan pihak lain."
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={MessagesSquare}
            label="Negosiasi Aktif"
            value={list.filter(isActive).length}
            hint="Sedang berlangsung"
          />
          <StatCard
            icon={Hourglass}
            label="Menunggu Respons Anda"
            value={list.filter(filters.waiting).length}
            hint="Perlu tindakan"
          />
          <StatCard
            icon={Handshake}
            label="Selesai"
            value={list.filter(filters.done).length}
            hint="Disepakati atau ditolak"
          />
        </div>
        <Panel bodyClassName="p-0">
          <div className="p-5">
            <SegmentTabs
              value={tab}
              onChange={setTab}
              options={[
                { value: "active", label: "Aktif", count: list.filter(isActive).length },
                {
                  value: "waiting",
                  label: "Menunggu Anda",
                  count: list.filter(filters.waiting).length,
                },
                { value: "done", label: "Selesai", count: list.filter(filters.done).length },
                {
                  value: "buyer",
                  label: "Sebagai Pembeli",
                  count: list.filter(filters.buyer).length,
                },
                {
                  value: "seller",
                  label: "Sebagai Penjual",
                  count: list.filter(filters.seller).length,
                },
              ]}
            />
          </div>
          {rows.length === 0 ? (
            <EmptyState
              icon={MessagesSquare}
              title="Tidak ada negosiasi"
              description="Negosiasi muncul saat Anda menawar di bawah harga atau ada pembeli yang menawar posisi Anda."
            />
          ) : (
            <ul className="divide-y border-t">
              {rows.map((n) => {
                const last = n.messages[n.messages.length - 1];
                return (
                  <li key={n.id}>
                    <Link
                      to="/negotiations/$negotiationId"
                      params={{ negotiationId: n.id }}
                      className="grid gap-3 px-5 py-4 hover:bg-muted/30 md:grid-cols-[1.6fr_1fr_1fr_auto] md:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <InstrumentBadge instrument={n.instrument} />
                          <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-navy">
                            {n.role === "buyer" ? "Anda Pembeli" : "Anda Penjual"}
                          </span>
                        </div>
                        <p className="mt-1 font-semibold text-navy">{n.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Pembeli {n.buyerName} · Penjual {n.sellerName} ·{" "}
                          {partnerName(s, n.partnerId)}
                        </p>
                        {last && (
                          <p className="mt-1 truncate text-sm text-foreground/70">{last.text}</p>
                        )}
                      </div>
                      <div className="num text-sm">
                        <p className="text-xs text-muted-foreground">Harga awal</p>
                        <p className="font-semibold text-foreground/80">
                          {formatRupiah(n.initialPrice)}
                        </p>
                      </div>
                      <div className="num text-sm">
                        <p className="text-xs text-muted-foreground">
                          Usulan terakhir ({n.latestBy === "me" ? "Anda" : n.counterparty})
                        </p>
                        <p className="font-bold text-navy">{formatRupiah(n.latestPrice)}</p>
                      </div>
                      <div className="flex items-center gap-3 md:flex-col md:items-end">
                        <StatusBadge status={n.status} />
                        <span className="text-xs text-muted-foreground">
                          {formatDateTime(n.lastActivity)}
                        </span>
                        <ChevronRight className="hidden size-4 text-gold-dark md:block" />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </main>
    </>
  );
}
