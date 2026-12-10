import {
  BadgeCheck,
  ChartNoAxesCombined,
  FileSearch,
  Handshake,
  Layers,
  LockKeyhole,
  Repeat2,
  Sparkles,
  Wallet,
} from "lucide-react";

export const PUBLIC_NAV = [
  { to: "/", label: "Informasi Dasar" },
  { to: "/cara-kerja", label: "Cara Kerja" },
  { to: "/fitur", label: "Fitur Utama" },
  { to: "/faq", label: "FAQ" },
  { to: "/about", label: "About Us" },
  { to: "/kebijakan-privasi", label: "Kebijakan Privasi" },
] as const;

export const BENEFITS = [
  {
    icon: Repeat2,
    title: "Early Liquidity",
    text: "Temukan peluang pengalihan posisi sebelum jatuh tempo.",
  },
  {
    icon: LockKeyhole,
    title: "Proses Terstruktur",
    text: "Dari kesepakatan harga hingga tahapan escrow dan transfer posisi.",
  },
  {
    icon: Layers,
    title: "Multi-Instrumen",
    text: "Posisi investasi P2P Lending dan Securities Crowdfunding (SCF).",
  },
  {
    icon: FileSearch,
    title: "Informasi Transparan",
    text: "Tinjau sisa pokok, tenor, imbal hasil, dan risiko sebelum mengambil keputusan.",
  },
];

export const FEATURES = [
  {
    icon: Layers,
    title: "Marketplace Take-Over",
    text: "Bandingkan penawaran P2P Lending dan SCF berdasarkan harga pengalihan, sisa tenor, instrumen, dan risiko.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Portfolio",
    text: "Pantau posisi investasi, komposisi portofolio, estimasi imbal hasil, dan pembayaran mendatang.",
  },
  {
    icon: Repeat2,
    title: "My Offers & My Requests",
    text: "Kelola penawaran posisi Anda dan ikuti perkembangan permintaan take-over dalam satu tempat.",
  },
  {
    icon: Handshake,
    title: "Negosiasi Harga",
    text: "Diskusikan harga, ajukan counter-offer, dan simpan riwayat kesepakatan dengan pihak lain.",
  },
  {
    icon: Sparkles,
    title: "Rekomendasi AI",
    text: "Ceritakan tujuan, anggaran, dan horizon investasi Anda untuk mendapatkan rekomendasi penawaran beserta alasan dan pertimbangan risikonya.",
  },
  {
    icon: BadgeCheck,
    title: "Riwayat & Verifikasi",
    text: "Lihat status verifikasi serta catatan transaksi, penawaran, negosiasi, dan pembayaran secara terurut.",
  },
];

export const BUYER_STEPS = [
  {
    title: "Temukan posisi yang sesuai",
    text: "Jelajahi Marketplace dan gunakan filter untuk membandingkan instrumen, harga, dan sisa tenor.",
  },
  {
    title: "Tinjau informasi & risiko",
    text: "Pelajari posisi investasi, informasi mitra, riwayat pembayaran, dan analisis risiko. Imbal hasil tidak dijamin.",
  },
  {
    title: "Ajukan take-over & negosiasi",
    text: "Kirim permintaan kepada penjual, diskusikan harga, dan capai kesepakatan bersama.",
  },
  {
    title: "Pembayaran melalui escrow",
    text: "Setelah harga disepakati, ikuti tahap pembayaran escrow dan verifikasi persyaratan pengalihan oleh mitra.",
  },
  {
    title: "Transfer posisi & settlement",
    text: "Posisi dialihkan kepada pembeli, settlement dikonfirmasi, lalu dana dicairkan kepada penjual.",
  },
];

