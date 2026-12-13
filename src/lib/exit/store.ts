import { useSyncExternalStore } from "react";
import { makeRef } from "./format";
import { saveSharedOffer } from "./integrations/shared-offers";
import { BUYER_TX_STEPS, SELLER_TX_STEPS, STATE_VERSION, createSeedState } from "./seed";
import type {
  Activity,
  ExitState,
  Listing,
  NegoMessage,
  Negotiation,
  NotificationPrefs,
  Offer,
  Position,
  RiskProfile,
  Scheduled,
  ScheduledType,
  TakeoverRequest,
  UserProfile,
} from "./types";

/**
 * Prototype data store. Everything is simulated and persisted to localStorage so
 * refreshes keep the investor's interactions. Swap these actions for server calls
 * when a backend is connected.
 */

const STORAGE_KEY = "exit-app-state";
const SERVER_STATE = createSeedState();

let state: ExitState = SERVER_STATE;
const listeners = new Set<() => void>();

function load(): ExitState {
  if (typeof window === "undefined") return SERVER_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as ExitState;
   if (parsed.version !== STATE_VERSION) return createSeedState();

const freshSeed = createSeedState();

return {
  ...parsed,
  partners: freshSeed.partners,
  listings: freshSeed.listings,
};
  } catch {
    return createSeedState();
  }
}

if (typeof window !== "undefined") {
  state = load();
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      state = load();
      listeners.forEach((l) => l());
    }
  });
}

function set(updater: (s: ExitState) => ExitState) {
  state = updater(state);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable — keep in memory */
    }
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState(): ExitState {
  return state;
}

/** Whole-state hook. Derive slices with useMemo in components. */
export function useExit(): ExitState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );
}
export function mergeSharedOffers(sharedOffers: Offer[]) {
  set((s) => {
    const newOffers = sharedOffers.map((offer) => ({
      ...offer,
    }));

    const mergedOffers = [
      ...s.offers.filter(
        (existing) => !newOffers.some((shared) => shared.id === existing.id)
      ),
      ...newOffers,
    ];

    const sharedListings: Listing[] = newOffers
      .filter(
        (offer) =>
          offer.status === "Dipublikasikan" ||
          offer.status === "Dalam Negosiasi" ||
          offer.status === "Selesai"
      )
      .map((offer) => {
        const position = offer.positionId
          ? s.positions.find((p) => p.id === offer.positionId)
          : undefined;

        const image = offer.image ?? position?.image ?? "apartment";
        const sector = offer.sector ?? position?.sector ?? "UMKM";
        const ownerIsCurrentUser =
          offer.ownerId === s.session.userId;

        return {
          id: offer.listingId ?? `shared-${offer.id}`,
          title: offer.title,
          image,
          gallery: [image],
          instrument: offer.instrument,
          partnerId: offer.partnerId,
          sector,
          location: offer.location ?? position?.location ?? "Indonesia",
          issuer: `Penerbit ${offer.title}`,
          issuerDescription:
            `Penerbit pada sektor ${sector.toLowerCase()}.`,
          transferPrice: offer.askingPrice,
          remainingPrincipal: offer.outstanding,
          originalInvestment: offer.originalInvestment,
          returnRate: offer.returnRate ?? position?.returnRate ?? 0,
          tenorTotal: offer.tenorTotal ?? position?.tenorTotal ?? offer.tenorRemaining,
          tenorRemaining: offer.tenorRemaining,
          grade: offer.grade ?? position?.grade ?? "B",
          riskLevel: "Sedang" as const,
          paymentStatus:
            offer.paymentStatus ?? position?.paymentStatus ?? "Lancar",
          sellerName: offer.sellerName ?? "Investor EXIT",
          sellerSince: "—",
          listedAt: offer.createdAt,
          status: offer.status === "Selesai" ? "Terjual" as const : "Tersedia" as const,
          description:
            offer.note ??
            `Posisi ${offer.instrument} yang ditawarkan melalui EXIT.`,
          useOfFunds: "Sesuai perjanjian pendanaan awal.",
          collateral: "Sesuai ketentuan mitra platform.",
          paidInstallments: Math.max(
            0,
            (offer.tenorTotal ?? offer.tenorRemaining) - offer.tenorRemaining
          ),
          totalInstallments: offer.tenorTotal ?? offer.tenorRemaining,
          nextPaymentDate: position?.nextPaymentDate ?? offer.createdAt,
          mine: ownerIsCurrentUser,
          ...(ownerIsCurrentUser ? { myOfferId: offer.id } : {}),
        };
      });

    const mergedListings = [
      ...s.listings.filter(
        (listing) =>
          !sharedListings.some((shared) => shared.id === listing.id)
      ),
      ...sharedListings,
    ];

    return {
      ...s,
      offers: mergedOffers,
      listings: mergedListings,
    };
  });
}

