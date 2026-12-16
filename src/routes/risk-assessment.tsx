
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { setRiskProfile } from "@/lib/exit/store";
import type { RiskProfile } from "@/lib/exit/types";

export const Route = createFileRoute("/risk-assessment")({
  head: () => ({
    meta: [
      { title: "Risk Assessment — EXIT" },
      {
        name: "description",
        content: "Kuesioner profil risiko pengguna EXIT.",
      },
    ],
  }),
  component: RiskAssessment,
});

const QUESTIONS = [
  {
    question: "Bagaimana pengalaman Anda dalam berinvestasi?",
    options: [
      "Belum pernah berinvestasi.",
      "Pernah berinvestasi pada instrumen dengan risiko relatif rendah.",
      "Pernah berinvestasi pada beberapa instrumen dengan tingkat risiko berbeda.",
      "Berpengalaman mengevaluasi instrumen yang memiliki risiko relatif tinggi.",
    ],
  },
  {
    question:
      "Seberapa besar bagian dana yang akan Anda alokasikan untuk mengambil alih posisi investasi?",
    options: [
      "Kurang dari 10% dari dana investasi yang saya miliki.",
      "Sekitar 10–25%.",
      "Sekitar 26–50%.",
      "Lebih dari 50%.",
    ],
  },
  {
    question:
      "Seberapa penting dana investasi dapat digunakan kembali dalam waktu dekat?",
    options: [
      "Sangat penting; dana mungkin dibutuhkan sewaktu-waktu.",
      "Cukup penting; dana mungkin dibutuhkan dalam 6–12 bulan.",
      "Tidak terlalu penting; dana dapat ditempatkan lebih dari 1 tahun.",
      "Tidak penting dalam waktu dekat; saya siap menempatkan dana lebih lama.",
    ],
  },
  {
    question:
      "Berapa lama Anda bersedia mempertahankan posisi investasi yang diambil alih?",
    options: [
      "Kurang dari 6 bulan.",
      "Sekitar 6–12 bulan.",
      "Sekitar 1–3 tahun.",
      "Lebih dari 3 tahun.",
    ],
  },
  {
    question:
      "Seberapa besar kerugian dari dana investasi yang masih dapat Anda toleransi?",
    options: [
      "Saya tidak nyaman mengalami kerugian.",
      "Kerugian kecil masih dapat saya toleransi.",
      "Saya dapat menerima kerugian sedang jika risikonya sudah dipahami.",
      "Saya dapat menerima kerugian relatif besar demi potensi hasil lebih tinggi.",
    ],
  },
  {
    question:
      "Jika posisi investasi mengalami keterlambatan pembayaran, bagaimana sikap Anda?",
    options: [
      "Saya cenderung menghindari posisi dengan riwayat keterlambatan.",
      "Saya hanya mempertimbangkan keterlambatan yang sangat terbatas dan jelas alasannya.",
      "Saya menilai penyebab, frekuensi, dan kondisi pembayaran sebelum memutuskan.",
      "Saya tetap bersedia mempertimbangkannya jika potensi hasil sebanding dengan risikonya.",
    ],
  },
  {
    question:
      "Bagaimana keputusan Anda jika risiko suatu posisi ternyata lebih tinggi dari perkiraan awal?",
    options: [
      "Saya akan menghindari atau tidak melanjutkan posisi tersebut.",
      "Saya menunda keputusan dan meminta informasi tambahan.",
      "Saya mengevaluasi apakah risiko tersebut masih sesuai dengan kemampuan saya.",
      "Saya masih dapat mempertimbangkannya jika potensi hasil sebanding dan risikonya dipahami.",
    ],
  },
];
const RISK_ASSESSMENT_STORAGE_KEY = "exit-risk-assessment";
function RiskAssessment() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<number[]>([]);
const [current, setCurrent] = useState(0);
const [result, setResult] = useState<{
  score: number;
  profile: RiskProfile;
} | null>(null);
const [storageReady, setStorageReady] = useState(false);

useEffect(() => {
  try {
    const saved = localStorage.getItem(RISK_ASSESSMENT_STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved) as {
        answers?: number[];
        current?: number;
        result?: {
          score: number;
          profile: RiskProfile;
        } | null;
      };

      const validAnswers =
        Array.isArray(parsed.answers) &&
        parsed.answers.length <= QUESTIONS.length &&
        parsed.answers.every(
          (answer) =>
            Number.isInteger(answer) && answer >= 1 && answer <= 4,
        );

      if (validAnswers) {
        setAnswers(parsed.answers!);
        setCurrent(
          typeof parsed.current === "number"
            ? Math.max(0, Math.min(parsed.current, QUESTIONS.length - 1))
            : 0,
        );

        if (
          parsed.result &&
          Number.isInteger(parsed.result.score) &&
          parsed.result.score >= 7 &&
          parsed.result.score <= 28 &&
          ["Konservatif", "Moderat", "Agresif"].includes(
            parsed.result.profile,
          )
        ) {
          setResult(parsed.result);
        }
      }
    }
  } catch (error) {
    console.error("Gagal membaca hasil asesmen:", error);
  } finally {
    setStorageReady(true);
  }
}, []);

