'use strict';
const express = require('express');
const { z, id } = require('../shared/schemas');
const { validate } = require('../shared/middleware');
const { AppError } = require('../shared/errors');

/**
 * "Sapa Nusantara": bahasa daerah & frasa dari LingoGo (API kelompok mitra), lewat backend kita.
 * Aplikasi tidak pernah memanggil LingoGo langsung, jadi API key LingoGo tetap di server (STB).
 */
const featuredQuery = z.object({ chapterId: id.optional() });
const searchQuery = z.object({ q: z.string().trim().min(2).max(60) });
const cityParam = z.object({ code: z.string().trim().regex(/^[\w.-]{1,20}$/, 'Kode kota tidak valid') });
const bookQuery = z.object({ lang: z.string().trim().regex(/^[A-Za-z_-]{2,12}$/, 'Kode bahasa tidak valid').optional() });

function lingogoRoutes({ curriculum, progress, lingogo }, mw) {
  const r = express.Router();

  // GET /api/lingogo/featured?chapterId= -> kota bersejarah dari bab + frasa sapaan (kartu dashboard).
  // Selalu 200: bila LingoGo mati / belum dikonfigurasi, available=false dan kartunya disembunyikan.
  r.get('/lingogo/featured', mw.auth, validate(featuredQuery, 'query'), async (req, res) => {
    let chapter = null;
    if (req.valid.query.chapterId) {
      chapter = curriculum.requireChapter(req.valid.query.chapterId);
      progress.assertChapterAccessible(req.user.id, chapter);
    }
    res.json(await lingogo.featured(chapter));
  });

  // GET /api/lingogo/cities?q=surabaya -> cari kota lain
  r.get('/lingogo/cities', mw.auth, validate(searchQuery, 'query'), async (req, res) => {
    res.json(await lingogo.searchCities(req.valid.query.q));
  });

  // GET /api/lingogo/cities/:code/phrasebook?lang= -> semua frasa satu kota, per kategori
  r.get(
    '/lingogo/cities/:code/phrasebook',
    mw.auth,
    validate(cityParam, 'params'),
    validate(bookQuery, 'query'),
    async (req, res) => {
      const book = await lingogo.phrasebook(req.valid.params.code, req.valid.query.lang);
      if (!book) {
        throw new AppError(
          503,
          'LINGOGO_UNAVAILABLE',
          'Data bahasa daerah dari LingoGo sedang tidak tersedia atau kota tidak ditemukan. Coba lagi nanti.'
        );
      }
      res.json(book);
    }
  );

  return r;
}

module.exports = { lingogoRoutes };