/* ------------------------------------------------------------------ helpers */

const now = () => new Date().toISOString();
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`;

function activity(a: Omit<Activity, "id" | "at"> & { at?: string }): Activity {
  return { id: uid("ac"), at: a.at ?? now(), ...a };
}


function notify(s: ExitState, title: string, body: string, to?: string): ExitState {
  return {
    ...s,
    notifications: [
      { id: uid("nt"), title, body, at: now(), read: false, to },
      ...s.notifications,
    ],
  };
}

function schedule(s: ExitState, type: ScheduledType, targetId: string, delayMs: number): ExitState {
  const item: Scheduled = { id: uid("sc"), type, targetId, dueAt: Date.now() + delayMs };
  return { ...s, scheduled: [...s.scheduled, item] };
}

function patch<T extends { id: string }>(list: T[], id: string, p: Partial<T> | ((x: T) => Partial<T>)): T[] {
  return list.map((x) => (x.id === id ? { ...x, ...(typeof p === "function" ? p(x) : p) } : x));
}

function msg(from: NegoMessage["from"], kind: NegoMessage["kind"], text: string, price?: number): NegoMessage {
  return { id: uid("m"), from, kind, text, price, at: now() };
}

const rp = (n: number) => `Rp${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

const roundTo = (n: number, step = 250_000) => Math.round(n / step) * step;

export const DELAYS = {
  verify: 6000,
  incoming: 15000,
  respond: 4500,
  review: 5000,
  txStep: 2600,
};

/* ------------------------------------------------------------------ session */

export function login(
  identifier: string,
  remember: boolean,
  userId: string,
  fullName: string
) {
  set((s) => {
    const isEmail = identifier.includes("@");
   const user = {
  ...s.user,
  ...(isEmail && identifier !== s.user.email ? { email: identifier } : {}),
  ...(fullName.trim() ? { name: fullName.trim() } : {}),
};
    return {
      ...s,
      user,
      session: { loggedIn: true, remember, userId },
      activities: [
        activity({
          category: "Verifikasi",
          title: "Login Berhasil",
          project: "Verifikasi OTP perangkat",
          ref: makeRef("LOG"),
          status: "Selesai",
        }),
        ...s.activities,
      ],
    };
  });
}

export function logout() {
  set((s) => ({ ...s, session: { ...s.session, loggedIn: false } }));
}

export interface RegistrationInput {
  userId: string;
  name: string;
  email: string;
  phone: string;
  nationality: "WNI" | "WNA";
  idType: "KTP" | "Paspor";
  idNumber: string;
  bank: { name: string; number: string; holder: string };
}

export function completeRegistration(r: RegistrationInput) {
  set((s) => ({
    ...createSeedState(),
    session: { loggedIn: true, remember: true, userId: r.userId },
    user: {
      ...s.user,
      name: r.name,
      email: r.email,
      phone: r.phone,
      nationality: r.nationality,
      idType: r.idType,
      idNumber: r.idNumber,
      bank: r.bank,
      kyc: { identity: false, bank: true, investor: true },
      memberSince: now(),
    },
    activities: [
      activity({
        category: "Verifikasi",
        title: "Dokumen Identitas Dikirim",
        project: "Verifikasi identitas (KYC)",
        ref: makeRef("KYC"),
        status: "Diproses",
      }),
      ...createSeedState().activities,
    ],
  }));
}

/* ------------------------------------------------------------------ profile */

export function updateProfile(p: Partial<UserProfile>) {
  set((s) => ({ ...s, user: { ...s.user, ...p } }));
}

export function updatePrefs(p: Partial<NotificationPrefs>) {
  set((s) => ({ ...s, prefs: { ...s.prefs, ...p } }));
}

export function setRiskProfile(profile: RiskProfile) {
  set((s) => ({
    ...s,
    user: { ...s.user, riskProfile: profile, riskAssessedAt: now() },
    activities: [
      activity({
        category: "Verifikasi",
        title: "Profil Risiko Diperbarui",
        project: `Profil risiko: ${profile}`,
        ref: makeRef("RSK"),
        status: "Selesai",
      }),
      ...s.activities,
    ],
  }));
}

export function submitTicket(t: { subject: string; category: string; message: string }) {
  const id = makeRef("TKT");
  set((s) => ({ ...s, tickets: [{ id, ...t, at: now(), status: "Terkirim" }, ...s.tickets] }));
  return id;
}

export function resetDemo() {
  set((s) => ({ ...createSeedState(), session: s.session }));
}

/* ------------------------------------------------------------------ marketplace */

export function toggleFavorite(listingId: string) {
  set((s) => ({
    ...s,
    favorites: s.favorites.includes(listingId)
      ? s.favorites.filter((f) => f !== listingId)
      : [...s.favorites, listingId],
  }));
}

export function markNotificationRead(id: string) {
  set((s) => ({ ...s, notifications: patch(s.notifications, id, { read: true }) }));
}

export function markAllNotificationsRead() {
  set((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }));
}

