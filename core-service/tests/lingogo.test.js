'use strict';
const { createTestContext } = require('./helpers');
const { CHAPTER_PLACES } = require('../src/integrations/lingogo');
const curriculum = require('../src/db/seed-data');

const jsonRes = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

// Bentuk respons sesuai OpenAPI LingoGo (https://lingogo.stei.site/api/openapi.yaml)
const javanese = { code: 'jv_ID', name: 'Bahasa Jawa', native_name: 'Basa Jawa', is_approximate: false, closest_code: 'jv_ID', phrase_count: 40 };
const city = (code, name) => ({ code, name, type: 'kota', province: { code: '35', name: 'Jawa Timur' }, languages: [javanese] });
const phrasebook = (c) => ({
  city: c,
  language: javanese,
  available_languages: [javanese],
  categories: [
    { code: 'food', name: 'Makanan', phrase_count: 1, phrases: [{ key: 'eat', text: 'Mangan', pronunciation: { style: 'id', guide: 'ma-ngan' }, meaning: { lang: 'id', text: 'Makan' } }] },
    {
      code: 'greetings',
      name: 'Salam',
      phrase_count: 4,
      phrases: ['Sugeng enjing', 'Matur nuwun', 'Nuwun sewu', 'Sampun'].map((text, i) => ({
        key: `g${i}`,
        text,
        pronunciation: { style: 'id', guide: text.toLowerCase() },
        meaning: { lang: 'id', text: `arti ${i}` },
      })),
    },
  ],
});

