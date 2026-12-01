'use strict';

/**
 * Integrasi dengan LingoGo (Tourism Language Assistance, kelompok mitra, https://lingogo.stei.site).
 *
 * Kita MEMANGGIL API mereka (server ke server) dengan header X-API-Key (key dari LingoGo,
 * disimpan di .env sebagai TOURISM_API_KEY). Yang diambil hanya data kota, bahasa daerah, dan
 * frasa; tidak ada data pengguna kita yang dikirim ke LingoGo.
 *
 * Fitur "Sapa Nusantara": setiap bab sejarah dikaitkan dengan satu kota tempat peristiwanya
 * terjadi, lalu ditampilkan bahasa daerah dan frasa sapaan dari kota itu.
 *
 * Sama seperti Edvanta: hasil di-cache, dan kegagalan LingoGo TIDAK pernah membuat dashboard error.
 */

const SOURCE = { name: 'LingoGo', url: 'https://lingogo.stei.site' };

/**
 * Kota bersejarah per bab (kunci = slug bab). `q` dipakai untuk GET /cities?q=, jadi cukup nama
 * kota/kabupaten; hasil pertama yang diambil. Bab baru tanpa entri memakai DEFAULT_PLACE.
 */
const CHAPTER_PLACES = {
  'kutai-dan-tarumanegara': { q: 'Kutai Kartanegara', reason: 'Prasasti Yupa Kerajaan Kutai ditemukan di Muara Kaman, Kutai Kartanegara.' },
  sriwijaya: { q: 'Palembang', reason: 'Palembang diyakini sebagai pusat Kerajaan Sriwijaya.' },
  'mataram-kuno': { q: 'Magelang', reason: 'Candi Borobudur peninggalan Mataram Kuno berdiri di Magelang.' },
  'kediri-dan-singhasari': { q: 'Kediri', reason: 'Kediri adalah pusat Kerajaan Kediri (Panjalu).' },
  majapahit: { q: 'Mojokerto', reason: 'Situs Trowulan, bekas ibu kota Majapahit, ada di Mojokerto.' },
  'samudra-pasai': { q: 'Aceh Utara', reason: 'Bekas Kerajaan Samudra Pasai terletak di Aceh Utara.' },
  demak: { q: 'Demak', reason: 'Demak adalah pusat Kesultanan Demak dan Masjid Agung Demak.' },
  'kesultanan-aceh': { q: 'Banda Aceh', reason: 'Banda Aceh adalah ibu kota Kesultanan Aceh Darussalam.' },
  'ternate-tidore-gowa-tallo': { q: 'Makassar', reason: 'Makassar adalah pusat Kerajaan Gowa-Tallo.' },
  'mataram-islam': { q: 'Yogyakarta', reason: 'Yogyakarta lahir dari pecahan Mataram Islam (Perjanjian Giyanti).' },
  voc: { q: 'Jakarta Utara', reason: 'Batavia, markas besar VOC, berpusat di kawasan Jakarta Utara.' },
  'perlawanan-terhadap-kolonial': { q: 'Ambon', reason: 'Kapitan Pattimura memimpin perlawanan rakyat Maluku di Ambon.' },
  'tanam-paksa': { q: 'Lebak', reason: 'Novel Max Havelaar mengisahkan penderitaan rakyat Lebak.' },
  'politik-etis-dan-kebangkitan-nasional': { q: 'Jakarta Pusat', reason: 'Budi Utomo didirikan di STOVIA, Jakarta Pusat.' },
  'organisasi-pergerakan-nasional': { q: 'Surakarta', reason: 'Sarekat Dagang Islam lahir di Surakarta (Solo).' },
  'pendudukan-jepang': { q: 'Subang', reason: 'Belanda menyerah kepada Jepang di Kalijati, Subang.' },
  'bpupki-dan-ppki': { q: 'Jakarta Pusat', reason: 'Sidang BPUPKI digelar di Gedung Chuo Sangi In, Jakarta Pusat.' },
  'proklamasi-kemerdekaan': { q: 'Karawang', reason: 'Peristiwa Rengasdengklok terjadi di Karawang.' },
  'pertempuran-mempertahankan-kemerdekaan': { q: 'Surabaya', reason: 'Pertempuran 10 November 1945 berkobar di Surabaya.' },
  'diplomasi-dan-agresi-militer': { q: 'Yogyakarta', reason: 'Yogyakarta menjadi ibu kota RI dan lokasi Serangan Umum 1 Maret.' },
  'demokrasi-liberal': { q: 'Bandung', reason: 'Konferensi Asia Afrika 1955 diselenggarakan di Bandung.' },
  'demokrasi-terpimpin': { q: 'Jayapura', reason: 'Trikora memperjuangkan Irian Barat, kini Papua dengan ibu kota Jayapura.' },
  'g30s-1965': { q: 'Jakarta Timur', reason: 'Lubang Buaya berada di Jakarta Timur.' },
  'politik-orde-baru': { q: 'Jakarta Pusat', reason: 'Pusat pemerintahan Orde Baru berada di Jakarta.' },
  'pembangunan-ekonomi-orde-baru': { q: 'Jakarta Pusat', reason: 'Repelita dirancang dan dijalankan dari Jakarta.' },
  'reformasi-1998': { q: 'Jakarta Barat', reason: 'Tragedi Trisakti 1998 terjadi di Jakarta Barat.' },
  'demokratisasi-masa-reformasi': { q: 'Banda Aceh', reason: 'Perdamaian Helsinki 2005 mengakhiri konflik di Aceh.' },
};
const DEFAULT_PLACE = { q: 'Yogyakarta', reason: 'Yogyakarta adalah kota pelajar dan saksi banyak peristiwa sejarah.' };

