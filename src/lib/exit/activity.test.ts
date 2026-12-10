import { describe, expect, it } from "vitest";
import { activityCsv, filterActivities, type ActivityFilters } from "./activity";
import type { Activity } from "./types";

const filters: ActivityFilters = { query: "", category: "all", status: "all", from: "", to: "" };
const rows: Activity[] = [
  {
    id: "a",
    category: "Pembayaran",
    title: "Imbal Hasil Diterima",
    project: "Logistik",
    ref: "PAY-101",
    status: "Selesai",
    at: "2026-11-01T12:00:00",
    amount: 600000,
    direction: "in",
  },
  {
    id: "b",
    category: "Negosiasi",
    title: "Proposal Harga",
    project: "Retail",
    ref: "NEG-102",
    status: "Menunggu",
    at: "2026-11-09T23:59:00",
  },
  {
    id: "c",
    category: "Pembayaran",
    title: "Escrow",
    project: "Retail",
    ref: "ESC-103",
    status: "Diproses",
    at: "2026-11-10T00:00:00",
    amount: 18000000,
    direction: "out",
  },
];

describe("Activity History", () => {
  it("searches names, projects and references without case sensitivity", () => {
    expect(filterActivities(rows, { ...filters, query: " hasil " }).map((a) => a.id)).toEqual([
      "a",
    ]);
    expect(filterActivities(rows, { ...filters, query: "RETAIL" }).map((a) => a.id)).toEqual([
      "c",
      "b",
    ]);
    expect(filterActivities(rows, { ...filters, query: "pay-101" }).map((a) => a.id)).toEqual([
      "a",
    ]);
  });
  it("combines category and status filters", () => {
    expect(
      filterActivities(rows, { ...filters, category: "Pembayaran", status: "Diproses" }).map(
        (a) => a.id,
      ),
    ).toEqual(["c"]);
  });
  it("includes both date boundaries through the end of the selected day", () => {
    expect(
      filterActivities(rows, { ...filters, from: "2026-11-01", to: "2026-11-09" }).map((a) => a.id),
    ).toEqual(["b", "a"]);
  });
  it("sorts newest first without changing the stored records", () => {
    expect(filterActivities(rows, filters).map((a) => a.id)).toEqual(["c", "b", "a"]);
    expect(rows.map((a) => a.id)).toEqual(["a", "b", "c"]);
  });
  it("exports only selected records with the original amount and direction", () => {
    const csv = activityCsv(filterActivities(rows, { ...filters, query: "PAY-101" }));
    expect(csv).toContain('"600000","Masuk"');
    expect(csv).not.toContain("ESC-103");
  });
  it("escapes quotes and neutralizes spreadsheet formulas", () => {
    const row = rows[0];
    if (!row) throw new Error("Missing fixture");
    expect(activityCsv([{ ...row, title: '=HYPERLINK("example")' }])).toContain(
      '"\'=HYPERLINK(""example"")"',
    );
  });
});
