import type { Grade, PaymentStatus, RiskAssessment, RiskFactor, RiskLevel, Sector } from "./types";

const levelOf = (s: number): RiskLevel => (s <= 2 ? "Rendah" : s <= 3 ? "Sedang" : "Tinggi");

const SECTOR_MARKET: Record<Sector, { score: number; text: string }> = {
  Properti: {
    score: 3,
    text: "Permintaan hunian perkotaan stabil, namun sensitif terhadap suku bunga KPR dan biaya material.",
  },
  Infrastruktur: {
    score: 2,
    text: "Didukung kontrak jangka panjang dengan pemerintah daerah; permintaan layanan dasar relatif inelastis.",
  },
  Agribisnis: {
    score: 3,
    text: "Dipengaruhi musim, cuaca, dan fluktuasi harga komoditas di tingkat petani maupun pasar ekspor.",
  },
  UMKM: {
    score: 3,
    text: "Pasar konsumsi domestik tumbuh, namun persaingan ketat dan margin usaha relatif tipis.",
  },
  Logistik: {
    score: 2,
    text: "Volume distribusi tumbuh seiring e-commerce; risiko dari harga BBM dan utilisasi armada.",
  },
  Kesehatan: {
    score: 2,
    text: "Permintaan layanan kesehatan tinggi dan berulang; kerja sama BPJS menjaga arus pendapatan.",
  },
};

const GRADE_CREDIT: Record<Grade, number> = { A: 1, "A-": 2, "B+": 3, B: 4 };

export function buildRisk(
  grade: Grade,
  sector: Sector,
  paymentStatus: PaymentStatus,
  tenorRemaining: number,
): RiskAssessment {
  const credit = Math.min(5, GRADE_CREDIT[grade] + (paymentStatus === "Dalam Perhatian" ? 1 : 0));
  const project = sector === "Properti" || sector === "Agribisnis" ? 3 : grade === "A" ? 2 : 3;
  const market = SECTOR_MARKET[sector].score;
  const liquidity = tenorRemaining > 12 ? 4 : tenorRemaining > 6 ? 3 : 2;

  const factors: RiskFactor[] = [
    {
      key: "credit",
      label: "Risiko Kredit",
      score: credit,
      level: levelOf(credit),
      description:
        paymentStatus === "Lancar"
          ? `Peminjam/penerbit memiliki grade ${grade} dengan riwayat pembayaran tepat waktu sejak awal pendanaan.`
          : `Grade ${grade} dengan keterlambatan pembayaran 1–30 hari pada periode terakhir.`,
      mitigation:
        "Dilindungi asuransi kredit dari mitra platform dan dana cadangan penyelenggara sesuai ketentuan OJK.",
    },
    {
      key: "project",
      label: "Risiko Proyek & Operasional",
      score: project,
      level: levelOf(project),
      description:
        "Penilaian atas kemampuan eksekusi, progres proyek, dan tata kelola operasional penerbit.",
      mitigation:
        "Pemantauan progres berkala oleh mitra platform dan pelaporan keuangan triwulanan kepada investor.",
    },
    {
      key: "market",
      label: "Risiko Pasar & Industri",
      score: market,
      level: levelOf(market),
      description: SECTOR_MARKET[sector].text,
      mitigation:
        "Diversifikasi pelanggan dan kontrak pembelian jangka menengah yang telah ditandatangani.",
    },
    {
      key: "liquidity",
      label: "Risiko Likuiditas / Take-Over",
      score: liquidity,
      level: levelOf(liquidity),
      description: `Sisa tenor ${tenorRemaining} bulan. Semakin panjang tenor, semakin terbatas peluang untuk dialihkan kembali.`,
      mitigation:
        "Posisi dapat ditawarkan kembali melalui marketplace EXIT setelah masa kepemilikan minimum.",
    },
  ];

  const avg = factors.reduce((s, f) => s + f.score, 0) / factors.length;
  const score = Math.round(100 - (avg - 1) * 20);
  const classification: RiskLevel = score >= 72 ? "Rendah" : score >= 55 ? "Sedang" : "Tinggi";

  return {
    score,
    classification,
    factors,
    supporting: [
      "Mitra platform berizin dan diawasi Otoritas Jasa Keuangan (OJK).",
      paymentStatus === "Lancar"
        ? "Tidak ada keterlambatan pembayaran sejak pendanaan dimulai."
        : "Penerbit telah menyampaikan rencana pemulihan arus kas kepada mitra.",
      `Grade kredit ${grade} berdasarkan penilaian internal mitra platform.`,
      "Dokumen perjanjian dan laporan keuangan tersedia untuk ditinjau.",
    ],
    mitigations: factors.map((f) => f.mitigation),
  };
}
