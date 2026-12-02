'use strict';

/**
 * Integrasi dengan Edvanta (classroom-service kelompok mitra, https://edvanta.stei.site).
 *
 * Kita MEMANGGIL API mereka: GET /classes dengan header X-API-Key (key diberikan oleh Edvanta,
 * disimpan di .env sebagai CLASSROOM_API_KEY). Hanya data kelas yang diambil; tidak ada data
 * pengguna kita yang dikirim ke Edvanta.
 *
 * Sama seperti Wikipedia: hasil di-cache, dan kegagalan Edvanta TIDAK pernah membuat endpoint
 * kita error. Bila Edvanta mati, pemanggil mendapat daftar kosong (atau cache lama).
 */

const SOURCE = { name: 'Edvanta', url: 'https://edvanta.stei.site' };

/** Nilai di dalam filter PocketBase ditulis di antara tanda kutip tunggal; buang karakter berbahaya. */
const cleanKeyword = (k) =>
  String(k)
    .replace(/['"\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);

/** (title~'a' || description~'a' || category~'a' || title~'b' || ...) */
function buildTopicFilter(keywords) {
  return keywords
    .map((k) => `title~'${k}' || description~'${k}' || category~'${k}'`)
    .join(' || ');
}

const toClass = (r) => ({
  id: r.id,
  title: r.title,
  description: r.description || '',
  category: r.category || null,
  lessonCount: Number.isInteger(r.lesson_count) ? r.lesson_count : null,
});

function createEdvantaClient({ baseUrl, apiKey, timeoutMs, fetch: fetchImpl = globalThis.fetch }) {
  const configured = Boolean(baseUrl && apiKey);

  /** GET /classes -> { items, totalItems }. Melempar Error bila jaringan/HTTP gagal (ditangani oleh service). */
  async function listPage({ filter, perPage }) {
    const params = new URLSearchParams({ perPage: String(perPage), sort: '-created' });
    if (filter) params.set('filter', filter);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(`${baseUrl.replace(/\/+$/, '')}/classes?${params}`, {
        headers: { 'X-API-Key': apiKey, Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Edvanta HTTP ${res.status}`);
      const body = await res.json();
      const items = Array.isArray(body?.items) ? body.items.map(toClass) : [];
      return { items, totalItems: Number.isInteger(body?.totalItems) ? body.totalItems : items.length };
    } finally {
      clearTimeout(timer);
    }
  }

  const listClasses = async (opts) => (await listPage(opts)).items;

  return { configured, listPage, listClasses };
}

/**
 * Rekomendasi kelas Edvanta untuk sebuah bab.
 *   match = 'topic'   -> kelas yang judul/deskripsi/kategorinya memuat topik bab
 *   match = 'general' -> tidak ada yang cocok, tampilkan kelas terbaru di Edvanta
 *   match = null      -> Edvanta belum dikonfigurasi / tidak bisa dihubungi dan belum ada cache
 */
function createEdvantaService(client, { cacheMinutes = 30, now = () => Date.now(), logger = console } = {}) {
  const cache = new Map(); // key -> { at, value }
  const TTL = cacheMinutes * 60 * 1000;

  async function cached(key, load) {
    const hit = cache.get(key);
    if (hit && now() - hit.at < TTL) return hit.value;
    try {
      const value = await load();
      cache.set(key, { at: now(), value });
      return value;
    } catch (err) {
      logger.warn(`[edvanta] gagal mengambil data: ${err.message}`);
      return hit ? hit.value : null; // data lama lebih baik daripada kosong
    }
  }

  async function relatedClasses(chapter, { limit = 3 } = {}) {
    const empty = { source: SOURCE, available: false, match: null, classes: [] };
    if (!client.configured) return empty;

    const keywords = topicKeywords(chapter);

    const value = await cached(`chapter:${chapter.id}:${limit}`, async () => {
      if (keywords.length) {
        const topic = await client.listClasses({ filter: buildTopicFilter(keywords), perPage: limit });
        if (topic.length) return { match: 'topic', classes: topic };
      }
      const general = await client.listClasses({ perPage: limit });
      return { match: general.length ? 'general' : null, classes: general };
    });

    return value ? { source: SOURCE, available: true, ...value } : empty;
  }

  /**
   * Katalog lengkap untuk halaman "Kelas Edvanta" dan kartu ringkas di dashboard.
   *   related    -> kelas yang cocok dengan topik bab (kosong bila tidak ada bab / sedang mencari)
   *   classes    -> semua kelas Edvanta terbaru (atau hasil pencarian q), maks. CATALOG_LIMIT
   *   totalItems -> jumlah seluruh kelas di Edvanta (atau hasil pencarian)
   */
  async function catalog({ chapter = null, q = '' } = {}) {
    const query = cleanKeyword(q);
    const base = {
      source: SOURCE,
      chapter: chapter ? { id: chapter.id, title: chapter.title } : null,
      query: query || null,
    };
    const empty = { ...base, available: false, related: [], classes: [], totalItems: 0 };
    if (!client.configured) return empty;

    const keywords = chapter && !query ? topicKeywords(chapter) : [];
    const value = await cached(`catalog:${chapter?.id ?? '-'}:${query.toLowerCase()}`, async () => {
      const all = await client.listPage({ filter: query ? buildTopicFilter([query]) : '', perPage: CATALOG_LIMIT });
      const related = keywords.length
        ? await client.listClasses({ filter: buildTopicFilter(keywords), perPage: CATALOG_LIMIT })
        : [];
      return { related, classes: all.items, totalItems: all.totalItems };
    });

    return value ? { ...base, available: true, ...value } : empty;
  }

  return { relatedClasses, catalog };
}

/** Kata kunci topik bab (dari topicTags) untuk mencari kelas yang relevan. */
const topicKeywords = (chapter) =>
  [...new Set((chapter?.topicTags || []).map(cleanKeyword).filter((k) => k.length >= 3))].slice(0, 5);

/** Jumlah kelas yang diambil untuk halaman lengkap (setara 30 frasa di Sapa Nusantara). */
const CATALOG_LIMIT = 30;

module.exports = { createEdvantaClient, createEdvantaService, buildTopicFilter, cleanKeyword, SOURCE };
