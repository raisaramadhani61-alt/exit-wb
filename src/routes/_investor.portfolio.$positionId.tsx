import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  MapPin,
  ShieldAlert,
  Tag,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AppHeader } from "@/components/exit/AppHeader";
import {
  EmptyState,
  InstrumentBadge,
  KeyValue,
  Panel,
  PartnerMark,
  SimulationNote,
  StatusBadge,
  ToneBadge,
} from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate, formatPercent, formatRupiah, parseRupiah } from "@/lib/exit/format";
import { projectImage } from "@/lib/exit/images";
import {
  ASKING_MIN_RATIO,
  daysUntil,
  paymentSchedule,
  validateAskingPrice,
} from "@/lib/exit/portfolio";
import { seedPositions } from "@/lib/exit/seed";
import { INSTRUMENT_LABEL, partnerById } from "@/lib/exit/selectors";
import { createOffer, isPositionEligible, useExit } from "@/lib/exit/store";
import { cn } from "@/lib/utils";
import { useKycStatus } from "@/lib/kyc";

export const Route = createFileRoute("/_investor/portfolio/$positionId")({
  head: ({ params }) => {
    const p = seedPositions.find((x) => x.id === params.positionId);
    const title = p ? `${p.title} — Portfolio EXIT` : "Detail Posisi — Portfolio EXIT";
    const description = p
      ? `Detail posisi ${p.instrument === "P2P" ? "P2P Lending" : "SCF"} ${p.title}: imbal hasil ${p.returnRate}% p.a., sisa tenor ${p.tenorRemaining} bulan.`
      : "Detail posisi investasi, jadwal pembayaran, dan opsi take-over di EXIT.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: PositionDetail,
});

const ACTIVE_OFFER = ["Draft", "Dalam Verifikasi", "Dipublikasikan", "Dalam Negosiasi"];

function PositionDetail() {
  const { positionId } = Route.useParams();
  const s = useExit();
  const kyc = useKycStatus();
  const p = s.positions.find((x) => x.id === positionId);
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => setHydrated(true), []);

  const schedule = useMemo(() => (p ? paymentSchedule(p) : []), [p]);
  const now = useMemo(() => new Date(), []);

  if (!p) {
    return (
      <>
        <AppHeader title="Detail Posisi" />
        <main className="px-4 py-10 sm:px-6 lg:px-8">
          {hydrated && (
            <EmptyState
              icon={ShieldAlert}
              title="Posisi tidak ditemukan"
              description="Posisi ini mungkin sudah dialihkan atau tidak tersedia."
              action={
                <Button variant="gold" asChild>
                  <Link to="/portfolio">Kembali ke Portfolio</Link>
                </Button>
              }
            />
          )}
        </main>
      </>
    );
  }

  const partner = partnerById(s, p.partnerId);
  const eligibility = isPositionEligible(p, s.offers);
  const offer = s.offers.find((o) => o.positionId === p.id && ACTIVE_OFFER.includes(o.status));
  const paid = p.tenorTotal - p.tenorRemaining;
  const progress = p.tenorTotal ? (paid / p.tenorTotal) * 100 : 100;
  const received = p.invested - p.outstanding + p.earned;
  const live = p.status === "Aktif" || p.status === "Dalam Proses Take-Over";
  const days = daysUntil(p.nextPaymentDate, now);
  const activities = s.activities.filter((a) => a.project === p.title).slice(0, 5);
  const nextIdx = schedule.findIndex((r) => r.state === "Berikutnya");
  const visible = showAll
    ? schedule
    : schedule.slice(
        Math.max(0, (nextIdx < 0 ? schedule.length : nextIdx) - 2),
        (nextIdx < 0 ? schedule.length : nextIdx) + 3,
      );

  const openOffer = () => {
    if (!kyc.approved) return;
    setPrice(formatRupiah(p.outstanding).replace("Rp", ""));
    setNote("");
    setErr(null);
    setOpen(true);
  };

  const submit = () => {
    if (!kyc.approved) return;
    const value = parseRupiah(price);
    const v = validateAskingPrice(value, p.outstanding);
    if (v?.startsWith("MIN:"))
      return setErr(`Harga minimal ${formatRupiah(Number(v.slice(4)))} (80% dari sisa pokok).`);
    if (v?.startsWith("MAX:"))
      return setErr(`Harga tidak boleh melebihi sisa pokok ${formatRupiah(Number(v.slice(4)))}.`);
    if (v) return setErr(v);
    const id = createOffer(
      { positionId: p.id, askingPrice: value, ...(note.trim() ? { note: note.trim() } : {}) },
      false,
    );
    setOpen(false);
    if (id) toast.success("Penawaran take-over diajukan dan sedang diverifikasi mitra.");
    else toast.error("Posisi ini belum memenuhi syarat untuk ditawarkan.");
  };

  return (
    <>
      <AppHeader title="Detail Posisi" />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <Link
          to="/portfolio"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark"
        >
          <ArrowLeft className="size-4" /> Kembali ke Portfolio
        </Link>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <section className="exit-card overflow-hidden">
              <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
                <div className="p-3">
                  <img
                    src={projectImage(p.image)}
                    alt={p.title}
                    width={1024}
                    height={640}
                    className="aspect-[16/11] h-full w-full rounded-xl object-cover"
                  />
                </div>
                <div className="flex flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <InstrumentBadge instrument={p.instrument} />
                    <span className="text-sm font-medium text-foreground/75">
                      {INSTRUMENT_LABEL[p.instrument]}
                    </span>
                    <StatusBadge status={p.status} />
                  </div>
                  <h1 className="mt-3 text-2xl font-extrabold leading-tight text-navy">
                    {p.title}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground/75">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-4" /> {p.location}
                    </span>
                    <span>Sektor {p.sector}</span>
                    <span>Grade {p.grade}</span>
                  </div>
                  {partner && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl border bg-ivory p-3">
                      <PartnerMark partner={partner} />
                      <div className="min-w-0">
                        <p className="flex items-center gap-1 text-sm font-bold text-navy">
                          {partner.name}{" "}
                          {partner.verified && <BadgeCheck className="size-4 text-success" />}
                        </p>
                        <p className="text-xs text-muted-foreground">{partner.license}</p>
                      </div>
                    </div>
                  )}
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <KeyValue label="Investasi Awal" value={formatRupiah(p.invested)} />
                    <KeyValue label="Sisa Pokok" value={formatRupiah(p.outstanding)} />
                    <KeyValue label="Imbal Hasil" value={`${formatPercent(p.returnRate)} p.a.`} />
                    <KeyValue
                      label="Imbal Hasil Diterima"
                      value={<span className="text-success">{formatRupiah(p.earned)}</span>}
                    />
                    <KeyValue label="Mulai Investasi" value={formatDate(p.startedAt)} />
                    <KeyValue label="Diperoleh Melalui" value={p.acquiredVia} />
                  </div>
                </div>
              </div>
            </section>

            <Panel title="Progres Tenor">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <p className="num text-sm text-foreground/75">
                  <span className="text-2xl font-extrabold text-navy">{paid}</span> dari{" "}
                  {p.tenorTotal} angsuran dibayar
                </p>
                <p className="num text-sm font-semibold text-navy">
                  Sisa tenor {p.tenorRemaining} bulan
                </p>
              </div>
              <div className="mt-3 h-2.5 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gold-gradient"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <KeyValue label="Total Diterima" value={formatRupiah(received)} />
                <KeyValue label="Pokok Kembali" value={formatRupiah(p.invested - p.outstanding)} />
                <KeyValue
                  label="Status Pembayaran"
                  value={<StatusBadge status={p.paymentStatus} />}
                />
                <KeyValue
                  label="Verifikasi Mitra"
                  value={<StatusBadge status={p.verified ? "Terverifikasi" : "Menunggu"} />}
                />
              </div>
            </Panel>

            <Panel
              title="Jadwal Pembayaran"
              action={
                schedule.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="text-sm font-semibold text-gold-dark hover:underline"
                  >
                    {showAll ? "Ringkas" : "Lihat Semua"}
                  </button>
                )
              }
              bodyClassName="p-0 pt-3"
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-sm">
                  <thead>
                    <tr className="bg-ivory text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      <th className="px-5 py-3">Angsuran</th>
                      <th className="px-3 py-3">Tanggal</th>
                      <th className="px-3 py-3 text-right">Jumlah</th>
                      <th className="px-5 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {visible.map((r) => (
                      <tr key={r.no} className={cn(r.state === "Berikutnya" && "bg-beige/50")}>
                        <td className="px-5 py-3 font-semibold text-navy">Ke-{r.no}</td>
                        <td className="px-3 py-3 text-foreground/80">{formatDate(r.date)}</td>
                        <td className="num px-3 py-3 text-right font-semibold text-navy">
                          {formatRupiah(r.amount)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <ToneBadge
                            tone={
                              r.state === "Dibayar"
                                ? "success"
                                : r.state === "Berikutnya"
                                  ? "gold"
                                  : "neutral"
                            }
                          >
                            {r.state}
                          </ToneBadge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>

          <aside className="space-y-6">
            {live && (
              <section className="exit-card overflow-hidden">
                <div className="bg-sidebar-gradient p-5 text-on-navy">
                  <p className="flex items-center gap-2 text-sm text-on-navy-muted">
                    <CalendarClock className="size-4" /> Pembayaran Berikutnya
                  </p>
                  <p className="num mt-2 text-2xl font-extrabold">
                    {formatRupiah(p.nextPaymentAmount, { spaced: true })}
                  </p>
                  <p className="mt-1 text-sm text-on-navy-muted">
                    {formatDate(p.nextPaymentDate)} ·{" "}
                    <span
                      className={cn("font-semibold", days < 0 ? "text-gold-light" : "text-on-navy")}
                    >
                      {days < 0
                        ? `Terlambat ${Math.abs(days)} hari`
                        : days === 0
                          ? "Hari ini"
                          : `${days} hari lagi`}
                    </span>
                  </p>
                </div>
              </section>
            )}

            <Panel title="Jual Posisi via Take-Over">
              {offer ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-foreground/75">Penawaran Anda</p>
                    <StatusBadge status={offer.status} />
                  </div>
                  <KeyValue label="Harga Penawaran" value={formatRupiah(offer.askingPrice)} />
                  <p className="text-xs text-muted-foreground">
                    Diajukan {formatDate(offer.createdAt)}
                  </p>
                  {offer.listingId && (
                    <Button variant="goldOutline" className="w-full" asChild>
                      <Link to="/marketplace/$listingId" params={{ listingId: offer.listingId }}>
                        <Tag /> Lihat di Marketplace
                      </Link>
                    </Button>
                  )}
                </div>
              ) : eligibility.ok ? (
                <div className="space-y-3">
                  <p className="flex items-start gap-2 text-sm text-foreground/80">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                    Posisi ini memenuhi syarat untuk dialihkan ke investor lain di Marketplace.
                  </p>
                  <Button
                    variant="gold"
                    className="w-full"
                    onClick={openOffer}
                    disabled={!kyc.approved}
                    title={
                      !kyc.approved ? "Aksi transaksi tersedia setelah KYC disetujui." : undefined
                    }
                  >
                    <Tag /> Buat Penawaran Take-Over
                  </Button>
                </div>
              ) : (
                <p className="flex items-start gap-2 text-sm text-foreground/80">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-gold-dark" />
                  {eligibility.reason}
                </p>
              )}
            </Panel>

            <Panel title="Aktivitas Terkait">
              {activities.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Belum ada aktivitas untuk posisi ini.
                </p>
              ) : (
                <ul className="divide-y">
                  {activities.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy">{a.title}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(a.at)}</p>
                      </div>
                      <StatusBadge status={a.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <SimulationNote>
              Jadwal pembayaran adalah simulasi berdasarkan tenor dan pembayaran berikutnya.
            </SimulationNote>
          </aside>
        </div>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Buat Penawaran Take-Over</DialogTitle>
            <DialogDescription>
              Tentukan harga pengalihan untuk {p.title}. Sisa pokok saat ini{" "}
              {formatRupiah(p.outstanding)}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-navy">Harga Penawaran</span>
              <div className="flex h-11 items-center rounded-lg border bg-card px-3 focus-within:border-gold/70">
                <span className="mr-1 text-sm font-semibold text-muted-foreground">Rp</span>
                <input
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => {
                    const n = parseRupiah(e.target.value);
                    setPrice(n ? formatRupiah(n).replace("Rp", "") : "");
                    setErr(null);
                  }}
                  className="num w-full bg-transparent text-sm font-semibold text-navy outline-none"
                  aria-label="Harga penawaran"
                />
              </div>
              <span className="block text-xs text-muted-foreground">
                Rentang {formatRupiah(Math.ceil(p.outstanding * ASKING_MIN_RATIO))} –{" "}
                {formatRupiah(p.outstanding)}
              </span>
              {err && <span className="block text-xs font-semibold text-destructive">{err}</span>}
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-navy">
                Catatan untuk calon pembeli (opsional)
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                maxLength={300}
                className="w-full rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:border-gold/70"
              />
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button
              variant="gold"
              onClick={submit}
              disabled={!kyc.approved}
              title={!kyc.approved ? "Aksi transaksi tersedia setelah KYC disetujui." : undefined}
            >
              Ajukan Penawaran
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