const placeForChapter = (chapter) => CHAPTER_PLACES[chapter?.slug] || DEFAULT_PLACE;

// ---- Normalisasi respons LingoGo -> bentuk API kita (camelCase, hanya field yang dipakai) ----

const toLanguage = (l) =>
  l && {
    code: l.code,
    name: l.name,
    nativeName: l.native_name || l.name,
    isApproximate: Boolean(l.is_approximate),
    phraseCount: Number.isInteger(l.phrase_count) ? l.phrase_count : null,
  };

const toCity = (c) =>
  c && {
    code: String(c.code),
    name: c.name,
    type: c.type || null,
    province: c.province?.name || null,
    languages: Array.isArray(c.languages) ? c.languages.map(toLanguage) : [],
  };

const toPhrase = (p) => ({
  key: p.key,
  text: p.text,
  pronunciation: p.pronunciation?.guide || null,
  meaning: p.meaning?.text || null,
});

const toCategory = (c) => ({
  code: c.code,
  name: c.name,
  phrases: Array.isArray(c.phrases) ? c.phrases.map(toPhrase) : [],
});

const toPhrasebook = (b) => ({
  city: toCity(b.city),
  language: toLanguage(b.language),
  availableLanguages: Array.isArray(b.available_languages) ? b.available_languages.map(toLanguage) : [],
  categories: Array.isArray(b.categories) ? b.categories.map(toCategory).filter((c) => c.phrases.length) : [],
});

/** Kategori sapaan (salam/greeting) bila ada, kalau tidak kategori pertama. */
function pickGreetings(categories, limit) {
  const greet = categories.find((c) => /greet|salam|sapa/i.test(`${c.code} ${c.name}`)) || categories[0];
  return greet ? { category: greet.name, phrases: greet.phrases.slice(0, limit) } : { category: null, phrases: [] };
}

class LingogoNotFound extends Error {}

