'use strict';
const { createTestContext, FIXTURE } = require('./helpers');
const { syncContent } = require('../src/db/seed');
const curriculum = require('../src/db/seed-data');

const count = (db, table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
const totalChapters = curriculum.eras.reduce((n, e) => n + e.chapters.length, 0);

describe('Kurikulum lengkap (seed-data)', () => {
  const ctx = createTestContext({ content: curriculum });

  test('semua era & bab termuat, tiap bab punya video YouTube asli dan 5 soal', () => {
    expect(count(ctx.db, 'eras')).toBe(curriculum.eras.length);
    expect(count(ctx.db, 'chapters')).toBe(totalChapters);
    const chapters = ctx.db.prepare('SELECT id, slug, video_url FROM chapters').all();
    for (const ch of chapters) {
      expect(ch.video_url).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/);
      expect(ch.video_url).not.toContain('TODO');
      expect(ctx.answerKey(ch.id)).toHaveLength(5);
    }
  });

  test('kunci jawaban tersebar di semua posisi, tidak menumpuk di satu huruf', () => {
    const rows = ctx.db.prepare('SELECT answer_index AS a, COUNT(*) AS n FROM questions GROUP BY a').all();
    const total = rows.reduce((s, r) => s + r.n, 0);
    expect(rows.map((r) => r.a).sort()).toEqual([0, 1, 2, 3]);
    for (const r of rows) expect(r.n / total).toBeLessThan(0.4);
  });

  test('urutan era mengikuti seed-data dan bisa dibuka lewat API', async () => {
    const token = await ctx.newStudent();
    const res = await ctx.api().get('/api/eras').set({ Authorization: `Bearer ${token}` }).expect(200);
    expect(res.body.data.map((e) => e.title)).toEqual(curriculum.eras.map((e) => e.title));
    expect(res.body.data[0].status).toBe('unlocked');
  });
});

describe('syncContent: menambah materi ke database lama tanpa menghapus progres', () => {
  // Database "lama": 9 bab awal dengan video placeholder TODO, seperti sebelum materi ditambah.
  const oldContent = {
    items: FIXTURE.items,
    eras: FIXTURE.eras.map((era) => ({
      ...era,
      chapters: era.chapters.map((ch) => ({ ...ch, videoUrl: `https://www.youtube.com/watch?v=TODO-${ch.slug}` })),
    })),
  };
  const ctx = createTestContext({ content: oldContent });
  const auth = (t) => ({ Authorization: `Bearer ${t}` });

  test('era & bab baru ditambahkan, video placeholder diisi, progres & era yang sudah dibuka tetap', async () => {
    const token = await ctx.newStudent();
    const [first, second, third] = ctx.chapterIdsOfEra(1);
    await ctx.completeChapter(token, first, 5);
    await ctx.completeChapter(token, second, 5);
    await ctx.completeChapter(token, third, 5); // era 1 tuntas -> era 2 terbuka
    const era2First = ctx.chapterIdsOfEra(2)[0];
    await ctx.api().post(`/api/chapters/${era2First}/watched`).set(auth(token)).expect(200);

    const added = syncContent(ctx.db);
    expect(added.eras).toBe(curriculum.eras.length - 3);
    expect(added.chapters).toBe(totalChapters - 9);
    expect(added.videos).toBe(9);
    expect(count(ctx.db, 'chapters')).toBe(totalChapters);
    expect(ctx.db.prepare("SELECT COUNT(*) AS n FROM chapters WHERE video_url LIKE '%TODO-%'").get().n).toBe(0);

    // Urutan bab mengikuti seed-data (bab baru bisa disisipkan di tengah era lama).
    const era1Slugs = ctx.db
      .prepare('SELECT c.slug FROM chapters c JOIN eras e ON e.id = c.era_id WHERE e.order_index = 1 ORDER BY c.order_index')
      .all()
      .map((r) => r.slug);
    expect(era1Slugs).toEqual(curriculum.eras[0].chapters.map((c) => c.slug));

    // Progres lama utuh; era 2 yang sudah dikerjakan tetap terbuka walau era 1 kini punya bab baru.
    const eras = (await ctx.api().get('/api/eras').set(auth(token)).expect(200)).body.data;
    expect(eras[0].status).toBe('unlocked');
    expect(eras[0].completedChapters).toBe(3);
    expect(eras[1].status).toBe('unlocked');
    expect(eras[2].status).toBe('locked');
    await ctx.api().get(`/api/chapters/${era2First}`).set(auth(token)).expect(200);
    const progress = (await ctx.api().get('/api/me/progress').set(auth(token)).expect(200)).body;
    expect(progress.badges).toHaveLength(1); // lencana yang sudah didapat tidak dicabut

    // Idempoten: menjalankan ulang tidak menambah apa pun.
    expect(syncContent(ctx.db)).toEqual({ eras: 0, chapters: 0, videos: 0 });
  });

  test('video yang sudah diisi admin tidak ditimpa', () => {
    const slug = curriculum.eras[0].chapters[0].slug;
    ctx.db.prepare('UPDATE chapters SET video_url = ? WHERE slug = ?').run('https://youtu.be/abcdefghijk', slug);
    syncContent(ctx.db);
    expect(ctx.db.prepare('SELECT video_url FROM chapters WHERE slug = ?').get(slug).video_url).toBe('https://youtu.be/abcdefghijk');
  });
});
