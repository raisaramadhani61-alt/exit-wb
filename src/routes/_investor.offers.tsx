import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, CheckCircle2, ClipboardCheck, FileEdit, Plus, Search, ShieldCheck, Tag, Trash2, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppHeader } from "@/components/exit/AppHeader";
import { EmptyState, InstrumentBadge, KeyValue, PageIntro, Panel, SegmentTabs, SimulationNote, StatCard, StatusBadge } from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatRupiah, formatRupiahShort, parseRupiah } from "@/lib/exit/format";
import { validateAskingPrice } from "@/lib/exit/portfolio";
import { partnerName } from "@/lib/exit/selectors";
import { createOffer, deleteOffer, isPositionEligible, submitDraftOffer, useExit, withdrawOffer } from "@/lib/exit/store";
import type { Offer, OfferStatus, Position } from "@/lib/exit/types";
import { cn } from "@/lib/utils";
import { useKycStatus } from "@/lib/kyc";

const TITLE = "My Offers — EXIT";
const DESCRIPTION = "Kelola penawaran take-over posisi investasi Anda: draft, verifikasi, publikasi, hingga negosiasi dan penyelesaian.";

export const Route = createFileRoute("/_investor/offers")({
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
  component: OffersPage,
});

type Tab = "all" | OfferStatus;
const STATUSES: OfferStatus[] = ["Draft", "Dalam Verifikasi", "Dipublikasikan", "Dalam Negosiasi", "Selesai", "Ditolak"];
const STEPS = ["Pilih Posisi", "Verifikasi Info", "Harga Penawaran", "Tinjau", "Ajukan"];

