'use strict';
const { errors } = require('../shared/errors');
const { presentEraState, presentChapterState } = require('../curriculum/presenters');

/**
 * Reporting (read model untuk panel admin).
 * Hanya MEMBACA data dari context lain (users, progres, percobaan kuis, soal) lalu merangkumnya:
 * dasbor admin, daftar materi + jumlah soal, daftar siswa + progres, dan hasil kuis per bab.
 * Tidak ada aturan bisnis baru di sini; status era/bab tetap dihitung oleh Learning Progress.
 */

const round1 = (n) => Math.round(n * 10) / 10;
const SINCE_7_DAYS = "strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-7 days')";

const toStudent = (r) => ({ id: r.id, name: r.name, email: r.email, avatarId: r.avatar_id ?? null, createdAt: r.created_at });

/** Ringkasan progres satu pengguna dari hasil computeState (sama dengan GET /me/progress). */
function summarize(state) {
  const chapters = state.flatMap((s) => s.chapters);
  const scored = chapters.filter((c) => c.bestScore !== null);
  return {
    totalEras: state.length,
    completedEras: state.filter((s) => s.completed).length,
    totalChapters: chapters.length,
    completedChapters: chapters.filter((c) => c.done).length, // termasuk bab yang dilewati
    skippedChapters: chapters.filter((c) => c.skipped).length,
    averageScore: scored.length ? round1(scored.reduce((sum, c) => sum + c.bestScore, 0) / scored.length) : null,
    badgeCount: state.filter((s) => s.badge).length,
  };
}

