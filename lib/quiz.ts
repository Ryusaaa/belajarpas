export type Style = "visual" | "auditori" | "kinestetik";

export type Question = {
  id: number;
  text: string;
  options: { label: string; style: Style }[];
};

export const questions: Question[] = [
  {
    id: 1,
    text: "Saat belajar konsep baru, kamu paling cepat paham kalau…",
    options: [
      { label: "Melihat diagram, gambar, atau mind map", style: "visual" },
      { label: "Mendengar penjelasan guru atau video", style: "auditori" },
      { label: "Langsung mencoba atau praktik sendiri", style: "kinestetik" },
    ],
  },
  {
    id: 2,
    text: "Menghadapi ujian, cara persiapan yang paling nyaman buat kamu?",
    options: [
      { label: "Membaca catatan berwarna dan highlight", style: "visual" },
      { label: "Membaca materi dengan suara keras atau diskusi", style: "auditori" },
      { label: "Mengerjakan banyak latihan soal", style: "kinestetik" },
    ],
  },
  {
    id: 3,
    text: "Kalau sedang mengikuti kelas, kamu biasanya…",
    options: [
      { label: "Memperhatikan papan tulis dan slide", style: "visual" },
      { label: "Fokus mendengarkan penjelasan", style: "auditori" },
      { label: "Gelisah kalau duduk lama, ingin bergerak atau mencoba", style: "kinestetik" },
    ],
  },
  {
    id: 4,
    text: "Kamu diberi petunjuk arah ke tempat baru. Kamu lebih suka…",
    options: [
      { label: "Melihat peta atau tangkapan layar rute", style: "visual" },
      { label: "Ditelepon atau diberi tahu secara lisan", style: "auditori" },
      { label: "Berangkat dulu, nanti belajar dari jalannya", style: "kinestetik" },
    ],
  },
  {
    id: 5,
    text: "Saat mengingat sesuatu, yang paling mudah muncul di kepala kamu…",
    options: [
      { label: "Gambaran atau tampilan halamannya", style: "visual" },
      { label: "Suara atau kalimat yang pernah kamu dengar", style: "auditori" },
      { label: "Rasa saat melakukannya langsung", style: "kinestetik" },
    ],
  },
  {
    id: 6,
    text: "Kamu mau merakit barang baru. Kamu akan…",
    options: [
      { label: "Mengikuti gambar langkah di buku panduan", style: "visual" },
      { label: "Meminta seseorang menjelaskannya", style: "auditori" },
      { label: "Langsung merakit, panduan dibaca kalau macet", style: "kinestetik" },
    ],
  },
  {
    id: 7,
    text: "Belajar kelompok yang paling bermanfaat buat kamu adalah…",
    options: [
      { label: "Menggambar atau menulis ringkasan di papan bersama", style: "visual" },
      { label: "Saling menjelaskan dan bertanya jawab", style: "auditori" },
      { label: "Membuat proyek atau simulasi bersama", style: "kinestetik" },
    ],
  },
  {
    id: 8,
    text: "Kalau harus menghafal daftar yang panjang, kamu…",
    options: [
      { label: "Membuat tabel atau kartu berwarna", style: "visual" },
      { label: "Mengulang dengan suara atau membuat singkatan berirama", style: "auditori" },
      { label: "Menuliskannya berulang atau sambil berjalan", style: "kinestetik" },
    ],
  },
];

export type StyleInfo = {
  title: string;
  emoji: string;
  summary: string;
  tips: string[];
};

export const styleInfo: Record<Style, StyleInfo> = {
  visual: {
    title: "Visual",
    emoji: "👁️",
    summary: "Kamu paling mudah paham lewat gambar, warna, dan tata letak.",
    tips: [
      "Ubah catatan jadi mind map atau diagram berwarna.",
      "Pakai highlight dengan satu warna untuk satu jenis informasi.",
      "Tonton video yang ada ilustrasi atau animasinya.",
    ],
  },
  auditori: {
    title: "Auditori",
    emoji: "🎧",
    summary: "Kamu paling mudah paham lewat suara, penjelasan, dan diskusi.",
    tips: [
      "Jelaskan ulang materi dengan suaramu sendiri, seolah mengajar teman.",
      "Rekam ringkasan lalu dengarkan lagi sebelum tidur.",
      "Ikut belajar kelompok yang banyak tanya jawab.",
    ],
  },
  kinestetik: {
    title: "Kinestetik",
    emoji: "🛠️",
    summary: "Kamu paling mudah paham lewat praktik, gerakan, dan mencoba langsung.",
    tips: [
      "Kerjakan latihan soal atau proyek kecil, jangan hanya membaca.",
      "Belajar dalam sesi pendek, lalu berdiri atau bergerak sebentar.",
      "Pakai benda nyata atau simulasi untuk memahami konsep.",
    ],
  },
};

export function computeResult(answers: Style[]) {
  const score: Record<Style, number> = { visual: 0, auditori: 0, kinestetik: 0 };
  const lastIndex: Record<Style, number> = { visual: -1, auditori: -1, kinestetik: -1 };
  answers.forEach((s, i) => {
    score[s] += 1;
    lastIndex[s] = i;
  });
  const order = (Object.keys(score) as Style[]).sort(
    (a, b) => score[b] - score[a] || lastIndex[b] - lastIndex[a],
  );
  const primary = order[0];
  const secondary = score[order[1]] > 0 ? order[1] : null;
  return { score, primary, secondary };
}

export function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}
