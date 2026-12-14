import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Handshake, Landmark, MessagesSquare } from "lucide-react";
import { toast } from "sonner";
import { AppHeader } from "@/components/exit/AppHeader";
import {
  EmptyState,
  InstrumentBadge,
  KeyValue,
  Panel,
  SimulationNote,
  StatusBadge,
} from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { formatDate, formatDateTime, formatPercent, formatRupiah } from "@/lib/exit/format";
import { projectImage } from "@/lib/exit/images";
import { BUYER_TX_STEPS } from "@/lib/exit/seed";
import { partnerName } from "@/lib/exit/selectors";
import { cancelRequest, fastForward, useExit } from "@/lib/exit/store";
import { initiatePartnerTransaction } from "@/lib/exit/integrations/partner-transactions";
import { cn } from "@/lib/utils";
import { useKycStatus } from "@/lib/kyc";

export const Route = createFileRoute("/_investor/requests/$requestId")({
  head: () => ({
    meta: [
      { title: "Detail Permintaan Take-Over — EXIT" },
      {
        name: "description",
        content: "Status, harga, dan proses pengalihan investasi melalui mitra asal.",
      },
      { property: "og:title", content: "Detail Permintaan Take-Over — EXIT" },
      {
        property: "og:description",
        content: "Status, harga, dan proses pengalihan investasi melalui mitra asal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RequestDetail,
});

function RequestDetail() {
  const { requestId } = Route.useParams();
  const s = useExit();
  const kyc = useKycStatus();
  const r = s.requests.find((x) => x.id === requestId && x.buyerId === s.session.userId);

  if (!r)
    return (
      <>
        <AppHeader title="Detail Permintaan" search={false} />
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Panel>
            <EmptyState
              icon={Handshake}
              title="Permintaan tidak ditemukan"
              action={
                <Button variant="goldOutline" asChild>
                  <Link to="/requests">Kembali</Link>
                </Button>
              }
            />
          </Panel>
        </main>
      </>
    );

  const price = r.agreedPrice ?? r.offeredPrice;
  const tx = r.transaction;
  const open = ["Menunggu", "Negosiasi", "Diterima"].includes(r.status);
  const waitingSeller =
    r.status === "Menunggu" ||
    s.negotiations.find((n) => n.id === r.negotiationId)?.status === "Menunggu Pihak Lain";
  const handlePartnerPayment = () => {
    if (!kyc.approved) {
      toast.error("Selesaikan verifikasi KYC terlebih dahulu.");
      return;
    }

    const result = initiatePartnerTransaction(r.id);

    if (!result.supported) {
      toast.error(result.reason);
      return;
    }

    window.location.assign(result.data.checkoutPath);
  };
  return (
    <>
      <AppHeader title="Detail Permintaan" search={false} />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <Link
          to="/requests"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark"
        >
          <ArrowLeft className="size-4" /> Kembali ke My Requests
        </Link>

        <section className="exit-card flex flex-col gap-4 overflow-hidden sm:flex-row">
          <img
            src={projectImage(r.image)}
            alt={r.title}
            className="h-40 w-full object-cover sm:h-auto sm:w-64"
          />
          <div className="flex-1 space-y-2 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <InstrumentBadge instrument={r.instrument} />
              <StatusBadge status={r.status} />
            </div>
            <h1 className="text-2xl font-extrabold text-navy">{r.title}</h1>
            <p className="text-sm text-foreground/75">
              {partnerName(s, r.partnerId)} · Penjual {r.sellerName} · Diajukan{" "}
              {formatDate(r.createdAt)}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {r.negotiationId && (
                <Button variant="goldOutline" asChild>
                  <Link
                    to="/negotiations/$negotiationId"
                    params={{ negotiationId: r.negotiationId }}
                  >
                    <MessagesSquare /> Buka Negosiasi
                  </Link>
                </Button>
              )}
              {open && waitingSeller && (
                <Button
                  variant="ghost"
                  disabled={!kyc.approved}
                  onClick={() => fastForward(r.negotiationId ?? r.id)}
                >
                  Simulasikan respons penjual
                </Button>
              )}
              {open && (
                <Button
                  variant="ghost"
                  className="text-destructive"
                  disabled={!kyc.approved}
                  onClick={() => {
                    cancelRequest(r.id);
                    toast("Permintaan dibatalkan.");
                  }}
                >
                  Batalkan Permintaan
                </Button>
              )}
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Panel title="Ringkasan Harga">
            <div className="grid gap-3 sm:grid-cols-2">
              <KeyValue label="Harga diminta penjual" value={formatRupiah(r.askingPrice)} />
              <KeyValue label="Harga Anda" value={formatRupiah(r.offeredPrice)} />
              {r.agreedPrice && (
                <KeyValue
                  label="Harga disepakati"
                  value={<b className="text-gold-dark">{formatRupiah(r.agreedPrice)}</b>}
                />
              )}
              <KeyValue label="Sisa pokok" value={formatRupiah(r.remainingPrincipal)} />
              <KeyValue label="Imbal hasil" value={`${formatPercent(r.returnRate)} p.a.`} />
              <KeyValue label="Sisa tenor" value={`${r.tenorRemaining} bulan`} />
            </div>
            {r.note && (
              <p className="mt-4 rounded-lg bg-muted p-3 text-sm text-foreground/80">“{r.note}”</p>
            )}
          </Panel>

          <Panel title="Status Proses Mitra">
            {tx ? (
              <>
                <ol className="space-y-3">
                  {BUYER_TX_STEPS.map((label, i) => {
                    const done = i < tx.step || tx.step === BUYER_TX_STEPS.length - 1;
                    const current = i === tx.step && !done;
                    return (
                      <li key={label} className="flex items-center gap-3">
                        <span
                          className={cn(
                            "grid size-7 shrink-0 place-items-center rounded-full border text-xs font-bold",
                            done
                              ? "border-gold bg-gold text-ivory"
                              : current
                                ? "border-gold text-gold-dark"
                                : "text-muted-foreground",
                          )}
                        >
                          {done ? <Check className="size-4" /> : i + 1}
                        </span>
                        <span
                          className={cn(
                            "text-sm",
                            done || current ? "font-semibold text-navy" : "text-muted-foreground",
                          )}
                        >
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </>
            ) : (
              <div className="space-y-4">
  <p className="text-sm text-foreground/75">
    {r.status === "Menunggu Pembayaran"
      ? "Harga sudah disepakati. Pembayaran dan pengalihan posisi dilakukan melalui platform mitra asal. EXIT tidak menerima atau menahan dana."
      : r.status === "Ditolak"
        ? "Permintaan ini ditolak atau dibatalkan."
        : "Status proses akan diperbarui setelah ada konfirmasi dari platform mitra asal."}
  </p>

  {r.status === "Menunggu Pembayaran" && (
  <Button
    variant="gold"
    disabled={!kyc.approved}
    onClick={handlePartnerPayment}
  >
    <Landmark className="mr-2 size-4" />
    Lanjutkan Pembayaran di Mitra
  </Button>
)}
  {!kyc.approved && r.status === "Menunggu Pembayaran" && (
    <p className="text-xs text-muted-foreground">
      Pembayaran tersedia setelah verifikasi KYC disetujui.
    </p>
  )}
</div>
            )}
          </Panel>
        </div>
        <SimulationNote>
          Status proses mitra pada prototipe ini masih berupa simulasi. Pembayaran dan pengalihan
          posisi nyata memerlukan konfirmasi resmi dari mitra asal.
        </SimulationNote>
      </main>
    </>
  );
}
