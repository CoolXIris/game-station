import type { GameHubEntry } from '../types/gameStation';

export const GAME_HUB_ENTRIES: GameHubEntry[] = [
  {
    id: 'sudoku',
    title: 'Sudoku Master',
    tagline: 'Logika Angka 9×9 • 5 Tingkat Kesulitan',
    description:
      'Taklukkan papan Sudoku dari level Mudah hingga Master secara bertahap, selesaikan tantangan achievement, dan buka tema papan khusus Sudoku.',
    status: 'playable',
    badge: 'Tersedia Sekarang',
    accentGradient: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
  },
  {
    id: '2048',
    title: '2048 Prism',
    tagline: 'Gabungkan Angka • Strategi Tanpa Batas',
    description:
      'Geser ubin dan gabungkan kelipatan dua hingga mencapai blok 2048 atau lebih tinggi dengan efek kombinasi.',
    status: 'coming-soon',
    badge: 'Segera Hadir',
    accentGradient: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper Cyber',
    tagline: 'Deteksi Ranjau • 3 Tingkat Sektor',
    description:
      'Buka petak aman dengan petunjuk angka, tandai seluruh ranjau tersembunyi, dan taklukkan sektor Pemula hingga Elit.',
    status: 'playable',
    badge: 'Tersedia Sekarang',
    accentGradient: 'linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)',
  },
  {
    id: 'nonogram',
    title: 'Nonogram Pixel',
    tagline: 'Teka-teki Gambar • 5×5, 8×8, 10×10',
    description:
      'Gunakan petunjuk angka di tepi grid untuk mengungkap karya seni piksel tersembunyi atau tantang pola acak tanpa batas.',
    status: 'playable',
    badge: 'Tersedia Sekarang',
    accentGradient: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
  },
  {
    id: 'typing-shooter',
    title: 'TypeBlaster Cyber',
    tagline: 'Shooter Typing • Kata Bahasa Indonesia & Inggris',
    description:
      'Ketik kata pada kapal musuh untuk menembakkan laser, bertahan dari gelombang serangan, dan buka skin pesawat khusus TypeBlaster.',
    status: 'playable',
    badge: 'Terbaru',
    accentGradient: 'linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%)',
  },
];
