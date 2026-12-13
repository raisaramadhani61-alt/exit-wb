import type { ImageKey } from "./images";

export type Instrument = "P2P" | "SCF";
export type RiskLevel = "Rendah" | "Sedang" | "Tinggi";
export type RiskProfile = "Konservatif" | "Moderat" | "Agresif";
export type PaymentStatus = "Lancar" | "Dalam Perhatian";
export type Grade = "A" | "A-" | "B+" | "B";
export type Sector =
  "Properti" | "Infrastruktur" | "Agribisnis" | "UMKM" | "Logistik" | "Kesehatan";

export interface Partner {
  id: string;
  name: string;
  tagline: string;
  instruments: Instrument[];
  description: string;
  license: string;
  licenseNo: string;
  founded: number;
  hq: string;
  website: string;
  verified: boolean;
  totalFunded: string;
  borrowers: string;
  tkb90: string;
  mark: "navy" | "gold" | "steel";
  icon: "leaf" | "landmark" | "building" | "sprout" | "shield" | "gem";
}

export interface RiskFactor {
  key: "credit" | "project" | "market" | "liquidity";
  label: string;
  score: number; // 1 (low risk) .. 5 (high risk)
  level: RiskLevel;
  description: string;
  mitigation: string;
}

export interface RiskAssessment {
  score: number; // EXIT score 0-100, higher = healthier
  classification: RiskLevel;
  factors: RiskFactor[];
  supporting: string[];
  mitigations: string[];
}

export type ListingStatus = "Tersedia" | "Dipesan" | "Terjual";

export interface Listing {
  id: string;
  title: string;
  image: ImageKey;
  gallery: ImageKey[];
  instrument: Instrument;
  partnerId: string;
  sector: Sector;
  location: string;
  issuer: string;
  issuerDescription: string;
  transferPrice: number;
  remainingPrincipal: number;
  originalInvestment: number;
  returnRate: number;
  tenorTotal: number;
  tenorRemaining: number;
  grade: Grade;
  riskLevel: RiskLevel;
  paymentStatus: PaymentStatus;
  sellerName: string;
  ownerId?: string;
  sellerSince: string;
  listedAt: string;
  status: ListingStatus;
  description: string;
  useOfFunds: string;
  collateral: string;
  paidInstallments: number;
  totalInstallments: number;
  nextPaymentDate: string;
  mine?: boolean | undefined;
  myOfferId?: string | undefined;
}

export type PositionStatus = "Aktif" | "Dalam Proses Take-Over" | "Selesai" | "Dialihkan";

export interface Position {
  id: string;
  title: string;
  image: ImageKey;
  instrument: Instrument;
  partnerId: string;
  sector: Sector;
  location: string;
  invested: number;
  outstanding: number;
  returnRate: number;
  earned: number;
  tenorTotal: number;
  tenorRemaining: number;
  paymentStatus: PaymentStatus;
  status: PositionStatus;
  verified: boolean;
  startedAt: string;
  nextPaymentDate: string;
  nextPaymentAmount: number;
  grade: Grade;
  acquiredVia: "Pendanaan Awal" | "Take-Over EXIT";
}

export type OfferStatus =
  "Draft" | "Dalam Verifikasi" | "Dipublikasikan" | "Dalam Negosiasi" | "Selesai" | "Ditolak";

export interface SellerTransaction {
  step: number; // index into SELLER_TX_STEPS
  agreedPrice: number;
  buyerName: string;
}

export interface Offer {
  id: string;
  positionId: string | null;
  title: string;
  instrument: Instrument;
  partnerId: string;
  ownerId?: string;
  sellerName?: string;
  originalInvestment: number;
  outstanding: number;
  askingPrice: number;
  tenorRemaining: number;
  image?: ImageKey;
  sector?: Sector;
  location?: string;
  returnRate?: number;
  tenorTotal?: number;
  paymentStatus?: PaymentStatus;
  grade?: Grade;
  status: OfferStatus;
  createdAt: string;
  note?: string | undefined;
  rejectReason?: string | undefined;
  listingId?: string | undefined;
  negotiationId?: string | undefined;
  transaction?: SellerTransaction | undefined;
}

