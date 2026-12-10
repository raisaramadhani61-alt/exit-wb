import { useCallback, useEffect, useState } from "react";
import { useExit } from "../store";
import { EXIT_MODE } from "./config";
import { disconnectSimulatedPartnerAccount, mockPartnerAdapter } from "./mock-adapter";
import type { PartnerConnectionStatus } from "./types";

const STATUS_LABELS: Record<PartnerConnectionStatus, string> = {
  not_connected: "Belum terhubung",
  registration_required: "Registrasi diperlukan",
  pending_verification: "Menunggu verifikasi mitra",
  connected: "Terhubung",
  expired: "Belum terhubung",
  disconnected: "Belum terhubung",
  verification_failed: "Verifikasi gagal",
};

function internalReturnPath(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) {
    return "/marketplace";
  }

  const url = new URL(path, window.location.origin);
  return url.origin === window.location.origin
    ? `${url.pathname}${url.search}${url.hash}`
    : "/marketplace";
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Integrasi mitra gagal.";
}

export function usePartnerAccount(partnerId: string) {
  const { user } = useExit();
  const [status, setStatus] = useState<PartnerConnectionStatus>("not_connected");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncFailed, setSyncFailed] = useState(false);
  const [reason, setReason] = useState<string | null>(
    EXIT_MODE === "production" ? "Integrasi mitra belum tersedia" : null,
  );
  const investorId = user.email;

  const refresh = useCallback(async (): Promise<PartnerConnectionStatus | null> => {
    try {
      const result = await mockPartnerAdapter.verifyPartnerAccount(partnerId, investorId);

      if (!result.supported) {
        setReason(result.reason);
        setSyncFailed(true);
        return null;
      }

      setStatus(result.data.connectionStatus);
      setLastSyncedAt(result.lastSyncedAt);
      setSyncFailed(false);
      setReason(null);
      return result.data.connectionStatus;
    } catch (error) {
      setReason(errorMessage(error));
      setSyncFailed(true);
      return null;
    }
  }, [investorId, partnerId]);

  const startRegistration = useCallback(
    async (returnPath = "/marketplace"): Promise<string | null> => {
      try {
        const result = await mockPartnerAdapter.getRegistrationUrl(partnerId, investorId);
        if (!result.supported) {
          setReason(result.reason);
          return null;
        }

        const url = new URL(result.data, window.location.origin);
        url.searchParams.set("return", internalReturnPath(returnPath));
        setReason(null);
        return `${url.pathname}${url.search}`;
      } catch (error) {
        setReason(errorMessage(error));
        return null;
      }
    },
    [investorId, partnerId],
  );

  const disconnect = useCallback(() => {
    try {
      const result = disconnectSimulatedPartnerAccount(partnerId, investorId);
      if (!result.supported) {
        setReason(result.reason);
        setSyncFailed(true);
        return;
      }

      setStatus(result.data.connectionStatus);
      setLastSyncedAt(result.lastSyncedAt);
      setSyncFailed(false);
      setReason(null);
    } catch (error) {
      setReason(errorMessage(error));
      setSyncFailed(true);
    }
  }, [investorId, partnerId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    status,
    connected: status === "connected" && EXIT_MODE !== "production",
    startRegistration,
    refresh,
    disconnect,
    label: STATUS_LABELS[status],
    lastSyncedAt,
    syncFailed,
    reason,
  };
}
