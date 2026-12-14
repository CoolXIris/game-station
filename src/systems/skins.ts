import type { GameSkin, PlayableGameId, SkinRarity } from '../types/gameStation';

export const GAME_LABELS: Record<PlayableGameId, string> = {
  sudoku: 'Sudoku Master',
  minesweeper: 'Minesweeper Cyber',
  nonogram: 'Nonogram Pixel',
  'typing-shooter': 'TypeBlaster Cyber',
};

export const DEFAULT_SKIN_BY_GAME: Record<PlayableGameId, string> = {
  sudoku: 'minimal-studio',
  minesweeper: 'mine-radar',
  nonogram: 'nono-studio',
  'typing-shooter': 'type-interceptor',
};

export const RARITY_META: Record<
  SkinRarity,
  { label: string; color: string; badgeBg: string; borderGlow: string; rank: number }
> = {
  dasar: {
    label: 'Dasar',
    color: '#94a3b8',
    badgeBg: 'rgba(148, 163, 184, 0.14)',
    borderGlow: 'rgba(148, 163, 184, 0.25)',
    rank: 0,
  },
  biasa: {
    label: 'Biasa',
    color: '#38bdf8',
    badgeBg: 'rgba(56, 189, 248, 0.14)',
    borderGlow: 'rgba(56, 189, 248, 0.35)',
    rank: 1,
  },
  langka: {
    label: 'Langka',
    color: '#34d399',
    badgeBg: 'rgba(52, 211, 153, 0.14)',
    borderGlow: 'rgba(52, 211, 153, 0.45)',
    rank: 2,
  },
  epik: {
    label: 'Epik',
    color: '#c084fc',
    badgeBg: 'rgba(192, 132, 252, 0.16)',
    borderGlow: 'rgba(192, 132, 252, 0.55)',
    rank: 3,
  },
  legendaris: {
    label: 'Legendaris',
    color: '#fbbf24',
    badgeBg: 'rgba(251, 191, 36, 0.16)',
    borderGlow: 'rgba(251, 191, 36, 0.65)',
    rank: 4,
  },
  mitos: {
    label: 'Mitos',
    color: '#f43f5e',
    badgeBg: 'rgba(244, 63, 94, 0.18)',
    borderGlow: 'rgba(244, 63, 94, 0.78)',
    rank: 5,
  },
};

