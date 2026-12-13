import { useState } from "react";
import { PartnerMark } from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { getFreshnessLabel } from "@/lib/exit/integrations/freshness";
import { usePartnerAccount } from "@/lib/exit/integrations/use-partner-account";
import type { PartnerConnectionStatus } from "@/lib/exit/integrations/types";
import { partners } from "@/lib/exit/seed";
import { SimulationBadge } from "./SimulationBadge";

const STATUS_TONE: Record<PartnerConnectionStatus, string> = {
  not_connected: "bg-muted text-muted-foreground",
  registration_required: "bg-beige text-gold-dark",
  pending_verification: "bg-warning-soft text-gold-dark",
  connected: "bg-success-soft text-success",
  expired: "bg-warning-soft text-gold-dark",
  disconnected: "bg-muted text-muted-foreground",
  verification_failed: "bg-danger-soft text-destructive",
};

export function PartnerAccountGate({ partnerId }: { partnerId: string }) {
  const partner = partners.find((item) => item.id === partnerId);
  const account = usePartnerAccount(partnerId);
  const [loading, setLoading] = useState(false);
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  const [loginMessage, setLoginMessage] = useState<string | null>(null);

  const register = async () => {
    setRegistrationError(null);
    const popup = window.open("about:blank", "_blank");
    if (!popup) {
      setRegistrationError("Izinkan pop-up untuk membuka situs mitra simulasi.");
      return;
    }

    try {
      popup.opener = null;
      const returnPath = `${window.location.pathname}${window.location.search}`;
      const url = await account.startRegistration(returnPath);
      if (url) {
        popup.location.href = url;
        return;
      }
      popup.close();
      setRegistrationError(account.reason ?? "Situs mitra simulasi tidak tersedia.");
    } catch (error) {
      popup.close();
      setRegistrationError(
        error instanceof Error ? error.message : "Situs mitra simulasi tidak tersedia.",
      );
    }
  };

  const login = async () => {
    setLoading(true);
    setLoginMessage(null);
    setRegistrationError(null);

    try {
      const status = await account.refresh();

      if (status === "connected") {
        setLoginMessage(
          "Login simulasi berhasil. Identitas Buyer sudah terverifikasi pada mitra ini.",
        );
      } else if (status === "pending_verification") {
        setLoginMessage(
          "Registrasi ditemukan, tetapi verifikasi mitra masih berlangsung. Silakan periksa kembali beberapa saat lagi.",
        );
      } else if (status === "registration_required") {
        setLoginMessage(
          "Akun belum ditemukan pada mitra ini. Silakan pilih Belum punya akun untuk melakukan registrasi.",
        );
      } else {
        setLoginMessage("Status akun belum dapat diverifikasi. Silakan coba kembali.");
      }
    } finally {
      setLoading(false);
    }
  };

  const checkStatus = async () => {
  setLoading(true);
  setLoginMessage("");

  try {
    const status = await account.refresh();

    if (status === "connected") {
      setLoginMessage("Berhasil! Akun mitra sudah terhubung. Kamu bisa melanjutkan pembayaran.");
    } else if (status === "pending_verification") {
      setLoginMessage("Registrasi ditemukan. Akun sedang menunggu verifikasi mitra.");
    } else if (status) {
      setLoginMessage("Pengecekan selesai. Status akun: " + status);
    } else {
      setLoginMessage("Pengecekan gagal. Silakan coba kembali.");
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <section className="space-y-3 rounded-xl border bg-card p-4" aria-label="Status akun mitra">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {partner && <PartnerMark partner={partner} />}
          <div className="min-w-0">
            <p className="text-sm font-bold text-navy">{partner?.name ?? "Mitra listing"}</p>
            <span
              className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_TONE[account.status]}`}
              aria-live="polite"
            >
              {account.label}
            </span>
          </div>
        </div>
        <SimulationBadge />
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Akun di mitra lain tidak berlaku untuk listing ini.
      </p>

      {account.reason && (
        <p className="text-xs text-destructive" role="status">
          {account.reason}
        </p>
      )}
      {registrationError && (
        <p className="text-xs text-destructive" role="alert">
          {registrationError}
        </p>
      )}
      {loginMessage && (
        <p
          className={`text-xs leading-relaxed ${
            account.status === "connected" ? "text-success" : "text-muted-foreground"
          }`}
          role="status"
          aria-live="polite"
        >
          {loginMessage}
        </p>
      )}

      {account.status === "connected" ? (
  <p className="rounded-lg bg-success-soft p-3 text-sm font-medium text-success">
    Akun mitra sudah terhubung. Kamu bisa melanjutkan pembayaran tanpa registrasi ulang.
  </p>
) : (
  <div className="grid gap-2 sm:grid-cols-2">
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={loading}
      onClick={() => void login()}
    >
      {loading ? "Memeriksa akun..." : "Sudah punya akun? Login"}
    </Button>
    <Button
      type="button"
      variant="goldSoft"
      size="sm"
      onClick={() => void register()}
    >
      Belum punya akun? Registrasi
    </Button>
  </div>
)}

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="w-full"
        disabled={loading}
        onClick={() => void checkStatus()}
      >
        {loading ? "Memeriksa..." : "Periksa status akun"}
      </Button>

      <p className="text-xs text-muted-foreground">
        {getFreshnessLabel(account.lastSyncedAt, account.syncFailed)}
      </p>
    </section>
  );
}
