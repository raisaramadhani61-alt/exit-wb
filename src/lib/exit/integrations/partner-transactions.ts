import { getState } from "../store";
import { EXIT_MODE } from "./config";
import { getSimulatedPartnerAccount } from "./mock-adapter";
import type { PartnerAdapterResult, PartnerPaymentState, PartnerTransferState } from "./types";

const STORAGE_KEY = "exit_sim_tx";
const MAX_HISTORY = 20;

export interface PartnerTransactionHistoryEntry {
  id: string;
  at: string;
  paymentState: PartnerPaymentState;
  transferState: PartnerTransferState;
  event: string;
}

export interface StoredPartnerTransaction {
  requestId: string;
  partnerId: string;
  internalRef: string;
  partnerRef: string;
  paymentMethod: "virtual_account" | "bank_transfer" | null;
  paymentState: PartnerPaymentState;
  transferState: PartnerTransferState;
  history: PartnerTransactionHistoryEntry[];
  updatedAt: string;
}

export interface PartnerTransactionSnapshot extends StoredPartnerTransaction {
  dataSource: "simulation";
  lastSyncedAt: string;
}

export interface PartnerTransactionInitiation {
  transaction: PartnerTransactionSnapshot;
  checkoutPath: string;
}

type TransactionStorage = Record<string, StoredPartnerTransaction>;

const TERMINAL_PAYMENT_STATES: PartnerPaymentState[] = ["failed", "cancelled", "refunded"];
const TERMINAL_TRANSFER_STATES: PartnerTransferState[] = ["completed", "rejected", "failed"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isTransactionHistory(value: unknown): value is PartnerTransactionHistoryEntry {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["at"] === "string" &&
    typeof value["event"] === "string"
  );
}

function isStoredTransaction(value: unknown): value is StoredPartnerTransaction {
  return (
    isRecord(value) &&
    typeof value["requestId"] === "string" &&
    typeof value["partnerId"] === "string" &&
    typeof value["internalRef"] === "string" &&
    typeof value["partnerRef"] === "string" &&
    typeof value["paymentState"] === "string" &&
    typeof value["transferState"] === "string" &&
    Array.isArray(value["history"]) &&
    value["history"].every(isTransactionHistory) &&
    typeof value["updatedAt"] === "string"
  );
}

function isTransactionStorage(value: unknown): value is TransactionStorage {
  return isRecord(value) && Object.values(value).every(isStoredTransaction);
}

function readStorage(): TransactionStorage {
  if (typeof window === "undefined") return {};
  const serialized = window.localStorage.getItem(STORAGE_KEY);
  if (serialized === null) return {};

  const parsed: unknown = JSON.parse(serialized);
  if (!isTransactionStorage(parsed)) {
    throw new Error("Data transaksi simulasi mitra tidak valid.");
  }
  return parsed;
}

function writeStorage(storage: TransactionStorage): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
  window.dispatchEvent(new CustomEvent("exit-sim-tx-update"));
}

function unsupported<T>(): PartnerAdapterResult<T> {
  return { supported: false, reason: "Integrasi mitra belum tersedia" };
}

function success<T>(data: T): PartnerAdapterResult<T> {
  return {
    supported: true,
    data,
    dataSource: "simulation",
    lastSyncedAt: new Date().toISOString(),
  };
}

function snapshot(transaction: StoredPartnerTransaction): PartnerTransactionSnapshot {
  return {
    ...transaction,
    dataSource: "simulation",
    lastSyncedAt: transaction.updatedAt,
  };
}

function appendHistory(
  transaction: StoredPartnerTransaction,
  event: string,
  paymentState = transaction.paymentState,
  transferState = transaction.transferState,
  at = new Date().toISOString(),
): PartnerTransactionHistoryEntry[] {
  return [
    {
      id: `tx-event-${Date.parse(at)}-${Math.random().toString(36).slice(2, 7)}`,
      at,
      paymentState,
      transferState,
      event,
    },
    ...transaction.history,
  ].slice(0, MAX_HISTORY);
}

function findRequest(requestId: string) {
  return getState().requests.find((request) => request.id === requestId);
}