export const GAME_SKINS: GameSkin[] = [
  // ========================
  // SUDOKU SKINS
  // ========================
  {
    id: 'minimal-studio',
    gameId: 'sudoku',
    name: 'Studio Minimalis',
    description: 'Desain gelap modern yang bersih dan nyaman untuk fokus jangka panjang.',
    rarity: 'dasar',
    effectType: 'minimal',
    effectLabel: 'Efek Standar — Sorotan sel bersih',
    previewColors: ['#0f172a', '#6366f1', '#1e293b'],
    achievementId: null,
  },
  {
    id: 'classic-ivory',
    gameId: 'sudoku',
    name: 'Kertas Klasik',
    description: 'Nuansa kertas gading hangat layaknya buku teka-teki klasik dengan tinta tajam.',
    rarity: 'biasa',
    effectType: 'paper-warmth',
    effectLabel: 'Efek Kertas Hangat — Tekstur taktil & bayangan lembut',
    previewColors: ['#f5f0e6', '#b45309', '#fffdf8'],
    achievementId: 'first-easy-win',
  },
  {
    id: 'emerald-zen',
    gameId: 'sudoku',
    name: 'Hutan Zamrud',
    description: 'Papan bernuansa alam zamrud yang menenangkan dengan napas gradasi lembut.',
    rarity: 'langka',
    effectType: 'emerald-breeze',
    effectLabel: 'Efek Napas Zamrud — Gradasi bernapas & aura daun saat hover',
    previewColors: ['#052e26', '#10b981', '#0b3d33'],
    achievementId: 'easy-veteran',
  },
  {
    id: 'sunset-vapor',
    gameId: 'sudoku',
    name: 'Awan Senja',
    description: 'Gradasi langit senja keemasan dan ungu lembut dengan kilau cakrawala.',
    rarity: 'langka',
    effectType: 'sunset-aura',
    effectLabel: 'Efek Kilau Senja — Pendar cakrawala & animasi pilihan hangat',
    previewColors: ['#2b103b', '#fb7185', '#3c184c'],
    achievementId: 'speed-runner',
  },
  {
    id: 'cyber-neon',
    gameId: 'sudoku',
    name: 'Neon Cyber',
    description: 'Grid futuristik dengan garis neon cyan-magenta yang berdenyut elektrik.',
    rarity: 'epik',
    effectType: 'cyber-neon',
    effectLabel: 'Efek Neon Elektrik — Denyut neon, garis scanline & kilat baris',
    previewColors: ['#070b1a', '#06b6d4', '#111936'],
    achievementId: 'medium-master-10',
  },
  {
    id: 'abyssal-tide',
    gameId: 'sudoku',
    name: 'Samudra Dalam',
    description: 'Kedalaman laut bioluminesen dengan partikel gelembung cahaya yang mengambang.',
    rarity: 'epik',
    effectType: 'abyssal-tide',
    effectLabel: 'Efek Bioluminesen — Partikel laut & riak air bercahaya',
    previewColors: ['#031525', '#38bdf8', '#082540'],
    achievementId: 'hard-conqueror-5',
  },
  {
    id: 'royal-gilded',
    gameId: 'sudoku',
    name: 'Emas Kerajaan',
    description: 'Bingkai marmer hitam berhias ukiran emas metalik yang berkilau mewah.',
    rarity: 'epik',
    effectType: 'royal-gilded',
    effectLabel: 'Efek Kilau Emas — Sapuan cahaya foil emas & percikan kemenangan',
    previewColors: ['#18120c', '#eab308', '#261c12'],
    achievementId: 'flawless-hard',
  },
  {
    id: 'aurora-prism',
    gameId: 'sudoku',
    name: 'Aurora Borealis',
    description: 'Cahaya kutub multi-warna yang menari di sekeliling papan kristal prismatik.',
    rarity: 'legendaris',
    effectType: 'aurora-prism',
    effectLabel: 'Efek Aurora Prismatik — Gelombang cahaya kutub & refraksi kristal',
    previewColors: ['#091326', '#2dd4bf', '#13203d'],
    achievementId: 'expert-conqueror-5',
  },
  {
    id: 'obsidian-ember',
    gameId: 'sudoku',
    name: 'Obsidian Bara',
    description: 'Kaca vulkanik gelap dengan bara api hidup dan percikan api saat mengisi angka.',
    rarity: 'legendaris',
    effectType: 'obsidian-ember',
    effectLabel: 'Efek Bara Vulkanik — Partikel bara api naik & aura panas menyala',
    previewColors: ['#1a0906', '#f97316', '#29100b'],
    achievementId: 'no-hint-expert',
  },
  {
    id: 'nebula-cosmos',
    gameId: 'sudoku',
    name: 'Galaksi Nebula',
    description: 'Papan kosmik di tengah hamparan bintang animasi dan awan nebula ungu-biru.',
    rarity: 'legendaris',
    effectType: 'nebula-cosmos',
    effectLabel: 'Efek Kanvas Bintang — Medan bintang hidup & ledakan debu bintang',
    previewColors: ['#08061c', '#a855f7', '#130e36'],
    achievementId: 'master-first-win',
  },
  {
    id: 'quantum-holo',
    gameId: 'sudoku',
    name: 'Hologram Kuantum',
    description: 'Skin puncak mitos dengan bingkai holografik spektrum penuh, cincin energi, dan partikel kuantum.',
    rarity: 'mitos',
    effectType: 'quantum-holo',
    effectLabel: 'Efek Holografik Mitos — Spektrum prismatik berputar, partikel & gelombang kejut',
    previewColors: ['#0b0918', '#f43f5e', '#1a1333'],
    achievementId: 'master-legend-10',
  },

  // ========================
  // MINESWEEPER SKINS
  // ========================
  {
    id: 'mine-radar',
    gameId: 'minesweeper',
    name: 'Radar Cyber',
    description: 'Tampilan radar taktis standar berwarna biru-emerald untuk deteksi ranjau cepat.',
    rarity: 'dasar',
    effectType: 'mine-radar',
    effectLabel: 'Efek Standar — Bingkai radar cyan & ubin metalik gelap',
    previewColors: ['#05131f', '#10b981', '#16243d'],
    achievementId: null,
  },
  {
    id: 'matrix-circuit',
    gameId: 'minesweeper',
    name: 'Sirkuit Matrix',
    description: 'Papan hijau digital ala terminal peretas dengan kilatan jalur sirkuit aktif.',
    rarity: 'langka',
    effectType: 'matrix-circuit',
    effectLabel: 'Efek Terminal Matrix — Garis data hijau & sorotan fosfor neon',
    previewColors: ['#03140b', '#22c55e', '#072414'],
    achievementId: 'minesweeper-3-wins',
  },
  {
    id: 'mine-gold-bunker',
    gameId: 'minesweeper',
    name: 'Bunker Emas',
    description: 'Lapisan baja titanium hitam berpadu aksen emas militer dengan kilau metalik.',
    rarity: 'epik',
    effectType: 'mine-gold-bunker',
    effectLabel: 'Efek Lapis Baja Emas — Sapuan kilau foil & ubin titanium',
    previewColors: ['#18120c', '#eab308', '#2a2013'],
    achievementId: 'minesweeper-operasional-win',
  },
  {
    id: 'plasma-core',
    gameId: 'minesweeper',
    name: 'Reaktor Plasma',
    description: 'Energi plasma biru-ungu bertegangan tinggi dari pusat pertahanan cyber elit.',
    rarity: 'legendaris',
    effectType: 'plasma-core',
    effectLabel: 'Efek Reaktor Plasma — Bingkai energi berputar & pendar listrik biru-violet',
    previewColors: ['#070b24', '#38bdf8', '#101842'],
    achievementId: 'minesweeper-elite-win',
  },

  // ========================
  // NONOGRAM SKINS
  // ========================
  {
    id: 'nono-studio',
    gameId: 'nonogram',
    name: 'Studio Piksel',
    description: 'Kanvas gelap modern dengan sorotan warna piksel yang jernih dan seimbang.',
    rarity: 'dasar',
    effectType: 'nono-studio',
    effectLabel: 'Efek Standar — Kanvas piksel gelap bersih',
    previewColors: ['#070b14', '#ec4899', '#1e293b'],
    achievementId: null,
  },
  {
    id: 'nono-blueprint',
    gameId: 'nonogram',
    name: 'Cetak Biru Arsitek',
    description: 'Kertas teknik biru teknik klasik dengan garis kisi presisi dan piksel putih bercahaya.',
    rarity: 'langka',
    effectType: 'nono-blueprint',
    effectLabel: 'Efek Blueprint — Kisi teknis biru & sorotan piksel bersinar',
    previewColors: ['#061d3b', '#38bdf8', '#0d2e59'],
    achievementId: 'nonogram-2-puzzles',
  },
  {
    id: 'retro-pixel',
    gameId: 'nonogram',
    name: 'Retro Arcade 8-Bit',
    description: 'Gaya konsol piksel klasik dengan kontras tajam dan kilau arcade magenta-cyan.',
    rarity: 'epik',
    effectType: 'retro-pixel',
    effectLabel: 'Efek Piksel Retro — Bingkai CRT scanline & warna neon kontras',
    previewColors: ['#140a26', '#f472b6', '#1f103a'],
    achievementId: 'nonogram-5-puzzles',
  },
  {
    id: 'nono-holo-prism',
    gameId: 'nonogram',
    name: 'Kanvas Hologram',
    description: 'Bingkai prismatik berputar dengan efek piksel bercahaya spektrum penuh.',
    rarity: 'legendaris',
    effectType: 'nono-holo-prism',
    effectLabel: 'Efek Kanvas Hologram — Bingkai spektrum berputar & aura kristal piksel',
    previewColors: ['#0e0820', '#2dd4bf', '#1d123b'],
    achievementId: 'nonogram-10x10-master',
  },

  // ========================
  // TYPEBLASTER SKINS
  // ========================
  {
    id: 'type-interceptor',
    gameId: 'typing-shooter',
    name: 'Interceptor Biru',
    description: 'Pesawat tempur standar dengan laser plasma cyan dan medan bintang tenang.',
    rarity: 'dasar',
    effectType: 'type-interceptor',
    effectLabel: 'Efek Standar — Pesawat Interceptor & laser plasma cyan',
    previewColors: ['#050b1a', '#38bdf8', '#0ea5e9'],
    achievementId: null,
  },
  {
    id: 'type-emerald-wing',
    gameId: 'typing-shooter',
    name: 'Valkyrie Zamrud',
    description: 'Sayap ganda aerodinamis dengan tembakan pulse hijau elektrik dan jejak ion.',
    rarity: 'langka',
    effectType: 'type-emerald-wing',
    effectLabel: 'Efek Pulse Zamrud — Tembakan ion hijau & ledakan partikel zamrud',
    previewColors: ['#041a14', '#34d399', '#10b981'],
    achievementId: 'typing-first-win',
  },
  {
    id: 'type-solar-phoenix',
    gameId: 'typing-shooter',
    name: 'Phoenix Bara Surya',
    description: 'Pesawat tempur api surya dengan sinar laser keemasan dan percikan bara api.',
    rarity: 'epik',
    effectType: 'type-solar-phoenix',
    effectLabel: 'Efek Api Surya — Laser emas-jingga ganda & badai percikan api',
    previewColors: ['#1f0b05', '#f97316', '#fbbf24'],
    achievementId: 'typing-pilot-win',
  },
  {
    id: 'type-void-phantom',
    gameId: 'typing-shooter',
    name: 'Phantom Kuantum',
    description: 'Pesawat siluman mitos dengan laser prismatik pelangi, warp bintang, dan gelombang kejut.',
    rarity: 'legendaris',
    effectType: 'type-void-phantom',
    effectLabel: 'Efek Kuantum Warp — Laser spektrum prismatik, cincin energi & bintang warp',
    previewColors: ['#0c0621', '#c084fc', '#f43f5e'],
    achievementId: 'typing-ace-win',
  },
];

export const BOARD_SKINS = GAME_SKINS;

export function getSkinById(id: string): GameSkin {
  return GAME_SKINS.find((skin) => skin.id === id) ?? GAME_SKINS[0];
}

export function getSkinsForGame(gameId: PlayableGameId): GameSkin[] {
  return GAME_SKINS.filter((skin) => skin.gameId === gameId);
}

export function getDefaultSkinForGame(gameId: PlayableGameId): GameSkin {
  return getSkinById(DEFAULT_SKIN_BY_GAME[gameId]);
}
