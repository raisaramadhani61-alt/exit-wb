export type UserFlowStep = {
  text: string;
  branches?: { title: string; steps: string[] }[];
};

export type UserFlow = {
  id: string;
  title: string;
  steps: UserFlowStep[];
};

export const userFlows: UserFlow[] = [
  {
    id: "UF 1",
    title: "Landing Page",
    steps: [
      "Informasi dasar",
      "Cara kerja",
      "Fitur utama",
      "FAQ",
      "About Us",
      "Kebijakan Privasi",
    ].map((text) => ({ text })),
  },
  {
    id: "UF 2",
    title: "User Authentication",
    steps: [
      { text: "Akses Landing Page" },
      {
        text: "Pilih Login atau Registrasi.",
        branches: [
          {
            title: "Jika belum punya akun, registrasi 3 tahap:",
            steps: [
              "Page 1: Nama lengkap, email, no. telepon, password, konfirmasi password, checklist Syarat & Ketentuan dan Kebijakan Privasi.",
              "Page 2: Verifikasi OTP lewat email/HP.",
              "Page 3: NIK, foto KTP, verifikasi wajah, tempat lahir, tanggal lahir, pekerjaan (Karyawan Swasta, PNS, Mahasiswa/Pelajar, Lain-lain).",
            ],
          },
          { title: "Jika sudah punya akun:", steps: ["Login langsung."] },
        ],
      },
    ],
  },
  {
    id: "UF 3",
    title: "Dashboard",
    steps: [
      {
        text: "Menu: Overview, Marketplace, Portfolio, My Offers, My Requests, Negotiations, Activity History, Our Partners, Akun Profile, Profile & Settings, Log Out.",
      },
    ],
  },
  {
    id: "UF 4",
    title: "Explore Investment",
    steps: [
      "Marketplace",
      "cari posisi berdasarkan instrumen tersedia (SCF dan P2P Lending)",
      "filter instrumen berdasarkan profil risiko.",
    ].map((text) => ({ text })),
  },
  {
    id: "UF 5",
    title: "Over Position (Buat Penawaran Take Over)",
    steps: [
      {
        text: "Login / Registrasi EXIT. Lender membuat akun atau login.",
        branches: [
          { title: "Jika baru:", steps: ["selesaikan OTP, KYC, dan verifikasi rekening."] },
        ],
      },
      { text: "Pilih menu Marketplace → Jual Posisi Investasi." },
      {
        text: "Pilih platform mitra (contoh: Amartha, Danamas, atau platform SCF yang bekerja sama dengan EXIT).",
      },
      { text: "Hubungkan akun platform mitra melalui mekanisme integrasi resmi." },
      {
        text: "Verifikasi kepemilikan investasi oleh EXIT: mencocokkan identitas investor, kepemilikan posisi, nilai investasi, sisa tenor, status pembayaran, dan kelayakan pengalihan dengan data platform mitra.",
        branches: [
          {
            title: "Catatan:",
            steps: ["posisi dengan kolektibilitas 5 (kolek 5) tidak boleh disetujui."],
          },
        ],
      },
      { text: "Pilih posisi yang ingin dijual dari daftar posisi yang sudah lolos verifikasi." },
      {
        text: "Buat penawaran take over: tentukan harga jual, lihat estimasi diskon atau premi terhadap nilai posisi, setujui ketentuan penjualan.",
      },
      {
        text: "Penawaran masuk Marketplace dan ditampilkan ke calon pembeli. Pembeli bisa mengajukan take over atau negosiasi harga.",
      },
      {
        text: "Kesepakatan dan konfirmasi mitra: setelah harga disepakati, permintaan pengalihan diteruskan ke platform mitra untuk pemeriksaan dan pelaksanaan.",
      },
      {
        text: "Take over berhasil: setelah platform mitra mengonfirmasi perubahan kepemilikan, transaksi ditandai selesai dan dana diteruskan ke penjual sesuai mekanisme settlement EXIT.",
      },
    ],
  },
  {
    id: "UF 6",
    title: "Investor Matching",
    steps: [
      "Hasil profil risiko",
      "persentase kecocokan antara instrumen dan investor ditampilkan di Marketplace",
      "tersedia halaman detail kecocokan",
      "tersedia fitur matching berupa filter.",
    ].map((text) => ({ text })),
  },
  {
    id: "UF 7",
    title: "Alur Request",
    steps: [
      { text: "Proses pembelian instrumen investasi: pilih instrumen" },
      { text: "ajukan request" },
      { text: "negosiasi dengan penjual" },
      { text: "pembelian/konfirmasi." },
    ],
  },
  {
    id: "UF 8",
    title: "Activity History",
    steps: [
      {
        text: "Riwayat seluruh aktivitas pengguna (transaksi, penawaran, request, negosiasi, dan status take over).",
      },
    ],
  },
];