/** Buyer submits a take-over request for a marketplace listing. */
export function submitTakeoverRequest(listingId: string, offeredPrice: number, note?: string): string | null {
  const l = state.listings.find((x) => x.id === listingId);
  const buyerId = state.session.userId;

if (!buyerId) return null;
  if (!l || l.mine || l.status !== "Tersedia") return null;
  const existing = state.requests.find(
  (r) =>
    r.listingId === listingId &&
    r.buyerId === buyerId &&
    !["Ditolak", "Selesai"].includes(r.status),
);
  if (existing) return existing.id;

  const requestId = uid("rq");
  const negotiate = offeredPrice < l.transferPrice;
  const negotiationId = negotiate ? uid("ng") : undefined;

  set((s) => {
    const req: TakeoverRequest = {
      id: requestId,
       buyerId,
      listingId,
      title: l.title,
      image: l.image,
      instrument: l.instrument,
      partnerId: l.partnerId,
      sellerName: l.sellerName,
      askingPrice: l.transferPrice,
      offeredPrice,
      remainingPrincipal: l.remainingPrincipal,
      tenorRemaining: l.tenorRemaining,
      returnRate: l.returnRate,
      status: negotiate ? "Negosiasi" : "Menunggu",
      createdAt: now(),
      note,
      negotiationId,
    };
    let next: ExitState = {
      ...s,
      requests: [req, ...s.requests],
      activities: [
        activity({
          category: "Transaksi",
          title: "Permintaan Take-Over Dikirim",
          project: l.title,
          ref: makeRef("REQ"),
          status: "Diproses",
          amount: offeredPrice,
        }),
        ...s.activities,
      ],
    };
    if (negotiate && negotiationId) {
      const nego: Negotiation = {
        id: negotiationId,
        role: "buyer",
        title: l.title,
        instrument: l.instrument,
        partnerId: l.partnerId,
        counterparty: l.sellerName,
        buyerName: s.user.name,
        sellerName: l.sellerName,
        initialPrice: l.transferPrice,
        latestPrice: offeredPrice,
        latestBy: "me",
        status: "Menunggu Pihak Lain",
        lastActivity: now(),
        requestId,
        remainingPrincipal: l.remainingPrincipal,
        messages: [
          msg("system", "system", "Permintaan take-over Anda telah dikirim ke penjual."),
          msg("me", "proposal", note?.trim() || `Saya mengajukan harga take-over ${rp(offeredPrice)}.`, offeredPrice),
        ],
      };
      next = { ...next, negotiations: [nego, ...next.negotiations] };
      next = schedule(next, "nego.respond", negotiationId, DELAYS.respond);
    } else {
      next = schedule(next, "request.sellerReview", requestId, DELAYS.review);
    }
    return next;
  });
  return requestId;
}

export function cancelRequest(requestId: string) {
  set((s) => {
    const r = s.requests.find((x) => x.id === requestId);
    if (!r) return s;
    return {
      ...s,
      requests: patch(s.requests, requestId, { status: "Ditolak" }),
      negotiations: r.negotiationId
        ? patch(s.negotiations, r.negotiationId, { status: "Ditolak", lastActivity: now() })
        : s.negotiations,
      scheduled: s.scheduled.filter((x) => x.targetId !== requestId && x.targetId !== r.negotiationId),
      activities: [
        activity({
          category: "Transaksi",
          title: "Permintaan Take-Over Dibatalkan",
          project: r.title,
          ref: makeRef("REQ"),
          status: "Dibatalkan",
          amount: r.offeredPrice,
        }),
        ...s.activities,
      ],
    };
  });
}

/* ------------------------------------------------------------------ negotiation */

export function sendMessage(negotiationId: string, text: string) {
  if (!text.trim()) return;
  set((s) => ({
    ...s,
    negotiations: patch(s.negotiations, negotiationId, (n) => ({
      messages: [...n.messages, msg("me", "message", text.trim())],
      lastActivity: now(),
    })),
  }));
}

export function sendCounterOffer(negotiationId: string, price: number, note?: string) {
  set((s) => {
    const n = s.negotiations.find((x) => x.id === negotiationId);
    if (!n || n.status === "Disepakati" || n.status === "Ditolak") return s;
    let next: ExitState = {
      ...s,
      negotiations: patch(s.negotiations, negotiationId, {
        latestPrice: price,
        latestBy: "me",
        status: "Menunggu Pihak Lain",
        lastActivity: now(),
        messages: [...n.messages, msg("me", "proposal", note?.trim() || `Saya mengajukan ${rp(price)}.`, price)],
      }),
      activities: [
        activity({
          category: "Negosiasi",
          title: "Counter-Offer Dikirim",
          project: n.title,
          ref: makeRef("NEG"),
          status: "Menunggu",
          amount: price,
        }),
        ...s.activities,
      ],
    };
    next = { ...next, scheduled: next.scheduled.filter((x) => x.targetId !== negotiationId) };
    next = schedule(next, "nego.respond", negotiationId, DELAYS.respond);
    return next;
  });
}