function createLingogoClient({ baseUrl, apiKey, timeoutMs, fetch: fetchImpl = globalThis.fetch }) {
  const configured = Boolean(baseUrl && apiKey);
  const root = (baseUrl || '').replace(/\/+$/, '');

  /** GET ke LingoGo. 404 -> LingogoNotFound; jaringan/HTTP lain -> Error (ditangani service). */
  async function get(path, params = {}) {
    const qs = new URLSearchParams({ ui: 'id', ...params });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(`${root}${path}?${qs}`, {
        headers: { 'X-API-Key': apiKey, Accept: 'application/json' },
        signal: controller.signal,
      });
      if (res.status === 404) throw new LingogoNotFound(`LingoGo 404 ${path}`);
      if (!res.ok) throw new Error(`LingoGo HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    configured,
    searchCities: async (q, limit = 10) => {
      try {
        const body = await get('/cities', { q, limit: String(limit) });
        return Array.isArray(body?.items) ? body.items.map(toCity) : [];
      } catch (err) {
        if (err instanceof LingogoNotFound) return []; // LingoGo: "kota tidak ada di database" = 404
        throw err;
      }
    },
    cityPhrasebook: async (code, lang) => {
      const body = await get(`/cities/${encodeURIComponent(code)}/phrasebook`, { pron: 'id', ...(lang ? { lang } : {}) });
      return toPhrasebook(body || {});
    },
  };
}

function createLingogoService(client, { cacheMinutes = 360, now = () => Date.now(), logger = console } = {}) {
  const cache = new Map(); // key -> { at, value }
  const TTL = cacheMinutes * 60 * 1000;

  /** Ambil dari cache atau LingoGo. Gagal -> cache lama bila ada, kalau tidak null. */
  async function cached(key, load) {
    const hit = cache.get(key);
    if (hit && now() - hit.at < TTL) return hit.value;
    try {
      const value = await load();
      cache.set(key, { at: now(), value });
      return value;
    } catch (err) {
      if (err instanceof LingogoNotFound) return null;
      logger.warn(`[lingogo] gagal mengambil data: ${err.message}`);
      return hit ? hit.value : null;
    }
  }

  const unavailable = { source: SOURCE, available: false };

  /** Kartu dashboard: kota bersejarah dari bab yang sedang dipelajari + beberapa frasa sapaan. */
  async function featured(chapter, { limit = 3 } = {}) {
    if (!client.configured) return unavailable;
    const place = placeForChapter(chapter);
    const cities = await cached(`search:${place.q.toLowerCase()}`, () => client.searchCities(place.q, 5));
    const city = cities?.[0];
    if (!city) return unavailable;
    const book = await cached(`book:${city.code}:`, () => client.cityPhrasebook(city.code));
    if (!book) return unavailable;
    const greetings = pickGreetings(book.categories, limit);
    return {
      source: SOURCE,
      available: true,
      chapter: chapter ? { id: chapter.id, title: chapter.title } : null,
      reason: place.reason,
      city: book.city || city,
      language: book.language,
      category: greetings.category,
      phrases: greetings.phrases,
      phraseCount: book.categories.reduce((n, c) => n + c.phrases.length, 0),
    };
  }

  /** Cari kota lain (layar Sapa Nusantara). */
  async function searchCities(q) {
    if (!client.configured) return { ...unavailable, cities: [] };
    const cities = await cached(`search:${q.toLowerCase()}`, () => client.searchCities(q, 10));
    return cities ? { source: SOURCE, available: true, cities } : { ...unavailable, cities: [] };
  }

  /** Buku frasa lengkap satu kota. null = kota tidak ada / LingoGo tidak bisa dihubungi. */
  async function phrasebook(code, lang) {
    if (!client.configured) return null;
    const book = await cached(`book:${code}:${lang || ''}`, () => client.cityPhrasebook(code, lang));
    return book ? { source: SOURCE, available: true, ...book } : null;
  }

  return { featured, searchCities, phrasebook };
}

module.exports = {
  createLingogoClient,
  createLingogoService,
  placeForChapter,
  CHAPTER_PLACES,
  DEFAULT_PLACE,
  SOURCE,
};
