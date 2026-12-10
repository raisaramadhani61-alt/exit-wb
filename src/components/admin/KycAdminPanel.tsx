import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { isAdmin, listKyc, reviewKyc, signedUrl, type KycRow, type KycStatus } from "@/lib/kyc";

const tone: Record<KycStatus, string> = {
  pending: "bg-[#F3E6D0] text-[#8A6A22]",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
};
const name: Record<KycStatus, string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
};

/** Untuk non-admin menampilkan `notFound` (isi dengan halaman 404 yang sudah ada), tanpa redirect. */
export default function KycAdminPanel({ notFound }: { notFound: ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    isAdmin()
      .then(setOk)
      .catch(() => setOk(false));
  }, []);
  if (ok === null) return null;
  if (!ok) return <>{notFound}</>;
  return <Panel />;
}

function Panel() {
  const [rows, setRows] = useState<KycRow[]>([]);
  const [f, setF] = useState<KycStatus | "all">("pending");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<KycRow | null>(null);
  const [img, setImg] = useState<{ ktp?: string; selfie?: string }>({});
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      setRows(await listKyc());
    } catch {
      setErr("Gagal memuat data.");
    }
  };
  useEffect(() => {
    load();
  }, []);
  const count = (s: KycStatus) => rows.filter((r) => r.kyc_status === s).length;
  const shown = useMemo(
    () =>
      rows.filter(
        (r) =>
          (f === "all" || r.kyc_status === f) &&
          (!q ||
            [r.nama, r.nik, r.email, r.telepon].join(" ").toLowerCase().includes(q.toLowerCase())),
      ),
    [rows, f, q],
  );

  const open = async (r: KycRow) => {
    setSel(r);
    setReason("");
    setErr("");
    setImg({});
    const [ktp, selfie] = await Promise.all([
      r.ktp_path ? signedUrl(r.ktp_path) : undefined,
      r.selfie_path ? signedUrl(r.selfie_path) : undefined,
    ]);
    setImg({ ...(ktp ? { ktp } : {}), ...(selfie ? { selfie } : {}) });
  };
  const act = async (a: "approved" | "rejected") => {
    if (!sel) return;
    if (a === "rejected" && !reason.trim()) {
      setErr("Alasan penolakan wajib diisi.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      await reviewKyc(sel.user_id, a, reason.trim() || undefined);
      setSel(null);
      await load();
    } catch {
      setErr("Gagal menyimpan keputusan.");
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] p-4 text-[#0B1B33] md:p-8">
      <h1 className="text-2xl font-extrabold">Verifikasi KYC</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {(["pending", "approved", "rejected"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setF(s)}
            className={`rounded-2xl border bg-white p-5 text-left shadow-[0_12px_30px_rgba(11,27,51,.1)] transition hover:-translate-y-1 hover:border-[#C9A24D] ${f === s ? "border-[#C9A24D]" : "border-[#EADFC8]"}`}
          >
            <div className="text-3xl font-extrabold">{count(s)}</div>
            <div className="text-sm text-[#5B6780]">{name[s]}</div>
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari nama, NIK, atau email"
          className="min-w-[240px] flex-1 rounded-xl border border-[#EADFC8] bg-white px-4 py-2 text-sm outline-none focus:border-[#C9A24D]"
        />
        <select
          value={f}
          onChange={(e) =>
            setF(
              (["all", "pending", "approved", "rejected"] as const).find(
                (value) => value === e.target.value,
              ) ?? "all",
            )
          }
          className="rounded-xl border border-[#EADFC8] bg-white px-3 py-2 text-sm"
        >
          <option value="all">Semua status</option>
          <option value="pending">Menunggu</option>
          <option value="approved">Disetujui</option>
          <option value="rejected">Ditolak</option>
        </select>
      </div>
      {err && !sel && <p className="mt-3 text-sm text-red-600">{err}</p>}
      <div className="mt-4 space-y-2">
        {shown.map((r) => (
          <button
            key={r.user_id}
            onClick={() => open(r)}
            className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#EADFC8] bg-white px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-[#C9A24D] hover:shadow-lg"
          >
            <div>
              <div className="font-semibold">{r.nama || "-"}</div>
              <div className="text-xs text-[#5B6780]">
                {r.email} · NIK {r.nik}
              </div>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone[r.kyc_status]}`}>
              {name[r.kyc_status]}
            </span>
          </button>
        ))}
        {!shown.length && (
          <p className="py-10 text-center text-sm text-[#5B6780]">Tidak ada data.</p>
        )}
      </div>

      {sel && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#071a36]/70 p-4">
          <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-[0_30px_80px_rgba(7,26,54,.45)]">
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold">{sel.nama}</h2>
              <button onClick={() => setSel(null)} className="text-sm text-[#5B6780]">
                Tutup
              </button>
            </div>
            <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
              {(
                [
                  ["Email", sel.email],
                  ["Telepon", sel.telepon],
                  ["NIK", sel.nik],
                  [
                    "Tempat, tanggal lahir",
                    `${sel.tempat_lahir ?? "-"}, ${sel.tanggal_lahir ?? "-"}`,
                  ],
                  ["Pekerjaan", sel.pekerjaan],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt className="inline text-[#5B6780]">{k}: </dt>
                  <dd className="inline font-medium">{v || "-"}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["Foto KTP", img.ktp],
                  ["Selfie", img.selfie],
                ] as const
              ).map(([t, u]) => (
                <figure
                  key={t}
                  className="rounded-xl border border-[#EADFC8] bg-[#FAF6EE] p-2 shadow-[0_12px_30px_rgba(11,27,51,.12)]"
                >
                  {u ? (
                    <img src={u} alt={t} className="h-56 w-full rounded-lg object-contain" />
                  ) : (
                    <div className="grid h-56 place-items-center text-sm text-[#5B6780]">
                      Memuat…
                    </div>
                  )}
                  <figcaption className="mt-1 text-center text-xs text-[#5B6780]">{t}</figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-3 text-sm">
              Jarak wajah: <b>{sel.face_score ?? "-"}</b>{" "}
              <span className="text-[#5B6780]">(makin kecil makin mirip, batas 0.55)</span>
            </p>
            {sel.kyc_status === "rejected" && (
              <p className="mt-1 text-sm text-red-700">Ditolak: {sel.rejection_reason}</p>
            )}
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Alasan penolakan (wajib jika ditolak)"
              className="mt-3 w-full rounded-xl border border-[#EADFC8] p-3 text-sm outline-none focus:border-[#C9A24D]"
              rows={2}
            />
            {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
            <div className="mt-4 flex justify-end gap-2">
              <button
                disabled={busy}
                onClick={() => act("rejected")}
                className="rounded-xl border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-50"
              >
                Tolak
              </button>
              <button
                disabled={busy}
                onClick={() => act("approved")}
                className="rounded-xl bg-gradient-to-br from-[#E6C878] to-[#A98031] px-5 py-2 text-sm font-semibold text-[#2a1d04] disabled:opacity-50"
              >
                Setujui
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
