import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Zap, Map as MapIcon, ArrowRight, ArrowLeft, XCircle, Clock, AlertCircle, Pause, Play, Flag, Rocket, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';

// --- FONT ---
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&family=Nunito:wght@400;600;700&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

// --- SOUNDS ---
const SOUNDS = {
  correct: "https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3",
  wrong: "https://assets.mixkit.co/sfx/preview/mixkit-game-show-wrong-answer-buzz-950.mp3",
  win: "https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3"
};

// --- DATA ---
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
  { id: 1, name: "Logika Dasar", category: "logic", color: "from-purple-400 to-indigo-500", icon: "🧩" },
  { id: 2, name: "Hutan Verbal", category: "verbal", color: "from-emerald-400 to-green-600", icon: "📖" },
  { id: 3, name: "Kota Angka", category: "numeric", color: "from-blue-400 to-cyan-500", icon: "🎯" },
  { id: 4, name: "Benteng Inggris", category: "english", color: "from-rose-400 to-pink-500", icon: "🌉" },
  { id: 5, name: "Kuil Karakter", category: "study", color: "from-amber-400 to-orange-500", icon: "🎭" },
  { id: 6, name: "Ujian Akhir", category: "mix", color: "from-slate-500 to-slate-700", icon: "👑" }
];

// --- MASKOT KELINCI UTUH (tidak terpotong) ---
const RabbitMascot = ({ emotion = "happy", size = 140, className = "" }) => {
  const isHappy = emotion === "happy";
  
  return (
    <motion.div 
      className={`relative ${className}`}
      animate={isHappy ? { y: [0, -8, 0] } : { y: 0 }}
      transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
      style={{ width: size, height: size * 1.3 }} // Tinggi 130% untuk telinga
    >
      <svg viewBox="0 0 200 240" className="w-full h-full drop-shadow-2xl">
        {/* ViewBox 200x240 - tinggi diperbesar untuk telinga */}
        
        {/* Shadow di bawah */}
        <ellipse cx="100" cy="230" rx="50" ry="10" fill="#000" opacity="0.15" />
        
        {/* Body */}
        <ellipse cx="100" cy="175" rx="55" ry="50" fill="#FFFAF5" stroke="#E8DDD5" strokeWidth="3"/>
        
        {/* Feet */}
        <ellipse cx="70" cy="230" rx="18" ry="10" fill="#FFFAF5" stroke="#E8DDD5" strokeWidth="2"/>
        <ellipse cx="130" cy="230" rx="18" ry="10" fill="#FFFAF5" stroke="#E8DDD5" strokeWidth="2"/>
        
        {/* Kepala - posisi Y=95 agar cukup ruang untuk telinga di atasnya */}
        <circle cx="100" cy="95" r="60" fill="#FFFAF5" stroke="#E8DDD5" strokeWidth="3"/>
        
        {/* Telinga Kiri - posisi lebih tinggi (Y rendah) agar tidak terpotong */}
        <g transform="translate(0, -10)">
          {/* Telinga luar */}
          <ellipse cx="65" cy="35" rx="18" ry="50" fill="#FFFAF5" stroke="#E8DDD5" strokeWidth="3" transform="rotate(-10 65 35)"/>
          {/* Telinga dalam (pink) */}
          <ellipse cx="65" cy="35" rx="10" ry="35" fill="#FFB7C5" opacity="0.6" transform="rotate(-10 65 35)"/>
        </g>
        
        {/* Telinga Kanan */}
        <g transform="translate(0, -10)">
          <ellipse cx="135" cy="35" rx="18" ry="50" fill="#FFFAF5" stroke="#E8DDD5" strokeWidth="3" transform="rotate(10 135 35)"/>
          <ellipse cx="135" cy="35" rx="10" ry="35" fill="#FFB7C5" opacity="0.6" transform="rotate(10 135 35)"/>
        </g>
        
        {/* Wajah */}
        <g transform="translate(0, 5)">
          {/* Mata */}
          {isHappy ? (
            <>
              <ellipse cx="80" cy="90" rx="12" ry="14" fill="#2D3748"/>
              <ellipse cx="120" cy="90" rx="12" ry="14" fill="#2D3748"/>
              <circle cx="84" cy="86" r="4" fill="white"/>
              <circle cx="124" cy="86" r="4" fill="white"/>
            </>
          ) : (
            <>
              <path d="M 70 90 Q 80 82 90 90" stroke="#2D3748" strokeWidth="3" fill="none" strokeLinecap="round"/>
              <path d="M 110 90 Q 120 82 130 90" stroke="#2D3748" strokeWidth="3" fill="none" strokeLinecap="round"/>
            </>
          )}
          
          {/* Pipi */}
          <circle cx="55" cy="105" r="12" fill="#FFB7C5" opacity="0.4"/>
          <circle cx="145" cy="105" r="12" fill="#FFB7C5" opacity="0.4"/>
          
          {/* Hidung */}
          <path d="M 95 105 Q 100 102 105 105 Q 100 112 95 105" fill="#FF8FA3"/>
          
          {/* Mulut */}
          {isHappy ? (
            <path d="M 88 115 Q 100 125 112 115" stroke="#2D3748" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          ) : (
            <path d="M 95 120 Q 100 116 105 120" stroke="#2D3748" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          )}
        </g>
        
        {/* Tangan/Depan */}
        <ellipse cx="85" cy="155" rx="15" ry="12" fill="#FFFAF5" stroke="#E8DDD5" strokeWidth="2"/>
        <ellipse cx="115" cy="155" rx="15" ry="12" fill="#FFFAF5" stroke="#E8DDD5" strokeWidth="2"/>
        
        {/* Wortel jika happy */}
        {isHappy && (
          <g transform="translate(100, 160)">
            <path d="M -6 -5 L 0 -30 L 6 -5 Z" fill="#FF8C42"/>
            <path d="M -3 -20 L 0 -35 L 3 -20 Z" fill="#4ADE80"/>
          </g>
        )}
      </svg>
    </motion.div>
  );
};

