import { describe, expect, it } from "vitest";
import { createSeedState } from "./seed";
import { overviewData, overviewFormat } from "./overview";

const now = new Date("2026-12-05T07:30:00Z");
describe("Overview read-only data", () => {
  it("shows zero investments for a newly registered account instead of inherited prototype records", () => {
    const state = createSeedState();
    state.user.memberSince = now.toISOString();
    state.user.name = "";
    const data = overviewData(state, 6, "", now);
    expect(data.summary.totalInvested).toBe(0);
    expect(data.summary.earned).toBe(0);
    expect(data.summary.weightedRate).toBe(0);
    expect(data.summary.activeCount).toBe(0);
    expect(data.firstName).toBe("Investor");
  });
  it("limits latest opportunities and activities to three and filters both by search", () => {
    const state = createSeedState();
    const data = overviewData(state, 6, "", now);
    expect(data.opportunities).toHaveLength(3);
    expect(data.activities).toHaveLength(3);
    const filtered = overviewData(state, 6, "nothing-matches-xyz", now);
    expect(filtered.opportunities).toHaveLength(0);
    expect(filtered.activities).toHaveLength(0);
  });
  it("returns exactly the selected 3, 6, or 12 monthly points", () => {
    for (const period of [3, 6, 12] as const)
      expect(overviewData(createSeedState(), period, "", now).chart).toHaveLength(period);
  });
  it("calculates totals and status percentages without changing shared data", () => {
    const state = createSeedState();
    const before = JSON.stringify(state);
    const data = overviewData(state, 6, "", now);
    const expected = state.positions
      .filter((p) => p.status !== "Dialihkan")
      .reduce((total, p) => total + p.invested, 0);
    expect(data.summary.totalInvested).toBe(expected);
    expect(data.slices.reduce((sum, slice) => sum + slice.percent, 0)).toBeCloseTo(100);
    expect(JSON.stringify(state)).toBe(before);
  });
  it("formats rupiah, millions and percentages consistently", () => {
    expect(overviewFormat(250000000)).toBe("Rp 250.000.000");
    expect(overviewFormat(250000000, "compact")).toBe("Rp 250 JT");
    expect(overviewFormat(9.8, "percent")).toBe("9,8%");
  });
});