function agree(s: ExitState, n: Negotiation, price: number, byMe: boolean): ExitState {
  let next: ExitState = {
    ...s,
    negotiations: patch(s.negotiations, n.id, {
      status: "Disepakati",
      latestPrice: price,
      lastActivity: now(),
      messages: [
        ...n.messages,
        msg(
          byMe ? "me" : "them",
          "accept",
          byMe ? `Saya menyetujui harga ${rp(price)}.` : `Saya setuju dengan harga ${rp(price)}. Mari lanjutkan.`,
          price,
        ),
        msg(
          "system",
          "system",
          n.role === "buyer"
            ? "Harga disepakati. Pembayaran dan pengalihan posisi dilanjutkan melalui platform mitra asal."
            : "Harga disepakati. Menunggu proses pembayaran melalui platform mitra asal.",
        ),
      ],
    }),
    activities: [
      activity({
        category: "Negosiasi",
        title: "Harga Take-Over Disepakati",
        project: n.title,
        ref: makeRef("NEG"),
        status: "Selesai",
        amount: price,
      }),
      ...s.activities,
    ],
  };
  if (n.role === "buyer" && n.requestId) {
    const req = next.requests.find((r) => r.id === n.requestId);
    next = {
      ...next,
      requests: patch(next.requests, n.requestId, { status: "Menunggu Pembayaran", agreedPrice: price }),
      listings: req?.listingId ? patch(next.listings, req.listingId, { status: "Dipesan" }) : next.listings,
    };
    next = notify(next, "Harga disepakati", `Lanjutkan proses pembayaran melalui mitra asal untuk ${n.title}.`, "/requests");
  }
  if (n.role === "seller" && n.offerId) {
    next = {
      ...next,
      offers: patch(next.offers, n.offerId, {
        transaction: { step: 0, agreedPrice: price, buyerName: n.buyerName },
      }),
    };
    next = notify(next, "Harga disepakati", `${n.buyerName} akan melanjutkan pembayaran melalui mitra asal.`, "/offers");
  }
  return next;
}

export function acceptNegotiation(negotiationId: string) {
  set((s) => {
    const n = s.negotiations.find((x) => x.id === negotiationId);
    if (!n || n.status !== "Menunggu Anda") return s;
    const next = agree(s, n, n.latestPrice, true);
    return { ...next, scheduled: next.scheduled.filter((x) => !(x.type === "nego.respond" && x.targetId === negotiationId)) };
  });
}

export function rejectNegotiation(negotiationId: string) {
  set((s) => {
    const n = s.negotiations.find((x) => x.id === negotiationId);
    if (!n || n.status === "Disepakati" || n.status === "Ditolak") return s;
    let next: ExitState = {
      ...s,
      negotiations: patch(s.negotiations, negotiationId, {
        status: "Ditolak",
        lastActivity: now(),
        messages: [...n.messages, msg("me", "reject", "Saya menolak penawaran ini. Negosiasi diakhiri.")],
      }),
      scheduled: s.scheduled.filter((x) => x.targetId !== negotiationId),
      activities: [
        activity({
          category: "Negosiasi",
          title: "Negosiasi Ditolak",
          project: n.title,
          ref: makeRef("NEG"),
          status: "Dibatalkan",
          amount: n.latestPrice,
        }),
        ...s.activities,
      ],
    };
    if (n.requestId) next = { ...next, requests: patch(next.requests, n.requestId, { status: "Ditolak" }) };
    if (n.offerId) {
      const offer = next.offers.find((o) => o.id === n.offerId);
      next = {
        ...next,
        offers: patch(next.offers, n.offerId, { status: "Dipublikasikan", negotiationId: undefined }),
        listings: offer?.listingId ? patch(next.listings, offer.listingId, { status: "Tersedia" }) : next.listings,
      };
    }
    return next;
  });
}

/* ------------------------------------------------------------------ offers (seller) */

export interface OfferInput {
  positionId: string;
  askingPrice: number;
  note?: string;
}

