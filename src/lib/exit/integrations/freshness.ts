const MINUTE_IN_MS = 60_000;

export function getFreshnessLabel(
  lastSyncedAt: string | null | undefined,
  syncFailed = false,
  now = Date.now(),
): string {
  if (syncFailed) return "Sinkronisasi gagal";

  const syncedAt = lastSyncedAt ? Date.parse(lastSyncedAt) : Number.NaN;
  if (Number.isNaN(syncedAt)) return "Data mungkin usang";

  const elapsed = Math.max(0, now - syncedAt);
  if (elapsed < MINUTE_IN_MS) return "Diperbarui baru saja";
  if (elapsed > 60 * MINUTE_IN_MS) return "Data mungkin usang";

  return `Diperbarui ${Math.floor(elapsed / MINUTE_IN_MS)} menit lalu`;
}
