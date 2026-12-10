import { describe, expect, it } from "vitest";
import { allocation, paymentSchedule, performanceSeries } from "./portfolio";
import { seedPositions } from "./seed";
import type { Position } from "./types";

const NOW = new Date("2026-11-16T08:00:00.000Z");

describe("portfolio performance series", () => {
  it("ends at the total returns received across held positions", () => {
    const series = performanceSeries(seedPositions, 6, NOW);
    const earned = seedPositions
      .filter((p) => p.status !== "Dialihkan")
      .reduce((a, p) => a + p.earned, 0);
    expect(series).toHaveLength(6);
    expect(series.at(-1)!.earned).toBe(earned);
  });

  it("never decreases month over month", () => {
    const series = performanceSeries(seedPositions, 12, NOW);
    for (let i = 1; i < series.length; i++)
      expect(series[i]!.earned).toBeGreaterThanOrEqual(series[i - 1]!.earned);
  });

  it("excludes transferred (Dialihkan) positions", () => {
    const moved: Position = {
      ...seedPositions[0]!,
      id: "x",
      status: "Dialihkan",
      earned: 9_000_000,
    };
    const a = performanceSeries(seedPositions, 6, NOW).at(-1)!.earned;
    const b = performanceSeries([...seedPositions, moved], 6, NOW).at(-1)!.earned;
    expect(b).toBe(a);
  });
});

describe("portfolio allocation", () => {
  it("splits outstanding principal of live positions by instrument", () => {
    const slices = allocation(seedPositions, "instrument");
    const p2p = slices.find((s) => s.key === "P2P")!;
    const scf = slices.find((s) => s.key === "SCF")!;
    // P2P live: 42M + 35M; SCF live: 60M + 40M (Selesai position excluded)
    expect(p2p.value).toBe(77_000_000);
    expect(scf.value).toBe(100_000_000);
    expect(p2p.percent + scf.percent).toBeCloseTo(100);
  });
});

describe("payment schedule", () => {
  it("marks paid installments from tenor progress and flags exactly one next payment", () => {
    const p = seedPositions.find((x) => x.id === "pf-01")!; // 12 tenor, 9 remaining
    const rows = paymentSchedule(p);
    expect(rows).toHaveLength(12);
    expect(rows.filter((r) => r.state === "Dibayar")).toHaveLength(3);
    expect(rows.filter((r) => r.state === "Berikutnya")).toHaveLength(1);
    expect(rows[3]!.amount).toBe(p.nextPaymentAmount);
  });
});

import { validateAskingPrice } from "./portfolio";

describe("asking price for a take-over offer", () => {
  it("accepts 80% to 100% of the remaining principal", () => {
    expect(validateAskingPrice(80_000_000, 100_000_000)).toBeNull();
    expect(validateAskingPrice(100_000_000, 100_000_000)).toBeNull();
  });
  it("rejects below 80% and above 100% of the remaining principal", () => {
    expect(validateAskingPrice(79_999_999, 100_000_000)).toBe("MIN:80000000");
    expect(validateAskingPrice(100_000_001, 100_000_000)).toBe("MAX:100000000");
  });
});
