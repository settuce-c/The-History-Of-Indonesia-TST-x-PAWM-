'use strict';
const express = require('express');
const { z, id } = require('../shared/schemas');
const { validate } = require('../shared/middleware');

/**
 * "Kelas Edvanta": katalog kelas dari Edvanta (classroom-service kelompok mitra), lewat backend kita.
 * Aplikasi tidak pernah memanggil Edvanta langsung, jadi API key Edvanta tetap di server (STB).
 */
const catalogQuery = z.object({
  chapterId: id.optional(),
  q: z.string().trim().min(2).max(60).optional(),
});

function edvantaRoutes({ curriculum, progress, edvanta }, mw) {
  const r = express.Router();

  // GET /api/edvanta/classes?chapterId=&q= -> kelas terkait topik bab + semua kelas (maks. 30).
  // Selalu 200: bila Edvanta mati / belum dikonfigurasi, available=false dan kartunya disembunyikan.
  r.get('/edvanta/classes', mw.auth, validate(catalogQuery, 'query'), async (req, res) => {
    let chapter = null;
    if (req.valid.query.chapterId) {
      chapter = curriculum.requireChapter(req.valid.query.chapterId);
      progress.assertChapterAccessible(req.user.id, chapter);
    }
    res.json(await edvanta.catalog({ chapter, q: req.valid.query.q }));
  });

  return r;
}

module.exports = { edvantaRoutes };
