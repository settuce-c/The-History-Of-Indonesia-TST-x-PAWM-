'use strict';
const config = require('../config');
const data = require('./seed-data');
const { createIdentityService } = require('../identity/service');

/**
 * Masukkan konten kurikulum (era, bab, soal, peristiwa/tokoh) ke database kosong.
 * Hanya berjalan jika tabel eras kosong, kecuali reset=true
 * (reset menghapus konten DAN progres belajar semua user, tetapi tidak menghapus akun).
 */
function seedContent(db, { reset = false, content = data } = {}) {
  const hasContent = db.prepare('SELECT COUNT(*) AS n FROM eras').get().n > 0;
  if (hasContent && !reset) return false;

  db.transaction(() => {
    if (reset) {
      db.exec(`DELETE FROM era_badges; DELETE FROM chapter_progress; DELETE FROM quiz_attempts;
               DELETE FROM chapter_items; DELETE FROM questions; DELETE FROM chapters;
               DELETE FROM eras; DELETE FROM historical_items;`);
    }
    syncContent(db, content);
  })();
  return true;
}

/** Tautan video placeholder lama ("...watch?v=TODO-slug") yang boleh diganti video asli. */
const PLACEHOLDER_VIDEO = '%TODO-%';

/**
 * Selaraskan database yang SUDAH berjalan dengan seed-data (idempoten, aman dijalankan setiap start):
 * - era & bab yang belum ada (dicocokkan lewat slug) dimasukkan beserta soal dan tokoh/peristiwanya;
 * - urutan era & bab dari seed-data diterapkan;
 * - video placeholder (TODO-...) diganti video asli; video yang sudah diisi admin tidak ditimpa.
 * Tidak menghapus apa pun dan tidak mengubah ringkasan/soal bab yang sudah ada (mungkin sudah disunting admin),
 * sehingga akun, progres belajar, dan lencana tetap aman.
 * `content` bawaan = seed-data.js (bisa diganti di test).
 * @returns {{ eras: number, chapters: number, videos: number }} jumlah era/bab baru dan video yang diisi
 */
