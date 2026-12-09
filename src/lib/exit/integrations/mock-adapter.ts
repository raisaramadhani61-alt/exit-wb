import { EXIT_MODE } from "./config";
import { partnerRegistry } from "./partner-registry";
import type { PartnerAdapter, PartnerEligibility } from "./partner-adapter";
import type {
  PartnerAccount,
  PartnerAdapterResult,
  PartnerCapabilities,
  PartnerPosition,
  PartnerTransaction,
} from "./types";

const STORAGE_KEY = "exit_sim_partner_state";
const VERIFICATION_DELAY_MS = 2_500;

interface StoredPartnerAccount extends PartnerAccount {
  pendingSince: string | null;
}

interface SimulationState {
  accounts: StoredPartnerAccount[];
  transactions: PartnerTransaction[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSimulationState(value: unknown): value is SimulationState {
  return (
    isRecord(value) &&
    Array.isArray(value["accounts"]) &&
    Array.isArray(value["transactions"])
  );
}

function readState(): SimulationState {
  const serialized = window.localStorage.getItem(STORAGE_KEY);
  if (serialized === null) return { accounts: [], transactions: [] };

  const parsed: unknown = JSON.parse(serialized);
  if (!isSimulationState(parsed)) {
    throw new Error("Data integrasi simulasi tidak valid.");
  }
  return parsed;
}

function writeState(state: SimulationState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function timestamp(): string {
  return new Date().toISOString();
}

function success<T>(data: T, lastSyncedAt = timestamp()): PartnerAdapterResult<T> {
  return { supported: true, data, dataSource: "simulation", lastSyncedAt };
}

function unsupported<T>(reason: string): PartnerAdapterResult<T> {
  return { supported: false, reason };
}

function isProduction(): boolean {
  return EXIT_MODE === "production";
}

function findPartner(partnerId: string) {
  return partnerRegistry.find((partner) => partner.id === partnerId);
}

function findAccount(
  state: SimulationState,
  partnerId: string,
  investorId: string,
): StoredPartnerAccount | undefined {
  return state.accounts.find(
    (account) => account.partnerId === partnerId && account.investorId === investorId,
  );
}

function createAccount(
  partnerId: string,
  investorId: string,
  now: string,
): StoredPartnerAccount {
  return {
    id: `sim-account-${partnerId}-${investorId}`,
    partnerId,
    investorId,
    connectionStatus: "registration_required",
    verificationStatus: "not_started",
    linkedAt: null,
    lastVerifiedAt: null,
    lastSyncedAt: now,
    consentStatus: "not_given",
    pendingSince: null,
  };
}

function scheduleVerificationCompletion(
  partnerId: string,
  investorId: string,
  pendingSince: string,
): void {
  const elapsed = Date.now() - Date.parse(pendingSince);
  const remaining = Math.max(0, VERIFICATION_DELAY_MS - elapsed);

  window.setTimeout(() => {
    const state = readState();
    const account = findAccount(state, partnerId, investorId);
    if (
      !account ||
      account.connectionStatus !== "pending_verification" ||
      account.pendingSince !== pendingSince
    ) {
      return;
    }

    const now = timestamp();
    account.connectionStatus = "connected";
    account.verificationStatus = "verified";
    account.linkedAt = now;
    account.lastVerifiedAt = now;
    account.lastSyncedAt = now;
    account.pendingSince = null;
    writeState(state);
  }, remaining);
}

function positionFor(partnerId: string, lastSyncedAt: string): PartnerPosition | null {
  const partner = findPartner(partnerId);
  if (!partner) return null;

  return {
    id: `sim-position-${partnerId}`,
    sourcePartnerId: partnerId,
    externalInvestmentId: `SIM-${partnerId.toUpperCase()}-001`,
    instrumentType: partner.instruments[0] ?? "P2P",
    initialInvestmentAmount: 25_000_000,
    outstandingPrincipal: 20_000_000,
    remainingTenor: 8,
    paymentState: "paid",
    ownershipStatus: "owned",
    transferEligibility: "eligible",
    lastSyncedAt,
    dataSource: "simulation",
    verificationStatus: "verified",
  };
}

function unavailableInProduction<T>(): PartnerAdapterResult<T> | null {
  return isProduction()
    ? unsupported("Integrasi mitra belum tersedia")
    : null;
}

export const mockPartnerAdapter: PartnerAdapter = {
  async getPartnerCapabilities(partnerId): Promise<PartnerAdapterResult<PartnerCapabilities>> {
    const unavailable = unavailableInProduction<PartnerCapabilities>();
    if (unavailable) return unavailable;

    const partner = findPartner(partnerId);
    if (!partner) return unsupported("Mitra tidak ditemukan.");
    return success(partner.capabilities);
  },

  async getRegistrationUrl(partnerId): Promise<PartnerAdapterResult<string>> {
    const unavailable = unavailableInProduction<string>();
    if (unavailable) return unavailable;
    if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");

    return success(`/mitra-simulasi/${partnerId}`);
  },

  async verifyPartnerAccount(
    partnerId,
    investorId,
  ): Promise<PartnerAdapterResult<PartnerAccount>> {
    const unavailable = unavailableInProduction<PartnerAccount>();
    if (unavailable) return unavailable;
    if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");

    const now = timestamp();
    const state = readState();
    let account = findAccount(state, partnerId, investorId);
    if (!account) {
      account = createAccount(partnerId, investorId, now);
      state.accounts.push(account);
    } else if (account.connectionStatus === "registration_required") {
      account.connectionStatus = "pending_verification";
      account.verificationStatus = "pending";
      account.pendingSince = now;
      account.lastSyncedAt = now;
    } else {
      account.lastSyncedAt = now;
    }

    writeState(state);
    if (
      account.connectionStatus === "pending_verification" &&
      account.pendingSince !== null
    ) {
      scheduleVerificationCompletion(partnerId, investorId, account.pendingSince);
    }
    const { pendingSince: _pendingSince, ...publicAccount } = account;
    return success(publicAccount, now);
  },

  async getInvestmentPositions(
    partnerId,
    _investorId,
  ): Promise<PartnerAdapterResult<PartnerPosition[]>> {
    const unavailable = unavailableInProduction<PartnerPosition[]>();
    if (unavailable) return unavailable;
    const now = timestamp();
    const position = positionFor(partnerId, now);
    if (!position) return unsupported("Mitra tidak ditemukan.");
    return success([position], now);
  },

  async checkBuyerEligibility(
    partnerId,
    _buyerInvestorId,
  ): Promise<PartnerAdapterResult<PartnerEligibility>> {
    const unavailable = unavailableInProduction<PartnerEligibility>();
    if (unavailable) return unavailable;
    if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");
    return success({ eligible: true, reason: null });
  },

  async checkTransferEligibility(
    partnerId,
    positionId,
  ): Promise<PartnerAdapterResult<PartnerEligibility>> {
    const unavailable = unavailableInProduction<PartnerEligibility>();
    if (unavailable) return unavailable;
    if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");

    const position = positionFor(partnerId, timestamp());
    const eligible = position?.id === positionId;
    return success({
      eligible,
      reason: eligible ? null : "Posisi investasi tidak ditemukan.",
    });
  },

  async requestTransferApproval(
    partnerId,
    positionId,
    buyerInvestorId,
  ): Promise<PartnerAdapterResult<PartnerTransaction>> {
    const unavailable = unavailableInProduction<PartnerTransaction>();
    if (unavailable) return unavailable;
    if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");

    const position = positionFor(partnerId, timestamp());
    if (position?.id !== positionId) {
      return unsupported("Posisi investasi tidak ditemukan.");
    }

    const now = timestamp();
    const transaction: PartnerTransaction = {
      id: `sim-transfer-${partnerId}-${Date.now()}`,
      partnerId,
      positionId,
      buyerInvestorId,
      transferState: "pending_partner_approval",
      createdAt: now,
      updatedAt: now,
      lastSyncedAt: now,
      dataSource: "simulation",
    };
    const state = readState();
    state.transactions.push(transaction);
    writeState(state);
    return success(transaction, now);
  },

  async getTransferStatus(
    partnerId,
    transactionId,
  ): Promise<PartnerAdapterResult<PartnerTransaction>> {
    const unavailable = unavailableInProduction<PartnerTransaction>();
    if (unavailable) return unavailable;
    if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");

    const transaction = readState().transactions.find(
      (item) => item.id === transactionId && item.partnerId === partnerId,
    );
    if (!transaction) return unsupported("Transaksi mitra tidak ditemukan.");

    const now = timestamp();
    const updatedTransaction = { ...transaction, lastSyncedAt: now };
    return success(updatedTransaction, now);
  },
};
