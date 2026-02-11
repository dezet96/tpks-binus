import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Zap, Map as MapIcon, ArrowRight, ArrowLeft, XCircle, Clock, AlertCircle, Pause, Play, Flag, Rocket } from 'lucide-react';
import confetti from 'canvas-confetti';

// --- FONT INJECTION ---
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Quicksand:wght@400;600;700&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

// --- SOUND ASSETS ---
const SOUNDS = {
  correct: "https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3",
  wrong: "https://assets.mixkit.co/sfx/preview/mixkit-game-show-wrong-answer-buzz-950.mp3",
  win: "https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3"
};

// --- DATA: QUESTION BANK ---
const QUESTION_BANK = [
  { id: 1, category: "logic", question: "Semua mahasiswa Binus punya laptop. Sebagian peserta TPKS adalah mahasiswa Binus.", options: ["Semua peserta punya laptop", "Sebagian peserta punya laptop", "Semua pemilik laptop mahasiswa", "Tidak dapat disimpulkan"], correct: 1, explanation: "Karena ada peserta yang merupakan mahasiswa Binus (yang pasti punya laptop), maka sebagian peserta pasti punya laptop." },
  { id: 2, category: "logic", question: "Pintu A di kiri B. Pintu C di kanan B. Urutan dari kiri?", options: ["A - B - C", "C - B - A", "B - A - C", "A - C - B"], correct: 0, explanation: "Bayangin aja sejajar: A [kiri] B [kanan] C. Jadi urutannya A - B - C." },
  { id: 3, category: "logic", question: "Jika Hujan maka Basah. Jalanan TIDAK basah.", options: ["Hujan Turun", "Tidak Hujan", "Mendung", "Gerimis"], correct: 1, explanation: "Kalau hujan pasti basah. Nah ini gak basah, berarti gak hujan dong." },
  { id: 4, category: "logic", question: "Semua A adalah B. Sebagian B adalah C.", options: ["Semua A adalah C", "Sebagian A adalah C", "Tidak dapat disimpulkan", "Semua C adalah A"], correct: 2, explanation: "A ada di dalam B, dan C cuma nyerempet B. Belum tentu A dan C ketemu." },
  { id: 5, category: "logic", question: "Lampu merah nyala tiap 5 detik, hijau tiap 4 detik. Detik ke-20?", options: ["Merah nyala", "Hijau nyala", "Keduanya nyala", "Mati semua"], correct: 2, explanation: "Cari KPK dari 4 dan 5, yaitu 20. Jadi pas detik 20, barengan deh." },
  { id: 6, category: "logic", question: "Kambing : Rumput = ... : ...", options: ["Ayam : Jagung", "Singa : Hutan", "Manusia : Nasi", "Mobil : Bensin"], correct: 0, explanation: "Ini soal makanan pokok hewan. Kambing makan rumput, Ayam makan jagung." },
  { id: 7, category: "logic", question: "Kertas : Pena = ... : ...", options: ["Dinding : Kuas", "Kain : Kapur", "Laptop : Mouse", "Papan : Spidol"], correct: 3, explanation: "Alat tulis dan medianya. Pena nulis di kertas, Spidol nulis di papan." },
  { id: 8, category: "logic", question: "Semua dokter pintar. Toni tidak pintar.", options: ["Toni bukan dokter", "Toni dokter yang malas", "Toni mungkin dokter", "Tidak sah"], correct: 0, explanation: "Syarat jadi dokter itu pintar. Kalau Toni gak pintar, ya pasti bukan dokter." },
  { id: 9, category: "logic", question: "Deret Gambar: Segitiga, Segiempat, Segilima, ...", options: ["Segienam", "Lingkaran", "Segitiga lagi", "Bintang"], correct: 0, explanation: "Liat sisinya nambah satu terus (3, 4, 5). Abis 5 ya 6 (Segienam)." },
  { id: 10, category: "logic", question: "Tidak ada pemalas yang sukses. Semua yang sukses bekerja keras.", options: ["Pemalas bekerja keras", "Yang sukses bukan pemalas", "Semua pekerja keras sukses", "Pemalas pasti sukses"], correct: 1, explanation: "Karena orang sukses itu kerja keras dan bukan pemalas." },
  { id: 11, category: "verbal", question: "KAPAL : BURITAN = BURUNG : ...", options: ["Terbang", "Sayap", "Ekor", "Langit"], correct: 2, explanation: "Buritan itu bagian belakang kapal. Bagian belakang burung ya Ekor." },
  { id: 12, category: "verbal", question: "Sinonim: INSOMNIA", options: ["Tidur Nyenyak", "Sulit Tidur", "Mimpi Buruk", "Sering Terjaga"], correct: 1, explanation: "Insomnia itu istilah medis buat orang yang susah tidur." },
  { id: 13, category: "verbal", question: "Antonim: NOMADEN", options: ["Berpindah", "Menetap", "Liar", "Purba"], correct: 1, explanation: "Nomaden kan pindah-pindah. Lawannya ya diem di satu tempat alias Menetap." },
  { id: 14, category: "verbal", question: "Sinonim: RELATIF", options: ["Pasti", "Mutlak", "Nisbi", "Ukuran"], correct: 2, explanation: "Relatif itu artinya tidak mutlak, atau bergantung pembanding. Kata lainnya Nisbi." },
  { id: 15, category: "verbal", question: "AIR : EMBER = ... : ...", options: ["Listrik : Lampu", "Uang : Dompet", "Kepala : Topi", "Buku : Rak"], correct: 1, explanation: "Wadah dan isinya. Air ditaruh di ember, Uang ditaruh di dompet." },
  { id: 16, category: "verbal", question: "Antonim: PASIF", options: ["Diam", "Aktif", "Apatis", "Nulis"], correct: 1, explanation: "Jelas banget, lawan pasif (diam) ya aktif (gerak)." },
  { id: 17, category: "verbal", question: "TELESKOP : BINTANG = MIKROSKOP : ...", options: ["Bulan", "Matahari", "Bakteri", "Kaca"], correct: 2, explanation: "Alat buat liat objeknya. Teleskop liat bintang (jauh), Mikroskop liat bakteri (kecil)." },
  { id: 18, category: "verbal", question: "Sinonim: EVOKASI", options: ["Penggugah Rasa", "Penilaian", "Pengungsian", "Ijin"], correct: 0, explanation: "Evokasi itu artinya daya yang menggugah rasa/ingatan." },
  { id: 19, category: "verbal", question: "GEMPA : RICHTER = SUHU : ...", options: ["Panas", "Termometer", "Kelvin", "Derajat"], correct: 2, explanation: "Satuan ukurnya. Gempa pake Richter, Suhu pake Kelvin (satuan baku)." },
  { id: 20, category: "verbal", question: "KAKI : SEPATU = ... : ...", options: ["Topi : Kepala", "Telinga : Anting", "Meja : Taplak", "Cincin : Jari"], correct: 1, explanation: "Barang yang dipake di anggota tubuh. Sepatu di kaki, Anting di telinga." },
  { id: 21, category: "numeric", question: "Deret: 3, 6, 12, 24, ...", options: ["30", "36", "48", "52"], correct: 2, explanation: "Tiap angka dikali 2. 24 kali 2 jadi 48." },
  { id: 22, category: "numeric", question: "Jika x = 5 dan y = 2, maka x² - y² = ...", options: ["21", "3", "7", "29"], correct: 0, explanation: "Tinggal masukin aja: 25 dikurang 4 sama dengan 21." },
  { id: 23, category: "numeric", question: "25% dari 200 adalah...", options: ["25", "50", "75", "100"], correct: 1, explanation: "Seperempatnya 200 ya 50." },
  { id: 24, category: "numeric", question: "1, 1, 2, 3, 5, 8, ...", options: ["11", "13", "15", "10"], correct: 1, explanation: "Ini deret Fibonacci. Tambahin 2 angka sebelumnya: 5 + 8 = 13." },
  { id: 25, category: "numeric", question: "Jarak 60km ditempuh 1 jam. Kecepatannya?", options: ["30 km/jam", "60 km/jam", "90 km/jam", "120 km/jam"], correct: 1, explanation: "Ya jelas 60 km per jam dong, kan 1 jam dapet 60km." },
  { id: 26, category: "numeric", question: "Deret: 100, 95, 90, 85, ...", options: ["80", "75", "70", "60"], correct: 0, explanation: "Mundur 5 langkah tiap angka. Abis 85 ya 80." },
  { id: 27, category: "numeric", question: "Harga 100rb diskon 50%, terus diskon lagi 20%.", options: ["30rb", "40rb", "50rb", "80rb"], correct: 1, explanation: "100rb jadi 50rb. Terus 50rb dipotong 20% (10rb), sisa 40rb." },
  { id: 28, category: "numeric", question: "1/4 + 0.5 = ...", options: ["0.25", "0.75", "1.0", "0.5"], correct: 1, explanation: "1/4 itu 0.25. Ditambah 0.5 jadi 0.75." },
  { id: 29, category: "numeric", question: "Jika A=B dan B=C, maka...", options: ["A > C", "A = C", "A < C", "Tak tentu"], correct: 1, explanation: "Hukum transitif: Kalau A sama kayak B, B sama kayak C, ya A pasti sama kayak C." },
  { id: 30, category: "numeric", question: "2, 4, 8, 16, ...", options: ["24", "30", "32", "64"], correct: 2, explanation: "Lipat ganda (dikali 2). 16 x 2 = 32." },
  { id: 31, category: "english", question: "If I ______ you, I would take the scholarship.", options: ["am", "was", "were", "be"], correct: 2, explanation: "Kalau pengandaian (If), 'I' itu pasangannya 'were', bukan 'was'." },
  { id: 32, category: "english", question: "She is looking forward to ______ you.", options: ["meet", "meeting", "met", "meets"], correct: 1, explanation: "Frasa 'looking forward to' itu selalu diikuti Verb-ing." },
  { id: 33, category: "english", question: "Antonym of 'HUGE' is...", options: ["Big", "Tiny", "Large", "Giant"], correct: 1, explanation: "Huge itu raksasa. Lawannya ya Tiny (kecil banget)." },
  { id: 34, category: "english", question: "I haven't ______ him since yesterday.", options: ["see", "saw", "seen", "seeing"], correct: 2, explanation: "Ada 'haven't' (Perfect Tense), jadi pake Verb 3 (Seen)." },
  { id: 35, category: "english", question: "The book ______ I bought is good.", options: ["who", "whom", "which", "whose"], correct: 2, explanation: "Buku itu benda, jadi kata sambungnya 'which'." },
  { id: 36, category: "study", question: "Teman sekelompok pasif. Sikap kamu?", options: ["Marahi", "Lapor Dosen", "Ajak Bicara", "Kerjakan Sendiri"], correct: 2, explanation: "Jangan emosi. Ajak ngobrol dulu, bagi tugas. Itu namanya Leadership." },
  { id: 37, category: "study", question: "Dosen batalin kelas mendadak. Kamu?", options: ["Tidur", "Main Game", "Baca Materi", "Nongkrong"], correct: 2, explanation: "Anak rajin pasti manfaatin waktu luang buat belajar dong." },
  { id: 38, category: "study", question: "Besok ujian tapi diajak nonton.", options: ["Ikut Nonton", "Tolak Halus", "Marah", "Bolos"], correct: 1, explanation: "Prioritas bro. Tolak baik-baik, belajar dulu." },
  { id: 39, category: "study", question: "Gagal ujian, sikap kamu?", options: ["Nyerah", "Salahin Soal", "Evaluasi Diri", "Cuek"], correct: 2, explanation: "Gagal itu wajar. Yang penting introspeksi, belajar lagi." },
  { id: 40, category: "study", question: "Tujuan kuliah buat apa?", options: ["Ijazah doang", "Cari pacar", "Kembangin Diri", "Disuruh Ortu"], correct: 2, explanation: "Kuliah itu investasi leher ke atas buat skill dan wawasan kamu." }
];

