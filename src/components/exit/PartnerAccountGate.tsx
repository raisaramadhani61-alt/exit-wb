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

  const checkStatus = async () => {
    setLoading(true);
    try {
      await account.refresh();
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

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="goldSoft" size="sm" onClick={() => void register()}>
          Daftar di {partner?.name ?? "mitra"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading}
          onClick={() => void checkStatus()}
        >
          {loading ? "Memeriksa..." : "Periksa status"}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        {getFreshnessLabel(account.lastSyncedAt, account.syncFailed)}
      </p>
    </section>
  );
}
