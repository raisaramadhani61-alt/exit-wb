import { afterEach, describe, expect, it, vi } from "vitest";
import { getFreshnessLabel } from "./freshness";
import { mockPartnerAdapter, registerSimulatedPartnerSide } from "./mock-adapter";

describe("partner simulation integration", () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("requires the listing's partner and its verified partner-side registration", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-09T03:00:00.000Z"));

    const unregistered = await mockPartnerAdapter.verifyPartnerAccount("finplus", "investor-1");
    expect(unregistered).toMatchObject({
      supported: true,
      data: { connectionStatus: "registration_required" },
      dataSource: "simulation",
    });

    const partnerSide = registerSimulatedPartnerSide("finplus", "investor-1");
    expect(partnerSide).toMatchObject({
      supported: true,
      data: { registeredAt: expect.any(String), verifiedAt: null },
      dataSource: "simulation",
    });

    const pending = await mockPartnerAdapter.verifyPartnerAccount("finplus", "investor-1");
    expect(pending).toMatchObject({
      supported: true,
      data: {
        connectionStatus: "pending_verification",
        verificationStatus: "pending",
      },
    });

    const otherPartner = await mockPartnerAdapter.verifyPartnerAccount("kreasdana", "investor-1");
    expect(otherPartner).toMatchObject({
      supported: true,
      data: { connectionStatus: "registration_required" },
    });

    await vi.advanceTimersByTimeAsync(2_499);
    const stillPending = await mockPartnerAdapter.verifyPartnerAccount("finplus", "investor-1");
    expect(stillPending).toMatchObject({
      supported: true,
      data: { connectionStatus: "pending_verification" },
    });

    await vi.advanceTimersByTimeAsync(501);
    const storedBeforeVerification = JSON.parse(
      window.localStorage.getItem("exit_sim_partner_state") ?? "null",
    ) as { accounts: { connectionStatus: string }[] };
    expect(storedBeforeVerification.accounts[0]?.connectionStatus).toBe("pending_verification");

    const connected = await mockPartnerAdapter.verifyPartnerAccount("finplus", "investor-1");
    expect(connected).toMatchObject({
      supported: true,
      data: {
        connectionStatus: "connected",
        verificationStatus: "verified",
      },
      dataSource: "simulation",
    });

    const otherPartnerStillUnconnected = await mockPartnerAdapter.verifyPartnerAccount(
      "kreasdana",
      "investor-1",
    );
    expect(otherPartnerStillUnconnected).toMatchObject({
      supported: true,
      data: { connectionStatus: "registration_required" },
    });
  });

  it("returns unsupported operations in production mode", async () => {
    vi.stubEnv("VITE_EXIT_MODE", "production");
    vi.resetModules();
    const {
      disconnectSimulatedPartnerAccount,
      mockPartnerAdapter: productionAdapter,
      registerSimulatedPartnerSide,
    } = await import("./mock-adapter");

    const results = await Promise.all([
      productionAdapter.getPartnerCapabilities("finplus"),
      productionAdapter.getRegistrationUrl("finplus", "investor-1"),
      productionAdapter.verifyPartnerAccount("finplus", "investor-1"),
      productionAdapter.getInvestmentPositions("finplus", "investor-1"),
      productionAdapter.checkBuyerEligibility("finplus", "investor-2"),
      productionAdapter.checkTransferEligibility("finplus", "sim-position-finplus"),
      productionAdapter.requestTransferApproval("finplus", "sim-position-finplus", "investor-2"),
      productionAdapter.getTransferStatus("finplus", "sim-transfer"),
      registerSimulatedPartnerSide("finplus", "investor-1"),
      disconnectSimulatedPartnerAccount("finplus", "investor-1"),
    ]);

    expect(results).toEqual(
      results.map(() => ({
        supported: false,
        reason: "Integrasi mitra belum tersedia",
      })),
    );
  });

  it("labels synchronization freshness and failures", () => {
    const now = Date.parse("2026-12-09T03:00:00.000Z");
    expect(getFreshnessLabel("2026-12-09T02:59:30.000Z", false, now)).toBe("Diperbarui baru saja");
    expect(getFreshnessLabel("2026-12-09T02:45:00.000Z", false, now)).toBe(
      "Diperbarui 15 menit lalu",
    );
    expect(getFreshnessLabel("2026-12-09T01:59:59.000Z", false, now)).toBe("Data mungkin usang");
    expect(getFreshnessLabel(null, true, now)).toBe("Sinkronisasi gagal");
  });
});
