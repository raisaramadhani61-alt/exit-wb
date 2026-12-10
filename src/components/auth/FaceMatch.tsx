import { useEffect, useRef, useState } from "react";

const MODELS = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/";
const LOCK_KEY = "exit_face_lock";
export type FaceResult = { ok: boolean; score: number; selfie: Blob };

function lockState() {
  try {
    return JSON.parse(localStorage.getItem(LOCK_KEY) || "{}") as { n?: number; until?: number };
  } catch {
    return {};
  }
}

/** Skor = jarak wajah (makin kecil makin mirip). ok = jarak <= threshold. */
export default function FaceMatch({
  ktp,
  threshold = 0.55,
  onResult,
}: {
  ktp: File | null;
  threshold?: number;
  onResult: (r: FaceResult) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const api = useRef<any>(null);
  const [phase, setPhase] = useState<"idle" | "loading" | "live" | "checking" | "ok" | "fail">(
    "idle",
  );
  const [msg, setMsg] = useState("");

  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };
  useEffect(() => stop, []);

  const start = async () => {
    const lock = lockState();
    if (lock.until && lock.until > Date.now()) {
      setPhase("fail");
      setMsg("Terlalu banyak percobaan. Coba lagi dalam 24 jam.");
      return;
    }
    if (!ktp) {
      setMsg("Unggah foto KTP terlebih dahulu.");
      return;
    }
    setPhase("loading");
    setMsg("");
    try {
      if (!api.current) {
        const f = await import("@vladmandic/face-api");
        await Promise.all([
          f.nets.ssdMobilenetv1.loadFromUri(MODELS),
          f.nets.faceLandmark68Net.loadFromUri(MODELS),
          f.nets.faceRecognitionNet.loadFromUri(MODELS),
        ]);
        api.current = f;
      }
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      if (video.current) {
        video.current.srcObject = stream.current;
        await video.current.play();
      }
      setPhase("live");
      setMsg("Hadap lurus ke kamera, lalu tekan Ambil Foto.");
    } catch (e: any) {
      setPhase("idle");
      setMsg(
        e?.name === "NotAllowedError"
          ? "Izin kamera ditolak. Aktifkan izin kamera di browser lalu coba lagi."
          : "Kamera tidak tersedia atau model gagal dimuat.",
      );
    }
  };

  const fail = (m: string) => {
    const l = lockState();
    const n = (l.n || 0) + 1;
    localStorage.setItem(
      LOCK_KEY,
      JSON.stringify(n >= 3 ? { n: 0, until: Date.now() + 864e5 } : { n }),
    );
    setPhase("fail");
    setMsg(
      n >= 3
        ? "Terlalu banyak percobaan. Coba lagi dalam 24 jam."
        : `${m} Sisa percobaan: ${3 - n}.`,
    );
  };

  const capture = async () => {
    const v = video.current;
    const f = api.current;
    if (!v || !f || !ktp) return;
    setPhase("checking");
    setMsg("Memeriksa kecocokan wajah…");
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext("2d")!.drawImage(v, 0, 0);
    stop();
    try {
      const img = await f.bufferToImage(ktp);
      const k = await f.detectAllFaces(img).withFaceLandmarks().withFaceDescriptors();
      if (k.length !== 1)
        return fail(
          k.length === 0
            ? "Wajah pada KTP tidak terdeteksi. Gunakan foto KTP yang lebih jelas."
            : "Terdeteksi lebih dari satu wajah pada KTP.",
        );
      const s = await f.detectSingleFace(canvas).withFaceLandmarks().withFaceDescriptor();
      if (!s) return fail("Wajah pada selfie tidak terdeteksi.");
      const dist = f.euclideanDistance(k[0].descriptor, s.descriptor);
      const blob: Blob = await new Promise((r) =>
        canvas.toBlob((b) => r(b as Blob), "image/jpeg", 0.9),
      );
      if (dist > threshold) return fail("Wajah tidak sesuai dengan foto KTP.");
      localStorage.removeItem(LOCK_KEY);
      setPhase("ok");
      setMsg("Wajah sesuai dengan KTP.");
      onResult({ ok: true, score: +dist.toFixed(3), selfie: blob });
    } catch {
      fail("Verifikasi gagal diproses.");
    }
  };

  return (
    <div className="rounded-2xl border border-[#EADFC8] bg-white p-5 shadow-[0_18px_40px_rgba(7,26,54,.12)]">
      <div className="mx-auto h-56 w-44 overflow-hidden rounded-[50%] bg-[#071a36] ring-4 ring-[#C9A24D] shadow-[0_0_30px_rgba(201,162,77,.45)]">
        <video
          ref={video}
          playsInline
          muted
          className={`h-full w-full -scale-x-100 object-cover ${phase === "live" || phase === "checking" ? "" : "hidden"}`}
        />
        {!(phase === "live" || phase === "checking") && (
          <div className="grid h-full place-items-center text-4xl text-[#ECD596]">
            {phase === "ok" ? "✓" : "☺"}
          </div>
        )}
      </div>
      <p
        className={`mt-4 text-center text-sm ${phase === "fail" ? "text-red-600" : phase === "ok" ? "text-emerald-700" : "text-[#5B6780]"}`}
        aria-live="polite"
      >
        {msg || "Pastikan wajah terlihat jelas dan pencahayaan cukup."}
      </p>
      <div className="mt-4 flex justify-center gap-2">
        {(phase === "idle" || phase === "fail") && (
          <button
            type="button"
            onClick={start}
            className="rounded-xl bg-gradient-to-br from-[#E6C878] to-[#A98031] px-5 py-2 text-sm font-semibold text-[#2a1d04] transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            {phase === "fail" ? "Ulangi" : "Mulai verifikasi wajah"}
          </button>
        )}
        {phase === "loading" && <span className="text-sm text-[#5B6780]">Menyiapkan kamera…</span>}
        {phase === "live" && (
          <button
            type="button"
            onClick={capture}
            className="rounded-xl bg-[#071a36] px-5 py-2 text-sm font-semibold text-[#ECD596] transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            Ambil Foto
          </button>
        )}
      </div>
    </div>
  );
}