export function isPositionEligible(p: Position, offers: Offer[]): { ok: boolean; reason?: string } {
  if (p.status !== "Aktif") return { ok: false, reason: "Posisi sedang diproses atau sudah selesai." };
  if (!p.verified) return { ok: false, reason: "Posisi belum terverifikasi oleh mitra platform." };
  if (p.paymentStatus !== "Lancar") return { ok: false, reason: "Status pembayaran Dalam Perhatian." };
  if (p.tenorRemaining < 2) return { ok: false, reason: "Sisa tenor kurang dari 2 bulan." };
  const active = offers.find(
    (o) => o.positionId === p.id && ["Dalam Verifikasi", "Dipublikasikan", "Dalam Negosiasi"].includes(o.status),
  );
  if (active) return { ok: false, reason: "Posisi sudah memiliki penawaran aktif." };
  return { ok: true };
}

export function createOffer(input: OfferInput, asDraft: boolean): string | null {
  const p = state.positions.find((x) => x.id === input.positionId);
  if (!p || !isPositionEligible(p, state.offers).ok) return null;

  const id = uid("of");
  let createdOffer: Offer | null = null;

  set((s) => {
  if (!s.session.userId) return s;

  const ownerId = s.session.userId;

  const offers = s.offers.filter(
    (o) => !(o.positionId === p.id && o.status === "Draft")
  );

  const offer: Offer = {
      id,
      ownerId,
      sellerName: s.user.name,
      positionId: p.id,
      title: p.title,
      instrument: p.instrument,
      partnerId: p.partnerId,
      originalInvestment: p.invested,
      outstanding: p.outstanding,
      askingPrice: input.askingPrice,
      tenorRemaining: p.tenorRemaining,
      status: asDraft ? "Draft" : "Dalam Verifikasi",
      createdAt: now(),
      note: input.note,
    };
    createdOffer = offer;

    let next: ExitState = {
      ...s,
      offers: [offer, ...offers],
      activities: [
        activity({
          category: "Penawaran",
          title: asDraft
            ? "Draft Penawaran Disimpan"
            : "Penawaran Diajukan untuk Verifikasi",
          project: p.title,
          ref: makeRef("OFR"),
          status: asDraft ? "Menunggu" : "Diproses",
          amount: input.askingPrice,
        }),
        ...s.activities,
      ],
    };

    if (!asDraft) next = schedule(next, "offer.verify", id, DELAYS.verify);
    return next;
  });

  if (createdOffer) {
  void saveSharedOffer(createdOffer).catch((error) => {
    console.error("Gagal menyimpan Offer ke Supabase:", error);
  });
}

  return id;
}
interface ManualOfferInput {
  title: string;
  instrument: Offer["instrument"];
  partnerId: string;
  originalInvestment: number;
  outstanding: number;
  askingPrice: number;
  tenorRemaining: number;
  image: NonNullable<Offer["image"]>;
  sector: NonNullable<Offer["sector"]>;
  location: string;
  returnRate: number;
  tenorTotal: number;
  paymentStatus: NonNullable<Offer["paymentStatus"]>;
  grade: NonNullable<Offer["grade"]>;
  note?: string;
}

export function createManualOffer(
  input: ManualOfferInput,
  asDraft: boolean,
): string {
  const id = uid("of");
  let createdOffer: Offer | null = null;

  set((s) => {
    if (!s.session.userId) return s;
    const offer: Offer = {
      id,
      ownerId: s.session.userId,
      sellerName: s.user.name,
      positionId: null,
      title: input.title,
      instrument: input.instrument,
      partnerId: input.partnerId,
      originalInvestment: input.originalInvestment,
      outstanding: input.outstanding,
      askingPrice: input.askingPrice,
      tenorRemaining: input.tenorRemaining,
      image: input.image,
      sector: input.sector,
      location: input.location,
      returnRate: input.returnRate,
      tenorTotal: input.tenorTotal,
      paymentStatus: input.paymentStatus,
      grade: input.grade,
      status: asDraft ? "Draft" : "Dalam Verifikasi",
      createdAt: now(),
      note: input.note,
    };
    createdOffer = offer;

    let next: ExitState = {
      ...s,
      offers: [offer, ...s.offers],
      activities: [
        activity({
          category: "Penawaran",
          title: asDraft
            ? "Draft Penawaran Disimpan"
            : "Penawaran Diajukan untuk Verifikasi",
          project: offer.title,
          ref: makeRef("OFR"),
          status: asDraft ? "Menunggu" : "Diproses",
          amount: offer.askingPrice,
        }),
        ...s.activities,
      ],
    };

    if (!asDraft) {
      next = schedule(next, "offer.verify", id, DELAYS.verify);
    }

    return next;
    });

  if (createdOffer && !asDraft) {
  void saveSharedOffer(createdOffer).catch((error) => {
    console.error("Gagal menyimpan Offer manual ke Supabase:", error);
  });
}

  return id;
}

