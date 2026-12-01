'use strict';
const request = require('supertest');
const { openDatabase } = require('../src/db');
const { createApp } = require('../src/app');
const { seedContent, seedAccounts } = require('../src/db/seed');
const curriculum = require('../src/db/seed-data');

/**
 * Kurikulum ringkas & stabil untuk test aturan bisnis: 3 era pertama dengan 9 bab awal (3 per era).
 * Dengan begitu test tidak perlu diubah setiap kali materi di seed-data ditambah.
 * Kurikulum lengkap diuji tersendiri di content-sync.test.js (opts.content = curriculum).
 */
const FIXTURE_CHAPTERS = [
  'kutai-dan-tarumanegara', 'sriwijaya', 'majapahit',
  'samudra-pasai', 'demak', 'mataram-islam',
  'voc', 'tanam-paksa', 'politik-etis-dan-kebangkitan-nasional',
];
const FIXTURE = {
  items: curriculum.items,
  eras: curriculum.eras
    .slice(0, 3)
    .map((era) => ({ ...era, chapters: era.chapters.filter((c) => FIXTURE_CHAPTERS.includes(c.slug)) })),
};

const ACCOUNTS = {
  admin: { email: 'admin@test.id', password: 'admin-pass-123', name: 'Admin Test', role: 'admin' },
  student: { email: 'siswa@test.id', password: 'siswa-pass-123', name: 'Siswa Test', role: 'student' },
};
const API_KEYS = { classroom: 'test-key-classroom', tourism: 'test-key-tourism' };
const silent = { log() {}, warn() {} };

/** Default test: tidak ada akses internet. Wikipedia/Gemini gagal dengan rapi (bukan crash). */
const offlineFetch = async () => {
  throw new Error('jaringan dimatikan di test');
};

/**
 * App baru dengan database in-memory yang sudah berisi seed. Setiap test file terisolasi.
 * opts.fetch = fetch palsu untuk Gemini/Wikipedia; opts.gemini = override konfigurasi (mis. apiKey).
 * opts.content = konten kurikulum (bawaan FIXTURE).
 */
function createTestContext(opts = {}) {
  const db = openDatabase(':memory:');
  seedContent(db, { content: opts.content || FIXTURE });
  seedAccounts(
    db,
    {
      ...ACCOUNTS,
      apiKeys: [
        { client: 'classroom-service', key: API_KEYS.classroom },
        { client: 'tourism-language', key: API_KEYS.tourism },
      ],
    },
    silent
  );
  const app = createApp(db, {
    fetch: opts.fetch || offlineFetch,
    gemini: opts.gemini,
    wikipedia: opts.wikipedia,
    // Bawaan test: Edvanta tidak dikonfigurasi (tanpa key), kecuali test memberi opts.edvanta.
    edvanta: { apiKey: '', ...opts.edvanta },
    // Sama untuk LingoGo: tidak dikonfigurasi kecuali test memberi opts.lingogo.
    lingogo: { apiKey: '', ...opts.lingogo },
    now: opts.now,
    logger: silent,
  });
  const api = () => request(app);

  async function login(account) {
    const res = await api().post('/api/auth/login').send({ email: account.email, password: account.password });
    return res.body.token;
  }

  let counter = 0;
  async function newStudent() {
    counter += 1;
    const res = await api()
      .post('/api/auth/register')
      .send({ email: `murid${counter}@test.id`, password: 'password-123', name: `Murid ${counter}` });
    return res.body.token;
  }

  /** Kunci jawaban diambil langsung dari DB (hanya untuk test). */
  function answerKey(chapterId) {
    return db
      .prepare('SELECT id, answer_index, options FROM questions WHERE chapter_id = ? ORDER BY order_index')
      .all(chapterId)
      .map((q) => ({ id: q.id, answerIndex: q.answer_index, optionCount: JSON.parse(q.options).length }));
  }

  /** Bangun jawaban dengan `correct` soal benar, sisanya salah. */
  function answers(chapterId, correct) {
    return answerKey(chapterId).map((q, i) => ({
      questionId: q.id,
      selectedIndex: i < correct ? q.answerIndex : (q.answerIndex + 1) % q.optionCount,
    }));
  }

  const chapterIdsOfEra = (eraOrder) =>
    db
      .prepare(
        'SELECT c.id FROM chapters c JOIN eras e ON e.id = c.era_id WHERE e.order_index = ? ORDER BY c.order_index'
      )
      .all(eraOrder)
      .map((r) => r.id);

  /** Tuntaskan satu bab: tandai ditonton + kirim kuis dengan `correct` jawaban benar. */
  async function completeChapter(token, chapterId, correct = 5) {
    await api().post(`/api/chapters/${chapterId}/watched`).set('Authorization', `Bearer ${token}`).expect(200);
    return api()
      .post(`/api/chapters/${chapterId}/quiz/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ answers: answers(chapterId, correct) })
      .expect(200);
  }

  return { db, app, api, login, newStudent, answerKey, answers, chapterIdsOfEra, completeChapter, ACCOUNTS, API_KEYS };
}

module.exports = { createTestContext, FIXTURE };
