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
const PARTNERSIDE_STORAGE_KEY = "exit_sim_partnerside";
const PARTNER_VERIFICATION_DELAY_MS = 3_000;

interface StoredPartnerAccount extends PartnerAccount {
  pendingSince: string | null;
}

interface PartnerSideRegistration {
  registeredAt: string;
  verifiedAt: string | null;
}

type PartnerSideState = Record<string, PartnerSideRegistration>;

interface SimulationState {
  accounts: StoredPartnerAccount[];
  transactions: PartnerTransaction[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSimulationState(value: unknown): value is SimulationState {
  return (
    isRecord(value) && Array.isArray(value["accounts"]) && Array.isArray(value["transactions"])
  );
}

function isPartnerSideRegistration(value: unknown): value is PartnerSideRegistration {
  return (
    isRecord(value) &&
    typeof value["registeredAt"] === "string" &&
    (value["verifiedAt"] === null || typeof value["verifiedAt"] === "string")
  );
}

function isPartnerSideState(value: unknown): value is PartnerSideState {
  return isRecord(value) && Object.values(value).every(isPartnerSideRegistration);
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

function readPartnerSide(): PartnerSideState {
  const serialized = window.localStorage.getItem(PARTNERSIDE_STORAGE_KEY);
  if (serialized === null) return {};

  const parsed: unknown = JSON.parse(serialized);
  if (!isPartnerSideState(parsed)) {
    throw new Error("Data simulasi sisi mitra tidak valid.");
  }
  return parsed;
}

function writeState(state: SimulationState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function writePartnerSide(state: PartnerSideState): void {
  window.localStorage.setItem(PARTNERSIDE_STORAGE_KEY, JSON.stringify(state));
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

function partnerRegistrationKey(partnerId: string, investorId: string): string {
  return `${partnerId}:${encodeURIComponent(investorId.trim().toLowerCase())}`;
}

function findAccount(
  state: SimulationState,
  partnerId: string,
  investorId: string,
): StoredPartnerAccount | undefined {
  const normalizedInvestorId = investorId.trim().toLowerCase();

  return state.accounts.find(
    (account) =>
      account.partnerId === partnerId &&
      account.investorId.trim().toLowerCase() === normalizedInvestorId,
  );
}

export function getSimulatedPartnerAccount(
  partnerId: string,
  investorId: string,
): PartnerAdapterResult<PartnerAccount | null> {
  const unavailable = unavailableInProduction<PartnerAccount | null>();
  if (unavailable) return unavailable;
  if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");

  const account = findAccount(readState(), partnerId, investorId);
  if (!account) return success(null);
  const { pendingSince: _pendingSince, ...publicAccount } = account;
  return success(publicAccount);
}

export async function waitForSimulatedSync(): Promise<PartnerAdapterResult<null>> {
  const unavailable = unavailableInProduction<null>();
  if (unavailable) return unavailable;

  const delay = 1_200 + Math.floor(Math.random() * 601);
  await new Promise<void>((resolve) => window.setTimeout(resolve, delay));
  return success(null);
}

function createAccount(partnerId: string, investorId: string, now: string): StoredPartnerAccount {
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

function schedulePartnerSideVerification(
  registrationKey: string,
  registration: PartnerSideRegistration,
): void {
  const elapsed = Date.now() - Date.parse(registration.registeredAt);
  const remaining = Math.max(0, PARTNER_VERIFICATION_DELAY_MS - elapsed);

  window.setTimeout(() => {
    const state = readPartnerSide();
    const currentRegistration = state[registrationKey];
    if (
      !currentRegistration ||
      currentRegistration.registeredAt !== registration.registeredAt ||
      currentRegistration.verifiedAt !== null
    ) {
      return;
    }

    state[registrationKey] = { ...currentRegistration, verifiedAt: timestamp() };
    writePartnerSide(state);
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

export function registerSimulatedPartnerSide(
  partnerId: string,
  investorId: string,
): PartnerAdapterResult<PartnerSideRegistration> {
  const unavailable = unavailableInProduction<PartnerSideRegistration>();
  if (unavailable) return unavailable;
  if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");
  if (!investorId.trim()) return unsupported("Identitas Buyer tidak tersedia.");

  const registration = { registeredAt: timestamp(), verifiedAt: null };
  const state = readPartnerSide();
  const registrationKey = partnerRegistrationKey(partnerId, investorId);
  state[registrationKey] = registration;
  writePartnerSide(state);
  schedulePartnerSideVerification(registrationKey, registration);

  return success(registration);
}

export function disconnectSimulatedPartnerAccount(
  partnerId: string,
  investorId: string,
): PartnerAdapterResult<PartnerAccount> {
  const unavailable = unavailableInProduction<PartnerAccount>();
  if (unavailable) return unavailable;
  if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");

  const now = timestamp();
  const state = readState();
  let account = findAccount(state, partnerId, investorId);
  if (!account) {
    account = createAccount(partnerId, investorId, now);
    state.accounts.push(account);
  }
  account.connectionStatus = "disconnected";
  account.verificationStatus = "not_started";
  account.linkedAt = null;
  account.lastVerifiedAt = null;
  account.lastSyncedAt = now;
  account.consentStatus = "revoked";
  account.pendingSince = null;
  writeState(state);

  const partnerSide = readPartnerSide();
  delete partnerSide[partnerRegistrationKey(partnerId, investorId)];
  writePartnerSide(partnerSide);

  const { pendingSince: _pendingSince, ...publicAccount } = account;
  return success(publicAccount, now);
}

function unavailableInProduction<T>(): PartnerAdapterResult<T> | null {
  return isProduction() ? unsupported("Integrasi mitra belum tersedia") : null;
}

export const mockPartnerAdapter: PartnerAdapter = {
  async getPartnerCapabilities(partnerId): Promise<PartnerAdapterResult<PartnerCapabilities>> {
    const unavailable = unavailableInProduction<PartnerCapabilities>();
    if (unavailable) return unavailable;

    const partner = findPartner(partnerId);
    if (!partner) return unsupported("Mitra tidak ditemukan.");
    return success(partner.capabilities);
  },

  async getRegistrationUrl(partnerId, investorId): Promise<PartnerAdapterResult<string>> {
    const unavailable = unavailableInProduction<string>();
    if (unavailable) return unavailable;
    if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");

    if (!investorId.trim()) return unsupported("Identitas Buyer tidak tersedia.");
    const query = new URLSearchParams({ investorId });
    return success(`/mitra-simulasi/${partnerId}?${query.toString()}`);
  },

  async verifyPartnerAccount(partnerId, investorId): Promise<PartnerAdapterResult<PartnerAccount>> {
    const unavailable = unavailableInProduction<PartnerAccount>();
    if (unavailable) return unavailable;
    if (!findPartner(partnerId)) return unsupported("Mitra tidak ditemukan.");

    const now = timestamp();
    const partnerSide = readPartnerSide();
    const registrationKey = partnerRegistrationKey(partnerId, investorId);
    let registration = partnerSide[registrationKey];
    if (registration && registration.verifiedAt === null) {
      schedulePartnerSideVerification(registrationKey, registration);
      if (Date.now() - Date.parse(registration.registeredAt) >= PARTNER_VERIFICATION_DELAY_MS) {
        registration = { ...registration, verifiedAt: now };
        partnerSide[registrationKey] = registration;
        writePartnerSide(partnerSide);
      }
    }

    const state = readState();
    let account = findAccount(state, partnerId, investorId);
    if (!account) {
      account = createAccount(partnerId, investorId, now);
      state.accounts.push(account);
    }

    const disconnected = account.connectionStatus === "disconnected";
    account.connectionStatus = !registration
      ? disconnected
        ? "disconnected"
        : "registration_required"
      : registration.verifiedAt
        ? "connected"
        : "pending_verification";
    account.verificationStatus = !registration
      ? "not_started"
      : registration.verifiedAt
        ? "verified"
        : "pending";
    account.linkedAt = registration?.verifiedAt ?? null;
    account.lastVerifiedAt = registration?.verifiedAt ?? null;
    account.lastSyncedAt = now;
    account.pendingSince = registration?.verifiedAt ? null : (registration?.registeredAt ?? null);
    if (registration) account.consentStatus = "granted";
    writeState(state);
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