const LEVEL_MAP = [
  { id: 1, name: "Logika Dasar", category: "logic", color: "from-purple-400 to-purple-500", bgColor: "bg-purple-400", icon: "🧠" },
  { id: 2, name: "Hutan Verbal", category: "verbal", color: "from-green-400 to-green-500", bgColor: "bg-green-400", icon: "📚" },
  { id: 3, name: "Kota Angka", category: "numeric", color: "from-blue-400 to-blue-500", bgColor: "bg-blue-400", icon: "🔢" },
  { id: 4, name: "Benteng Inggris", category: "english", color: "from-red-400 to-red-500", bgColor: "bg-red-400", icon: "🏰" },
  { id: 5, name: "Kuil Karakter", category: "study", color: "from-yellow-400 to-yellow-500", bgColor: "bg-yellow-400", icon: "⛩️" },
  { id: 6, name: "Ujian Akhir", category: "mix", color: "from-slate-600 to-slate-700", bgColor: "bg-slate-600", icon: "🏆" }
];

// --- COMPONENTS ---

// Juicy Button
const JuicyButton = ({ children, onClick, className = "", colorClass = "bg-teal-500", shadowClass = "border-b-4 border-teal-700", disabled = false }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`relative px-6 py-4 rounded-2xl font-bold text-white shadow-xl transition-all active:scale-95 active:shadow-md ${colorClass} ${shadowClass} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-105'}`}
  >
    {children}
  </button>
);

