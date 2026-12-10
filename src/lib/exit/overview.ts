import { formatPercent, formatRupiah, formatRupiahShort } from "./format";
import { performanceSeries } from "./portfolio";
import { portfolioSummary } from "./selectors";
import type { ExitState } from "./types";

export function overviewFormat(
  value: number,
  kind: "money" | "compact" | "percent" | "count" = "money",
) {
  if (kind === "percent") return formatPercent(value);
  if (kind === "compact") return formatRupiahShort(value);
  if (kind === "count") return new Intl.NumberFormat("id-ID").format(Math.round(value));
  return formatRupiah(value, { spaced: true });
}

export function overviewData(state: ExitState, months: 3 | 6 | 12, query: string, now: Date) {
  const joined = Date.parse(state.user.memberSince);
  const belongs = (date: string) => !Number.isFinite(joined) || Date.parse(date) >= joined;
  const positions = state.positions.filter((p) => belongs(p.startedAt));
  const offers = state.offers.filter((o) => belongs(o.createdAt));
  const requests = state.requests.filter((r) => belongs(r.createdAt));
  const summary = portfolioSummary({ ...state, positions, offers, requests });
  const name = state.user.name.trim() || "Investor";
  const q = query.trim().toLocaleLowerCase("id-ID");
  const matches = (text: string) => text.toLocaleLowerCase("id-ID").includes(q);
  const slices = Object.entries(summary.byStatus).map(([label, value], index) => ({
    label: label.replace("Take-Over", "Take Over"),
    value,
    index,
    percent: summary.totalInvested > 0 ? (value / summary.totalInvested) * 100 : 0,
  }));
  const chart = performanceSeries(positions, months, now).map((p) => ({
    ...p,
    value: p.invested + p.earned,
  }));
  // The store contains current balances, not month-end snapshots. Never invent change badges.
  return {
    name,
    firstName: name.split(/\s+/)[0] ?? "Investor",
    summary,
    slices,
    chart,
    hasInvestments: summary.totalInvested > 0,
    offers,
    requests,
    opportunities: state.listings
      .filter(
        (l) =>
          !l.mine && l.status === "Tersedia" && matches(`${l.title} ${l.instrument} ${l.sector}`),
      )
      .sort((a, b) => Date.parse(b.listedAt) - Date.parse(a.listedAt))
      .slice(0, 3),
    activities: state.activities
      .filter((a) => belongs(a.at) && matches(`${a.title} ${a.project} ${a.ref}`))
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
      .slice(0, 3),
  };
}
