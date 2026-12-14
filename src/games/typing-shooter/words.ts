import type { TypingLanguage } from '../../types/gameStation';

export const INDONESIAN_WORDS = {
  short: [
    'api', 'awan', 'baja', 'batu', 'biru', 'bola', 'buku', 'bumi', 'cahaya', 'cepat',
    'daya', 'debu', 'emas', 'fajar', 'gema', 'gerak', 'hujan', 'ilmu', 'inti', 'jarak',
    'jejak', 'jiwa', 'kaca', 'karya', 'kilat', 'kota', 'kuat', 'kunci', 'langit', 'laut',
    'layar', 'logam', 'maju', 'malam', 'mata', 'medan', 'mega', 'nada', 'naga', 'nyala',
    'ombak', 'padat', 'panah', 'pantai', 'pasir', 'peluru', 'perak', 'petir', 'pintu', 'pusat',
    'radar', 'rahasia', 'rantai', 'roket', 'ruang', 'sains', 'sinar', 'suara', 'surya', 'tajam',
    'tenaga', 'teras', 'tiang', 'tirai', 'udara', 'ujung', 'waktu', 'warna', 'zaman',
  ],
  medium: [
    'angkasa', 'antariksa', 'armada', 'bintang', 'cakrawala', 'dinamis', 'efisien', 'ekspresi',
    'elektro', 'energi', 'galaksi', 'gelombang', 'gravitasi', 'harapan', 'harmoni', 'identik',
    'impuls', 'inovasi', 'jaringan', 'kapsul', 'kecepatan', 'kekuatan', 'komet', 'kompas',
    'koordinat', 'kristal', 'kuantum', 'laksamana', 'lintasan', 'magnetik', 'manuver', 'matahari',
    'mekanik', 'meteorit', 'misi', 'navigasi', 'nebula', 'neutron', 'orbit', 'otomatis',
    'pahlawan', 'pancaran', 'partikel', 'pelindung', 'perisai', 'pesawat', 'planet', 'plasma',
    'portal', 'program', 'proyektil', 'pulsar', 'reaktor', 'rekaman', 'relativ', 'resonansi',
    'samudra', 'satelit', 'segitiga', 'semesta', 'senjata', 'sinyal', 'sirkuit', 'spektrum',
    'strategi', 'struktur', 'taktik', 'teknologi', 'terbang', 'transisi', 'turbin', 'vektor',
  ],
  long: [
    'akselerasi', 'algoritma', 'astronomi', 'atmosfer', 'bioluminesen', 'dekripsi',
    'diferensial', 'eksplorasi', 'elektromagnet', 'enkripsi', 'frekuensi', 'geometri',
    'holografik', 'inframerah', 'integrasi', 'intelijen', 'interaksi', 'kalibrasi',
    'katalisator', 'keseimbangan', 'ketahanan', 'kinetika', 'komunikasi', 'konfigurasi',
    'konstelasi', 'konstruksi', 'koordinasi', 'kreativitas', 'magnetosfer', 'metamorphosis',
    'mikroprosesor', 'observatorium', 'optimalisasi', 'penerbangan', 'pengamatan',
    'percepatan', 'pertahanan', 'probabilitas', 'propaganda', 'radiasi', 'regenerasi',
    'revolusi', 'sinkronisasi', 'sistemik', 'spektrometer', 'stabilitas', 'supernova',
    'telemetri', 'telekomunikasi', 'termodinamika', 'transformasi', 'transmisi', 'ultraviolet',
  ],
} as const;

export const ENGLISH_WORDS = {
  short: [
    'aim', 'arc', 'beam', 'blast', 'bolt', 'byte', 'chip', 'code', 'core', 'cyber',
    'dark', 'dash', 'data', 'dawn', 'echo', 'edge', 'fire', 'flux', 'fuse', 'gate',
    'glow', 'grid', 'halo', 'heat', 'hero', 'hull', 'ion', 'jet', 'jump', 'key',
    'laser', 'launch', 'link', 'lock', 'loop', 'mars', 'mesh', 'mint', 'mode', 'moon',
    'neon', 'node', 'nova', 'orb', 'orbit', 'peak', 'ping', 'pixel', 'port', 'pulse',
    'quad', 'raid', 'ray', 'ring', 'risk', 'rock', 'rush', 'scan', 'ship', 'shot',
    'sky', 'spark', 'spin', 'star', 'sync', 'tech', 'tide', 'time', 'void', 'volt',
    'warp', 'wave', 'wing', 'wire', 'zero', 'zone',
  ],
  medium: [
    'adapter', 'advance', 'airlock', 'alchemy', 'android', 'anomaly', 'asteroid', 'aurora',
    'beacon', 'blaster', 'booster', 'capture', 'channel', 'charger', 'circuit', 'cluster',
    'comet', 'command', 'compile', 'compute', 'console', 'control', 'cosmos', 'counter',
    'crawler', 'crystal', 'cyborg', 'defense', 'destiny', 'digital', 'dynamic', 'eclipse',
    'element', 'emerald', 'emitter', 'encoder', 'engine', 'entropy', 'fighter', 'firewall',
    'forward', 'foundry', 'fusion', 'galaxy', 'gateway', 'gravity', 'horizon', 'ignite',
    'impulse', 'inertia', 'kinetic', 'lantern', 'network', 'neutron', 'optical', 'outpost',
    'overdrive', 'paradox', 'particle', 'phantom', 'photon', 'pioneer', 'planet', 'plasma',
    'portal', 'protocol', 'quantum', 'reactor', 'scanner', 'sentinel', 'shield', 'shuttle',
    'signal', 'station', 'stealth', 'stellar', 'striker', 'surface', 'thruster', 'turbine',
    'vector', 'velocity', 'vortex', 'warship',
  ],
  long: [
    'accelerate', 'algorithm', 'alignment', 'antimatter', 'astronomy', 'atmosphere',
    'automation', 'blackhole', 'calibration', 'chronology', 'collision', 'commanding',
    'compressed', 'constellation', 'coordinates', 'cybernetic', 'decryption', 'deflection',
    'dimension', 'electromagnetic', 'encryption', 'equilibrium', 'exploration', 'frequency',
    'generation', 'gravitational', 'hyperspace', 'illumination', 'innovation', 'integration',
    'interceptor', 'interstellar', 'ionosphere', 'luminosity', 'magnetosphere',
    'navigation', 'observation', 'oscillation', 'overclocked', 'penetration', 'projection',
    'propulsion', 'radiation', 'singularity', 'spacecraft', 'spectrometer', 'stabilizer',
    'stratosphere', 'supernova', 'synchrony', 'telemetry', 'trajectory', 'transmission',
    'turbulence', 'ultraviolet', 'wavelength',
  ],
} as const;

export type WordTier = 'short' | 'medium' | 'long';

export function pickWord(
  language: TypingLanguage,
  tier: WordTier,
  avoidFirstLetters: Set<string>
): string {
  const poolId = INDONESIAN_WORDS[tier];
  const poolEn = ENGLISH_WORDS[tier];

  let pool: readonly string[];
  if (language === 'id') {
    pool = poolId;
  } else if (language === 'en') {
    pool = poolEn;
  } else {
    pool = Math.random() < 0.5 ? poolId : poolEn;
  }

  const nonColliding = pool.filter((w) => !avoidFirstLetters.has(w[0].toLowerCase()));
  const candidates = nonColliding.length > 0 ? nonColliding : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
