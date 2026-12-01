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

  /** GET /classes. Melempar Error bila jaringan/HTTP gagal (ditangani oleh service). */
  async function listClasses({ filter, perPage }) {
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
      return Array.isArray(body?.items) ? body.items.map(toClass) : [];
    } finally {
      clearTimeout(timer);
    }
  }

  return { configured, listClasses };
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

    const keywords = [...new Set((chapter.topicTags || []).map(cleanKeyword).filter((k) => k.length >= 3))].slice(0, 5);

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

  return { relatedClasses };
}

module.exports = { createEdvantaClient, createEdvantaService, buildTopicFilter, cleanKeyword, SOURCE };