function createReportingService(db, { curriculum, progress, placement }) {
  const q = {
    countStudents: db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'student'"),
    students: db.prepare(
      "SELECT id, name, email, avatar_id, created_at FROM users WHERE role = 'student' ORDER BY created_at DESC, id DESC"
    ),
    user: db.prepare('SELECT id, name, email, avatar_id, role, created_at FROM users WHERE id = ?'),
    questionStats: db.prepare('SELECT status, source, COUNT(*) AS n FROM questions GROUP BY status, source'),
    questionsByChapter: db.prepare(
      `SELECT chapter_id,
              SUM(status = 'approved') AS approved,
              SUM(status = 'draft') AS drafts
       FROM questions GROUP BY chapter_id`
    ),
    attemptStats: db.prepare(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(a.passed), 0) AS passed,
              COALESCE(SUM(a.submitted_at >= ${SINCE_7_DAYS}), 0) AS last7,
              COUNT(DISTINCT CASE WHEN a.submitted_at >= ${SINCE_7_DAYS} THEN a.user_id END) AS active7
       FROM quiz_attempts a JOIN users u ON u.id = a.user_id WHERE u.role = 'student'`
    ),
    placementTaken: db.prepare(
      "SELECT COUNT(*) AS n FROM placement_results p JOIN users u ON u.id = p.user_id WHERE u.role = 'student'"
    ),
    recentAttempts: db.prepare(
      `SELECT a.id, a.score, a.passed, a.submitted_at, u.id AS user_id, u.name AS user_name, u.avatar_id,
              c.id AS chapter_id, c.title AS chapter_title
       FROM quiz_attempts a
       JOIN users u ON u.id = a.user_id
       JOIN chapters c ON c.id = a.chapter_id
       WHERE u.role = 'student'
       ORDER BY a.submitted_at DESC, a.id DESC LIMIT ?`
    ),
    attemptsOfUser: db.prepare(
      `SELECT a.id, a.score, a.passed, a.submitted_at, c.id AS chapter_id, c.title AS chapter_title
       FROM quiz_attempts a JOIN chapters c ON c.id = a.chapter_id
       WHERE a.user_id = ? ORDER BY a.submitted_at DESC, a.id DESC LIMIT ?`
    ),
    activityByUser: db.prepare(
      `SELECT user_id, COUNT(*) AS attempts, MAX(submitted_at) AS last_at FROM quiz_attempts GROUP BY user_id`
    ),
    completionByChapter: db.prepare(
      `SELECT cp.chapter_id,
              SUM(cp.watched_at IS NOT NULL AND cp.passed_at IS NOT NULL) AS completed,
              SUM(cp.best_score IS NOT NULL) AS attempted
       FROM chapter_progress cp JOIN users u ON u.id = cp.user_id
       WHERE u.role = 'student' GROUP BY cp.chapter_id`
    ),
    chapterResults: db.prepare(
      `SELECT u.id, u.name, u.email, u.avatar_id,
              cp.watched_at, cp.best_score, cp.passed_at, cp.skipped_at,
              (SELECT COUNT(*) FROM quiz_attempts a WHERE a.user_id = u.id AND a.chapter_id = @chapterId) AS attempts,
              (SELECT MAX(submitted_at) FROM quiz_attempts a WHERE a.user_id = u.id AND a.chapter_id = @chapterId) AS last_at
       FROM users u
       LEFT JOIN chapter_progress cp ON cp.user_id = u.id AND cp.chapter_id = @chapterId
       WHERE u.role = 'student'
         AND (cp.user_id IS NOT NULL
              OR EXISTS (SELECT 1 FROM quiz_attempts a WHERE a.user_id = u.id AND a.chapter_id = @chapterId))
       ORDER BY (cp.best_score IS NULL), cp.best_score DESC, u.name`
    ),
  };

  const presentAttempt = (r) => ({
    id: r.id,
    score: r.score,
    passed: Boolean(r.passed),
    submittedAt: r.submitted_at,
    chapter: { id: r.chapter_id, title: r.chapter_title },
    ...(r.user_id !== undefined ? { user: { id: r.user_id, name: r.user_name, avatarId: r.avatar_id ?? null } } : {}),
  });

  /** Dasbor admin: angka ringkas + aktivitas kuis terbaru. */
  function overview() {
    const eras = curriculum.listEras();
    const chapterCount = eras.reduce((n, e) => n + curriculum.listChapters(e.id).length, 0);
    const questions = { approved: 0, draft: 0, ai: 0, aiDraft: 0 };
    for (const r of q.questionStats.all()) {
      if (r.status === 'approved') questions.approved += r.n;
      if (r.status === 'draft') questions.draft += r.n;
      if (r.source === 'ai') questions.ai += r.n;
      if (r.source === 'ai' && r.status === 'draft') questions.aiDraft += r.n;
    }
    const a = q.attemptStats.get();
    return {
      students: q.countStudents.get().n,
      eras: eras.length,
      chapters: chapterCount,
      questions,
      attempts: {
        total: a.total,
        last7Days: a.last7,
        passRate: a.total ? Math.round((a.passed / a.total) * 100) : null,
      },
      activeStudents7Days: a.active7,
      placementTaken: q.placementTaken.get().n,
      recentAttempts: q.recentAttempts.all(10).map(presentAttempt),
    };
  }

  /** Semua era & bab + jumlah soal (aktif/draf) + jumlah siswa yang menuntaskan tiap bab. */
  function curriculumOverview() {
    const qs = new Map(q.questionsByChapter.all().map((r) => [r.chapter_id, r]));
    const done = new Map(q.completionByChapter.all().map((r) => [r.chapter_id, r]));
    return curriculum.listEras().map((era) => ({
      ...era,
      chapters: curriculum.listChapters(era.id).map((c) => ({
        id: c.id,
        eraId: c.eraId,
        title: c.title,
        order: c.order,
        videoUrl: c.videoUrl,
        topicTags: c.topicTags,
        questionCount: qs.get(c.id)?.approved ?? 0,
        draftCount: qs.get(c.id)?.drafts ?? 0,
        studentsCompleted: done.get(c.id)?.completed ?? 0,
        studentsAttempted: done.get(c.id)?.attempted ?? 0,
      })),
    }));
  }

  /** Semua siswa + ringkasan progres (dihitung dengan aturan yang sama seperti aplikasi siswa). */
  function listStudents() {
    const activity = new Map(q.activityByUser.all().map((r) => [r.user_id, r]));
    return q.students.all().map((r) => {
      const s = summarize(progress.computeState(r.id));
      return {
        ...toStudent(r),
        ...s,
        attempts: activity.get(r.id)?.attempts ?? 0,
        lastActiveAt: activity.get(r.id)?.last_at ?? null,
      };
    });
  }

  /** Detail satu siswa: progres per era & bab, hasil tes awal, dan percobaan kuis terakhir. */
  function studentDetail(userId) {
    const row = q.user.get(userId);
    if (!row || row.role !== 'student') throw errors.notFound(`Siswa dengan id ${userId} tidak ditemukan`);
    const state = progress.computeState(row.id);
    return {
      ...toStudent(row),
      summary: summarize(state),
      placement: placement.status(row.id),
      eras: state.map((s) => ({ ...presentEraState(s), chapters: s.chapters.map(presentChapterState) })),
      recentAttempts: q.attemptsOfUser.all(row.id, 20).map(presentAttempt),
    };
  }

  /** Siswa yang sudah menyentuh sebuah bab (menonton / mengerjakan kuis / melewati) + statistiknya. */
  function chapterResults(chapterId) {
    const chapter = curriculum.requireChapter(chapterId);
    const rows = q.chapterResults.all({ chapterId: chapter.id }).map((r) => ({
      student: { id: r.id, name: r.name, email: r.email, avatarId: r.avatar_id ?? null },
      watched: Boolean(r.watched_at),
      passed: Boolean(r.passed_at),
      skipped: Boolean(r.skipped_at) && !(r.watched_at && r.passed_at),
      completed: Boolean(r.watched_at && r.passed_at),
      bestScore: r.best_score ?? null,
      attempts: r.attempts,
      lastAttemptAt: r.last_at ?? null,
    }));
    const scored = rows.filter((r) => r.bestScore !== null);
    const era = curriculum.requireEra(chapter.eraId);
    return {
      chapter: {
        id: chapter.id,
        eraId: chapter.eraId,
        title: chapter.title,
        order: chapter.order,
        videoUrl: chapter.videoUrl,
        summary: chapter.summary,
        topicTags: chapter.topicTags,
        wikiTitle: chapter.wikiTitle ?? null,
      },
      era: { id: era.id, title: era.title },
      stats: {
        totalStudents: q.countStudents.get().n,
        started: rows.length,
        watched: rows.filter((r) => r.watched).length,
        attempted: scored.length,
        passed: rows.filter((r) => r.passed).length,
        completed: rows.filter((r) => r.completed).length,
        skipped: rows.filter((r) => r.skipped).length,
        averageBestScore: scored.length ? round1(scored.reduce((s, r) => s + r.bestScore, 0) / scored.length) : null,
      },
      students: rows,
    };
  }

  return { overview, curriculumOverview, listStudents, studentDetail, chapterResults };
}

module.exports = { createReportingService, summarize };