export function submitDraftOffer(offerId: string) {
  set((s) => {
    const o = s.offers.find((x) => x.id === offerId);
    if (!o || o.status !== "Draft") return s;

    // Draft dari Portfolio tetap wajib lolos validasi posisi.
    if (o.positionId !== null) {
      const p = s.positions.find((x) => x.id === o.positionId);
      if (!p || !isPositionEligible(p, s.offers).ok) return s;
    }

    let next: ExitState = {
      ...s,
      offers: patch(s.offers, offerId, {
        status: "Dalam Verifikasi",
        createdAt: now(),
      }),
      activities: [
        activity({
          category: "Penawaran",
          title: "Penawaran Diajukan untuk Verifikasi",
          project: o.title,
          ref: makeRef("OFR"),
          status: "Diproses",
          amount: o.askingPrice,
        }),
        ...s.activities,
      ],
    };

    next = schedule(next, "offer.verify", offerId, DELAYS.verify);
    return next;
  });
}

export function deleteOffer(offerId: string) {
  set((s) => ({ ...s, offers: s.offers.filter((o) => !(o.id === offerId && o.status === "Draft")) }));
}

export function withdrawOffer(offerId: string) {
  set((s) => {
    const o = s.offers.find((x) => x.id === offerId);
    if (!o || o.status !== "Dipublikasikan") return s;
    return {
      ...s,
      offers: patch(s.offers, offerId, { status: "Draft", listingId: undefined }),
      listings: s.listings.filter((l) => l.id !== o.listingId),
      scheduled: s.scheduled.filter((x) => x.targetId !== offerId),
      activities: [
        activity({
          category: "Penawaran",
          title: "Penawaran Ditarik dari Marketplace",
          project: o.title,
          ref: makeRef("OFR"),
          status: "Dibatalkan",
          amount: o.askingPrice,
        }),
        ...s.activities,
      ],
    };
  });
}

/* ------------------------------------------------------------------ scheduler */

const BUYER_NAMES = ["Andi Pratama", "Putri Anggraini", "Bayu Saputra", "Citra Maharani", "Galih Permana"];