// Rabbit Illustration Component
const RabbitIllustration = ({ className = "", size = 60, variant = "standing", flip = false }) => {
  const style = flip ? { transform: 'scaleX(-1)' } : {};
  
  if (variant === "sitting") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className={className} style={style}>
        {/* Body */}
        <ellipse cx="50" cy="70" rx="25" ry="20" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
        {/* Head */}
        <circle cx="50" cy="45" r="22" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
        {/* Left Ear */}
        <ellipse cx="38" cy="18" rx="8" ry="22" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
        <ellipse cx="38" cy="18" rx="4" ry="15" fill="#FFD1DC" opacity="0.6"/>
        {/* Right Ear */}
        <ellipse cx="62" cy="18" rx="8" ry="22" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
        <ellipse cx="62" cy="18" rx="4" ry="15" fill="#FFD1DC" opacity="0.6"/>
        {/* Eyes */}
        <circle cx="42" cy="42" r="4" fill="#2D3436"/>
        <circle cx="58" cy="42" r="4" fill="#2D3436"/>
        <circle cx="43" cy="41" r="1.5" fill="white"/>
        <circle cx="59" cy="41" r="1.5" fill="white"/>
        {/* Nose */}
        <ellipse cx="50" cy="52" rx="4" ry="3" fill="#FFB7B2"/>
        {/* Mouth */}
        <path d="M 46 56 Q 50 60 54 56" stroke="#2D3436" strokeWidth="1.5" fill="none"/>
        {/* Cheeks */}
        <circle cx="35" cy="50" r="5" fill="#FFB7B2" opacity="0.3"/>
        <circle cx="65" cy="50" r="5" fill="#FFB7B2" opacity="0.3"/>
        {/* Whiskers */}
        <line x1="30" y1="48" x2="20" y2="46" stroke="#CCC" strokeWidth="1"/>
        <line x1="30" y1="52" x2="20" y2="54" stroke="#CCC" strokeWidth="1"/>
        <line x1="70" y1="48" x2="80" y2="46" stroke="#CCC" strokeWidth="1"/>
        <line x1="70" y1="52" x2="80" y2="54" stroke="#CCC" strokeWidth="1"/>
        {/* Feet */}
        <ellipse cx="35" cy="88" rx="10" ry="6" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
        <ellipse cx="65" cy="88" rx="10" ry="6" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
      </svg>
    );
  }

  if (variant === "jumping") {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className={className} style={style}>
        {/* Body */}
        <ellipse cx="50" cy="60" rx="22" ry="18" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2" transform="rotate(-10 50 60)"/>
        {/* Head */}
        <circle cx="55" cy="38" r="20" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
        {/* Left Ear - flopping */}
        <ellipse cx="42" cy="12" rx="7" ry="20" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2" transform="rotate(-15 42 12)"/>
        <ellipse cx="42" cy="12" rx="3.5" ry="13" fill="#FFD1DC" opacity="0.6" transform="rotate(-15 42 12)"/>
        {/* Right Ear - flopping */}
        <ellipse cx="68" cy="14" rx="7" ry="20" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2" transform="rotate(20 68 14)"/>
        <ellipse cx="68" cy="14" rx="3.5" ry="13" fill="#FFD1DC" opacity="0.6" transform="rotate(20 68 14)"/>
        {/* Eyes - happy */}
        <path d="M 48 36 Q 51 32 54 36" stroke="#2D3436" strokeWidth="2" fill="none"/>
        <path d="M 58 36 Q 61 32 64 36" stroke="#2D3436" strokeWidth="2" fill="none"/>
        {/* Nose */}
        <ellipse cx="56" cy="44" rx="3" ry="2.5" fill="#FFB7B2"/>
        {/* Mouth - big smile */}
        <path d="M 50 48 Q 56 54 62 48" stroke="#2D3436" strokeWidth="1.5" fill="none"/>
        {/* Cheeks */}
        <circle cx="44" cy="42" r="4" fill="#FFB7B2" opacity="0.4"/>
        <circle cx="68" cy="42" r="4" fill="#FFB7B2" opacity="0.4"/>
        {/* Back legs */}
        <ellipse cx="32" cy="78" rx="12" ry="8" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2" transform="rotate(-30 32 78)"/>
        {/* Front legs */}
        <ellipse cx="70" cy="72" rx="8" ry="6" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2" transform="rotate(20 70 72)"/>
        {/* Tail */}
        <circle cx="28" cy="65" r="8" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
      </svg>
    );
  }

  // Default standing
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} style={style}>
      {/* Body */}
      <ellipse cx="50" cy="68" rx="20" ry="22" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
      {/* Head */}
      <circle cx="50" cy="40" r="20" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
      {/* Left Ear */}
      <ellipse cx="38" cy="12" rx="7" ry="20" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
      <ellipse cx="38" cy="12" rx="3.5" ry="13" fill="#FFD1DC" opacity="0.6"/>
      {/* Right Ear */}
      <ellipse cx="62" cy="12" rx="7" ry="20" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
      <ellipse cx="62" cy="12" rx="3.5" ry="13" fill="#FFD1DC" opacity="0.6"/>
      {/* Eyes */}
      <circle cx="43" cy="38" r="3.5" fill="#2D3436"/>
      <circle cx="57" cy="38" r="3.5" fill="#2D3436"/>
      <circle cx="44" cy="37" r="1.2" fill="white"/>
      <circle cx="58" cy="37" r="1.2" fill="white"/>
      {/* Nose */}
      <ellipse cx="50" cy="46" rx="3.5" ry="2.5" fill="#FFB7B2"/>
      {/* Mouth */}
      <path d="M 46 50 Q 50 53 54 50" stroke="#2D3436" strokeWidth="1.5" fill="none"/>
      {/* Cheeks */}
      <circle cx="36" cy="44" r="4" fill="#FFB7B2" opacity="0.3"/>
      <circle cx="64" cy="44" r="4" fill="#FFB7B2" opacity="0.3"/>
      {/* Feet */}
      <ellipse cx="38" cy="90" rx="9" ry="5" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
      <ellipse cx="62" cy="90" rx="9" ry="5" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
      {/* Tail */}
      <circle cx="50" cy="88" r="6" fill="#FFF5F0" stroke="#E8DCD5" strokeWidth="2"/>
    </svg>
  );
};

