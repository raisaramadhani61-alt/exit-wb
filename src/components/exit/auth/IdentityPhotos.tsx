import { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, Upload, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { validatePhoto } from "@/lib/exit/auth-validation";

async function readPhoto(file: File): Promise<string> {
  const error = validatePhoto(file);
  if (error) throw new Error(error);
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Gambar tidak dapat dibaca."));
    reader.onerror = () => reject(new Error("Gambar tidak dapat dibaca."));
    reader.readAsDataURL(file);
  });
  await new Promise<void>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () =>
      reject(new Error("Format gambar tidak dapat ditampilkan. Gunakan JPG, PNG, atau WebP."));
    image.src = data;
  });
  return data;
}

export function IdentityPhotos({
  ktp,
  selfie,
  onKtp,
  onSelfie,
}: {
  ktp: string;
  selfie: string;
  onKtp: (value: string) => void;
  onSelfie: (value: string) => void;
}) {
  const [error, setError] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [live, setLive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [busy, setBusy] = useState(false);
  const stream = useRef<MediaStream | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const mounted = useRef(true);
  const generation = useRef(0);
  function stop() {
    generation.current += 1;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setLive(false);
    setStarting(false);
  }
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      generation.current += 1;
      stream.current?.getTracks().forEach((t) => t.stop());
      stream.current = null;
    };
  }, []);
  useEffect(() => {
    if (live && video.current && stream.current) {
      video.current.srcObject = stream.current;
      void video.current.play().catch(() => {
        stop();
        setCameraError("Kamera tidak dapat ditampilkan. Silakan unggah selfie.");
      });
    }
  }, [live]);
  async function start() {
    stop();
    onSelfie("");
    setCameraError("");
    setStarting(true);
    const request = generation.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia)
        throw new Error("Kamera tidak tersedia. Gunakan unggah selfie.");
      const next = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      if (!mounted.current || request !== generation.current) {
        next.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = next;
      setLive(true);
    } catch (e) {
      if (!mounted.current || request !== generation.current) return;
      const name = e instanceof Error ? e.name : "";
      setCameraError(
        name === "NotAllowedError"
          ? "Izin kamera ditolak. Izinkan kamera di browser atau unggah selfie."
          : "Kamera tidak tersedia atau sedang digunakan. Silakan unggah selfie.",
      );
    } finally {
      if (mounted.current && request === generation.current) setStarting(false);
    }
  }
  function capture() {
    const el = video.current;
    if (!el || !el.videoWidth) {
      setCameraError("Tunggu hingga kamera siap, lalu coba lagi.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = el.videoWidth;
    canvas.height = el.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setCameraError("Foto tidak dapat diambil. Silakan unggah selfie.");
      return;
    }
    ctx.drawImage(el, 0, 0);
    onSelfie(canvas.toDataURL("image/jpeg", 0.85));
    stop();
    setCameraError("");
  }
  async function upload(file: File | undefined, kind: "ktp" | "selfie") {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const data = await readPhoto(file);
      if (!mounted.current) return;
      if (kind === "ktp") onKtp(data);
      else {
        stop();
        onSelfie(data);
        setCameraError("");
      }
    } catch (e) {
      if (mounted.current) setError(e instanceof Error ? e.message : "Gambar tidak dapat dibaca.");
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-sm font-semibold">Foto KTP</h3>
        {ktp && (
          <img
            src={ktp}
            alt="Pratinjau foto KTP"
            className="mb-3 max-h-44 w-full rounded-md border object-contain"
          />
        )}
        <Button asChild variant="outline" className="w-full" disabled={busy}>
          <label className="cursor-pointer">
            <Upload />
            {ktp ? "Ganti foto KTP" : "Unggah / foto KTP"}
            <input
              type="file"
              aria-label="Foto KTP"
              accept="image/*"
              capture="environment"
              disabled={busy}
              className="sr-only"
              onChange={(e) => {
                void upload(e.target.files?.[0], "ktp");
                e.target.value = "";
              }}
            />
          </label>
        </Button>
        <p className="mt-2 text-xs text-muted-foreground">File gambar · Maksimal 5 MB</p>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold">Verifikasi wajah</h3>
        {live && (
          <>
            <div className="auth-camera">
              <video ref={video} autoPlay muted playsInline aria-label="Kamera verifikasi wajah" />
            </div>
            <p className="my-3 text-center text-sm text-muted-foreground">Hadap lurus ke kamera</p>
            <div className="flex gap-2">
              <Button type="button" variant="gold" onClick={capture} className="flex-1">
                <Camera />
                Ambil Foto
              </Button>
              <Button type="button" variant="outline" onClick={stop}>
                Batal
              </Button>
            </div>
          </>
        )}
        {selfie && (
          <>
            <img
              src={selfie}
              alt="Hasil foto wajah"
              className="max-h-48 w-full rounded-md border object-contain"
            />
            <p className="my-3 flex items-center justify-center gap-2 text-xs text-success">
              <CheckCircle2 className="size-4" />
              Terverifikasi · mode demo
            </p>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                onSelfie("");
                void start();
              }}
            >
              <RotateCcw />
              Ulangi
            </Button>
          </>
        )}
        {!live && !selfie && (
          <Button
            type="button"
            variant="goldOutline"
            className="w-full"
            disabled={starting || busy}
            onClick={() => void start()}
          >
            <Camera />
            {starting ? "Mengaktifkan kamera…" : "Buka kamera depan"}
          </Button>
        )}
        {cameraError && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {cameraError}
          </p>
        )}
        <Button asChild variant="link" size="sm" className="mt-2" disabled={busy}>
          <label className="cursor-pointer">
            <Upload />
            Unggah selfie
            <input
              type="file"
              aria-label="Unggah selfie"
              accept="image/*"
              disabled={busy}
              className="sr-only"
              onChange={(e) => {
                void upload(e.target.files?.[0], "selfie");
                e.target.value = "";
              }}
            />
          </label>
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <p className="text-xs leading-5 text-muted-foreground">
        Gunakan data contoh. Foto hanya menjadi pratinjau sesi, bukan verifikasi identitas resmi.
      </p>
    </div>
  );
}