function OffersPage() {
  const s = useExit();
  const kyc = useKycStatus();
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [wizard, setWizard] = useState(false);

  const count = (st: OfferStatus) => s.offers.filter((o) => o.status === st).length;
  const rows = useMemo(
    () =>
      s.offers.filter(
        (o) => (tab === "all" || o.status === tab) && o.title.toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [s.offers, tab, q],
  );

  return (
    <>
      <AppHeader search={false} />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <PageIntro
          title="My Offers"
          description="Jual atau alihkan posisi investasi Anda kepada investor lain."
          actions={
            <Button variant="gold" onClick={() => setWizard(true)} disabled={!kyc.approved} title={!kyc.approved ? "Aksi transaksi tersedia setelah KYC disetujui." : undefined}>
              <Plus /> Buat Penawaran Take-Over
            </Button>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Tag} label="Penawaran Aktif" value={count("Dipublikasikan") + count("Dalam Negosiasi")} hint="Dipublikasikan & negosiasi" />
          <StatCard icon={ShieldCheck} label="Dalam Verifikasi" value={count("Dalam Verifikasi")} hint="Sedang ditinjau mitra" />
          <StatCard icon={CheckCircle2} label="Transfer Selesai" value={count("Selesai")} hint="Posisi berhasil dialihkan" />
          <StatCard icon={FileEdit} label="Draft" value={count("Draft")} hint="Belum diajukan" />
        </div>

        <Panel bodyClassName="p-0">
          <div className="flex flex-col gap-3 p-5 lg:flex-row lg:items-center lg:justify-between">
            <SegmentTabs
              value={tab}
              onChange={setTab}
              options={[
                { value: "all" as Tab, label: "Semua", count: s.offers.length },
                ...STATUSES.map((st) => ({ value: st as Tab, label: st, count: count(st) })),
              ]}
            />
            <label className="flex h-10 items-center gap-2 rounded-lg border bg-card px-3 lg:w-64">
              <Search className="size-4 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari penawaran"
                className="w-full bg-transparent text-sm outline-none"
              />
            </label>
          </div>
          {rows.length === 0 ? (
            <EmptyState
              icon={Tag}
              title="Belum ada penawaran"
              description="Pilih posisi dari portofolio Anda untuk mulai menawarkan take-over."
              action={<Button variant="gold" onClick={() => setWizard(true)} disabled={!kyc.approved} title={!kyc.approved ? "Aksi transaksi tersedia setelah KYC disetujui." : undefined}><Plus /> Buat Penawaran</Button>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-sm">
                <thead className="border-y bg-muted/50 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <tr>
                    {["Investasi", "Mitra", "Investasi Awal", "Sisa Pokok", "Harga Diminta", "Sisa Tenor", "Status", "Dibuat", ""].map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((o) => <OfferRow key={o.id} o={o} partner={partnerName(s, o.partnerId)} approved={kyc.approved} />)}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
        <SimulationNote>Verifikasi mitra dan minat pembeli disimulasikan otomatis dalam prototipe ini.</SimulationNote>
      </main>
      <CreateOfferWizard open={wizard} onOpenChange={setWizard} approved={kyc.approved} />
    </>
  );
}

function OfferRow({ o, partner, approved }: { o: Offer; partner: string; approved: boolean }) {
  return (
    <tr className="border-b last:border-0 hover:bg-muted/30">
      <td className="px-4 py-3">
        <p className="font-semibold text-navy">{o.title}</p>
        <InstrumentBadge instrument={o.instrument} className="mt-1" />
        {o.status === "Ditolak" && o.rejectReason && <p className="mt-1 text-xs text-destructive">{o.rejectReason}</p>}
      </td>
      <td className="px-4 py-3 text-foreground/80">{partner}</td>
      <td className="num px-4 py-3">{formatRupiah(o.originalInvestment)}</td>
      <td className="num px-4 py-3">{formatRupiah(o.outstanding)}</td>
      <td className="num px-4 py-3 font-bold text-navy">{formatRupiah(o.askingPrice)}</td>
      <td className="num px-4 py-3">{o.tenorRemaining} bln</td>
      <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
      <td className="px-4 py-3 text-foreground/80">{formatDate(o.createdAt)}</td>
      <td className="px-4 py-3">
        <div className="flex justify-end gap-1.5">
          {o.status === "Draft" && (
            <>
              <Button size="sm" variant="goldOutline" disabled={!approved} title={!approved ? "Aksi transaksi tersedia setelah KYC disetujui." : undefined} onClick={() => { submitDraftOffer(o.id); toast.success("Draft diajukan untuk verifikasi."); }}>Ajukan</Button>
              <Button size="sm" variant="ghost" aria-label="Hapus draft" onClick={() => deleteOffer(o.id)}><Trash2 /></Button>
            </>
          )}
          {o.status === "Dipublikasikan" && (
            <>
              {o.listingId && (
                <Button size="sm" variant="goldOutline" asChild>
                  <Link to="/marketplace/$listingId" params={{ listingId: o.listingId }}>Lihat</Link>
                </Button>
              )}
              <Button size="sm" variant="ghost" disabled={!approved} title={!approved ? "Aksi transaksi tersedia setelah KYC disetujui." : undefined} onClick={() => { withdrawOffer(o.id); toast("Penawaran ditarik dan disimpan sebagai draft."); }}><Undo2 /> Tarik</Button>
            </>
          )}
          {o.status === "Dalam Negosiasi" && o.positionId && (
            <Button size="sm" variant="goldOutline" asChild>
              <Link to="/portfolio/$positionId" params={{ positionId: o.positionId }}>Posisi</Link>
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}

function CreateOfferWizard({ open, onOpenChange, approved }: { open: boolean; onOpenChange: (v: boolean) => void; approved: boolean }) {
  const s = useExit();
  const [step, setStep] = useState(0);
  const [posId, setPosId] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const candidates = s.positions.filter((p) => p.status !== "Dialihkan" && p.status !== "Selesai");
  const p: Position | undefined = s.positions.find((x) => x.id === posId);
  const value = parseRupiah(price);

  const reset = (v: boolean) => {
    if (!v) { setStep(0); setPosId(null); setPrice(""); setNote(""); setErr(null); setConfirmed(false); }
    onOpenChange(v);
  };

  const checkPrice = () => {
    if (!p) return false;
    const v = validateAskingPrice(value, p.outstanding);
    if (v?.startsWith("MIN:")) { setErr(`Harga minimal ${formatRupiah(Number(v.slice(4)))} (80% dari sisa pokok).`); return false; }
    if (v?.startsWith("MAX:")) { setErr(`Harga tidak boleh melebihi sisa pokok ${formatRupiah(Number(v.slice(4)))}.`); return false; }
    if (v) { setErr(v); return false; }
    setErr(null);
    return true;
  };

  const finish = (draft: boolean) => {
    if (!approved && !draft) return;
    if (!p || !checkPrice()) return;
    const id = createOffer({ positionId: p.id, askingPrice: value, ...(note.trim() ? { note: note.trim() } : {}) }, draft);
    if (!id) { toast.error("Posisi ini belum memenuhi syarat untuk ditawarkan."); return; }
    if (draft) { toast.success("Draft penawaran disimpan."); reset(false); }
    else setStep(4);
  };

  const next = () => {
    if (step === 0 && !p) return;
    if (step === 1 && !confirmed) return;
    if (step === 2 && !checkPrice()) return;
    setStep((x) => x + 1);
  };

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-navy">Buat Penawaran Take-Over</DialogTitle>
          <DialogDescription>Langkah {step + 1} dari 5 — {STEPS[step]}</DialogDescription>
        </DialogHeader>

        <ol className="flex items-center gap-1.5">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-1 flex-col gap-1">
              <span className={cn("h-1.5 rounded-full", i <= step ? "bg-gold" : "bg-muted")} />
              <span className={cn("hidden text-[11px] font-semibold sm:block", i <= step ? "text-gold-dark" : "text-muted-foreground")}>{label}</span>
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="space-y-2">
            {candidates.length === 0 && <p className="text-sm text-muted-foreground">Tidak ada posisi aktif di portofolio Anda.</p>}
            {candidates.map((c) => {
              const el = isPositionEligible(c, s.offers);
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={!el.ok}
                  onClick={() => setPosId(c.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors",
                    el.ok ? "hover:border-gold/70" : "cursor-not-allowed opacity-60",
                    posId === c.id && "border-gold bg-beige",
                  )}
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-navy">{c.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {partnerName(s, c.partnerId)} · Sisa pokok {formatRupiahShort(c.outstanding)} · {c.tenorRemaining} bln
                    </p>
                    {!el.ok && <p className="mt-1 text-xs font-medium text-destructive">{el.reason}</p>}
                  </div>
                  {posId === c.id ? <Check className="size-5 shrink-0 text-gold-dark" /> : <InstrumentBadge instrument={c.instrument} />}
                </button>
              );
            })}
          </div>
        )}

        {step === 1 && p && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2">
              <KeyValue label="Investasi" value={p.title} />
              <KeyValue label="Mitra" value={partnerName(s, p.partnerId)} />
              <KeyValue label="Investasi Awal" value={formatRupiah(p.invested)} />
              <KeyValue label="Sisa Pokok" value={formatRupiah(p.outstanding)} />
              <KeyValue label="Imbal Hasil" value={`${p.returnRate}% p.a.`} />
              <KeyValue label="Sisa Tenor" value={`${p.tenorRemaining} dari ${p.tenorTotal} bulan`} />
              <KeyValue label="Status Pembayaran" value={p.paymentStatus} />
              <KeyValue label="Grade" value={p.grade} />
            </div>
            <label className="flex items-start gap-2 text-sm text-foreground/80">
              <input type="checkbox" className="mt-0.5 accent-gold" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
              Saya mengonfirmasi data posisi di atas sesuai dengan catatan di platform mitra.
            </label>
          </div>
        )}

        {step === 2 && p && (
          <div className="space-y-3">
            <p className="text-sm text-foreground/80">
              Rentang harga yang diizinkan: <b className="num text-navy">{formatRupiah(Math.ceil(p.outstanding * 0.8))}</b> –{" "}
              <b className="num text-navy">{formatRupiah(p.outstanding)}</b>
            </p>
            <label className="flex h-11 items-center gap-2 rounded-lg border bg-card px-3 focus-within:border-gold/70">
              <span className="text-sm font-semibold text-muted-foreground">Rp</span>
              <input
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={formatRupiah(p.outstanding).replace("Rp", "").trim()}
                className="num w-full bg-transparent font-semibold text-navy outline-none"
              />
            </label>
            {value > 0 && (
              <p className="text-xs text-muted-foreground">
                {((value / p.outstanding) * 100).toFixed(1)}% dari sisa pokok
              </p>
            )}
            {err && <p className="text-sm font-medium text-destructive">{err}</p>}
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan untuk calon pembeli (opsional)" />
          </div>
        )}

        {step === 3 && p && (
          <div className="space-y-3 rounded-xl border p-4">
            <KeyValue label="Investasi" value={p.title} />
            <KeyValue label="Sisa Pokok" value={formatRupiah(p.outstanding)} />
            <KeyValue label="Harga Take-Over" value={<span className="font-bold text-gold-dark">{formatRupiah(value)}</span>} />
            <KeyValue label="Diskon untuk Pembeli" value={formatRupiah(p.outstanding - value)} />
            {note.trim() && <KeyValue label="Catatan" value={note.trim()} />}
            <p className="text-xs text-muted-foreground">Setelah diajukan, mitra platform memverifikasi penawaran sebelum tampil di Marketplace.</p>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <div className="grid size-14 place-items-center rounded-2xl bg-beige text-gold"><ClipboardCheck className="size-7" /></div>
            <p className="text-lg font-bold text-navy">Penawaran diajukan</p>
            <p className="max-w-sm text-sm text-foreground/75">Status kini “Dalam Verifikasi”. Anda akan diberi notifikasi saat penawaran dipublikasikan.</p>
            <Button variant="gold" onClick={() => reset(false)}>Selesai</Button>
          </div>
        )}

        {step < 4 && (
          <div className="flex flex-wrap justify-between gap-2 border-t pt-4">
            <Button variant="ghost" onClick={() => (step === 0 ? reset(false) : setStep(step - 1))}>
              {step === 0 ? "Batal" : "Kembali"}
            </Button>
            <div className="flex gap-2">
              {step >= 2 && <Button variant="goldOutline" onClick={() => finish(true)}>Simpan Draft</Button>}
              {step < 3 ? (
                <Button variant="gold" disabled={(step === 0 && !p) || (step === 1 && !confirmed)} onClick={next}>Lanjut</Button>
              ) : (
                <Button variant="gold" disabled={!approved} title={!approved ? "Aksi transaksi tersedia setelah KYC disetujui." : undefined} onClick={() => finish(false)}>Ajukan Verifikasi</Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
