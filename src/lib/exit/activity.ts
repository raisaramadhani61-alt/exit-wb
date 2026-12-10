import type { Activity, ActivityCategory, ActivityStatus } from "./types";

export const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  "Transaksi",
  "Penawaran",
  "Negosiasi",
  "Verifikasi",
  "Pembayaran",
];
export const ACTIVITY_STATUSES: ActivityStatus[] = [
  "Selesai",
  "Diproses",
  "Menunggu",
  "Dibatalkan",
];

export interface ActivityFilters {
  query: string;
  category: "all" | ActivityCategory;
  status: "all" | ActivityStatus;
  from: string;
  to: string;
}

/** Date inputs and displayed timestamps both use the investor's local calendar. */
export function activityDay(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function filterActivities(activities: Activity[], filters: ActivityFilters): Activity[] {
  const query = filters.query.trim().toLocaleLowerCase("id-ID");
  return activities
    .filter((activity) => {
      const day = activityDay(activity.at);
      return (
        (filters.category === "all" || activity.category === filters.category) &&
        (filters.status === "all" || activity.status === filters.status) &&
        (!filters.from || day >= filters.from) &&
        (!filters.to || day <= filters.to) &&
        (!query ||
          [activity.title, activity.project, activity.ref].some((value) =>
            value.toLocaleLowerCase("id-ID").includes(query),
          ))
      );
    })
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

export function activityCsv(activities: Activity[]): string {
  const cell = (value: string | number) => {
    const text = String(value);
    const safe = /^[=+@\-\t\r]/.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  return (
    "\uFEFF" +
    [
      [
        "Aktivitas",
        "Kategori",
        "Proyek",
        "Referensi",
        "Tanggal (ISO)",
        "Status",
        "Nominal (IDR)",
        "Arah Dana",
      ],
      ...activities.map((a) => [
        a.title,
        a.category,
        a.project,
        a.ref,
        a.at,
        a.status,
        a.amount ?? "",
        a.direction === "in" ? "Masuk" : a.direction === "out" ? "Keluar" : "",
      ]),
    ]
      .map((row) => row.map(cell).join(","))
      .join("\r\n")
  );
}