function isTerminal(transaction: StoredPartnerTransaction): boolean {
  return (
    TERMINAL_PAYMENT_STATES.includes(transaction.paymentState) ||
    TERMINAL_TRANSFER_STATES.includes(transaction.transferState)
  );
}

function updateFromPartner(
  requestId: string,
  expectedUpdatedAt: string,
  expectedTransferState: PartnerTransferState,
  paymentState: PartnerPaymentState,
  transferState: PartnerTransferState,
  event: string,
): StoredPartnerTransaction | null {
  const storage = readStorage();
  const current = storage[requestId];
  if (
    !current ||
    current.updatedAt !== expectedUpdatedAt ||
    current.transferState !== expectedTransferState ||
    isTerminal(current)
  ) {
    return null;
  }

  const at = new Date().toISOString();
  const updated: StoredPartnerTransaction = {
    ...current,
    paymentState,
    transferState,
    updatedAt: at,
    history: appendHistory(current, event, paymentState, transferState, at),
  };
  storage[requestId] = updated;
  writeStorage(storage);
  return updated;
}

export function initiatePartnerTransaction(
  requestId: string,
): PartnerAdapterResult<PartnerTransactionInitiation> {
  if (EXIT_MODE === "production") return unsupported();

  const request = findRequest(requestId);
  if (!request) return { supported: false, reason: "Permintaan tidak ditemukan." };
  if (request.status !== "Menunggu Pembayaran") {
    return { supported: false, reason: "Transaksi mitra baru tersedia setelah harga disepakati." };
  }

  const account = getSimulatedPartnerAccount(request.partnerId, getState().user.email);
  if (!account.supported) return account;
  if (account.data?.connectionStatus !== "connected") {
    return {
      supported: false,
      reason: "Hubungkan akun Anda di mitra asal listing terlebih dahulu.",
    };
  }

  const storage = readStorage();
  let transaction = storage[requestId];
  if (!transaction) {
    const at = new Date().toISOString();
    transaction = {
      requestId,
      partnerId: request.partnerId,
      internalRef: `EXIT-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      partnerRef: `SIM-${request.partnerId.toUpperCase()}-${Date.now()}`,
      paymentMethod: null,
      paymentState: "not_started",
      transferState: "unknown",
      history: [],
      updatedAt: at,
    };
    transaction.history = appendHistory(
      transaction,
      "Transaksi simulasi dibuat; menunggu tindakan di situs mitra.",
      transaction.paymentState,
      transaction.transferState,
      at,
    );
    storage[requestId] = transaction;
    writeStorage(storage);
  }

  return success({
    transaction: snapshot(transaction),
    checkoutPath: `/mitra-simulasi/${request.partnerId}/transaksi/${requestId}?investorId=${encodeURIComponent(getState().user.email)}`,
  });
}

export function getPartnerTransaction(
  requestId: string,
): PartnerAdapterResult<PartnerTransactionSnapshot | null> {
  if (EXIT_MODE === "production") return unsupported();

  const transaction = readStorage()[requestId];
  return success(transaction ? snapshot(transaction) : null);
}

export function partnerPay(requestId: string): PartnerAdapterResult<PartnerTransactionSnapshot> {
  if (EXIT_MODE === "production") return unsupported();

  const storage = readStorage();
  const current = storage[requestId];
  if (!current) return { supported: false, reason: "Transaksi mitra tidak ditemukan." };
  const account = getSimulatedPartnerAccount(
  current.partnerId,
  getState().user.email,
);

if (!account.supported) return account;

if (account.data?.connectionStatus !== "connected") {
  return {
    supported: false,
    reason: "Akun Anda belum terhubung dan terverifikasi di mitra asal listing.",
  };
}
  if (current.paymentState !== "not_started" && current.paymentState !== "pending") {
    return success(snapshot(current));
  }

  const at = new Date().toISOString();
  const paid: StoredPartnerTransaction = {
    ...current,
    paymentState: "paid",
    transferState: "pending_partner_approval",
    updatedAt: at,
    history: appendHistory(
      current,
      "Pembayaran simulasi dikonfirmasi oleh mitra.",
      "paid",
      "pending_partner_approval",
      at,
    ),
  };
  storage[requestId] = paid;
  writeStorage(storage);
  return success(snapshot(paid));
}

export function partnerFailPayment(
  requestId: string,
): PartnerAdapterResult<PartnerTransactionSnapshot> {
  if (EXIT_MODE === "production") return unsupported();

  const storage = readStorage();
  const current = storage[requestId];
  if (!current) return { supported: false, reason: "Transaksi mitra tidak ditemukan." };
  if (isTerminal(current) || current.paymentState === "paid") {
    return { supported: false, reason: "Pembayaran tidak dapat digagalkan setelah dikonfirmasi." };
  }

  const at = new Date().toISOString();
  const failed: StoredPartnerTransaction = {
    ...current,
    paymentState: "failed",
    updatedAt: at,
    history: appendHistory(
      current,
      "Mitra menandai pembayaran gagal.",
      "failed",
      current.transferState,
      at,
    ),
  };
  storage[requestId] = failed;
  writeStorage(storage);
  return success(snapshot(failed));
}

export function partnerRejectTransfer(
  requestId: string,
): PartnerAdapterResult<PartnerTransactionSnapshot> {
  if (EXIT_MODE === "production") return unsupported();

  const storage = readStorage();
  const current = storage[requestId];
  if (!current) return { supported: false, reason: "Transaksi mitra tidak ditemukan." };
  if (current.paymentState !== "paid" || isTerminal(current)) {
    return { supported: false, reason: "Transfer hanya dapat ditolak setelah pembayaran mitra." };
  }

  const at = new Date().toISOString();
  const rejected: StoredPartnerTransaction = {
    ...current,
    transferState: "rejected",
    updatedAt: at,
    history: appendHistory(
      current,
      "Mitra menolak transfer kepemilikan.",
      current.paymentState,
      "rejected",
      at,
    ),
  };
  storage[requestId] = rejected;
  writeStorage(storage);
  return success(snapshot(rejected));
}

export function partnerAllowsAdvance(
  requestId: string,
  nextStep: number,
  totalSteps: number,
): boolean {
  if (EXIT_MODE === "production" || typeof window === "undefined") return false;
  if (!Number.isInteger(nextStep) || !Number.isInteger(totalSteps) || totalSteps < 1) return false;

  const transaction = readStorage()[requestId];
  if (!transaction) return false;
  if (nextStep <= 0 || nextStep >= totalSteps) return false;
  if (nextStep === totalSteps - 1) return transaction.transferState === "completed";
  if (nextStep === 1) return transaction.paymentState === "paid";
  return transaction.transferState === "approved" || transaction.transferState === "processing";
}

export function partnerConfirmTransfer(
  requestId: string,
): PartnerAdapterResult<PartnerTransactionSnapshot> {
  if (EXIT_MODE === "production") return unsupported();

  const request = findRequest(requestId);
  if (!request) {
    return { supported: false, reason: "Permintaan tidak ditemukan." };
  }

  const account = getSimulatedPartnerAccount(
    request.partnerId,
    getState().user.email,
  );

  if (!account.supported) return account;

  if (account.data?.connectionStatus !== "connected") {
    return {
      supported: false,
      reason: "Akun mitra belum terhubung.",
    };
  }

  const current = readStorage()[requestId];

  if (!current) {
    return {
      supported: false,
      reason: "Transaksi mitra tidak ditemukan.",
    };
  }

  if (
    current.paymentState !== "paid" ||
    current.transferState !== "pending_partner_approval"
  ) {
    return {
      supported: false,
      reason: "Pengalihan hanya dapat dikonfirmasi setelah pembayaran berhasil.",
    };
  }

  const updated = updateFromPartner(
    requestId,
    current.updatedAt,
    current.transferState,
    "paid",
    "completed",
    "Mitra mengonfirmasi pengalihan kepemilikan investasi.",
  );

  if (!updated) {
    return {
      supported: false,
      reason: "Status transaksi berubah. Muat ulang dan periksa transaksi.",
    };
  }

  return success(snapshot(updated));
}
