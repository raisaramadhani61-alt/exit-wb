import { matchScore } from "./matching";
import type { ExitState, Instrument, Listing, Partner, Position } from "./types";

export function partnerById(s: ExitState, id: string): Partner | undefined {
  return s.partners.find((p) => p.id === id);
}

export function partnerName(s: ExitState, id: string): string {
  return partnerById(s, id)?.name ?? id;
}

export const INSTRUMENT_LABEL: Record<Instrument, string> = {
  P2P: "P2P Lending",
  SCF: "Securities Crowdfunding",
};

/** Positions that still count toward the investor's holdings. */
export function heldPositions(s: ExitState): Position[] {
  return s.positions.filter((p) => p.status !== "Dialihkan");
}

export function portfolioSummary(s: ExitState) {
  const held = heldPositions(s);
  const live = held.filter((p) => p.status !== "Selesai");
  const totalInvested = held.reduce((a, p) => a + p.invested, 0);
  const outstanding = live.reduce((a, p) => a + p.outstanding, 0);
  const earned = held.reduce((a, p) => a + p.earned, 0);
  const estimatedReturn = live.reduce(
    (a, p) => a + (p.outstanding * p.returnRate * p.tenorRemaining) / 100 / 12,
    0,
  );
  const weightedRate = outstanding
    ? live.reduce((a, p) => a + p.outstanding * p.returnRate, 0) / outstanding
    : 0;
  const portfolioValue = outstanding + earned;
  const takeOverValue = s.offers
    .filter((o) => ["Dipublikasikan", "Dalam Negosiasi", "Dalam Verifikasi"].includes(o.status))
    .reduce((a, o) => a + o.askingPrice, 0);

  const byStatus = {
    Aktif: held.filter((p) => p.status === "Aktif").reduce((a, p) => a + p.invested, 0),
    "Dalam Proses Take-Over": held
      .filter((p) => p.status === "Dalam Proses Take-Over")
      .reduce((a, p) => a + p.invested, 0),
    Selesai: held.filter((p) => p.status === "Selesai").reduce((a, p) => a + p.invested, 0),
  };
  const byInstrument = {
    P2P: live.filter((p) => p.instrument === "P2P").reduce((a, p) => a + p.outstanding, 0),
    SCF: live.filter((p) => p.instrument === "SCF").reduce((a, p) => a + p.outstanding, 0),
  };

  return {
    totalInvested,
    outstanding,
    earned,
    estimatedReturn,
    weightedRate,
    portfolioValue,
    takeOverValue,
    activeCount: live.length,
    byStatus,
    byInstrument,
  };
}

export function listingMatch(s: ExitState, l: Listing): number {
  return matchScore(s.user.riskProfile, l);
}

export function unreadCount(s: ExitState): number {
  return s.notifications.filter((n) => !n.read).length;
}