// Mascot Component (for game screens)
const Mascot = ({ emotion = "idle", size = "normal" }) => {
  const sizeClass = size === "small" ? "w-16 h-16" : size === "medium" ? "w-24 h-24" : "w-28 h-28";
  const variant = emotion === "happy" ? "jumping" : "sitting";

  return (
    <div className={`${sizeClass} relative z-10`}>
      <RabbitIllustration size={size === "small" ? 64 : size === "medium" ? 96 : 112} variant={variant} />
    </div>
  );
};

// Confirmation Modal
const ConfirmationModal = ({ isOpen, onClose, onConfirm, mode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-teal-400 to-blue-500" />
        <div className="mx-auto w-14 h-14 bg-teal-100 rounded-full flex items-center justify-center mb-4 text-teal-600">
          <AlertCircle size={28} />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2 font-['Quicksand']">Siap Ujian?</h3>
        <p className="text-sm text-slate-500 mb-6">
          {mode === 'exam' 
            ? "40 Soal. 60 Menit. Tidak ada bantuan. Fokus ya!" 
            : "10 Soal latihan. Santai aja, bisa liat jawaban."}
        </p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 font-bold text-slate-400 hover:bg-slate-50 rounded-xl transition-colors">Nanti Dulu</button>
          <button onClick={onConfirm} className="flex-1 py-3 font-bold bg-teal-500 text-white rounded-xl shadow-lg hover:bg-teal-600 transition-all">Gaskeun!</button>
        </div>
      </div>
    </div>
  );
};

// Pause Overlay
const PauseOverlay = ({ isPaused, onResume, onQuit }) => {
  if (!isPaused) return null;
  return (
    <div className="absolute inset-0 z-40 bg-slate-800/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-white/10 p-5 rounded-full mb-4 ring-4 ring-white/20">
        <Pause size={40} className="text-white" fill="currentColor" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2 font-['Quicksand']">Mode Istirahat</h2>
      <p className="text-slate-300 mb-6 text-sm max-w-xs">Waktu berhenti sementara!</p>
      <div className="flex flex-col gap-3 w-full max-w-xs">
        <JuicyButton onClick={onResume} className="w-full" colorClass="bg-teal-500" shadowClass="border-b-4 border-teal-700">
          <Play size={18} className="inline mr-2" fill="currentColor"/> LANJUT
        </JuicyButton>
        <button onClick={onQuit} className="py-2 px-6 rounded-xl font-bold text-white/60 hover:text-white hover:bg-white/10 transition-colors text-sm">
          Keluar
        </button>
      </div>
    </div>
  );
};