describe('Integrasi LingoGo: Sapa Nusantara', () => {
  const calls = [];
  let clock = Date.parse('2026-12-01T00:00:00Z');
  let handler;
  const ctx = createTestContext({
    lingogo: { baseUrl: 'https://lingogo.test/api', apiKey: 'kunci-uji-lingogo', cacheMinutes: 60 },
    now: () => clock,
    fetch: async (url, init) => {
      calls.push({ url: String(url), init });
      return handler(new URL(String(url)), init);
    },
  });
  // Handler LingoGo palsu yang "normal"
  const healthy = (url) => {
    if (url.pathname === '/api/cities') return jsonRes(200, { items: [city('3576', `Kota ${url.searchParams.get('q')}`)], total: 1, limit: 5, offset: 0 });
    const m = /^\/api\/cities\/([^/]+)\/phrasebook$/.exec(url.pathname);
    if (m) return jsonRes(200, phrasebook(city(m[1], 'Kota Mojokerto')));
    return jsonRes(404, { detail: 'tidak ada' });
  };
  let auth;

  beforeAll(async () => {
    auth = { Authorization: `Bearer ${await ctx.newStudent()}` };
  });
  beforeEach(() => {
    calls.length = 0;
    clock += 2 * 60 * 60 * 1000; // lewati masa cache antar test
    handler = healthy;
  });

  test('featured: kota dari bab (Majapahit -> Mojokerto) + frasa kategori salam; key lewat header', async () => {
    const majapahit = ctx.chapterIdsOfEra(1)[2];
    const res = await ctx.api().get(`/api/lingogo/featured?chapterId=${majapahit}`).set(auth).expect(200);

    expect(res.body).toMatchObject({
      available: true,
      source: { name: 'LingoGo' },
      chapter: { id: majapahit, title: 'Majapahit' },
      reason: CHAPTER_PLACES.majapahit.reason,
      city: { code: '3576', name: 'Kota Mojokerto', province: 'Jawa Timur' },
      language: { code: 'jv_ID', name: 'Bahasa Jawa', nativeName: 'Basa Jawa', isApproximate: false },
      category: 'Salam',
      phraseCount: 5,
    });
    expect(res.body.phrases).toEqual([
      { key: 'g0', text: 'Sugeng enjing', pronunciation: 'sugeng enjing', meaning: 'arti 0' },
      { key: 'g1', text: 'Matur nuwun', pronunciation: 'matur nuwun', meaning: 'arti 1' },
      { key: 'g2', text: 'Nuwun sewu', pronunciation: 'nuwun sewu', meaning: 'arti 2' },
    ]);

    const search = new URL(calls[0].url);
    expect(search.pathname).toBe('/api/cities');
    expect(search.searchParams.get('q')).toBe('Mojokerto');
    expect(search.searchParams.get('ui')).toBe('id');
    for (const c of calls) {
      expect(c.url).not.toContain('kunci-uji-lingogo');
      expect(c.init.headers['X-API-Key']).toBe('kunci-uji-lingogo');
    }
  });

  test('hasil di-cache: permintaan kedua tidak memanggil LingoGo', async () => {
    await ctx.api().get('/api/lingogo/featured').set(auth).expect(200);
    const n = calls.length;
    await ctx.api().get('/api/lingogo/featured').set(auth).expect(200);
    expect(calls).toHaveLength(n);
  });

  test('LingoGo mati: tetap 200, pakai cache lama bila ada', async () => {
    await ctx.api().get('/api/lingogo/featured').set(auth).expect(200);
    clock += 2 * 60 * 60 * 1000;
    handler = () => jsonRes(530, { error: 'tunnel mati' });
    const res = await ctx.api().get('/api/lingogo/featured').set(auth).expect(200);
    expect(res.body.available).toBe(true);
    expect(res.body.phrases).toHaveLength(3);
  });

  test('LingoGo mati tanpa cache: available=false (kartu disembunyikan)', async () => {
    handler = () => {
      throw new Error('jaringan putus');
    };
    const sriwijaya = ctx.chapterIdsOfEra(1)[1];
    const res = await ctx.api().get(`/api/lingogo/featured?chapterId=${sriwijaya}`).set(auth).expect(200);
    expect(res.body).toEqual({ source: { name: 'LingoGo', url: 'https://lingogo.stei.site' }, available: false });
  });

  test('bab di era terkunci -> 403, LingoGo tidak dipanggil', async () => {
    const locked = ctx.chapterIdsOfEra(2)[0];
    const res = await ctx.api().get(`/api/lingogo/featured?chapterId=${locked}`).set(auth).expect(403);
    expect(res.body.error.code).toBe('ERA_LOCKED');
    expect(calls).toHaveLength(0);
  });

  test('cari kota: 404 dari LingoGo = daftar kosong', async () => {
    let res = await ctx.api().get('/api/lingogo/cities?q=Surabaya').set(auth).expect(200);
    expect(res.body).toMatchObject({ available: true, cities: [{ code: '3576', name: 'Kota Surabaya' }] });

    handler = () => jsonRes(404, { detail: 'Maaf, kota yang Anda cari tidak ada di database.' });
    res = await ctx.api().get('/api/lingogo/cities?q=Atlantis').set(auth).expect(200);
    expect(res.body).toMatchObject({ available: true, cities: [] });
  });

  test('buku frasa lengkap per kategori; parameter lang diteruskan', async () => {
    const res = await ctx.api().get('/api/lingogo/cities/3576/phrasebook?lang=jv_ID').set(auth).expect(200);
    expect(res.body.city.code).toBe('3576');
    expect(res.body.categories.map((c) => c.name)).toEqual(['Makanan', 'Salam']);
    expect(new URL(calls[0].url).searchParams.get('lang')).toBe('jv_ID');
  });

  test('buku frasa: LingoGo gagal -> 503 LINGOGO_UNAVAILABLE', async () => {
    handler = () => jsonRes(500, {});
    const res = await ctx.api().get('/api/lingogo/cities/9999/phrasebook').set(auth).expect(503);
    expect(res.body.error.code).toBe('LINGOGO_UNAVAILABLE');
  });

  test('validasi input & butuh login', async () => {
    await ctx.api().get('/api/lingogo/cities?q=a').set(auth).expect(400);
    await ctx.api().get('/api/lingogo/cities/..%2Fadmin/phrasebook').set(auth).expect(400);
    await ctx.api().get('/api/lingogo/featured').expect(401);
  });
});

describe('Integrasi LingoGo: tanpa key', () => {
  const ctx = createTestContext(); // bawaan helper: LingoGo tidak dikonfigurasi

  test('available=false dan tidak memanggil jaringan', async () => {
    const auth = { Authorization: `Bearer ${await ctx.newStudent()}` };
    const res = await ctx.api().get('/api/lingogo/featured').set(auth).expect(200);
    expect(res.body.available).toBe(false);
  });
});

describe('Peta bab -> kota', () => {
  test('setiap bab di kurikulum punya kota', () => {
    const slugs = curriculum.eras.flatMap((e) => e.chapters.map((c) => c.slug));
    expect(slugs.filter((s) => !CHAPTER_PLACES[s])).toEqual([]);
  });
});