function handle(s: ExitState, item: Scheduled): ExitState {
  switch (item.type) {
    
case "offer.verify": {
  const o = s.offers.find((x) => x.id === item.targetId);
  if (!o || o.status !== "Dalam Verifikasi") return s;

  const p = o.positionId
    ? s.positions.find((x) => x.id === o.positionId)
    : undefined;

  if (o.positionId && !p) return s;

  const image = p?.image ?? o.image ?? "apartment";
  const sector = p?.sector ?? o.sector ?? "UMKM";
  const location = p?.location ?? o.location ?? "Indonesia";
  const outstanding = p?.outstanding ?? o.outstanding;
  const invested = p?.invested ?? o.originalInvestment;
  const returnRate = p?.returnRate ?? o.returnRate ?? 0;
  const tenorTotal = p?.tenorTotal ?? o.tenorTotal ?? o.tenorRemaining;
  const tenorRemaining = p?.tenorRemaining ?? o.tenorRemaining;
  const paymentStatus = p?.paymentStatus ?? o.paymentStatus ?? "Lancar";
  const grade = p?.grade ?? o.grade ?? "B";

  const listingId = uid("mk-mine");
  const base = s.listings.find((l) => l.title === o.title && !l.mine);

  const listing: Listing = {
    id: listingId,
    title: o.title,
    image,
    gallery: [image],
    instrument: o.instrument,
    partnerId: o.partnerId,
    sector,
    location,
    issuer: base?.issuer ?? `Penerbit ${o.title}`,
    issuerDescription:
      base?.issuerDescription ??
      `Penerbit terverifikasi oleh mitra platform di sektor ${sector.toLowerCase()}.`,
    transferPrice: o.askingPrice,
    remainingPrincipal: outstanding,
    originalInvestment: invested,
    returnRate,
    tenorTotal,
    tenorRemaining,
    grade,
    riskLevel: "Sedang",
    paymentStatus,
    sellerName: o.sellerName ?? "Investor EXIT",
    sellerSince: s.user.memberSince.slice(0, 4),
    listedAt: now(),
    status: "Tersedia",
    description:
      o.note ||
      `Posisi ${o.instrument === "P2P" ? "P2P Lending" : "SCF"} terverifikasi milik investor EXIT.`,
    useOfFunds:
      base?.useOfFunds ??
      "Sesuai perjanjian pendanaan awal dengan mitra platform.",
    collateral:
      base?.collateral ??
      "Sesuai perjanjian pendanaan awal dengan mitra platform.",
    paidInstallments: Math.max(0, tenorTotal - tenorRemaining),
    totalInstallments: tenorTotal,
    nextPaymentDate: p?.nextPaymentDate ?? now(),
    mine: o.ownerId === s.session.userId,
    ...(o.ownerId === s.session.userId ? { myOfferId: o.id } : {}),
  };

  let next: ExitState = {
    ...s,
    offers: patch(s.offers, o.id, {
      status: "Dipublikasikan",
      listingId,
    }),
    listings: [listing, ...s.listings],
    activities: [
      activity({
        category: "Verifikasi",
        title: "Posisi Terverifikasi EXIT",
        project: o.title,
        ref: makeRef("VRF"),
        status: "Selesai",
      }),
      activity({
        category: "Penawaran",
        title: "Penawaran Dipublikasikan",
        project: o.title,
        ref: makeRef("OFR"),
        status: "Selesai",
        amount: o.askingPrice,
      }),
      ...s.activities,
    ],
  };

  next = notify(
    next,
    "Penawaran dipublikasikan",
    `${o.title} kini tampil di Marketplace.`,
    "/offers",
  );
  next = schedule(next, "offer.incomingRequest", o.id, DELAYS.incoming);

const publishedOffer = next.offers.find((offer) => offer.id === o.id);

if (publishedOffer) {
  void saveSharedOffer(publishedOffer).catch((error) => {
    console.error("Gagal memperbarui status Offer di Supabase:", error);
  });
}

return next;
}
    case "offer.incomingRequest": {
      const o = s.offers.find((x) => x.id === item.targetId);
      if (!o || o.status !== "Dipublikasikan") return s;
      const buyer = BUYER_NAMES[Math.floor(Math.random() * BUYER_NAMES.length)]!;
      const price = roundTo(o.askingPrice * 0.95);
      const negotiationId = uid("ng");
      const nego: Negotiation = {
        id: negotiationId,
        role: "seller",
        title: o.title,
        instrument: o.instrument,
        partnerId: o.partnerId,
        counterparty: buyer,
        buyerName: buyer,
        sellerName: o.sellerName ?? "Investor EXIT",
        initialPrice: o.askingPrice,
        latestPrice: price,
        latestBy: "them",
        status: "Menunggu Anda",
        lastActivity: now(),
        offerId: o.id,
        remainingPrincipal: o.outstanding,
        messages: [
          msg("system", "system", `${buyer} mengajukan permintaan take-over untuk posisi Anda.`),
          msg("them", "proposal", `Halo, saya tertarik mengambil alih posisi ini di harga ${rp(price)}.`, price),
        ],
      };
      let next: ExitState = {
        ...s,
        negotiations: [nego, ...s.negotiations],
        offers: patch(s.offers, o.id, { status: "Dalam Negosiasi", negotiationId }),
        positions: o.positionId ? patch(s.positions, o.positionId, { status: "Dalam Proses Take-Over" }) : s.positions,
        listings: o.listingId ? patch(s.listings, o.listingId, { status: "Dipesan" }) : s.listings,
        activities: [
          activity({
            category: "Negosiasi",
            title: "Permintaan Take-Over Masuk",
            project: o.title,
            ref: makeRef("NEG"),
            status: "Menunggu",
            amount: price,
          }),
          ...s.activities,
        ],
      };
      next = notify(next, "Permintaan take-over baru", `${buyer} menawar ${rp(price)} untuk ${o.title}.`, "/negotiations");
      return next;
    }
    case "nego.respond": {
      const n = s.negotiations.find((x) => x.id === item.targetId);
      if (!n || n.status !== "Menunggu Pihak Lain") return s;
      const mine = n.latestPrice;
      // counterparty's previous price
      const theirLast =
        [...n.messages].reverse().find((m) => m.from === "them" && m.price)?.price ?? n.initialPrice;
      const acceptable =
        n.role === "buyer" ? mine >= theirLast * 0.97 || mine >= n.initialPrice * 0.97 : mine <= theirLast * 1.025;
      if (acceptable) return agree(s, n, mine, false);
      const counter = roundTo((mine + theirLast) / 2);
      if (counter === mine || counter === theirLast) return agree(s, n, mine, false);
      let next: ExitState = {
        ...s,
        negotiations: patch(s.negotiations, n.id, {
          latestPrice: counter,
          latestBy: "them",
          status: "Menunggu Anda",
          lastActivity: now(),
          messages: [
            ...n.messages,
            msg(
              "them",
              "proposal",
              n.role === "buyer"
                ? `Terima kasih. Saya bisa menyesuaikan harga menjadi ${rp(counter)}.`
                : `Bagaimana jika kita sepakat di ${rp(counter)}?`,
              counter,
            ),
          ],
        }),
        activities: [
          activity({
            category: "Negosiasi",
            title: n.role === "buyer" ? "Counter-Offer dari Penjual" : "Counter-Offer dari Pembeli",
            project: n.title,
            ref: makeRef("NEG"),
            status: "Menunggu",
            amount: counter,
          }),
          ...s.activities,
        ],
      };
      next = notify(next, "Counter-offer baru", `${n.counterparty} mengajukan ${rp(counter)} untuk ${n.title}.`, "/negotiations");
      return next;
    }
    case "request.sellerReview": {
      const r = s.requests.find((x) => x.id === item.targetId);
      if (!r || r.status !== "Menunggu") return s;
      let next: ExitState = {
        ...s,
        requests: patch(s.requests, r.id, { status: "Menunggu Pembayaran", agreedPrice: r.offeredPrice }),
        listings: r.listingId ? patch(s.listings, r.listingId, { status: "Dipesan" }) : s.listings,
        activities: [
          activity({
            category: "Transaksi",
            title: "Permintaan Take-Over Diterima Penjual",
            project: r.title,
            ref: makeRef("REQ"),
            status: "Selesai",
            amount: r.offeredPrice,
          }),
          ...s.activities,
        ],
      };
      next = notify(next, "Permintaan diterima", `${r.sellerName} menerima permintaan Anda. Lanjutkan proses melalui mitra asal.`, "/requests");
      return next;
    }
    case "buyerTx.advance":
    case "sellerTx.advance":
      // Legacy transaction schedulers are intentionally disabled.
      // Only trusted partner confirmation may complete a takeover.
      return s;
    default:
      return s;
  }
}