// Simple Cloud (no animation)
const Cloud = ({ className }) => (
  <div className={`absolute pointer-events-none ${className}`}>
    <svg viewBox="0 0 100 60" className="w-14 h-9 text-white/40">
      <ellipse cx="30" cy="40" rx="25" ry="15" fill="currentColor"/>
      <ellipse cx="55" cy="35" rx="30" ry="20" fill="currentColor"/>
      <ellipse cx="75" cy="42" rx="20" ry="12" fill="currentColor"/>
    </svg>
  </div>
);

// Simple Tree
const Tree = ({ className, type = 1 }) => (
  <div className={`absolute pointer-events-none ${className}`}>
    {type === 1 ? (
      <svg viewBox="0 0 40 60" className="w-5 h-8">
        <polygon points="20,5 35,40 5,40" fill="#4ade80"/>
        <polygon points="20,15 32,45 8,45" fill="#22c55e"/>
        <rect x="16" y="40" width="8" height="15" fill="#a16207"/>
      </svg>
    ) : (
      <svg viewBox="0 0 40 60" className="w-5 h-8">
        <circle cx="20" cy="25" r="18" fill="#4ade80"/>
        <circle cx="12" cy="20" r="10" fill="#22c55e"/>
        <rect x="17" y="40" width="6" height="15" fill="#a16207"/>
      </svg>
    )}
  </div>
);

// Bush decoration
const Bush = ({ className }) => (
  <div className={`absolute pointer-events-none ${className}`}>
    <svg viewBox="0 0 50 30" className="w-8 h-5">
      <ellipse cx="15" cy="22" rx="12" ry="8" fill="#22c55e"/>
      <ellipse cx="25" cy="18" rx="14" ry="10" fill="#4ade80"/>
      <ellipse cx="38" cy="22" rx="10" ry="7" fill="#22c55e"/>
    </svg>
  </div>
);

// --- SCREENS ---

// A. Home Screen
const HomeScreen = ({ onStart, userStats }) => {
  return (
    <div className="h-full w-full overflow-y-auto bg-gradient-to-b from-teal-50 via-white to-orange-50">
      <div className="min-h-full flex flex-col items-center justify-center px-6 py-8">
        <div className="text-center mb-6">
          <RabbitIllustration size={100} variant="jumping" className="mx-auto" />
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight mt-4 font-['Quicksand']">
            TPKS <span className="text-teal-500">SPARK</span>
          </h1>
          <p className="text-slate-400 font-semibold text-sm md:text-base mt-1">Latihan Soal Binus Paling Seru!</p>
        </div>

        <div className="grid grid-cols-2 gap-3 w-full max-w-xs mb-6">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-lg flex flex-col items-center">
            <div className="p-2 bg-orange-100 text-orange-500 rounded-xl mb-1">
              <Zap size={20} fill="currentColor" />
            </div>
            <div className="text-2xl font-bold text-slate-700 font-['Quicksand']">{userStats.streak}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">Streak</div>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-lg flex flex-col items-center">
            <div className="p-2 bg-yellow-100 text-yellow-500 rounded-xl mb-1">
              <Star size={20} fill="currentColor" />
            </div>
            <div className="text-2xl font-bold text-slate-700 font-['Quicksand']">{userStats.xp}</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase">XP</div>
          </div>
        </div>

        <div className="w-full max-w-xs space-y-3">
          <JuicyButton 
            onClick={() => onStart('map')} 
            className="w-full flex items-center justify-center gap-2 text-base"
            colorClass="bg-gradient-to-r from-teal-400 to-teal-500"
            shadowClass="border-b-4 border-teal-600"
          >
            <MapIcon size={20} strokeWidth={2.5} /> MULAI PETUALANGAN
          </JuicyButton>
          
          <JuicyButton 
            onClick={() => onStart('exam_confirm')} 
            className="w-full flex items-center justify-center gap-2 text-base"
            colorClass="bg-gradient-to-r from-slate-600 to-slate-700"
            shadowClass="border-b-4 border-slate-800"
          >
            <Trophy size={20} strokeWidth={2.5} /> SIMULASI UJIAN
          </JuicyButton>
        </div>

        <p className="mt-6 text-xs text-slate-300">versi 1.0 • Made with ❤️</p>
      </div>
    </div>
  );
};

