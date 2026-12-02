'use strict';
const { createTestContext } = require('./helpers');
const { cleanKeyword, buildTopicFilter } = require('../src/integrations/edvanta');

const jsonRes = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const classItem = (n, extra = {}) => ({
  id: `kelas${n}`,
  title: `Kelas ${n}`,
  description: `Deskripsi kelas ${n}`,
  category: 'umum',
  mentor: 'mentor1',
  lesson_count: n,
  ...extra,
});
const page = (items) => jsonRes(200, { page: 1, perPage: 3, totalItems: items.length, totalPages: 1, items });

describe('Integrasi Edvanta: rekomendasi kelas di halaman bab', () => {
  const calls = [];
  let clock = Date.parse('2026-12-01T00:00:00Z');
  let handler;
  const ctx = createTestContext({
    edvanta: { baseUrl: 'https://edvanta.test/api', apiKey: 'kunci-uji-edvanta', cacheMinutes: 30 },
    now: () => clock,
    fetch: async (url, init) => {
      calls.push({ url: String(url), init });
      return handler(new URL(String(url)), init);
    },
  });
  const chapterId = 1; // Kutai dan Tarumanegara (era pertama, selalu terbuka)
  let auth;

  beforeAll(async () => {
    auth = { Authorization: `Bearer ${await ctx.newStudent()}` };
  });
  beforeEach(() => {
    calls.length = 0;
    clock += 60 * 60 * 1000; // lewati masa cache antar test
  });

  test('kelas yang cocok dengan topik bab -> match=topic; key lewat header, bukan URL', async () => {
    handler = (url) => (url.searchParams.get('filter') ? page([classItem(1, { title: 'Jejak Kerajaan Kutai' })]) : page([]));
    const res = await ctx.api().get(`/api/chapters/${chapterId}/related-classes`).set(auth).expect(200);

    expect(res.body).toMatchObject({ chapterId, available: true, match: 'topic', source: { name: 'Edvanta' } });
    expect(res.body.classes).toEqual([
      { id: 'kelas1', title: 'Jejak Kerajaan Kutai', description: 'Deskripsi kelas 1', category: 'umum', lessonCount: 1 },
    ]);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toContain('https://edvanta.test/api/classes?');
    expect(calls[0].url).not.toContain('kunci-uji-edvanta');
    expect(calls[0].init.headers['X-API-Key']).toBe('kunci-uji-edvanta');
    expect(new URL(calls[0].url).searchParams.get('filter')).toContain("title~'kutai'");
  });

  test('tidak ada yang cocok -> kelas terbaru (match=general)', async () => {
    handler = (url) => (url.searchParams.get('filter') ? page([]) : page([classItem(2), classItem(3)]));
    const res = await ctx.api().get(`/api/chapters/${chapterId}/related-classes`).set(auth).expect(200);

    expect(res.body.match).toBe('general');
    expect(res.body.classes.map((c) => c.id)).toEqual(['kelas2', 'kelas3']);
    expect(calls).toHaveLength(2);
    expect(new URL(calls[1].url).searchParams.get('filter')).toBeNull();
  });

  test('hasil di-cache: permintaan kedua tidak memanggil Edvanta', async () => {
    handler = () => page([classItem(4)]);
    await ctx.api().get(`/api/chapters/${chapterId}/related-classes`).set(auth).expect(200);
    const n = calls.length;
    await ctx.api().get(`/api/chapters/${chapterId}/related-classes`).set(auth).expect(200);
    expect(calls).toHaveLength(n);
  });

  test('Edvanta mati: endpoint tetap 200, memakai cache lama bila ada', async () => {
    handler = () => page([classItem(5)]);
    await ctx.api().get(`/api/chapters/${chapterId}/related-classes`).set(auth).expect(200);

    clock += 60 * 60 * 1000; // cache kedaluwarsa
    handler = () => jsonRes(530, { error: 'tunnel mati' });
    const res = await ctx.api().get(`/api/chapters/${chapterId}/related-classes`).set(auth).expect(200);
    expect(res.body.available).toBe(true);
    expect(res.body.classes.map((c) => c.id)).toEqual(['kelas5']);
  });

  test('Edvanta mati tanpa cache: daftar kosong, available=false', async () => {
    const other = ctx.chapterIdsOfEra(1)[1]; // bab lain, belum pernah di-cache
    handler = () => {
      throw new Error('jaringan putus');
    };
    const res = await ctx.api().get(`/api/chapters/${other}/related-classes`).set(auth).expect(200);
    expect(res.body).toMatchObject({ available: false, match: null, classes: [] });
  });

  test('bab di era terkunci -> 403 ERA_LOCKED, Edvanta tidak dipanggil', async () => {
    const locked = ctx.chapterIdsOfEra(2)[0];
    const res = await ctx.api().get(`/api/chapters/${locked}/related-classes`).set(auth).expect(403);
    expect(res.body.error.code).toBe('ERA_LOCKED');
    expect(calls).toHaveLength(0);
  });

  test('butuh login', async () => {
    await ctx.api().get(`/api/chapters/${chapterId}/related-classes`).expect(401);
  });
});