useEffect(() => {
  if (!storageReady) return;

  try {
    localStorage.setItem(
      RISK_ASSESSMENT_STORAGE_KEY,
      JSON.stringify({ answers, current, result }),
    );
  } catch (error) {
    console.error("Gagal menyimpan hasil asesmen:", error);
  }
}, [answers, current, result, storageReady]);

  const selected = answers[current];
  const progress = ((current + 1) / QUESTIONS.length) * 100;

  const submitAssessment = () => {
    const score = answers.reduce((total, answer) => total + answer, 0);

    const profile: RiskProfile =
      score <= 13
        ? "Konservatif"
        : score <= 20
          ? "Moderat"
          : "Agresif";

    setRiskProfile(profile);
    setResult({ score, profile });
  };

  const descriptions: Record<RiskProfile, string> = {
    Konservatif:
      "Anda cenderung mengutamakan kestabilan dan menghindari risiko serta ketidakpastian tinggi.",
    Moderat:
      "Anda bersedia menerima risiko terukur dengan mempertimbangkan potensi imbal hasil dan informasi posisi.",
    Agresif:
      "Anda memiliki toleransi risiko relatif tinggi dan bersedia mempertimbangkan fluktuasi atau potensi kerugian lebih besar.",
  };

  return (
    <main className="min-h-screen bg-[#F7F6F2] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B18A45]">
            EXIT — Early Investment Take-over
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#142B49] sm:text-4xl">
            Investor Risk Assessment
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600">
            Kenali preferensi dan toleransi risiko Anda sebelum mengambil
            keputusan investasi di EXIT.
          </p>
        </header>

        {!result ? (
          <section className="rounded-2xl border border-[#E8E3D8] bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-7">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#142B49]">
                  Pertanyaan {current + 1} dari {QUESTIONS.length}
                </span>
                <span className="font-medium text-gray-500">
                  {Math.round(progress)}%
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#B18A45] transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <p className="text-xs font-bold uppercase tracking-wider text-[#B18A45]">
              Pertanyaan {current + 1}
            </p>
            <h2 className="mt-3 text-xl font-bold leading-relaxed text-[#142B49]">
              {QUESTIONS[current]!.question}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Pilih satu jawaban yang paling menggambarkan kondisi Anda.
            </p>

            <div className="mt-6 space-y-3">
              {QUESTIONS[current]!.options.map((option, index) => {
                const value = index + 1;
                const active = selected === value;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() =>
                      setAnswers((previous) => {
                        const next = [...previous];
                        next[current] = value;
                        return next;
                      })
                    }
                    className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition ${
                      active
                        ? "border-[#B18A45] bg-[#F8F4EB]"
                        : "border-gray-200 bg-white hover:border-[#B18A45]"
                    }`}
                  >
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                        active
                          ? "bg-[#142B49] text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {value}
                    </span>
                    <span
                      className={`pt-1 text-sm leading-6 ${
                        active
                          ? "font-semibold text-[#142B49]"
                          : "text-gray-700"
                      }`}
                    >
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-gray-100 pt-6">
              <button
                type="button"
                disabled={current === 0}
                onClick={() => setCurrent((value) => value - 1)}
                className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 disabled:cursor-not-allowed disabled:opacity-30"
              >
                Sebelumnya
              </button>

              {current < QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  disabled={!selected}
                  onClick={() => setCurrent((value) => value + 1)}
                  className="rounded-lg bg-[#142B49] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#203D60] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Selanjutnya
                </button>
              ) : (
                <button
                  type="button"
                  disabled={answers.length !== QUESTIONS.length || answers.some((answer) => !answer)}
                  onClick={submitAssessment}
                  className="rounded-lg bg-[#B18A45] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#987337] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Lihat Hasil
                </button>
              )}
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-[#E8E3D8] bg-white p-6 text-center shadow-sm sm:p-10">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#B18A45]">
              Assessment Completed
            </p>
            <h2 className="mt-5 text-2xl font-bold text-[#142B49]">
              Profil Risiko Anda
            </h2>
            <p className="mt-6 text-5xl font-extrabold text-[#142B49]">
              {result.score}
              <span className="text-lg font-medium text-gray-400"> / 28</span>
            </p>
            <div className="mx-auto mt-5 inline-flex rounded-full bg-[#F8F4EB] px-6 py-3 text-lg font-bold text-[#987337]">
              {result.profile}
            </div>
            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-gray-600">
              {descriptions[result.profile]}
            </p>

            <div className="mt-8 rounded-xl bg-[#F7F6F2] p-4 text-left">
              <p className="text-sm font-bold text-[#142B49]">
                Catatan penting
              </p>
              <p className="mt-2 text-xs leading-6 text-gray-600">
                Profil risiko merupakan salah satu parameter dalam memberikan
                informasi dan rekomendasi posisi. Hasil ini bukan rekomendasi
                investasi dan tidak menjamin kecocokan atau keuntungan.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void navigate({ to: "/overview" })}
              className="mt-8 w-full rounded-lg bg-[#142B49] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#203D60]"
            >
              Lanjut ke Dashboard
            </button>
          </section>
        )}

        <p className="mt-6 text-center text-xs leading-6 text-gray-400">
          EXIT Risk Assessment · Rancangan konseptual untuk kebutuhan prototype.
        </p>
      </div>
    </main>
  );
}
