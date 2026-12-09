import type { Instrument } from "../types";

export type PartnerConnectionStatus =
  | "not_connected"
  | "registration_required"
  | "pending_verification"
  | "connected"
  | "expired"
  | "disconnected"
  | "verification_failed";

export type PartnerVerificationStatus =
  | "not_started"
  | "pending"
  | "verified"
  | "failed";

export type PartnerConsentStatus = "not_given" | "granted" | "revoked";

export type PartnerPaymentState =
  | "not_started"
  | "pending"
  | "processing"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded"
  | "unknown";

export type PartnerTransferState =
  | "pending_partner_approval"
  | "approved"
  | "processing"
  | "completed"
  | "rejected"
  | "failed"
  | "unknown";

export type PartnerDataSource = "simulation" | "partner_api";

export interface PartnerCapabilities {
  portfolioData: boolean;
  accountVerification: boolean;
  transferEligibility: boolean;
  paymentStatus: boolean;
  ownershipTransfer: boolean;
}

export interface PartnerAccount {
  id: string;
  investorId: string;
  partnerId: string;
  connectionStatus: PartnerConnectionStatus;
  verificationStatus: PartnerVerificationStatus;
  linkedAt: string | null;
  lastVerifiedAt: string | null;
  lastSyncedAt: string;
  consentStatus: PartnerConsentStatus;
}

export interface PartnerPosition {
  id: string;
  sourcePartnerId: string;
  externalInvestmentId: string;
  instrumentType: Instrument;
  initialInvestmentAmount: number;
  outstandingPrincipal: number;
  remainingTenor: number;
  paymentState: PartnerPaymentState;
  ownershipStatus: "owned" | "transferred" | "pending_transfer" | "unknown";
  transferEligibility: "eligible" | "ineligible" | "unknown";
  lastSyncedAt: string;
  dataSource: PartnerDataSource;
  verificationStatus: PartnerVerificationStatus;
}

export interface PartnerTransaction {
  id: string;
  partnerId: string;
  positionId: string;
  buyerInvestorId: string;
  transferState: PartnerTransferState;
  createdAt: string;
  updatedAt: string;
  lastSyncedAt: string;
  dataSource: PartnerDataSource;
}

export type PartnerAdapterResult<T> =
  | {
      supported: true;
      data: T;
      dataSource: PartnerDataSource;
      lastSyncedAt: string;
    }
  | { supported: false; reason: string };