function syncContent(db, content = data) {
  const st = {
    itemId: db.prepare('SELECT id FROM historical_items WHERE name = ?'),
    insertItem: db.prepare(
      `INSERT INTO historical_items (kind, name, year, year_end, location, region, latitude, longitude, description, wiki_title)
       VALUES (@kind, @name, @year, @yearEnd, @location, @region, @lat, @lng, @description, @wikiTitle)`
    ),
    eraId: db.prepare('SELECT id FROM eras WHERE slug = ?'),
    insertEra: db.prepare(
      'INSERT INTO eras (slug, title, description, start_year, end_year, order_index) VALUES (?, ?, ?, ?, ?, ?)'
    ),
    orderEra: db.prepare('UPDATE eras SET order_index = ? WHERE id = ?'),
    chapterId: db.prepare('SELECT id FROM chapters WHERE slug = ?'),
    insertChapter: db.prepare(
      `INSERT INTO chapters (era_id, slug, title, order_index, video_url, summary, topic_tags, wiki_title)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ),
    orderChapter: db.prepare('UPDATE chapters SET era_id = ?, order_index = ? WHERE id = ?'),
    fillVideo: db.prepare(`UPDATE chapters SET video_url = ? WHERE id = ? AND video_url LIKE '${PLACEHOLDER_VIDEO}'`),
    insertQuestion: db.prepare(
      `INSERT INTO questions (chapter_id, question, options, answer_index, explanation, order_index)
       VALUES (?, ?, ?, ?, ?, ?)`
    ),
    linkItem: db.prepare('INSERT OR IGNORE INTO chapter_items (chapter_id, item_id) VALUES (?, ?)'),
  };
  const added = { eras: 0, chapters: 0, videos: 0 };

  const itemIdOf = (key) => {
    const item = content.items[key];
    if (!item) throw new Error(`Item "${key}" tidak ada di seed-data`);
    const row = st.itemId.get(item.name);
    if (row) return row.id;
    return st.insertItem.run({ yearEnd: null, wikiTitle: null, ...item }).lastInsertRowid;
  };

  db.transaction(() => {
    content.eras.forEach((era, ei) => {
      let eraId = st.eraId.get(era.slug)?.id;
      if (eraId) st.orderEra.run(ei + 1, eraId);
      else {
        eraId = st.insertEra.run(era.slug, era.title, era.description, era.startYear, era.endYear, ei + 1).lastInsertRowid;
        added.eras += 1;
      }

      era.chapters.forEach((ch, ci) => {
        if (!ch.videoUrl) throw new Error(`Bab "${ch.slug}" belum punya videoUrl`);
        const existing = st.chapterId.get(ch.slug);
        if (existing) {
          st.orderChapter.run(eraId, ci + 1, existing.id);
          added.videos += st.fillVideo.run(ch.videoUrl, existing.id).changes;
          return;
        }
        const chapterId = st.insertChapter.run(
          eraId, ch.slug, ch.title, ci + 1, ch.videoUrl, ch.summary, ch.topicTags.join(','), ch.wikiTitle ?? null
        ).lastInsertRowid;
        ch.questions.forEach((qs, qi) => {
          if (qs.answer < 0 || qs.answer >= qs.options.length) throw new Error(`Kunci jawaban tidak valid: ${qs.question}`);
          st.insertQuestion.run(chapterId, qs.question, JSON.stringify(qs.options), qs.answer, qs.explanation, qi + 1);
        });
        for (const key of ch.items) st.linkItem.run(chapterId, itemIdOf(key));
        added.chapters += 1;
      });
    });
  })();
  return added;
}

/**
 * Database lama (sebelum revisi Wikipedia) belum punya wiki_title. Isi hanya yang masih kosong,
 * sehingga judul yang sudah disunting admin tidak tertimpa. Aman dijalankan berulang.
 */
function backfillWikiTitles(db) {
  const setChapter = db.prepare('UPDATE chapters SET wiki_title = ? WHERE slug = ? AND wiki_title IS NULL');
  const setItem = db.prepare('UPDATE historical_items SET wiki_title = ? WHERE name = ? AND wiki_title IS NULL');
  db.transaction(() => {
    for (const era of data.eras) for (const ch of era.chapters) if (ch.wikiTitle) setChapter.run(ch.wikiTitle, ch.slug);
    for (const item of Object.values(data.items)) if (item.wikiTitle) setItem.run(item.wikiTitle, item.name);
  })();
}

/** Akun uji & API key mitra dari .env. Hanya dibuat jika belum ada (idempoten). */
function seedAccounts(db, seed = config.seed, logger = console) {
  const identity = createIdentityService(db);
  for (const account of [seed.admin, seed.student]) {
    if (!account.password) {
      logger.warn(`[seed] password untuk ${account.email} kosong di .env, akun dilewati`);
      continue;
    }
    if (identity.ensureUser(account)) logger.log(`[seed] akun ${account.role} dibuat: ${account.email}`);
  }
  for (const { client, key } of seed.apiKeys) {
    if (!key) {
      logger.warn(`[seed] API key untuk ${client} kosong di .env, dilewati`);
      continue;
    }
    if (identity.ensureApiKey(client, key)) logger.log(`[seed] API key dibuat untuk ${client}`);
  }
}

module.exports = { seedContent, syncContent, seedAccounts, backfillWikiTitles };

// CLI: npm run seed  /  npm run seed:reset
if (require.main === module) {
  const { openDatabase } = require('./index');
  const reset = process.argv.includes('--reset');
  const db = openDatabase(config.dbPath);
  const inserted = seedContent(db, { reset });
  if (inserted) console.log(`[seed] konten dimasukkan${reset ? ' (reset)' : ''}`);
  else {
    const added = syncContent(db);
    console.log(`[seed] konten sudah ada; ditambahkan era=${added.eras} bab=${added.chapters} video=${added.videos} (pakai --reset untuk mengulang dari nol)`);
  }
  backfillWikiTitles(db);
  seedAccounts(db);
  const count = (t) => db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get().n;
  console.log(
    `[seed] eras=${count('eras')} chapters=${count('chapters')} questions=${count('questions')} items=${count('historical_items')} users=${count('users')} api_keys=${count('api_keys')}`
  );
  db.close();
}
