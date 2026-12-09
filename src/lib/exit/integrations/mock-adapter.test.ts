import { afterEach, describe, expect, it, vi } from "vitest";
import { getFreshnessLabel } from "./freshness";
import { mockPartnerAdapter } from "./mock-adapter";

describe("partner simulation integration", () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.useRealTimers();
  });

  it("moves an account from registration to pending verification to connected", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-09T03:00:00.000Z"));

    const registration = await mockPartnerAdapter.verifyPartnerAccount(
      "finplus",
      "investor-1",
    );
    expect(registration).toMatchObject({
      supported: true,
      data: { connectionStatus: "registration_required" },
      dataSource: "simulation",
    });

    const pending = await mockPartnerAdapter.verifyPartnerAccount(
      "finplus",
      "investor-1",
    );
    expect(pending).toMatchObject({
      supported: true,
      data: {
        connectionStatus: "pending_verification",
        verificationStatus: "pending",
      },
    });

    await vi.advanceTimersByTimeAsync(2_499);
    const stillPending = await mockPartnerAdapter.verifyPartnerAccount(
      "finplus",
      "investor-1",
    );
    expect(stillPending).toMatchObject({
      supported: true,
      data: { connectionStatus: "pending_verification" },
    });

    await vi.advanceTimersByTimeAsync(1);
    const connected = await mockPartnerAdapter.verifyPartnerAccount(
      "finplus",
      "investor-1",
    );
    expect(connected).toMatchObject({
      supported: true,
      data: {
        connectionStatus: "connected",
        verificationStatus: "verified",
      },
      dataSource: "simulation",
    });
  });

  it("labels synchronization freshness and failures", () => {
    const now = Date.parse("2026-12-09T03:00:00.000Z");
    expect(getFreshnessLabel("2026-12-09T02:59:30.000Z", false, now)).toBe(
      "Diperbarui baru saja",
    );
    expect(getFreshnessLabel("2026-12-09T02:45:00.000Z", false, now)).toBe(
      "Diperbarui 15 menit lalu",
    );
    expect(getFreshnessLabel("2026-12-09T01:59:59.000Z", false, now)).toBe(
      "Data mungkin usang",
    );
    expect(getFreshnessLabel(null, true, now)).toBe("Sinkronisasi gagal");
  });
});
