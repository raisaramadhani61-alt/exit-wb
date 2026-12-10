import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockPartnerAdapter, registerSimulatedPartnerSide } from "./mock-adapter";
import {
  getPartnerTransaction,
  initiatePartnerTransaction,
  partnerAllowsAdvance,
  partnerFailPayment,
  partnerPay,
  partnerRejectTransfer,
} from "./partner-transactions";

vi.mock("../store", () => ({
  getState: () => ({
    user: { email: "investor@example.test" },
    requests: [
      {
        id: "request-1",
        partnerId: "finplus",
        status: "Menunggu Pembayaran",
      },
    ],
  }),
}));

async function connectPartner(partnerId: string): Promise<void> {
  registerSimulatedPartnerSide(partnerId, "investor@example.test");
  await mockPartnerAdapter.verifyPartnerAccount(partnerId, "investor@example.test");
  await vi.advanceTimersByTimeAsync(3_000);
  await mockPartnerAdapter.verifyPartnerAccount(partnerId, "investor@example.test");
}

function storedTransaction() {
  const parsed: unknown = JSON.parse(window.localStorage.getItem("exit_sim_tx") ?? "{}");
  if (typeof parsed !== "object" || parsed === null) throw new Error("Missing transaction storage");
  return (
    parsed as Record<
      string,
      {
        paymentState: string;
        transferState: string;
      }
    >
  )["request-1"];
}

describe("partner-controlled transaction simulation", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-09T03:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("requires the listing partner and never completes before partner transfer completion", async () => {
    await connectPartner("kreasdana");
    const wrongPartner = initiatePartnerTransaction("request-1");
    expect(wrongPartner).toEqual({
      supported: false,
      reason: "Hubungkan akun Anda di mitra asal listing terlebih dahulu.",
    });

    await connectPartner("finplus");
    const initiated = initiatePartnerTransaction("request-1");
    expect(initiated).toMatchObject({
      supported: true,
      data: {
        transaction: {
          paymentState: "not_started",
          transferState: "unknown",
          dataSource: "simulation",
        },
        checkoutPath: "/mitra-simulasi/finplus/transaksi/request-1",
      },
    });
    expect(storedTransaction()?.paymentState).toBe("not_started");
    expect(partnerAllowsAdvance("request-1", 1, 6)).toBe(false);

    const paid = partnerPay("request-1");
    expect(paid).toMatchObject({
      supported: true,
      data: {
        paymentState: "paid",
        transferState: "pending_partner_approval",
      },
    });
    expect(partnerAllowsAdvance("request-1", 1, 6)).toBe(true);
    expect(partnerAllowsAdvance("request-1", 5, 6)).toBe(false);

    await vi.advanceTimersByTimeAsync(8_000);
    expect(storedTransaction()?.paymentState).toBe("paid");
    expect(storedTransaction()?.transferState).toBe("pending_partner_approval");
    expect(partnerAllowsAdvance("request-1", 5, 6)).toBe(false);
  });

  it("does not overwrite a newer rejection when the scheduled approval timer runs", async () => {
    await connectPartner("finplus");
    initiatePartnerTransaction("request-1");
    partnerPay("request-1");

    expect(partnerRejectTransfer("request-1")).toMatchObject({
      supported: true,
      data: { transferState: "rejected" },
    });
    await vi.advanceTimersByTimeAsync(10_000);

    expect(storedTransaction()).toMatchObject({
      paymentState: "paid",
      transferState: "rejected",
    });
    expect(partnerAllowsAdvance("request-1", 5, 6)).toBe(false);
  });

  it("halts advancement after a failed payment", async () => {
    await connectPartner("finplus");
    initiatePartnerTransaction("request-1");

    expect(partnerFailPayment("request-1")).toMatchObject({
      supported: true,
      data: { paymentState: "failed" },
    });
    expect(partnerAllowsAdvance("request-1", 1, 6)).toBe(false);
    expect(getPartnerTransaction("request-1")).toMatchObject({
      supported: true,
      data: { paymentState: "failed" },
    });
  });

  it("leaves payment state unchanged when EXIT only initiates the partner flow", async () => {
    await connectPartner("finplus");
    const result = initiatePartnerTransaction("request-1");

    expect(result.supported).toBe(true);
    expect(storedTransaction()).toMatchObject({
      paymentState: "not_started",
      transferState: "unknown",
    });
  });

  it("rejects all operations in production mode", async () => {
    vi.stubEnv("VITE_EXIT_MODE", "production");
    vi.resetModules();
    const production = await import("./partner-transactions");

    const results = [
      production.initiatePartnerTransaction("request-1"),
      production.getPartnerTransaction("request-1"),
      production.partnerPay("request-1"),
      production.partnerFailPayment("request-1"),
      production.partnerRejectTransfer("request-1"),
    ];
    expect(results).toEqual(
      results.map(() => ({
        supported: false,
        reason: "Integrasi mitra belum tersedia",
      })),
    );
    expect(production.partnerAllowsAdvance("request-1", 1, 6)).toBe(false);
  });
});