// --- ORNAMEN BACKGROUND ---
const Cloud = ({ className, delay = 0 }) => (
  <motion.div 
    className={`absolute ${className} opacity-70`}
    animate={{ x: [0, 30, 0] }}
    transition={{ repeat: Infinity, duration: 8, delay, ease: "easeInOut" }}
  >
    <svg viewBox="0 0 100 60" className="w-full h-full">
      <path d="M 25 45 Q 15 45 15 35 Q 15 20 30 20 Q 35 10 50 10 Q 65 10 70 20 Q 85 20 85 35 Q 85 45 75 45 Z" fill="white"/>
    </svg>
  </motion.div>
);

const Flower = ({ className, color = "pink", delay = 0 }) => {
  const colors = {
    pink: "#F472B6",
    yellow: "#FBBF24",
    purple: "#A78BFA",
    white: "#FEF3C7"
  };
  
  return (
    <motion.div 
      className={`absolute ${className}`}
      animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
      transition={{ repeat: Infinity, duration: 4, delay }}
    >
      <svg viewBox="0 0 30 30" className="w-full h-full">
        <circle cx="15" cy="8" r="5" fill={colors[color] || colors.pink} opacity="0.8"/>
        <circle cx="8" cy="15" r="5" fill={colors[color] || colors.pink} opacity="0.8"/>
        <circle cx="22" cy="15" r="5" fill={colors[color] || colors.pink} opacity="0.8"/>
        <circle cx="15" cy="22" r="5" fill={colors[color] || colors.pink} opacity="0.8"/>
        <circle cx="15" cy="15" r="4" fill="#FEF3C7"/>
      </svg>
    </motion.div>
  );
};

const GrassTuft = ({ className }) => (
  <div className={`absolute ${className}`}>
    <svg viewBox="0 0 20 20" className="w-full h-full">
      <path d="M 10 20 Q 5 10 8 5 M 10 20 Q 10 8 10 3 M 10 20 Q 15 10 12 5" stroke="#4ADE80" strokeWidth="2" fill="none" opacity="0.6"/>
    </svg>
  </div>
);

const Butterfly = ({ className, color = "#F472B6" }) => (
  <motion.div 
    className={`absolute ${className}`}
    animate={{ 
      x: [0, 50, 30, 80, 0], 
      y: [0, -30, -60, -30, 0],
      rotate: [0, 45, -45, 0] 
    }}
    transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
  >
    <svg viewBox="0 0 24 24" className="w-full h-full">
      <path d="M12 3C12 3 10 6 10 9C10 12 12 12 12 12C12 12 14 12 14 9C14 6 12 3 12 3Z" fill={color}/>
      <path d="M12 12C12 12 8 10 4 12C2 13 2 16 4 18C6 20 10 18 12 16V12Z" fill={color} opacity="0.8"/>
      <path d="M12 12C12 12 16 10 20 12C22 13 22 16 20 18C18 20 14 18 12 16V12Z" fill={color} opacity="0.8"/>
    </svg>
  </motion.div>
);

