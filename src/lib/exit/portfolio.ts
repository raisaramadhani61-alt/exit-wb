import type { Instrument, Position, PositionStatus, Sector } from "./types";

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const DAY = 86_400_000;

function addMonths(d: Date, n: number): Date {
  const r = new Date(d);
  r.setMonth(r.getMonth() + n);
  return r;
}

/** Positions shown in the portfolio table (includes transferred history). */
export const POSITION_STATUSES: PositionStatus[] = [
  "Aktif",
  "Dalam Proses Take-Over",
  "Selesai",
  "Dialihkan",
];

/** Date the position stopped accruing returns: maturity for closed positions, `now` otherwise. */
function accrualEnd(p: Position, now: Date): Date {
  if (p.status === "Selesai" || p.status === "Dialihkan") {
    const maturity = addMonths(new Date(p.startedAt), p.tenorTotal);
    return maturity < now ? maturity : now;
  }
  return now;
}

/**
 * Returns the investor had received from a position at time `at`, assuming the
 * recorded `earned` amount accrued linearly from start until accrual end.
 */
export function earnedAt(p: Position, at: Date, now: Date): number {
  const start = new Date(p.startedAt).getTime();
  const end = accrualEnd(p, now).getTime();
  const t = at.getTime();
  if (t <= start) return 0;
  if (end <= start || t >= end) return p.earned;
  return (p.earned * (t - start)) / (end - start);
}

export interface PerformancePoint {
  label: string;
  earned: number;
  invested: number;
}

/**
 * Monthly cumulative-return series for the last `months` months, ending at `now`.
 * Positions transferred away (Dialihkan) are excluded, consistent with the summary cards.
 */
export function performanceSeries(
  positions: Position[],
  months: number,
  now: Date,
): PerformancePoint[] {
  const held = positions.filter((p) => p.status !== "Dialihkan");
  const points: PerformancePoint[] = [];
  for (let i = months - 1; i >= 0; i--) {
    // month-end for past months, `now` for the current month
    const at = i === 0 ? now : new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
    const earned = held.reduce((a, p) => a + earnedAt(p, at, now), 0);
    const invested = held
      .filter((p) => new Date(p.startedAt).getTime() <= at.getTime())
      .reduce((a, p) => a + p.invested, 0);
    points.push({ label: MONTH_SHORT[at.getMonth()]!, earned: Math.round(earned), invested });
  }
  return points;
}

export interface AllocationSlice {
  key: string;
  label: string;
  value: number;
  percent: number;
}

export type AllocationDimension = "instrument" | "sector";

const INSTRUMENT_NAME: Record<Instrument, string> = { P2P: "P2P Lending", SCF: "SCF" };

/** Allocation of outstanding principal across live positions (not Selesai / Dialihkan). */
export function allocation(positions: Position[], by: AllocationDimension): AllocationSlice[] {
  const live = positions.filter((p) => p.status !== "Selesai" && p.status !== "Dialihkan");
  const total = live.reduce((a, p) => a + p.outstanding, 0);
  const groups = new Map<string, number>();
  for (const p of live) {
    const k: string = by === "instrument" ? p.instrument : (p.sector satisfies Sector);
    groups.set(k, (groups.get(k) ?? 0) + p.outstanding);
  }
  return [...groups.entries()]
    .map(([key, value]) => ({
      key,
      label: by === "instrument" ? INSTRUMENT_NAME[key as Instrument] : key,
      value,
      percent: total ? (value / total) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value);
}

export interface ScheduleRow {
  no: number;
  date: string;
  amount: number;
  state: "Dibayar" | "Berikutnya" | "Terjadwal";
}

/** Simulated installment schedule anchored on the next payment date. */
export function paymentSchedule(p: Position): ScheduleRow[] {
  const paid = p.tenorTotal - p.tenorRemaining;
  const anchor = new Date(p.nextPaymentDate);
  const received = p.invested - p.outstanding + p.earned;
  const paidAmount = paid ? received / paid : 0;
  const rows: ScheduleRow[] = [];
  for (let n = 1; n <= p.tenorTotal; n++) {
    const offset = n - (paid + 1); // 0 = next payment
    const date = addMonths(anchor, offset);
    if (p.tenorRemaining === 0) {
      rows.push({
        no: n,
        date: addMonths(anchor, n - p.tenorTotal).toISOString(),
        amount: Math.round(paidAmount),
        state: "Dibayar",
      });
      continue;
    }
    rows.push({
      no: n,
      date: date.toISOString(),
      amount: Math.round(offset < 0 ? paidAmount : p.nextPaymentAmount),
      state: offset < 0 ? "Dibayar" : offset === 0 ? "Berikutnya" : "Terjadwal",
    });
  }
  return rows;
}

/** Days until the next payment (negative when overdue). */
export function daysUntil(iso: string, now: Date): number {
  return Math.ceil((new Date(iso).getTime() - now.getTime()) / DAY);
}

/** Seller asking price must sit between 80% and 100% of the remaining principal. */
export const ASKING_MIN_RATIO = 0.8;
export const ASKING_MAX_RATIO = 1;

export function validateAskingPrice(price: number, outstanding: number): string | null {
  const min = Math.ceil(outstanding * ASKING_MIN_RATIO);
  const max = Math.floor(outstanding * ASKING_MAX_RATIO);
  if (!price) return "Masukkan harga penawaran.";
  if (price < min) return `MIN:${min}`;
  if (price > max) return `MAX:${max}`;
  return null;
}
