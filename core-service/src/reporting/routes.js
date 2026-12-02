'use strict';
const express = require('express');
const { idParam } = require('../shared/schemas');
const { validate } = require('../shared/middleware');

/** Endpoint baca-saja untuk panel admin di aplikasi. Semuanya butuh JWT dengan role admin. */
function reportingRoutes({ reporting }, mw) {
  const r = express.Router();
  const admin = [mw.auth, mw.admin];

  // GET /api/admin/overview -> angka ringkas dasbor admin + percobaan kuis terbaru
  r.get('/admin/overview', admin, (req, res) => res.json(reporting.overview()));

  // GET /api/admin/curriculum -> era & bab + jumlah soal aktif/draf + siswa yang menuntaskan
  r.get('/admin/curriculum', admin, (req, res) => res.json({ data: reporting.curriculumOverview() }));

  // GET /api/admin/students -> semua siswa + ringkasan progres
  r.get('/admin/students', admin, (req, res) => res.json({ data: reporting.listStudents() }));

  // GET /api/admin/students/:id -> progres lengkap satu siswa
  r.get('/admin/students/:id', admin, validate(idParam, 'params'), (req, res) => {
    res.json(reporting.studentDetail(req.valid.params.id));
  });

  // GET /api/admin/chapters/:id/results -> siswa yang mengerjakan bab ini + statistik
  r.get('/admin/chapters/:id/results', admin, validate(idParam, 'params'), (req, res) => {
    res.json(reporting.chapterResults(req.valid.params.id));
  });

  return r;
}

module.exports = { reportingRoutes };
