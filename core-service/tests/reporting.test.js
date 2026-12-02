'use strict';
const { createTestContext } = require('./helpers');

describe('Panel admin (Reporting): dasbor, materi, siswa, hasil kuis per bab', () => {
  const ctx = createTestContext();
  const chapterId = 1; // bab pertama era 1 (selalu terbuka)
  let admin;
  let lulus; // { token, id } siswa yang menuntaskan bab 1
  let gagal; // { token, id } siswa yang gagal kuis bab 1

  const bearer = (token) => ({ Authorization: `Bearer ${token}` });
  const idOf = async (token) => (await ctx.api().get('/api/me').set(bearer(token)).expect(200)).body.id;

  beforeAll(async () => {
    admin = bearer(await ctx.login(ctx.ACCOUNTS.admin));
    const total = ctx.answerKey(chapterId).length;

    const t1 = await ctx.newStudent();
    lulus = { token: t1, id: await idOf(t1) };
    await ctx.completeChapter(t1, chapterId, total); // nilai 100, bab selesai

    const t2 = await ctx.newStudent();
    gagal = { token: t2, id: await idOf(t2) };
    await ctx.completeChapter(t2, chapterId, 0); // nilai 0, ditonton tetapi belum lulus
  });

  const ENDPOINTS = [
    '/api/admin/overview',
    '/api/admin/curriculum',
    '/api/admin/students',
    '/api/admin/students/1',
    `/api/admin/chapters/${chapterId}/results`,
  ];

  test('hanya admin: tanpa token 401, siswa 403', async () => {
    for (const url of ENDPOINTS) {
      await ctx.api().get(url).expect(401);
      const res = await ctx.api().get(url).set(bearer(lulus.token)).expect(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    }
  });

  test('overview: jumlah siswa, soal, percobaan kuis, dan aktivitas terbaru', async () => {
    const res = await ctx.api().get('/api/admin/overview').set(admin).expect(200);
    const b = res.body;
    // 2 murid baru + 1 akun siswa uji dari seed; admin tidak dihitung
    expect(b.students).toBe(3);
    expect(b.eras).toBeGreaterThan(0);
    expect(b.chapters).toBeGreaterThan(0);
    expect(b.questions.approved).toBeGreaterThan(0);
    expect(b.attempts).toEqual({ total: 2, last7Days: 2, passRate: 50 });
    expect(b.activeStudents7Days).toBe(2);
    expect(b.recentAttempts).toHaveLength(2);
    expect(b.recentAttempts[0]).toMatchObject({ user: { id: gagal.id }, chapter: { id: chapterId }, score: 0, passed: false });
  });

  test('curriculum: tiap bab punya jumlah soal aktif/draf dan jumlah siswa yang menuntaskan', async () => {
    const res = await ctx.api().get('/api/admin/curriculum').set(admin).expect(200);
    const ch = res.body.data.flatMap((e) => e.chapters).find((c) => c.id === chapterId);
    expect(ch).toMatchObject({
      questionCount: ctx.answerKey(chapterId).length,
      draftCount: 0,
      studentsCompleted: 1,
      studentsAttempted: 2,
    });
    expect(ch.videoUrl).toMatch(/^https:\/\//);
  });

  test('students: hanya role student, dengan ringkasan progres', async () => {
    const res = await ctx.api().get('/api/admin/students').set(admin).expect(200);
    const list = res.body.data;
    expect(list.every((s) => !('passwordHash' in s) && !('password_hash' in s))).toBe(true);
    expect(list.map((s) => s.email)).not.toContain(ctx.ACCOUNTS.admin.email);

    const a = list.find((s) => s.id === lulus.id);
    const b = list.find((s) => s.id === gagal.id);
    expect(a).toMatchObject({ completedChapters: 1, averageScore: 100, attempts: 1 });
    expect(b).toMatchObject({ completedChapters: 0, averageScore: 0, attempts: 1 });
    expect(a.lastActiveAt).toEqual(expect.any(String));
  });

  test('student detail: progres per era & bab + percobaan terakhir; admin/tidak ada -> 404', async () => {
    const res = await ctx.api().get(`/api/admin/students/${lulus.id}`).set(admin).expect(200);
    expect(res.body.summary).toMatchObject({ completedChapters: 1 });
    expect(res.body.placement).toEqual({ taken: false });
    const first = res.body.eras[0].chapters.find((c) => c.id === chapterId);
    expect(first).toMatchObject({ status: 'completed', bestScore: 100 });
    expect(res.body.recentAttempts).toHaveLength(1);

    const adminId = await idOf((await ctx.api().post('/api/auth/login').send(ctx.ACCOUNTS.admin)).body.token);
    await ctx.api().get(`/api/admin/students/${adminId}`).set(admin).expect(404);
    await ctx.api().get('/api/admin/students/99999').set(admin).expect(404);
  });

  test('chapter results: siswa yang mengerjakan bab + statistik, nilai tertinggi di atas', async () => {
    const res = await ctx.api().get(`/api/admin/chapters/${chapterId}/results`).set(admin).expect(200);
    expect(res.body.chapter).toMatchObject({ id: chapterId, summary: expect.any(String), videoUrl: expect.any(String) });
    expect(res.body.era).toMatchObject({ id: expect.any(Number), title: expect.any(String) });
    expect(res.body.stats).toMatchObject({
      totalStudents: 3,
      started: 2,
      watched: 2,
      attempted: 2,
      passed: 1,
      completed: 1,
      averageBestScore: 50,
    });
    expect(res.body.students.map((s) => s.student.id)).toEqual([lulus.id, gagal.id]);
    expect(res.body.students[0]).toMatchObject({ completed: true, bestScore: 100, attempts: 1 });

    await ctx.api().get('/api/admin/chapters/99999/results').set(admin).expect(404);
  });
});