// B. Map Screen - CURVED PATH, START atas, FINISH bawah dengan padding
const MapScreen = ({ onLevelSelect, onBack }) => {
  // Node positions (percentage)
  const nodes = [
    { x: 50, y: 6 },   // START
    { x: 22, y: 16 },  // Level 1
    { x: 78, y: 26 },  // Level 2
    { x: 25, y: 36 },  // Level 3
    { x: 75, y: 46 },  // Level 4
    { x: 28, y: 56 },  // Level 5
    { x: 72, y: 66 },  // Level 6
    { x: 50, y: 78 },  // FINISH
  ];

  // Generate curved SVG path using quadratic bezier curves
  const generateCurvedPath = () => {
    let path = `M ${nodes[0].x} ${nodes[0].y}`;
    
    for (let i = 1; i < nodes.length; i++) {
      const prev = nodes[i - 1];
      const curr = nodes[i];
      
      // Control point for curve - creates a nice S-curve
      const cpX = (prev.x + curr.x) / 2;
      const cpY = prev.y + (curr.y - prev.y) * 0.8;
      
      path += ` Q ${prev.x} ${(prev.y + curr.y) / 2}, ${cpX} ${(prev.y + curr.y) / 2}`;
      path += ` T ${curr.x} ${curr.y}`;
    }
    
    return path;
  };

  // Simpler curved path using smooth curves
  const simpleCurvedPath = () => {
    let path = `M ${nodes[0].x} ${nodes[0].y}`;
    
    for (let i = 1; i < nodes.length; i++) {
      const curr = nodes[i];
      const prev = nodes[i - 1];
      
      // Control points for smooth S-curve
      const cp1x = prev.x;
      const cp1y = prev.y + (curr.y - prev.y) * 0.5;
      const cp2x = curr.x;
      const cp2y = prev.y + (curr.y - prev.y) * 0.5;
      
      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
    }
    
    return path;
  };

  return (
    <div className="h-full w-full flex flex-col bg-gradient-to-b from-sky-400 via-sky-300 to-green-300 relative overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 bg-white/90 backdrop-blur-lg px-4 py-3 z-40 border-b border-white/50 flex items-center shadow-lg">
        <button onClick={onBack} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
          <ArrowLeft size={22} strokeWidth={3} />
        </button>
        <span className="font-bold text-lg text-slate-700 ml-3 font-['Quicksand']">🗺️ Peta Petualangan</span>
      </div>

      {/* Decorations - Static */}
      <Cloud className="top-16 left-2" />
      <Cloud className="top-24 right-6" />
      <Cloud className="top-[35%] left-1" />
      <Cloud className="top-[50%] right-3" />
      
      <Tree className="top-[18%] left-[5%]" type={1} />
      <Tree className="top-[30%] right-[8%]" type={2} />
      <Tree className="top-[45%] left-[8%]" type={1} />
      <Tree className="top-[58%] right-[5%]" type={2} />
      <Tree className="top-[70%] left-[3%]" type={1} />
      
      <Bush className="top-[22%] right-[12%]" />
      <Bush className="top-[40%] left-[12%]" />
      <Bush className="top-[62%] right-[15%]" />

      {/* Rabbit Decorations */}
      <div className="absolute top-[25%] right-[3%] pointer-events-none opacity-60">
        <RabbitIllustration size={35} variant="sitting" />
      </div>
      <div className="absolute top-[52%] left-[2%] pointer-events-none opacity-60">
        <RabbitIllustration size={30} variant="standing" flip />
      </div>
      <div className="absolute top-[75%] right-[5%] pointer-events-none opacity-50">
        <RabbitIllustration size={28} variant="sitting" flip />
      </div>

      {/* Map Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden relative">
        <div className="relative w-full" style={{ height: '750px' }}>
          
          {/* Curved Road Path SVG */}
          <svg 
            className="absolute inset-0 w-full h-full pointer-events-none" 
            viewBox="0 0 100 85"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Road Shadow */}
            <path
              d={simpleCurvedPath()}
              fill="none"
              stroke="#92400e"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.25"
              transform="translate(0.3, 0.8)"
            />
            {/* Main Road - Yellow */}
            <path
              d={simpleCurvedPath()}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Road Center Dashes - White */}
            <path
              d={simpleCurvedPath()}
              fill="none"
              stroke="#fef3c7"
              strokeWidth="0.8"
              strokeLinecap="round"
              strokeDasharray="2 2"
            />
          </svg>

          {/* START Marker */}
          <div 
            className="absolute z-20"
            style={{ left: `${nodes[0].x}%`, top: `${nodes[0].y}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div className="flex flex-col items-center">
              <div className="bg-green-500 text-white px-3 py-1 rounded-full text-[10px] font-bold shadow-lg mb-1.5 flex items-center gap-1">
                <Rocket size={10} /> START
              </div>
              <div className="bg-gradient-to-br from-green-400 to-green-500 rounded-full p-2.5 shadow-lg border-3 border-white">
                <Rocket size={18} className="text-white" />
              </div>
            </div>
          </div>

          {/* Level Nodes */}
          {LEVEL_MAP.map((level, index) => {
            const point = nodes[index + 1];
            if (!point) return null;
            
            const isLeft = point.x < 50;
            
            return (
              <div
                key={level.id}
                className="absolute z-20"
                style={{ left: `${point.x}%`, top: `${point.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                <button
                  onClick={() => onLevelSelect(level)}
                  className="relative group transition-transform hover:scale-110 active:scale-95"
                >
                  {/* Node Circle */}
                  <div className={`relative w-12 h-12 rounded-full bg-gradient-to-br ${level.color} flex items-center justify-center text-xl shadow-lg border-3 border-white`}>
                    {level.icon}
                  </div>
                  
                  {/* Star Badge */}
                  <div className="absolute -top-0.5 -right-0.5 bg-yellow-400 rounded-full p-0.5 shadow border-2 border-white">
                    <Star size={8} fill="white" className="text-white" />
                  </div>
                  
                  {/* Label */}
                  <div className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap ${isLeft ? 'left-full ml-2' : 'right-full mr-2'}`}>
                    <div className="bg-white/95 backdrop-blur px-2 py-1 rounded-lg shadow-lg border border-slate-100">
                      <div className="text-[10px] font-bold text-slate-700 font-['Quicksand']">{level.name}</div>
                      <div className="text-[8px] text-slate-400 font-semibold">10 Soal</div>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}

          {/* FINISH Marker - dengan padding lebih */}
          <div 
            className="absolute z-20"
            style={{ left: `${nodes[nodes.length - 1].x}%`, top: `${nodes[nodes.length - 1].y}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div className="flex flex-col items-center">
              <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-full p-3 shadow-lg border-3 border-white">
                <Trophy size={22} className="text-white" fill="currentColor" />
              </div>
              <div className="mt-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-full text-[10px] font-bold shadow-lg flex items-center gap-1">
                <Flag size={9} fill="currentColor" /> FINISH
              </div>
            </div>
          </div>

          {/* Bottom padding area */}
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-green-400/60 to-transparent pointer-events-none" />
        </div>
      </div>
    </div>
  );
};

// C. Game Screen
const GameScreen = ({ config, onFinish, onBack }) => {
  const [queue, setQueue] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(config.mode === 'exam' ? 3600 : null);
  const [mascotState, setMascotState] = useState("idle");
  const [isPaused, setIsPaused] = useState(false); 

  const audioRef = useRef(new Audio());
  const playSound = (type) => {
    audioRef.current.src = SOUNDS[type];
    audioRef.current.volume = 0.5;
    audioRef.current.play().catch(() => {});
  };

  useEffect(() => {
    let pool = [];
    if (config.mode === 'exam' || config.category === 'mix') {
      pool = [...QUESTION_BANK];
    } else {
      pool = QUESTION_BANK.filter(q => q.category === config.category);
    }
    
    const count = config.mode === 'exam' ? 40 : 10;
    let finalPool = [...pool];
    while(finalPool.length < count) {
        finalPool = [...finalPool, ...pool];
    }
    
    const shuffled = finalPool.sort(() => 0.5 - Math.random()).slice(0, count);
    setQueue(shuffled);
  }, [config]);

  useEffect(() => {
    if (config.mode === 'exam' && timeLeft > 0 && !isPaused) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0) {
      finishGame();
    }
  }, [timeLeft, isPaused, config.mode]); 

  const handleAnswer = (idx) => {
    if (showFeedback && config.mode === 'practice') return;
    if (isPaused) return; 

    setSelectedOpt(idx);
    const correct = idx === queue[currentIdx].correct;
    setIsCorrect(correct);

    if (config.mode === 'practice') {
      if (correct) {
        setScore(s => s + 10);
        setMascotState("happy");
        playSound('correct');
        confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
      } else {
        setMascotState("sad");
        playSound('wrong');
      }
      setShowFeedback(true);
    } else {
      if (correct) setScore(s => s + 5);
      setTimeout(() => nextQuestion(), 200);
    }
  };

  const nextQuestion = () => {
    if (currentIdx < queue.length - 1) {
      setCurrentIdx(i => i + 1);
      setSelectedOpt(null);
      setShowFeedback(false);
      setMascotState("idle");
      setIsCorrect(null);
    } else {
      finishGame();
    }
  };

  const finishGame = () => {
    onFinish(score, queue.length);
  };

  if (queue.length === 0) return (
    <div className="flex h-full items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-10 w-10 border-b-4 border-teal-500"></div>
    </div>
  );

  const currentQ = queue[currentIdx];
  const progress = ((currentIdx + 1) / queue.length) * 100;

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-slate-50 to-white relative overflow-hidden">
      <PauseOverlay isPaused={isPaused} onResume={() => setIsPaused(false)} onQuit={onBack} />

      {/* Header */}
      <div className="flex-shrink-0 px-4 py-3 flex items-center gap-3 bg-white/80 backdrop-blur-lg z-20 border-b border-slate-100">
        <button onClick={onBack} className="text-slate-300 hover:text-slate-500 transition-colors">
          <XCircle size={28} />
        </button>
        
        <div className="flex-1 flex flex-col gap-1">
            <div className="flex justify-between text-[10px] font-bold text-slate-400 items-center">
              <span>SOAL {currentIdx + 1}/{queue.length}</span>
              {config.mode === 'exam' && (
                <div className="flex items-center gap-2">
                    <span className={`flex items-center gap-1 ${timeLeft < 300 ? 'text-red-500' : 'text-slate-600'}`}>
                        <Clock size={12}/> 
                        {Math.floor(timeLeft/60)}:{(timeLeft%60).toString().padStart(2,'0')}
                    </span>
                    <button onClick={() => setIsPaused(true)} className="bg-slate-100 p-1 rounded text-slate-500 hover:bg-slate-200 transition-colors">
                        <Pause size={12} fill="currentColor"/>
                    </button>
                </div>
              )}
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-gradient-to-r from-teal-400 to-teal-500 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-6">
         <div className="flex justify-center my-4">
             <Mascot emotion={mascotState} size="small" />
         </div>

         <div className="text-center mb-6">
           <h2 className="text-lg font-bold text-slate-700 leading-relaxed font-['Quicksand']">
             {currentQ.question}
           </h2>
         </div>

         <div className="space-y-2.5 max-w-lg mx-auto">
            {currentQ.options.map((opt, i) => {
               let stateClass = "bg-white border-2 border-slate-100 text-slate-600 shadow-sm hover:border-teal-200";
               
               if (showFeedback || (config.mode === 'exam' && selectedOpt === i)) {
                 if (i === currentQ.correct && showFeedback) {
                   stateClass = "bg-green-50 border-2 border-green-500 text-green-700";
                 } else if (selectedOpt === i && !isCorrect && showFeedback) {
                   stateClass = "bg-red-50 border-2 border-red-400 text-red-700 opacity-60";
                 } else if (config.mode === 'exam' && selectedOpt === i) {
                   stateClass = "bg-teal-50 border-2 border-teal-400 text-teal-700";
                 }
               }

               return (
                 <button
                   key={i}
                   onClick={() => handleAnswer(i)}
                   disabled={showFeedback || isPaused}
                   className={`w-full p-3 rounded-xl text-left font-semibold text-sm transition-all flex items-center gap-3 active:scale-[0.98] ${stateClass}`}
                 >
                   <div className={`min-w-[26px] h-[26px] rounded-lg flex items-center justify-center text-xs font-black border-2 ${showFeedback && i === currentQ.correct ? 'bg-green-500 border-green-500 text-white' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
                     {String.fromCharCode(65 + i)}
                   </div>
                   <span className="font-['Quicksand']">{opt}</span>
                 </button>
               )
            })}
         </div>

         {showFeedback && (
            <div className={`mt-5 p-4 rounded-2xl max-w-lg mx-auto ${isCorrect ? 'bg-green-50 border border-green-100' : 'bg-red-50 border border-red-100'}`}>
                <div className="flex items-center gap-2 mb-2">
                    {isCorrect 
                        ? <span className="text-green-600 font-black text-sm">YAY! BENAR! 🎉</span>
                        : <span className="text-red-500 font-black text-sm">YAH, KURANG TEPAT 😅</span>
                    }
                </div>
                <p className="text-slate-600 text-xs leading-relaxed mb-4 font-['Quicksand']">
                    <span className="font-bold">Penjelasan:</span> {currentQ.explanation}
                </p>
                
                <JuicyButton 
                    onClick={nextQuestion} 
                    className="w-full !py-3 text-sm"
                    colorClass={isCorrect ? "bg-green-500" : "bg-red-500"}
                    shadowClass={isCorrect ? "border-b-4 border-green-700" : "border-b-4 border-red-700"}
                >
                    LANJUT <ArrowRight size={16} className="inline ml-1" />
                </JuicyButton>
            </div>
         )}
      </div>
    </div>
  );
};

// D. Result Screen
const ResultScreen = ({ score, totalQ, onHome }) => {
  const maxScore = totalQ * (totalQ === 40 ? 5 : 10);
  const isPass = score > maxScore / 2; 

  useEffect(() => {
    if (isPass) {
      const audio = new Audio(SOUNDS.win);
      audio.play().catch(()=>{});
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    }
  }, [isPass]);

  return (
    <div className="h-full w-full overflow-y-auto bg-gradient-to-b from-teal-50 via-white to-orange-50">
      <div className="min-h-full flex flex-col items-center justify-center px-6 py-8 font-['Quicksand']">
        <RabbitIllustration size={90} variant={isPass ? "jumping" : "sitting"} className="mx-auto" />
        
        <div className="mt-4 text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-1">
            {isPass ? "KEREN BANGET!" : "JANGAN NYERAH!"}
          </h2>
          <p className="text-slate-400 font-semibold text-sm">Skor kamu</p>
        </div>

        <div className="relative my-6">
            <div className="absolute inset-0 bg-teal-200 blur-2xl opacity-30 rounded-full scale-150"></div>
            <div className="text-6xl font-bold text-teal-500 relative">
              {score}
            </div>
        </div>

        <div className="grid grid-cols-2 gap-3 w-full max-w-xs mb-6">
           <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-lg text-center">
              <div className="text-[9px] font-bold text-slate-300 uppercase">Soal</div>
              <div className="text-xl font-bold text-slate-700">{totalQ}</div>
           </div>
           <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-lg text-center">
              <div className="text-[9px] font-bold text-slate-300 uppercase">XP</div>
              <div className="text-xl font-bold text-yellow-500">+{score}</div>
           </div>
        </div>

        <div className="w-full max-w-xs">
          <JuicyButton 
            onClick={onHome} 
            className="w-full text-sm"
            colorClass="bg-gradient-to-r from-slate-600 to-slate-700"
            shadowClass="border-b-4 border-slate-800"
          >
            KEMBALI KE MENU
          </JuicyButton>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---
const App = () => {
  const [screen, setScreen] = useState('home');
  const [gameConfig, setGameConfig] = useState(null);
  const [lastResult, setLastResult] = useState({ score: 0, total: 0 });
  const [userStats, setUserStats] = useState({ xp: 0, streak: 0 });
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState(null);

  useEffect(() => {
    const savedXP = localStorage.getItem('tpks_xp');
    const savedStreak = localStorage.getItem('tpks_streak');
    if (savedXP) setUserStats(prev => ({ ...prev, xp: parseInt(savedXP) }));
    if (savedStreak) setUserStats(prev => ({ ...prev, streak: parseInt(savedStreak) }));
  }, []);

  const handleStartRequest = (type, data) => {
    if (type === 'exam_confirm') {
      setConfirmConfig({ mode: 'exam', category: 'all' });
      setShowConfirm(true);
    } else if (type === 'map') {
      setScreen('map');
    } else {
      setConfirmConfig({ mode: 'practice', ...data });
      setShowConfirm(true);
    }
  };

  const handleConfirmStart = () => {
    setShowConfirm(false);
    setGameConfig(confirmConfig);
    setScreen('game');
  };

  const handleFinishGame = (score, total) => {
    setLastResult({ score, total });
    const newXP = userStats.xp + score;
    const newStreak = userStats.streak + 1;
    setUserStats({ xp: newXP, streak: newStreak });
    localStorage.setItem('tpks_xp', newXP.toString());
    localStorage.setItem('tpks_streak', newStreak.toString());
    setScreen('result');
  };

  return (
    <div className="h-screen w-screen overflow-hidden font-sans bg-slate-200">
      <ConfirmationModal isOpen={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={handleConfirmStart} mode={confirmConfig?.mode} />
      
      {screen === 'home' && <HomeScreen userStats={userStats} onStart={handleStartRequest} />}
      {screen === 'map' && <MapScreen onBack={() => setScreen('home')} onLevelSelect={(level) => handleStartRequest('practice', level)} />}
      {screen === 'game' && <GameScreen config={gameConfig} onBack={() => setScreen('home')} onFinish={handleFinishGame} />}
      {screen === 'result' && <ResultScreen score={lastResult.score} totalQ={lastResult.total} onHome={() => setScreen('home')} />}
    </div>
  );
};

export default App;