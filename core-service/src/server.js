'use strict';
const config = require('./config');
const { openDatabase } = require('./db');
const { createApp } = require('./app');
const { seedContent, syncContent, seedAccounts, backfillWikiTitles } = require('./db/seed');

const db = openDatabase(config.dbPath);

if (config.seedOnStart) {
  // Database kosong: isi semua konten. Database lama: tambahkan era/bab baru & video asli dari seed-data
  // tanpa menghapus akun maupun progres. Akun & API key hanya dibuat jika belum ada.
  if (seedContent(db)) console.log('[seed] konten kurikulum awal dimasukkan');
  else {
    const added = syncContent(db);
    if (added.eras || added.chapters || added.videos) {
      console.log(`[seed] konten baru ditambahkan: era=${added.eras} bab=${added.chapters} video=${added.videos}`);
    }
  }
  backfillWikiTitles(db); // database lama: isi wiki_title yang masih kosong
  seedAccounts(db);
}

const app = createApp(db);
const server = app.listen(config.port, () => {
  console.log(`[core-service] ${config.env} listening on :${config.port} (db: ${config.dbPath})`);
});

function shutdown(signal) {
  console.log(`[core-service] ${signal} diterima, menutup server...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