// --- COMPONENTS UTAMA ---

const JuicyButton = ({ children, onClick, className = "", colorClass = "bg-orange-400", shadowClass = "border-b-4 border-orange-600", disabled = false, icon: Icon }) => (
  <motion.button
    onClick={onClick}
    disabled={disabled}
    whileHover={{ scale: 1.03, y: -2 }}
    whileTap={{ scale: 0.97 }}
    className={`relative w-full px-6 py-4 rounded-2xl font-bold text-white shadow-xl transition-all ${colorClass} ${shadowClass} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    style={{ fontFamily: 'Fredoka, sans-serif' }}
  >
    <div className="flex items-center justify-center gap-2">
      {Icon && <Icon size={22} strokeWidth={3} />}
      {children}
    </div>
  </motion.button>
);

const ConfirmationModal = ({ isOpen, onClose, onConfirm, mode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-orange-400 to-pink-400" />
        
        <div className="flex justify-center -mt-4 mb-2">
          <RabbitMascot size={120} emotion="happy" />
        </div>
        
        <h3 className="text-2xl font-bold text-slate-800 mb-2" style={{ fontFamily: 'Fredoka, sans-serif' }}>
          {mode === 'exam' ? "Siap Ujian?" : "Yuk Latihan!"}
        </h3>
        <p className="text-sm text-slate-500 mb-6 px-4">
          {mode === 'exam' ? "40 Soal • 60 Menit • Semangat!" : "10 Soal santai dengan penjelasan lengkap"}
        </p>
        
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 font-bold text-slate-400 hover:bg-slate-50 rounded-xl transition-colors">Nanti</button>
          <button onClick={onConfirm} className="flex-1 py-3 font-bold bg-gradient-to-r from-orange-400 to-pink-400 text-white rounded-xl shadow-lg">Mulai! 🚀</button>
        </div>
      </motion.div>
    </div>
  );
};

const PauseOverlay = ({ isPaused, onResume, onQuit }) => {
  if (!isPaused) return null;
  return (
    <div className="absolute inset-0 z-40 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
      <motion.div initial={{scale:0.9}} animate={{scale:1}} className="bg-white rounded-3xl p-8 w-full max-w-xs">
        <RabbitMascot size={100} emotion="idle" className="mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Istirahat Dulu</h2>
        <div className="space-y-3 mt-6">
          <JuicyButton onClick={onResume} colorClass="bg-green-400" shadowClass="border-b-4 border-green-600" className="w-full">
            <Play size={18} className="inline mr-2" fill="currentColor"/> Lanjutkan
          </JuicyButton>
          <button onClick={onQuit} className="w-full py-3 rounded-xl font-bold text-slate-400 hover:text-slate-600">Keluar</button>
        </div>
      </motion.div>
    </div>
  );
};

// --- SCREENS ---

const HomeScreen = ({ onStart, userStats }) => (
  <div className="h-full w-full relative overflow-hidden bg-gradient-to-b from-sky-200 via-green-50 to-emerald-100">
    {/* Ornaments */}
    <Cloud className="top-8 left-4 w-24" delay={0} />
    <Cloud className="top-16 right-8 w-32" delay={2} />
    <Cloud className="top-32 left-1/3 w-20" delay={4} />
    
    <Flower className="bottom-20 left-8 w-8" color="pink" />
    <Flower className="bottom-32 right-12 w-6" color="yellow" delay={1} />
    <Flower className="bottom-16 right-1/4 w-7" color="purple" delay={0.5} />
    <GrassTuft className="bottom-10 left-16 w-6" />
    <GrassTuft className="bottom-14 right-20 w-8" />
    <Butterfly className="top-1/3 left-10 w-6" color="#F472B6" />
    <Butterfly className="bottom-1/3 right-16 w-5" color="#60A5FA" delay={3} />
    
    <div className="relative z-10 h-full flex flex-col items-center justify-center px-6 py-8">
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-6">
        <div className="flex justify-center mb-2">
          <RabbitMascot size={160} emotion="happy" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-800 tracking-tight" style={{ fontFamily: 'Fredoka, sans-serif' }}>
          TPKS <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-500">SPARK</span>
        </h1>
        <p className="text-slate-600 font-semibold mt-2 bg-white/60 px-4 py-1 rounded-full inline-block">
          🐰 Belajar seru bareng kelinci kecil!
        </p>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-xs mb-8">
        <motion.div whileHover={{ scale: 1.05 }} className="bg-white/80 backdrop-blur p-4 rounded-3xl border-2 border-orange-100 shadow-xl text-center">
          <div className="p-2 bg-orange-100 text-orange-500 rounded-2xl mb-2 inline-block">
            <Zap size={24} fill="currentColor" />
          </div>
          <div className="text-3xl font-bold text-slate-700">{userStats.streak}</div>
          <div className="text-xs text-slate-400 font-bold">STREAK</div>
        </motion.div>
        <motion.div whileHover={{ scale: 1.05 }} className="bg-white/80 backdrop-blur p-4 rounded-3xl border-2 border-yellow-100 shadow-xl text-center">
          <div className="p-2 bg-yellow-100 text-yellow-500 rounded-2xl mb-2 inline-block">
            <Star size={24} fill="currentColor" />
          </div>
          <div className="text-3xl font-bold text-slate-700">{userStats.xp}</div>
          <div className="text-xs text-slate-400 font-bold">XP</div>
        </motion.div>
      </div>

      <div className="w-full max-w-xs space-y-3">
        <JuicyButton onClick={() => onStart('map')} colorClass="bg-gradient-to-r from-teal-400 to-emerald-400" shadowClass="border-b-4 border-teal-600" icon={MapIcon}>
          Petualangan
        </JuicyButton>
        <JuicyButton onClick={() => onStart('exam_confirm')} colorClass="bg-gradient-to-r from-violet-400 to-purple-400" shadowClass="border-b-4 border-violet-600" icon={Trophy}>
          Ujian Nasional
        </JuicyButton>
      </div>
    </div>
  </div>
);

// MAP SCREEN YANG RAPIH DENGAN BANYAK ORNAMEN
const MapScreen = ({ onLevelSelect, onBack }) => {
  // Layout zigzag yang rapi
  const nodes = [
    { x: 50, y: 8, type: 'start' },
    { x: 25, y: 22, type: 'level', level: LEVEL_MAP[0], side: 'left' },
    { x: 75, y: 32, type: 'level', level: LEVEL_MAP[1], side: 'right' },
    { x: 25, y: 42, type: 'level', level: LEVEL_MAP[2], side: 'left' },
    { x: 75, y: 52, type: 'level', level: LEVEL_MAP[3], side: 'right' },
    { x: 25, y: 62, type: 'level', level: LEVEL_MAP[4], side: 'left' },
    { x: 75, y: 72, type: 'level', level: LEVEL_MAP[5], side: 'right' },
    { x: 50, y: 85, type: 'finish' },
  ];

  return (
    <div className="h-full w-full flex flex-col relative overflow-hidden bg-gradient-to-b from-sky-300 via-green-200 to-emerald-300">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: `radial-gradient(circle at 20% 30%, white 2px, transparent 2px),
                          radial-gradient(circle at 80% 70%, white 1.5px, transparent 1.5px),
                          radial-gradient(circle at 40% 80%, white 1px, transparent 1px)`,
        backgroundSize: '50px 50px, 30px 30px, 70px 70px'
      }} />
      
      {/* Floating Ornaments */}
      <Cloud className="top-4 left-4 w-28" delay={0} />
      <Cloud className="top-12 right-6 w-36" delay={3} />
      <Cloud className="top-[30%] left-2 w-20" delay={1.5} />
      <Cloud className="top-[55%] right-4 w-24" delay={2} />
      <Cloud className="bottom-[20%] left-8 w-32" delay={4} />
      
      {/* Side Ornaments */}
      <div className="absolute left-0 top-0 bottom-0 w-20 overflow-hidden">
        <Flower className="top-[15%] left-2 w-10" color="yellow" delay={0} />
        <Flower className="top-[35%] left-6 w-8" color="pink" delay={0.5} />
        <Flower className="top-[55%] left-3 w-6" color="purple" delay={1} />
        <Flower className="top-[75%] left-5 w-9" color="white" delay={1.5} />
        <GrassTuft className="top-[25%] left-8 w-8" />
        <GrassTuft className="top-[45%] left-4 w-6" />
        <GrassTuft className="top-[65%] left-7 w-7" />
        <GrassTuft className="top-[85%] left-3 w-8" />
      </div>
      
      <div className="absolute right-0 top-0 bottom-0 w-20 overflow-hidden">
        <Flower className="top-[20%] right-4 w-8" color="pink" delay={0.3} />
        <Flower className="top-[40%] right-2 w-10" color="yellow" delay={0.8} />
        <Flower className="top-[60%] right-6 w-7" color="white" delay={1.3} />
        <Flower className="top-[80%] right-3 w-9" color="purple" delay={1.8} />
        <GrassTuft className="top-[30%] right-5 w-7" />
        <GrassTuft className="top-[50%] right-3 w-8" />
        <GrassTuft className="top-[70%] right-6 w-6" />
        <GrassTuft className="top-[90%] right-4 w-7" />
      </div>
      
      {/* Butterflies */}
      <Butterfly className="top-[20%] left-[15%] w-6" color="#F472B6" />
      <Butterfly className="top-[50%] right-[15%] w-5" color="#60A5FA" delay={3} />
      <Butterfly className="bottom-[30%] left-[20%] w-7" color="#FBBF24" delay={5} />

      {/* Header */}
      <div className="flex-shrink-0 bg-white/90 backdrop-blur-lg px-4 py-3 z-40 border-b border-white/50 shadow-lg flex items-center">
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600">
          <ArrowLeft size={24} strokeWidth={3} />
        </motion.button>
        <span className="font-bold text-xl text-slate-700 ml-3" style={{ fontFamily: 'Fredoka, sans-serif' }}>🗺️ Peta Petualangan</span>
      </div>

      {/* Map Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden relative z-10">
        <div className="relative w-full" style={{ height: '900px' }}>
          
          {/* Path SVG */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 90" preserveAspectRatio="xMidYMid meet">
            {/* Shadow Path */}
            <path d="M 50 8 Q 25 15 25 22 Q 25 27 75 32 Q 75 37 25 42 Q 25 47 75 52 Q 75 57 25 62 Q 25 67 75 72 Q 75 77 50 85" 
                  fill="none" stroke="#92400e" strokeWidth="4" strokeLinecap="round" opacity="0.2" transform="translate(0.3, 0.5)"/>
            {/* Main Path - Stone Road */}
            <path d="M 50 8 Q 25 15 25 22 Q 25 27 75 32 Q 75 37 25 42 Q 25 47 75 52 Q 75 57 25 62 Q 25 67 75 72 Q 75 77 50 85" 
                  fill="none" stroke="#FCD34D" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 1"/>
            {/* Center Line */}
            <path d="M 50 8 Q 25 15 25 22 Q 25 27 75 32 Q 75 37 25 42 Q 25 47 75 52 Q 75 57 25 62 Q 25 67 75 72 Q 75 77 50 85" 
                  fill="none" stroke="#F59E0B" strokeWidth="0.5" strokeDasharray="1 1" opacity="0.5"/>
          </svg>

          {/* Nodes */}
          {nodes.map((node, idx) => (
            <div key={idx} className="absolute z-20" style={{ left: `${node.x}%`, top: `${node.y}%`, transform: 'translate(-50%, -50%)' }}>
              {node.type === 'start' && (
                <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
                  <div className="bg-white rounded-full p-3 shadow-xl border-4 border-green-400">
                    <Rocket size={28} className="text-green-500" />
                  </div>
                  <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg mt-2 text-center font-bold">START</div>
                </motion.div>
              )}
              
              {node.type === 'finish' && (
                <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 3 }}>
                  <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-full p-4 shadow-xl border-4 border-white">
                    <Trophy size={36} className="text-white" fill="currentColor" />
                  </div>
                  <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-1 rounded-full text-xs font-bold shadow-lg mt-2 text-center">FINISH</div>
                </motion.div>
              )}
              
              {node.type === 'level' && (
                <motion.button whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.95 }} onClick={() => onLevelSelect(node.level)} className="relative group">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${node.level.color} flex items-center justify-center text-3xl shadow-xl border-4 border-white transition-all group-hover:rotate-12 group-hover:shadow-2xl`}>
                    {node.level.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 bg-yellow-400 rounded-full p-1.5 shadow-lg border-2 border-white animate-pulse">
                    <Star size={14} fill="white" className="text-white" />
                  </div>
                  
                  {/* Label */}
                  <div className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap ${node.side === 'left' ? 'left-full ml-4' : 'right-full mr-4'}`}>
                    <div className="bg-white rounded-2xl px-4 py-2 shadow-lg border-2 border-slate-100">
                      <div className="text-sm font-bold text-slate-700" style={{ fontFamily: 'Fredoka, sans-serif' }}>{node.level.name}</div>
                      <div className="text-[10px] text-slate-400 font-bold">Level {node.level.id} • 10 Soal</div>
                    </div>
                  </div>
                </motion.button>
              )}
            </div>
          ))}

          {/* Decorative Small Rabbits */}
          <div className="absolute top-[18%] left-[8%] opacity-40">
            <RabbitMascot size={60} emotion="idle" />
          </div>
          <div className="absolute top-[38%] right-[6%] opacity-40">
            <RabbitMascot size={50} emotion="happy" />
          </div>
          <div className="absolute top-[58%] left-[7%] opacity-40">
            <RabbitMascot size={55} emotion="idle" />
          </div>
          <div className="absolute bottom-[25%] right-[10%] opacity-40">
            <RabbitMascot size={45} emotion="happy" />
          </div>
        </div>
      </div>
    </div>
  );
};

const GameScreen = ({ config, onFinish, onBack }) => {
  const [queue, setQueue] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(config.mode === 'exam' ? 3600 : null);
  const [mascotEmotion, setMascotEmotion] = useState("happy");
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let pool = config.mode === 'exam' || config.category === 'mix' 
      ? [...QUESTION_BANK] 
      : QUESTION_BANK.filter(q => q.category === config.category);
    const count = config.mode === 'exam' ? 40 : 10;
    while(pool.length < count) pool = [...pool, ...pool];
    setQueue(pool.sort(() => 0.5 - Math.random()).slice(0, count));
  }, [config]);

  useEffect(() => {
    if (config.mode === 'exam' && timeLeft > 0 && !isPaused) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0) finishGame();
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
        setMascotEmotion("happy");
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 }, colors: ['#4ade80', '#f472b6', '#fbbf24'] });
      } else {
        setMascotEmotion("sad");
      }
      setShowFeedback(true);
    } else {
      if (correct) setScore(s => s + 5);
      setTimeout(() => nextQuestion(), 300);
    }
  };

  const nextQuestion = () => {
    if (currentIdx < queue.length - 1) {
      setCurrentIdx(i => i + 1);
      setSelectedOpt(null);
      setShowFeedback(false);
      setMascotEmotion("happy");
      setIsCorrect(null);
    } else {
      finishGame();
    }
  };

  const finishGame = () => {
    onFinish(score, queue.length);
  };

  if (queue.length === 0) return (
    <div className="flex h-full items-center justify-center bg-gradient-to-b from-orange-50 to-white">
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-12 h-12 border-4 border-orange-200 border-t-orange-400 rounded-full" />
    </div>
  );

  const currentQ = queue[currentIdx];
  const progress = ((currentIdx + 1) / queue.length) * 100;

  return (
    <div className="flex flex-col h-full relative overflow-hidden bg-gradient-to-b from-sky-50 to-white">
      {/* Background Ornaments */}
      <Flower className="top-24 left-4 w-8 opacity-40" color="pink" delay={0} />
      <Flower className="bottom-32 right-6 w-6 opacity-40" color="yellow" delay={1} />
      <Cloud className="top-8 right-8 w-24 opacity-30" delay={2} />
      
      <PauseOverlay isPaused={isPaused} onResume={() => setIsPaused(false)} onQuit={onBack} />

      {/* Header */}
      <div className="flex-shrink-0 px-4 py-3 flex items-center gap-3 bg-white/80 backdrop-blur-lg z-20 border-b border-slate-100 shadow-sm">
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="text-slate-400 hover:text-slate-600 p-1">
          <XCircle size={28} strokeWidth={2.5} />
        </motion.button>
        
        <div className="flex-1 flex flex-col gap-1">
          <div className="flex justify-between text-xs font-bold text-slate-500 items-center">
            <span style={{ fontFamily: 'Fredoka, sans-serif' }}>SOAL {currentIdx + 1}/{queue.length}</span>
            {config.mode === 'exam' && (
              <div className="flex items-center gap-2">
                <span className={`flex items-center gap-1 px-2 py-1 rounded-full ${timeLeft < 300 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                  <Clock size={12}/> {Math.floor(timeLeft/60)}:{(timeLeft%60).toString().padStart(2,'0')}
                </span>
                <button onClick={() => setIsPaused(true)} className="bg-slate-100 p-1.5 rounded-lg text-slate-500 hover:bg-slate-200">
                  <Pause size={14} fill="currentColor"/>
                </button>
              </div>
            )}
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <motion.div className="h-full bg-gradient-to-r from-orange-400 to-pink-400 rounded-full" initial={{ width: 0 }} animate={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 relative z-10">
        <div className="flex justify-center my-4">
          <RabbitMascot emotion={mascotEmotion} size={130} />
        </div>

        <div className="text-center mb-6">
          <motion.h2 key={currentIdx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-xl font-bold text-slate-800 leading-relaxed bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-sm border border-slate-100" style={{ fontFamily: 'Fredoka, sans-serif' }}>
            {currentQ.question}
          </motion.h2>
        </div>

        <div className="space-y-3 max-w-lg mx-auto">
          {currentQ.options.map((opt, i) => {
            let stateClass = "bg-white border-2 border-slate-100 text-slate-600 shadow-sm hover:border-orange-200 hover:bg-white";
            if (showFeedback || (config.mode === 'exam' && selectedOpt === i)) {
              if (i === currentQ.correct && showFeedback) stateClass = "bg-green-100 border-2 border-green-400 text-green-700 shadow-md";
              else if (selectedOpt === i && !isCorrect && showFeedback) stateClass = "bg-red-100 border-2 border-red-300 text-red-700 opacity-70";
              else if (config.mode === 'exam' && selectedOpt === i) stateClass = "bg-orange-100 border-2 border-orange-300 text-orange-700";
            }

            return (
              <motion.button key={i} onClick={() => handleAnswer(i)} disabled={showFeedback || isPaused} whileHover={{ scale: 1.02, x: 4 }} whileTap={{ scale: 0.98 }} className={`w-full p-4 rounded-2xl text-left font-semibold text-sm transition-all flex items-center gap-4 ${stateClass}`} style={{ fontFamily: 'Nunito, sans-serif' }}>
                <div className={`min-w-[32px] h-[32px] rounded-xl flex items-center justify-center text-sm font-black border-2 ${showFeedback && i === currentQ.correct ? 'bg-green-500 border-green-500 text-white' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
                  {String.fromCharCode(65 + i)}
                </div>
                <span className="text-base">{opt}</span>
                {showFeedback && i === currentQ.correct && <span className="ml-auto text-xl">✨</span>}
                {showFeedback && selectedOpt === i && !isCorrect && <span className="ml-auto text-xl">😅</span>}
              </motion.button>
            )
          })}
        </div>

        <AnimatePresence>
          {showFeedback && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className={`mt-6 p-5 rounded-3xl max-w-lg mx-auto shadow-xl border-2 ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${isCorrect ? 'bg-green-400' : 'bg-orange-400'}`}>
                  {isCorrect ? '🎉' : '💡'}
                </div>
                <span className={`font-black text-lg ${isCorrect ? 'text-green-600' : 'text-orange-600'}`} style={{ fontFamily: 'Fredoka, sans-serif' }}>
                  {isCorrect ? 'Jawaban Benar!' : 'Belum Tepat'}
                </span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-4" style={{ fontFamily: 'Nunito, sans-serif' }}>
                <span className="font-bold text-slate-700">Penjelasan:</span> {currentQ.explanation}
              </p>
              <JuicyButton onClick={nextQuestion} className="w-full !py-3" colorClass={isCorrect ? "bg-green-400" : "bg-orange-400"} shadowClass={isCorrect ? "border-b-4 border-green-600" : "border-b-4 border-orange-600"}>
                {currentIdx < queue.length - 1 ? 'Lanjut' : 'Lihat Hasil'} <ArrowRight size={18} className="inline ml-2" />
              </JuicyButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const ResultScreen = ({ score, totalQ, onHome }) => {
  const maxScore = totalQ * (totalQ === 40 ? 5 : 10);
  const percentage = Math.round((score / maxScore) * 100);
  const isPass = percentage >= 60;
  
  useEffect(() => {
    if (isPass) {
      confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 }, colors: ['#4ade80', '#f472b6', '#fbbf24', '#60a5fa'] });
    }
  }, [isPass]);

  return (
    <div className="h-full w-full relative overflow-hidden bg-gradient-to-b from-sky-200 via-pink-50 to-orange-50">
      {/* Ornaments */}
      <Flower className="top-20 left-8 w-10" color="pink" delay={0} />
      <Flower className="top-32 right-12 w-8" color="yellow" delay={1} />
      <Flower className="bottom-40 left-12 w-6" color="purple" delay={0.5} />
      <Cloud className="top-10 right-8 w-32" delay={0} />
      <Cloud className="bottom-20 left-6 w-28" delay={2} />
      <Butterfly className="top-1/3 left-[15%] w-6" color="#F472B6" />
      
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-6 py-8">
        <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200 }} className="mb-4">
          <RabbitMascot size={180} emotion={isPass ? "happy" : "sad"} />
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-center mb-6">
          <h2 className="text-3xl font-bold text-slate-800 mb-2" style={{ fontFamily: 'Fredoka, sans-serif' }}>
            {isPass ? "KEREN BANGET! 🎊" : "JANGAN NYERAH! 💪"}
          </h2>
          <p className="text-slate-500 font-medium">
            {isPass ? "Kelinci kecil bangga padamu!" : "Coba lagi yuk, pasti bisa!"}
          </p>
        </motion.div>

        <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ delay: 0.5, type: "spring" }} className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-300 to-pink-300 blur-2xl opacity-40 rounded-full scale-150 animate-pulse"></div>
          <div className="relative bg-white rounded-3xl p-6 shadow-xl border-4 border-orange-100">
            <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-500" style={{ fontFamily: 'Fredoka, sans-serif' }}>{score}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Total XP</div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="grid grid-cols-3 gap-3 w-full max-w-xs mb-8">
          <div className="bg-white/80 backdrop-blur p-3 rounded-2xl border border-white shadow-lg text-center">
            <div className="text-lg font-bold text-slate-700">{totalQ}</div>
            <div className="text-[10px] text-slate-400 font-bold">SOAL</div>
          </div>
          <div className="bg-white/80 backdrop-blur p-3 rounded-2xl border border-white shadow-lg text-center">
            <div className="text-lg font-bold text-green-500">{percentage}%</div>
            <div className="text-[10px] text-slate-400 font-bold">AKURASI</div>
          </div>
          <div className="bg-white/80 backdrop-blur p-3 rounded-2xl border border-white shadow-lg text-center">
            <div className="text-lg font-bold text-yellow-500">+{score}</div>
            <div className="text-[10px] text-slate-400 font-bold">XP</div>
          </div>
        </motion.div>

        <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9 }} className="w-full max-w-xs">
          <JuicyButton onClick={onHome} className="w-full text-lg" colorClass="bg-gradient-to-r from-slate-600 to-slate-700" shadowClass="border-b-4 border-slate-800" icon={Heart}>
            Kembali ke Menu
          </JuicyButton>
        </motion.div>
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
    <div className="h-screen w-screen overflow-hidden font-sans bg-slate-100">
      <ConfirmationModal isOpen={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={handleConfirmStart} mode={confirmConfig?.mode} />
      
      <AnimatePresence mode="wait">
        {screen === 'home' && (
          <motion.div key="home" className="h-full w-full" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <HomeScreen userStats={userStats} onStart={handleStartRequest} />
          </motion.div>
        )}
        {screen === 'map' && (
          <motion.div key="map" className="h-full w-full" initial={{opacity:0, x:300}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-300}}>
            <MapScreen onBack={() => setScreen('home')} onLevelSelect={(level) => handleStartRequest('practice', level)} />
          </motion.div>
        )}
        {screen === 'game' && (
          <motion.div key="game" className="h-full w-full" initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:1.1}}>
            <GameScreen config={gameConfig} onBack={() => setScreen('home')} onFinish={handleFinishGame} />
          </motion.div>
        )}
        {screen === 'result' && (
          <motion.div key="result" className="h-full w-full" initial={{opacity:0, y:100}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-100}}>
            <ResultScreen score={lastResult.score} totalQ={lastResult.total} onHome={() => setScreen('home')} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;