
import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Landmark,
  ArrowLeft,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/exit/format";
import { partnerName } from "@/lib/exit/selectors";
import {
  useExit,
  completeTakeover,
} from "@/lib/exit/store";
import { usePartnerAccount } from "@/lib/exit/integrations/use-partner-account";
import {
  getPartnerTransaction,
  partnerPay,
  partnerConfirmTransfer,
  type PartnerTransactionSnapshot,
} from "@/lib/exit/integrations/partner-transactions";

export const Route = createFileRoute(
  "/mitra-simulasi/$partnerId/transaksi/$requestId",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { partnerId, requestId } = Route.useParams();
  const s = useExit();
const partnerAccount = usePartnerAccount(partnerId);
  const [transaction, setTransaction] =
    useState<PartnerTransactionSnapshot | null>(null);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<
  "virtual_account" | "bank_transfer"
>("virtual_account");

  const request = s.requests.find(
    (item) =>
      item.id === requestId &&
      item.buyerId === s.session.userId &&
      item.partnerId === partnerId,
  );

  useEffect(() => {
    const result = getPartnerTransaction(requestId);

    if (!result.supported) {
      setError(result.reason);
      return;
    }

    if (!result.data) {
      setError("Transaksi mitra tidak ditemukan.");
      return;
    }

    if (result.data.partnerId !== partnerId) {
      setError("Transaksi tidak sesuai dengan mitra.");
      return;
    }

    setTransaction(result.data);
  }, [requestId, partnerId]);

  const handlePayment = () => {
    setPaying(true);

    const result = partnerPay(requestId);

    if (!result.supported) {
      toast.error(result.reason);
      setPaying(false);
      return;
    }

    setTransaction(result.data);
    setPaying(false);
    toast.success("Pembayaran simulasi berhasil dikonfirmasi.");
  };


const handleTransferConfirmation = () => {
  const result = partnerConfirmTransfer(requestId);

  if (!result.supported) {
    toast.error(result.reason);
    return;
  }

  setTransaction(result.data);

  const completed = completeTakeover(requestId);

  if (!completed) {
    toast.error(
      "Transfer berhasil, tetapi pembaruan Portfolio gagal. Periksa data request dan listing."
    );
    return;
  }

  toast.success("Take-over berhasil! Posisi baru telah masuk ke Portfolio.");
};

  const price = request
    ? request.agreedPrice ?? request.offeredPrice
    : 0;

  const isPaid = transaction?.paymentState === "paid";

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
  to="/requests/$requestId"
  params={{ requestId }}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Kembali ke Detail Permintaan
        </Link>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
            EXIT Partner Simulation
          </p>
          <h1 className="text-2xl font-semibold">
            Pembayaran Transaksi Mitra
          </h1>
          <p className="text-sm text-muted-foreground">
            Simulasi pembayaran melalui platform mitra asal investasi.
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
          <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
            MODE SIMULASI
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Halaman ini hanya untuk pengujian alur transaksi EXIT.
            Tidak ada dana sungguhan yang dipindahkan atau diterima EXIT.
          </p>
        </div>

        {!request ? (
          <div className="rounded-xl border p-6">
            <p className="font-medium">Permintaan tidak ditemukan</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Permintaan bukan milik akun buyer yang sedang login
              atau mitra tidak sesuai.
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl border p-6">
            <p className="font-medium">Transaksi belum tersedia</p>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          </div>
        ) : (
          <>
            <section className="rounded-xl border p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-muted p-3">
                  <Landmark className="size-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Platform Mitra
                  </p>
                  <p className="font-semibold">
                    {partnerName(s, partnerId)}
                  </p>
                </div>
              </div>

              <div className="my-6 border-t" />

              <p className="text-sm text-muted-foreground">
                Total pembayaran takeover
              </p>
              <p className="mt-1 text-3xl font-bold">
                {formatRupiah(price)}
              </p>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">
                    Instrumen investasi
                  </span>
                  <span className="text-right font-medium">
                    {request.title}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">
                    Referensi EXIT
                  </span>
                  <span className="text-right font-medium">
                    {transaction?.internalRef ?? "-"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">
                    Referensi Mitra
                  </span>
                  <span className="text-right font-medium">
                    {transaction?.partnerRef ?? "-"}
                  </span>
                </div>
              </div>
            </section>
           {!partnerAccount.connected && (
  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
    <p className="font-semibold text-amber-700">Akun mitra belum terhubung</p>
    <p className="mt-1 text-sm text-muted-foreground">
      Kembali ke Marketplace untuk menghubungkan akun mitra.
    </p>
    <Link to="/marketplace" className="mt-3 inline-block text-sm underline">
      Kembali ke Marketplace
    </Link>
  </div>
)}
<section className="rounded-xl border p-6">
  <div>
    <h2 className="font-semibold">Metode Pembayaran</h2>
    <p className="mt-1 text-sm text-muted-foreground">
      Pilih metode pembayaran untuk menyelesaikan transaksi takeover.
    </p>
  </div>

  <div className="mt-5 grid gap-3 sm:grid-cols-2">
    <button
      type="button"
      onClick={() => setPaymentMethod("virtual_account")}
      className={`rounded-xl border p-4 text-left transition ${
        paymentMethod === "virtual_account"
          ? "border-amber-500 bg-amber-500/5"
          : "border-border hover:border-amber-500/50"
      }`}
    >
      <Landmark className="mb-3 size-5" />
      <p className="font-medium">Virtual Account</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Pembayaran melalui nomor virtual account mitra.
      </p>
      {paymentMethod === "virtual_account" && (
        <p className="mt-3 text-xs font-semibold text-amber-600">
          ✓ Dipilih
        </p>
      )}
    </button>

    <button
      type="button"
      onClick={() => setPaymentMethod("bank_transfer")}
      className={`rounded-xl border p-4 text-left transition ${
        paymentMethod === "bank_transfer"
          ? "border-amber-500 bg-amber-500/5"
          : "border-border hover:border-amber-500/50"
      }`}
    >
      <Landmark className="mb-3 size-5" />
      <p className="font-medium">Transfer Bank</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Pembayaran melalui transfer rekening bank.
      </p>
      {paymentMethod === "bank_transfer" && (
        <p className="mt-3 text-xs font-semibold text-amber-600">
          ✓ Dipilih
        </p>
      )}
    </button>
  </div>
</section>
            <section className="rounded-xl border p-6">
              <h2 className="font-semibold">Status Transaksi</h2>

              <div className="mt-4 flex items-center gap-3">
                {isPaid ? (
                  <CheckCircle2 className="size-5 text-green-600" />
                ) : (
                  <Clock3 className="size-5 text-amber-600" />
                )}

                <div>
                  <p className="text-sm font-medium">
                    Pembayaran: {transaction?.paymentState ?? "Memuat"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Status pengalihan:{" "}
                    {transaction?.transferState ?? "Memuat"}
                  </p>
                </div>
              </div>

              {isPaid ? (
                <div className="mt-6 rounded-lg bg-green-500/10 p-4">
                  <p className="font-medium text-green-700 dark:text-green-400">
                    Pembayaran berhasil dikonfirmasi.
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    <div className="mt-5 space-y-3 rounded-lg bg-muted/40 p-4">
  <div className="flex justify-between gap-4 text-sm">
    <span className="text-muted-foreground">
      Harga takeover
    </span>
    <span className="font-medium">
      {formatRupiah(price)}
    </span>
  </div>

  <div className="flex justify-between gap-4 text-sm">
    <span className="text-muted-foreground">
      Biaya administrasi
    </span>
    <span className="font-medium">
      Rp0 (Simulasi)
    </span>
  </div>

  <div className="border-t pt-3">
    <div className="flex justify-between gap-4">
      <span className="font-semibold">
        Total pembayaran
      </span>
      <span className="font-bold text-amber-600">
        {formatRupiah(price)}
      </span>
    </div>
  </div>

  <p className="text-xs text-muted-foreground">
    Metode pembayaran:{" "}
    {paymentMethod === "virtual_account"
      ? "Virtual Account"
      : "Transfer Bank"}
  </p>
</div>
                    Transaksi menunggu persetujuan mitra untuk
                    pengalihan kepemilikan investasi.
                  </p>
                </div>
              ) : (
                <Button
                  variant="gold"
                  className="mt-6 w-full"
                  onClick={handlePayment}
                  disabled={!transaction || paying || !partnerAccount.connected}
                >
                  <Landmark className="mr-2 size-4" />
                  {paying
                    ? "Memproses..."
                    : "Konfirmasi Pembayaran (Simulasi)"}
                </Button>
              )}
              {isPaid && transaction?.transferState !== "completed" && (
  <Button
    className="mt-6 w-full"
    onClick={handleTransferConfirmation}
    disabled={!partnerAccount.connected}
  >
    Konfirmasi Pengalihan Kepemilikan (Simulasi)
  </Button>
)}

            </section>

            {transaction?.history && transaction.history.length > 0 && (
              <section className="rounded-xl border p-6">
                <h2 className="font-semibold">Riwayat Transaksi</h2>

                <div className="mt-4 space-y-4">
                  {transaction.history.map((item) => (
                    <div key={item.id} className="border-l-2 pl-4">
                      <p className="text-sm font-medium">{item.event}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(item.at).toLocaleString("id-ID")}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <p className="text-center text-xs text-muted-foreground">
          EXIT berperan sebagai perantara informasi dan proses takeover.
          Pembayaran serta persetujuan pengalihan dilakukan melalui
          mitra asal.
        </p>
      </div>
    </main>
  );
}