export type RequestStatus =
  "Menunggu" | "Diterima" | "Ditolak" | "Negosiasi" | "Menunggu Pembayaran" | "Selesai";

export interface BuyerTransaction {
  step: number; // index into BUYER_TX_STEPS
  paidAt?: string | undefined;
}

export interface TakeoverRequest {
  id: string;
  buyerId?: string;
  listingId: string | null;
  title: string;
  image: ImageKey;
  instrument: Instrument;
  partnerId: string;
  sellerName: string;
  askingPrice: number;
  offeredPrice: number;
  agreedPrice?: number | undefined;
  remainingPrincipal: number;
  tenorRemaining: number;
  returnRate: number;
  status: RequestStatus;
  createdAt: string;
  note?: string | undefined;
  negotiationId?: string | undefined;
  transaction?: BuyerTransaction | undefined;
}

export type NegotiationStatus = "Menunggu Anda" | "Menunggu Pihak Lain" | "Disepakati" | "Ditolak";

export interface NegoMessage {
  id: string;
  from: "me" | "them" | "system";
  kind: "message" | "proposal" | "accept" | "reject" | "system";
  text: string;
  price?: number | undefined;
  at: string;
}

export interface Negotiation {
  id: string;
  role: "buyer" | "seller";
  title: string;
  instrument: Instrument;
  partnerId: string;
  counterparty: string;
  buyerName: string;
  sellerName: string;
  initialPrice: number;
  latestPrice: number;
  latestBy: "me" | "them";
  status: NegotiationStatus;
  lastActivity: string;
  requestId?: string | undefined;
  offerId?: string | undefined;
  remainingPrincipal: number;
  messages: NegoMessage[];
}

export type ActivityCategory =
  "Transaksi" | "Penawaran" | "Negosiasi" | "Verifikasi" | "Pembayaran";
export type ActivityStatus = "Selesai" | "Diproses" | "Menunggu" | "Dibatalkan";

export interface Activity {
  id: string;
  category: ActivityCategory;
  title: string;
  project: string;
  ref: string;
  status: ActivityStatus;
  at: string;
  amount?: number | undefined;
  direction?: "in" | "out";
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  to?: string | undefined;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  address: string;
  city: string;
  occupation: string;
  nationality: "WNI" | "WNA";
  idType: "KTP" | "Paspor";
  idNumber: string;
  riskProfile: RiskProfile;
  riskAssessedAt: string;
  kyc: { identity: boolean; bank: boolean; investor: boolean };
  bank: { name: string; number: string; holder: string };
  memberSince: string;
}

export interface NotificationPrefs {
  email: boolean;
  push: boolean;
  whatsapp: boolean;
  newMatches: boolean;
  negotiation: boolean;
  payments: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  at: string;
  status: "Terkirim" | "Diproses";
}

export type ScheduledType =
  | "offer.verify"
  | "offer.incomingRequest"
  | "nego.respond"
  | "request.sellerReview"
  | "buyerTx.advance"
  | "sellerTx.advance";

export interface Scheduled {
  id: string;
  type: ScheduledType;
  dueAt: number;
  targetId: string;
}

export interface ExitState {
  version: number;
  session: {
    loggedIn: boolean;
    remember: boolean;
    userId?: string | null;
  };
  user: UserProfile;
  partners: Partner[];
  listings: Listing[];
  positions: Position[];
  offers: Offer[];
  requests: TakeoverRequest[];
  negotiations: Negotiation[];
  activities: Activity[];
  notifications: Notification[];
  favorites: string[];
  prefs: NotificationPrefs;
  tickets: SupportTicket[];
  scheduled: Scheduled[];
}