describe('Integrasi Edvanta: katalog GET /api/edvanta/classes', () => {
  const calls = [];
  let clock = Date.parse('2026-12-02T00:00:00Z');
  let handler;
  const ctx = createTestContext({
    edvanta: { baseUrl: 'https://edvanta.test/api', apiKey: 'kunci-uji-edvanta', cacheMinutes: 30 },
    now: () => clock,
    fetch: async (url, init) => {
      calls.push({ url: String(url), init });
      return handler(new URL(String(url)), init);
    },
  });
  const pageOf = (items, totalItems) =>
    jsonRes(200, { page: 1, perPage: 30, totalItems: totalItems ?? items.length, totalPages: 1, items });
  let auth;

  beforeAll(async () => {
    auth = { Authorization: `Bearer ${await ctx.newStudent()}` };
  });
  beforeEach(() => {
    calls.length = 0;
    clock += 60 * 60 * 1000;
  });

  test('dengan chapterId: semua kelas (maks. 30) + kelas terkait topik bab', async () => {
    handler = (url) =>
      url.searchParams.get('filter')
        ? pageOf([classItem(1, { title: 'Jejak Kerajaan Kutai' })])
        : pageOf([classItem(1), classItem(2), classItem(3)], 42);
    const res = await ctx.api().get('/api/edvanta/classes?chapterId=1').set(auth).expect(200);

    expect(res.body).toMatchObject({ available: true, totalItems: 42, query: null, source: { name: 'Edvanta' } });
    expect(res.body.chapter).toMatchObject({ id: 1 });
    expect(res.body.classes).toHaveLength(3);
    expect(res.body.related.map((c) => c.title)).toEqual(['Jejak Kerajaan Kutai']);
    const all = calls.find((c) => !new URL(c.url).searchParams.get('filter'));
    expect(new URL(all.url).searchParams.get('perPage')).toBe('30');
  });

  test('pencarian q: hanya hasil cari, tanpa daftar terkait', async () => {
    handler = () => pageOf([classItem(7, { title: 'Kelas Python' })]);
    const res = await ctx.api().get("/api/edvanta/classes?q=python'").set(auth).expect(200);

    expect(res.body).toMatchObject({ query: 'python', related: [], totalItems: 1 });
    expect(calls).toHaveLength(1);
    expect(new URL(calls[0].url).searchParams.get('filter')).toBe(
      "title~'python' || description~'python' || category~'python'"
    );
  });

  test('tanpa chapterId: semua kelas saja', async () => {
    handler = () => pageOf([classItem(8)]);
    const res = await ctx.api().get('/api/edvanta/classes').set(auth).expect(200);
    expect(res.body).toMatchObject({ chapter: null, related: [], totalItems: 1 });
  });

  test('Edvanta mati: tetap 200 dengan available=false', async () => {
    handler = () => jsonRes(530, {});
    const res = await ctx.api().get('/api/edvanta/classes?q=apa%20saja').set(auth).expect(200);
    expect(res.body).toMatchObject({ available: false, classes: [], related: [], totalItems: 0 });
  });

  test('bab di era terkunci -> 403; q terlalu pendek -> 400', async () => {
    const locked = ctx.chapterIdsOfEra(2)[0];
    await ctx.api().get(`/api/edvanta/classes?chapterId=${locked}`).set(auth).expect(403);
    await ctx.api().get('/api/edvanta/classes?q=a').set(auth).expect(400);
  });
});

describe('Integrasi Edvanta: tanpa key', () => {
  const ctx = createTestContext(); // bawaan helper: Edvanta tidak dikonfigurasi

  test('available=false dan tidak memanggil jaringan', async () => {
    const auth = { Authorization: `Bearer ${await ctx.newStudent()}` };
    const res = await ctx.api().get('/api/chapters/1/related-classes').set(auth).expect(200);
    expect(res.body).toMatchObject({ available: false, match: null, classes: [] });
  });
});

describe('Filter PocketBase Edvanta', () => {
  test('kata kunci dibersihkan dari tanda kutip agar filter tidak bisa dibobol', () => {
    expect(cleanKeyword("ken' || 1=1 || title~'")).toBe('ken || 1=1 || title~');
    expect(buildTopicFilter(['kutai'])).toBe("title~'kutai' || description~'kutai' || category~'kutai'");
  });
});