/** Process due simulated events. Called by a ticker in the investor shell. */
export function processScheduled() {
  const due = state.scheduled.filter((x) => x.dueAt <= Date.now());
  if (!due.length) return;
  set((s) => {
    let next: ExitState = { ...s, scheduled: s.scheduled.filter((x) => x.dueAt > Date.now()) };
    for (const item of due) next = handle(next, item);
    return next;
  });
}
/** Simulated "seller response" button for demos — runs the pending event now. */

/** Simulated "seller response" button for demos — runs the pending event now. */
/** Simulated seller response button for demos. */
export function fastForward(targetId: string) {
  set((s) => ({
    ...s,
    scheduled: s.scheduled.map((x) =>
      x.targetId === targetId ? { ...x, dueAt: 0 } : x
    ),
  }));

  processScheduled();
}

/** Complete takeover only after trusted partner transfer confirmation. */

/** Complete takeover only after trusted partner transfer confirmation. */
export function completeTakeover(requestId: string): boolean {
  let completed = false;

  set((s) => {
    const request = s.requests.find((r) => r.id === requestId);

    // Prevent duplicate completion.
    if (!request || request.status !== "Menunggu Pembayaran") return s;

    const listing = request.listingId
      ? s.listings.find((l) => l.id === request.listingId)
      : undefined;

    // A listing is required to create a complete portfolio position.
    if (!listing) return s;

    const positionId = `takeover-${request.id}`;

    if (s.positions.some((p) => p.id === positionId)) return s;

    const price = request.agreedPrice ?? request.offeredPrice;
    const remaining = request.remainingPrincipal;
    const tenor = Math.max(request.tenorRemaining, 1);
    const monthlyInstallment =
      remaining / tenor + (remaining * request.returnRate) / 1200;

    const newPosition: Position = {
      id: positionId,
      title: request.title,
      image: request.image,
      instrument: request.instrument,
      partnerId: request.partnerId,
      sector: listing.sector,
      location: listing.location,
      invested: price,
      outstanding: remaining,
      returnRate: request.returnRate,
      earned: 0,
      tenorTotal: listing.tenorTotal,
      tenorRemaining: request.tenorRemaining,
      paymentStatus: listing.paymentStatus,
      status: "Aktif",
      verified: true,
      startedAt: now(),
      nextPaymentDate: listing.nextPaymentDate,
      nextPaymentAmount: monthlyInstallment,
      grade: listing.grade,
      acquiredVia: "Take-Over EXIT",
    };

    const offer = listing.myOfferId
      ? s.offers.find((o) => o.id === listing.myOfferId)
      : undefined;

    let next: ExitState = {
      ...s,
      requests: patch(s.requests, request.id, { status: "Selesai" }),
      listings: patch(s.listings, listing.id, { status: "Terjual" }),
      positions: [
        newPosition,
        ...(offer?.positionId
          ? s.positions.map((p) =>
              p.id === offer.positionId
                ? { ...p, status: "Dialihkan" as const }
                : p,
            )
          : s.positions),
      ],
      offers: offer
        ? patch(s.offers, offer.id, { status: "Selesai" })
        : s.offers,
      activities: [
        activity({
          category: "Transaksi",
          title: "Take-Over Berhasil",
          project: request.title,
          ref: makeRef("TX"),
          status: "Selesai",
          amount: price,
        }),
        ...s.activities,
      ],
    };

    next = notify(
      next,
      "Take-Over Berhasil",
      `${request.title} telah masuk ke Portfolio Anda.`,
      "/portfolio",
    );

    completed = true;
    return next;
  });

  return completed;
}