export const SELLER_STEPS = [
  {
    title: "Pilih posisi investasi",
    text: "Buka Portfolio dan pilih posisi yang memenuhi syarat untuk ditawarkan.",
  },
  {
    title: "Tentukan penawaran",
    text: "Tinjau informasi posisi, tetapkan harga pengalihan, dan ajukan penawaran untuk verifikasi.",
  },
  {
    title: "Publikasikan & terima permintaan",
    text: "Penawaran yang lolos verifikasi tampil di Marketplace. Tinjau permintaan dari calon pembeli.",
  },
  {
    title: "Sepakati harga",
    text: "Diskusikan penawaran melalui negosiasi. Setelah disepakati, pembeli melanjutkan pembayaran escrow.",
  },
  {
    title: "Pengalihan & pencairan",
    text: "Mitra memverifikasi transfer posisi. Dana dicairkan setelah proses pengalihan dan settlement terkonfirmasi.",
  },
];

export const FAQS = [
  {
    category: "Tentang EXIT",
    question: "Apa itu EXIT?",
    answer:
      "EXIT (Early Investment Take-Over) adalah konsep platform pasar sekunder yang mempertemukan investor untuk pengalihan posisi investasi P2P Lending dan Securities Crowdfunding (SCF). Versi yang tersedia saat ini merupakan prototipe dengan data dan transaksi simulasi.",
  },
  {
    category: "Tentang EXIT",
    question: "Apa perbedaan take-over dengan pendanaan awal?",
    answer:
      "Pada take-over, pembeli mengambil alih posisi investasi milik investor lain, bukan mendanai proyek baru dari awal. Informasi sisa pokok, sisa tenor, harga pengalihan, dan ketentuan mitra perlu ditinjau sebelum membuat kesepakatan.",
  },
  {
    category: "Take-Over",
    question: "Bagaimana cara menawarkan posisi investasi?",
    answer:
      "Masuk ke akun, buka Portfolio atau My Offers, lalu pilih posisi yang memenuhi syarat. Tinjau informasi, tetapkan harga, dan ajukan penawaran untuk verifikasi. Pada prototipe, verifikasi dan respons pihak lain disimulasikan.",
  },
  {
    category: "Take-Over",
    question: "Apakah harga take-over dapat dinegosiasikan?",
    answer:
      "Ya. Pembeli dapat mengajukan harga dan berdiskusi dengan penjual melalui halaman Negotiations. Kesepakatan harga menjadi dasar untuk melanjutkan proses transaksi.",
  },
  {
    category: "Pembayaran & Risiko",
    question: "Bagaimana proses pembayaran melalui escrow?",
    answer:
      "Alurnya adalah kesepakatan harga, pembayaran escrow, verifikasi mitra, transfer posisi, konfirmasi settlement, dan pencairan kepada penjual. Escrow pada versi ini disimulasikan; jangan mengirim dana sungguhan berdasarkan nomor atau instruksi pembayaran contoh.",
  },
  {
    category: "Pembayaran & Risiko",
    question: "Apakah imbal hasil dan likuiditas dijamin?",
    answer:
      "Tidak. Investasi memiliki risiko kredit, proyek, pasar, dan likuiditas. Penawaran belum tentu menemukan pembeli, dan estimasi imbal hasil bukan jaminan. Tinjau dokumen serta ketentuan mitra sebelum mengambil keputusan.",
  },
  {
    category: "Pembayaran & Risiko",
    question: "Apakah rekomendasi AI merupakan nasihat investasi?",
    answer:
      "Tidak. Rekomendasi AI bersifat informatif, dapat keliru, dan tidak menjamin kesesuaian atau imbal hasil. Pertimbangkan kondisi pribadi dan lakukan penilaian mandiri.",
  },
  {
    category: "Akun & Data",
    question: "Apakah saya boleh memasukkan data pribadi asli?",
    answer:
      "Gunakan data contoh pada prototipe ini. Informasi akun dan aktivitas tersimpan di browser perangkat Anda. Tujuan investasi yang dikirim ke fitur AI diproses oleh layanan model; jangan sertakan data identitas, rekening, atau informasi sensitif dalam permintaan AI.",
  },
];

export function publicHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} — EXIT` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — EXIT` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
