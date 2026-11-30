'use strict';
/**
 * Data contoh kurikulum sejarah Indonesia.
 *
 * - videoUrl = video YouTube asli dari kanal edukasi. Semua sudah dicek: video ada, boleh di-embed,
 *   dan tidak dibatasi umur (YouTube oEmbed + status pemutaran, 30 Nov 2026).
 * - Konten baru di file ini otomatis ditambahkan ke database yang sudah berjalan saat service start
 *   (lihat syncContent di seed.js), tanpa menghapus akun maupun progres belajar.
 * - Tahun untuk masa awal (Kutai, Tarumanegara) bersifat perkiraan ("sekitar abad ke-5").
 * - Koordinat adalah perkiraan lokasi situs/kota, cukup untuk penanda peta.
 * - wikiTitle = judul artikel id.wikipedia.org (sudah diperiksa ada) untuk bagian "Baca lebih lanjut".
 * - answer = indeks (mulai 0) pilihan yang benar.
 */

const yt = (id) => `https://www.youtube.com/watch?v=${id}`;

// ---------------- Historical Knowledge: peristiwa & tokoh ----------------
const items = {
  // --- Kutai & Tarumanegara ---
  yupa: { kind: 'event', wikiTitle: 'Prasasti Yupa', name: 'Penulisan Prasasti Yupa', year: 400, location: 'Muara Kaman, Kutai Kartanegara', region: 'Kalimantan Timur', lat: -0.18, lng: 116.72, description: 'Tujuh tiang batu bertulisan huruf Pallawa berbahasa Sanskerta, bukti tertulis tertua kerajaan Hindu di Indonesia (sekitar abad ke-4/5 M).' },
  mulawarman: { kind: 'figure', wikiTitle: 'Mulawarman', name: 'Mulawarman', year: 400, location: 'Muara Kaman, Kutai Kartanegara', region: 'Kalimantan Timur', lat: -0.18, lng: 116.72, description: 'Raja Kutai paling terkenal, cucu Kudungga dan putra Aswawarman. Menurut Prasasti Yupa ia menyedekahkan 20.000 ekor sapi kepada kaum brahmana.' },
  purnawarman: { kind: 'figure', wikiTitle: 'Purnawarman', name: 'Purnawarman', year: 450, location: 'Bogor', region: 'Jawa Barat', lat: -6.55, lng: 106.69, description: 'Raja Tarumanegara paling terkenal (sekitar abad ke-5). Dalam prasastinya ia digambarkan sebagai titisan Dewa Wisnu.' },
  ciaruteun: { kind: 'event', wikiTitle: 'Prasasti Ciaruteun', name: 'Prasasti Ciaruteun', year: 450, location: 'Ciaruteun Ilir, Cibungbulang, Bogor', region: 'Jawa Barat', lat: -6.55, lng: 106.69, description: 'Prasasti Tarumanegara dengan pahatan sepasang telapak kaki Purnawarman yang diibaratkan telapak kaki Dewa Wisnu.' },
  tugu: { kind: 'event', wikiTitle: 'Prasasti Tugu', name: 'Prasasti Tugu', year: 450, location: 'Tugu, Koja, Jakarta Utara', region: 'DKI Jakarta', lat: -6.13, lng: 106.92, description: 'Prasasti terpanjang Tarumanegara; mencatat penggalian Sungai Candrabhaga dan Sungai Gomati sepanjang 6.122 tombak untuk irigasi dan pencegahan banjir.' },

  // --- Sriwijaya ---
  kedukanBukit: { kind: 'event', wikiTitle: 'Prasasti Kedukan Bukit', name: 'Prasasti Kedukan Bukit', year: 682, location: 'Kedukan Bukit, Palembang', region: 'Sumatera Selatan', lat: -2.99, lng: 104.73, description: 'Prasasti tertua Sriwijaya (605 Saka/682 M) berbahasa Melayu Kuno; menceritakan perjalanan suci (siddhayatra) Dapunta Hyang.' },
  jayanasa: { kind: 'figure', name: 'Dapunta Hyang Sri Jayanasa', year: 682, location: 'Palembang', region: 'Sumatera Selatan', lat: -2.98, lng: 104.76, description: 'Pendiri Kerajaan Sriwijaya menurut Prasasti Kedukan Bukit.' },
  itsing: { kind: 'event', wikiTitle: 'Yijing (biksu)', name: 'Kunjungan I-Tsing ke Sriwijaya', year: 671, location: 'Palembang', region: 'Sumatera Selatan', lat: -2.98, lng: 104.76, description: 'Biksu Tiongkok I-Tsing singgah dan belajar tata bahasa Sanskerta di Sriwijaya dalam perjalanan ke India; ia mencatat Sriwijaya sebagai pusat pembelajaran agama Buddha.' },
  balaputradewa: { kind: 'figure', wikiTitle: 'Balaputradewa', name: 'Balaputradewa', year: 860, location: 'Palembang', region: 'Sumatera Selatan', lat: -2.98, lng: 104.76, description: 'Raja Sriwijaya abad ke-9 dari wangsa Syailendra; disebut dalam Prasasti Nalanda karena membangun asrama bagi pelajar Sriwijaya di Nalanda, India.' },
  chola: { kind: 'event', name: 'Serangan Kerajaan Chola ke Sriwijaya', year: 1025, location: 'Selat Malaka', region: 'Sumatra dan Semenanjung Malaya', lat: 2.5, lng: 101.5, description: 'Raja Rajendra Chola I dari India Selatan menyerang pusat-pusat Sriwijaya; serangan ini melemahkan dominasi maritim Sriwijaya.' },

  // --- Majapahit ---
  majapahit: { kind: 'event', name: 'Berdirinya Kerajaan Majapahit', year: 1293, location: 'Trowulan, Mojokerto', region: 'Jawa Timur', lat: -7.56, lng: 112.38, description: 'Raden Wijaya memanfaatkan pasukan Mongol untuk mengalahkan Jayakatwang dari Kediri, lalu mengusir pasukan Mongol dan mendirikan Majapahit.' },
  raden_wijaya: { kind: 'figure', wikiTitle: 'Raden Wijaya', name: 'Raden Wijaya', year: 1293, location: 'Trowulan, Mojokerto', region: 'Jawa Timur', lat: -7.56, lng: 112.38, description: 'Pendiri dan raja pertama Majapahit, bergelar Kertarajasa Jayawardhana.' },
  palapa: { kind: 'event', wikiTitle: 'Sumpah Palapa', name: 'Sumpah Palapa', year: 1336, location: 'Trowulan, Mojokerto', region: 'Jawa Timur', lat: -7.56, lng: 112.38, description: 'Sumpah Gajah Mada saat diangkat menjadi mahapatih: ia tidak akan menikmati palapa sebelum menyatukan Nusantara.' },
  gajah_mada: { kind: 'figure', wikiTitle: 'Gajah Mada', name: 'Gajah Mada', year: 1336, location: 'Trowulan, Mojokerto', region: 'Jawa Timur', lat: -7.56, lng: 112.38, description: 'Mahapatih Majapahit yang terkenal dengan Sumpah Palapa dan perannya memperluas pengaruh Majapahit.' },
  hayam_wuruk: { kind: 'figure', wikiTitle: 'Hayam Wuruk', name: 'Hayam Wuruk', year: 1350, yearEnd: 1389, location: 'Trowulan, Mojokerto', region: 'Jawa Timur', lat: -7.56, lng: 112.38, description: 'Raja Majapahit (bergelar Rajasanagara) yang memerintah pada masa puncak kejayaan kerajaan.' },
  negarakertagama: { kind: 'event', wikiTitle: 'Kakawin Nagarakretagama', name: 'Penulisan Kakawin Negarakertagama', year: 1365, location: 'Trowulan, Mojokerto', region: 'Jawa Timur', lat: -7.56, lng: 112.38, description: 'Karya Mpu Prapanca yang menggambarkan wilayah, pemerintahan, dan kehidupan Majapahit pada masa Hayam Wuruk.' },

  // --- Samudra Pasai ---
  malik_saleh: { kind: 'figure', name: 'Sultan Malik as-Saleh', year: 1297, location: 'Samudera, Aceh Utara', region: 'Aceh', lat: 5.16, lng: 97.27, description: 'Pendiri dan sultan pertama Samudra Pasai (nama asli Meurah Silu). Nisan makamnya bertarikh 696 H/1297 M.' },
  nisan_malik: { kind: 'event', name: 'Nisan Makam Sultan Malik as-Saleh', year: 1297, location: 'Samudera, Aceh Utara', region: 'Aceh', lat: 5.16, lng: 97.27, description: 'Nisan bertarikh 1297 M yang menjadi salah satu bukti tertua kerajaan Islam di Nusantara.' },
  ibnu_battuta: { kind: 'event', wikiTitle: 'Ibnu Batutah', name: 'Kunjungan Ibnu Battuta ke Samudra Pasai', year: 1345, location: 'Samudera, Aceh Utara', region: 'Aceh', lat: 5.16, lng: 97.27, description: 'Penjelajah asal Maroko, Ibnu Battuta, singgah di Samudra Pasai dan mencatat sultannya sebagai penganut mazhab Syafi\'i yang taat.' },

  // --- Demak ---
  demak: { kind: 'event', name: 'Berdirinya Kesultanan Demak', year: 1478, location: 'Demak', region: 'Jawa Tengah', lat: -6.89, lng: 110.64, description: 'Kerajaan Islam pertama di Pulau Jawa, didirikan Raden Patah seiring melemahnya Majapahit.' },
  raden_patah: { kind: 'figure', wikiTitle: 'Raden Patah', name: 'Raden Patah', year: 1478, location: 'Demak', region: 'Jawa Tengah', lat: -6.89, lng: 110.64, description: 'Pendiri dan sultan pertama Kesultanan Demak.' },
  masjid_demak: { kind: 'event', wikiTitle: 'Masjid Agung Demak', name: 'Pembangunan Masjid Agung Demak', year: 1479, location: 'Demak', region: 'Jawa Tengah', lat: -6.89, lng: 110.64, description: 'Masjid yang menurut tradisi dibangun oleh Wali Songo; salah satu tiang utamanya (saka tatal) dikaitkan dengan Sunan Kalijaga.' },
  pati_unus: { kind: 'event', wikiTitle: 'Pati Unus', name: 'Serangan Pati Unus ke Malaka', year: 1513, location: 'Malaka', region: 'Semenanjung Malaya', lat: 2.19, lng: 102.25, description: 'Pati Unus memimpin armada Demak menyerang Portugis di Malaka sehingga dijuluki Pangeran Sabrang Lor.' },
  sunda_kelapa: { kind: 'event', name: 'Penaklukan Sunda Kelapa', year: 1527, location: 'Sunda Kelapa, Jakarta Utara', region: 'DKI Jakarta', lat: -6.12, lng: 106.81, description: 'Fatahillah merebut Sunda Kelapa dari pengaruh Portugis pada 22 Juni 1527 dan menamainya Jayakarta.' },
  fatahillah: { kind: 'figure', wikiTitle: 'Fatahillah', name: 'Fatahillah', year: 1527, location: 'Sunda Kelapa, Jakarta Utara', region: 'DKI Jakarta', lat: -6.12, lng: 106.81, description: 'Panglima Demak yang menaklukkan Sunda Kelapa dan mengganti namanya menjadi Jayakarta.' },

  // --- Mataram Islam ---
  mataram: { kind: 'event', name: 'Berdirinya Kesultanan Mataram', year: 1586, location: 'Kotagede, Yogyakarta', region: 'DI Yogyakarta', lat: -7.83, lng: 110.4, description: 'Sutawijaya (Panembahan Senopati) membangun Mataram di Kotagede, bekas Alas Mentaok yang diberikan kepada ayahnya, Ki Ageng Pemanahan.' },
  senopati: { kind: 'figure', wikiTitle: 'Senapati dari Mataram', name: 'Panembahan Senopati', year: 1586, location: 'Kotagede, Yogyakarta', region: 'DI Yogyakarta', lat: -7.83, lng: 110.4, description: 'Nama asli Sutawijaya; pendiri Kesultanan Mataram Islam.' },
  sultan_agung: { kind: 'figure', wikiTitle: 'Sultan Agung dari Mataram', name: 'Sultan Agung', year: 1613, yearEnd: 1645, location: 'Kerta, Bantul', region: 'DI Yogyakarta', lat: -7.86, lng: 110.4, description: 'Raja Mataram pada masa kejayaan; menyerang VOC di Batavia dan memperkenalkan kalender Jawa.' },
  serangan_batavia: { kind: 'event', name: 'Serangan Mataram ke Batavia', year: 1628, yearEnd: 1629, location: 'Batavia (Jakarta)', region: 'DKI Jakarta', lat: -6.13, lng: 106.81, description: 'Dua kali serangan pasukan Sultan Agung ke Batavia (1628 dan 1629) yang gagal, antara lain karena lumbung padi pasukan Mataram dihancurkan VOC.' },
  giyanti: { kind: 'event', wikiTitle: 'Perjanjian Giyanti', name: 'Perjanjian Giyanti', year: 1755, location: 'Giyanti, Karanganyar', region: 'Jawa Tengah', lat: -7.59, lng: 110.95, description: 'Perjanjian 13 Februari 1755 yang membagi Mataram menjadi Kasunanan Surakarta dan Kesultanan Yogyakarta.' },

  // --- VOC ---
  houtman: { kind: 'event', name: 'Kedatangan Cornelis de Houtman di Banten', year: 1596, location: 'Banten Lama, Serang', region: 'Banten', lat: -6.04, lng: 106.15, description: 'Ekspedisi Belanda pertama yang tiba di Nusantara untuk mencari rempah-rempah.' },
  voc: { kind: 'event', name: 'Pendirian VOC', year: 1602, location: 'Amsterdam', region: 'Belanda', lat: 52.37, lng: 4.9, description: 'Vereenigde Oostindische Compagnie didirikan pada 20 Maret 1602 sebagai gabungan perusahaan dagang Belanda dan diberi hak oktroi.' },
  coen: { kind: 'figure', wikiTitle: 'Jan Pieterszoon Coen', name: 'Jan Pieterszoon Coen', year: 1619, location: 'Batavia (Jakarta)', region: 'DKI Jakarta', lat: -6.13, lng: 106.81, description: 'Gubernur Jenderal VOC yang merebut Jayakarta dan mendirikan Batavia.' },
  batavia: { kind: 'event', wikiTitle: 'Batavia', name: 'Pendirian Batavia', year: 1619, location: 'Batavia (Jakarta)', region: 'DKI Jakarta', lat: -6.13, lng: 106.81, description: 'VOC merebut Jayakarta dan menjadikannya Batavia, pusat kekuasaan VOC di Asia.' },
  voc_bubar: { kind: 'event', name: 'Pembubaran VOC', year: 1799, location: 'Batavia (Jakarta)', region: 'DKI Jakarta', lat: -6.13, lng: 106.81, description: 'VOC dibubarkan pada 31 Desember 1799 akibat korupsi, utang besar, dan biaya perang; wilayahnya diambil alih pemerintah Belanda.' },

  // --- Tanam Paksa ---
  van_den_bosch: { kind: 'figure', wikiTitle: 'Johannes van den Bosch', name: 'Johannes van den Bosch', year: 1830, location: 'Batavia (Jakarta)', region: 'DKI Jakarta', lat: -6.13, lng: 106.81, description: 'Gubernur Jenderal Hindia Belanda yang memberlakukan Cultuurstelsel (Tanam Paksa) mulai 1830.' },
  tanam_paksa: { kind: 'event', name: 'Pemberlakuan Tanam Paksa', year: 1830, yearEnd: 1870, location: 'Pulau Jawa', region: 'Jawa', lat: -7.3, lng: 110.0, description: 'Petani wajib menyisihkan sebagian tanah (seperlima) untuk tanaman ekspor seperti kopi, tebu, dan nila.' },
  grobogan: { kind: 'event', name: 'Bencana Kelaparan di Grobogan', year: 1849, yearEnd: 1850, location: 'Grobogan', region: 'Jawa Tengah', lat: -7.02, lng: 110.92, description: 'Salah satu bencana kelaparan besar akibat beban Tanam Paksa, selain di Cirebon dan Demak.' },
  multatuli: { kind: 'figure', wikiTitle: 'Eduard Douwes Dekker', name: 'Eduard Douwes Dekker (Multatuli)', year: 1860, location: 'Rangkasbitung, Lebak', region: 'Banten', lat: -6.36, lng: 106.25, description: 'Mantan asisten residen Lebak yang menulis novel Max Havelaar untuk mengkritik penindasan pada masa Tanam Paksa.' },
  max_havelaar: { kind: 'event', wikiTitle: 'Max Havelaar', name: 'Terbitnya Novel Max Havelaar', year: 1860, location: 'Amsterdam', region: 'Belanda', lat: 52.37, lng: 4.9, description: 'Novel karya Multatuli yang membuka mata publik Belanda tentang penderitaan rakyat Hindia Belanda.' },
  uu_agraria: { kind: 'event', wikiTitle: 'Undang-Undang Agraria 1870', name: 'Undang-Undang Agraria 1870', year: 1870, location: 'Batavia (Jakarta)', region: 'DKI Jakarta', lat: -6.13, lng: 106.81, description: 'Agrarische Wet membuka Hindia Belanda bagi modal swasta dan menandai berakhirnya Tanam Paksa (era ekonomi liberal).' },

  // --- Politik Etis & Kebangkitan Nasional ---
  van_deventer: { kind: 'figure', wikiTitle: 'Conrad Theodor van Deventer', name: 'Conrad Theodor van Deventer', year: 1899, location: 'Belanda', region: 'Belanda', lat: 52.37, lng: 4.9, description: 'Penulis artikel "Een Eereschuld" (Utang Kehormatan) yang mendorong lahirnya Politik Etis.' },
  eereschuld: { kind: 'event', name: 'Artikel Een Eereschuld', year: 1899, location: 'Belanda', region: 'Belanda', lat: 52.37, lng: 4.9, description: 'Artikel di majalah De Gids yang menyatakan Belanda berutang budi kepada rakyat Hindia Belanda.' },
  politik_etis: { kind: 'event', wikiTitle: 'Politik Etis', name: 'Pemberlakuan Politik Etis', year: 1901, location: 'Batavia (Jakarta)', region: 'DKI Jakarta', lat: -6.13, lng: 106.81, description: 'Kebijakan balas budi berisi tiga program: irigasi, emigrasi, dan edukasi.' },
  budi_utomo: { kind: 'event', wikiTitle: 'Boedi Oetomo', name: 'Berdirinya Budi Utomo', year: 1908, location: 'STOVIA, Jakarta Pusat', region: 'DKI Jakarta', lat: -6.18, lng: 106.84, description: 'Organisasi modern pertama, didirikan mahasiswa STOVIA pada 20 Mei 1908; tanggalnya diperingati sebagai Hari Kebangkitan Nasional.' },
  sutomo: { kind: 'figure', wikiTitle: 'Soetomo', name: 'dr. Sutomo', year: 1908, location: 'STOVIA, Jakarta Pusat', region: 'DKI Jakarta', lat: -6.18, lng: 106.84, description: 'Mahasiswa STOVIA yang bersama rekan-rekannya mendirikan Budi Utomo, terinspirasi gagasan dr. Wahidin Sudirohusodo.' },
  sumpah_pemuda: { kind: 'event', wikiTitle: 'Sumpah Pemuda', name: 'Sumpah Pemuda', year: 1928, location: 'Jalan Kramat Raya 106, Jakarta Pusat', region: 'DKI Jakarta', lat: -6.18, lng: 106.84, description: 'Ikrar Kongres Pemuda II pada 28 Oktober 1928: satu tanah air, satu bangsa, dan menjunjung bahasa persatuan, bahasa Indonesia.' },

  // --- Mataram Kuno ---
  canggal: { kind: 'event', wikiTitle: 'Prasasti Canggal', name: 'Prasasti Canggal', year: 732, location: 'Gunung Wukir, Salam, Magelang', region: 'Jawa Tengah', lat: -7.62, lng: 110.3, description: 'Prasasti bertarikh 654 Saka (732 M) yang mencatat pendirian lingga oleh Raja Sanjaya di bukit Kunjarakunja.' },
  sanjaya: { kind: 'figure', wikiTitle: 'Sanjaya dari Mataram', name: 'Raja Sanjaya', year: 732, location: 'Magelang', region: 'Jawa Tengah', lat: -7.62, lng: 110.3, description: 'Raja Mataram Kuno yang disebut dalam Prasasti Canggal; namanya dipakai untuk wangsa Sanjaya yang beragama Hindu Siwa.' },
  borobudur: { kind: 'event', wikiTitle: 'Borobudur', name: 'Pembangunan Candi Borobudur', year: 825, location: 'Borobudur, Magelang', region: 'Jawa Tengah', lat: -7.61, lng: 110.2, description: 'Candi Buddha Mahayana terbesar di dunia, dibangun wangsa Syailendra dan diperkirakan rampung pada masa Raja Samaratungga (sekitar 825 M).' },
  rakai_pikatan: { kind: 'figure', wikiTitle: 'Rakai Pikatan', name: 'Rakai Pikatan', year: 856, location: 'Prambanan, Sleman', region: 'DI Yogyakarta', lat: -7.75, lng: 110.49, description: 'Raja dari wangsa Sanjaya yang menikahi Pramodawardhani, putri Samaratungga dari wangsa Syailendra; ia dikaitkan dengan pembangunan Candi Prambanan.' },
  prambanan: { kind: 'event', wikiTitle: 'Candi Prambanan', name: 'Peresmian Candi Prambanan', year: 856, location: 'Prambanan, Sleman', region: 'DI Yogyakarta', lat: -7.75, lng: 110.49, description: 'Kompleks candi Hindu terbesar di Indonesia untuk Trimurti (Siwa, Wisnu, Brahma). Prasasti Siwagrha (856 M) diduga mencatat peresmiannya.' },
  mpu_sindok: { kind: 'figure', wikiTitle: 'Mpu Sindok', name: 'Mpu Sindok', year: 929, location: 'Tamwlang, Jombang', region: 'Jawa Timur', lat: -7.55, lng: 112.23, description: 'Raja yang memindahkan pusat Kerajaan Mataram Kuno (Medang) ke Jawa Timur pada 929 M dan mendirikan wangsa Isyana.' },

  // --- Kediri & Singhasari ---
  airlangga: { kind: 'figure', wikiTitle: 'Airlangga', name: 'Airlangga', year: 1019, yearEnd: 1042, location: 'Kahuripan, Sidoarjo', region: 'Jawa Timur', lat: -7.45, lng: 112.7, description: 'Raja Kahuripan yang membangun kembali kerajaan setelah serangan Wurawari; sebelum turun takhta ia membagi kerajaannya menjadi Janggala dan Panjalu (Kediri).' },
  jayabaya: { kind: 'figure', wikiTitle: 'Jayabaya', name: 'Jayabaya', year: 1135, yearEnd: 1157, location: 'Kediri', region: 'Jawa Timur', lat: -7.82, lng: 112.01, description: 'Raja Kediri pada masa kejayaan; terkenal lewat ramalan "Jangka Jayabaya". Kakawin Bharatayudha ditulis pada masa pemerintahannya.' },
  ken_arok: { kind: 'figure', wikiTitle: 'Ken Arok', name: 'Ken Arok', year: 1222, location: 'Tumapel (Singosari), Malang', region: 'Jawa Timur', lat: -7.89, lng: 112.66, description: 'Pendiri Kerajaan Singhasari dan wangsa Rajasa setelah mengalahkan Kertajaya dari Kediri pada 1222.' },
  ganter: { kind: 'event', name: 'Pertempuran Ganter', year: 1222, location: 'Ganter, Malang', region: 'Jawa Timur', lat: -7.98, lng: 112.63, description: 'Pertempuran ketika Ken Arok mengalahkan Kertajaya, raja terakhir Kediri, sehingga Singhasari berdiri.' },
  kertanegara: { kind: 'figure', wikiTitle: 'Kertanagara', name: 'Kertanegara', year: 1268, yearEnd: 1292, location: 'Singosari, Malang', region: 'Jawa Timur', lat: -7.89, lng: 112.66, description: 'Raja terbesar Singhasari yang mencanangkan Ekspedisi Pamalayu dan menolak tunduk kepada Kubilai Khan; tewas dalam serangan Jayakatwang pada 1292.' },
  pamalayu: { kind: 'event', wikiTitle: 'Ekspedisi Pamalayu', name: 'Ekspedisi Pamalayu', year: 1275, location: 'Dharmasraya', region: 'Sumatera Barat', lat: -1.0, lng: 101.6, description: 'Ekspedisi Singhasari ke Melayu (Sumatra) untuk memperluas pengaruh dan membendung ancaman Mongol.' },

  // --- Kesultanan Aceh ---
  ali_mughayat: { kind: 'figure', wikiTitle: 'Ali Mughayat Syah', name: 'Sultan Ali Mughayat Syah', year: 1514, yearEnd: 1530, location: 'Banda Aceh', region: 'Aceh', lat: 5.55, lng: 95.32, description: 'Sultan pertama Kesultanan Aceh Darussalam yang menyatukan kerajaan-kerajaan kecil di ujung utara Sumatra.' },
  iskandar_muda: { kind: 'figure', wikiTitle: 'Iskandar Muda', name: 'Sultan Iskandar Muda', year: 1607, yearEnd: 1636, location: 'Banda Aceh', region: 'Aceh', lat: 5.55, lng: 95.32, description: 'Sultan Aceh pada masa kejayaan; menguasai pesisir barat dan timur Sumatra serta menyerang Portugis di Malaka.' },
  serangan_malaka: { kind: 'event', name: 'Serangan Aceh ke Portugis di Malaka', year: 1629, location: 'Malaka', region: 'Semenanjung Malaya', lat: 2.19, lng: 102.25, description: 'Armada besar Sultan Iskandar Muda menyerang Malaka yang dikuasai Portugis, tetapi gagal.' },
  bustanussalatin: { kind: 'event', name: 'Penulisan Kitab Bustanussalatin', year: 1638, location: 'Banda Aceh', region: 'Aceh', lat: 5.55, lng: 95.32, description: 'Kitab sejarah dan ajaran karya Nuruddin ar-Raniri, ulama di istana Sultan Iskandar Tsani.' },
  safiatuddin: { kind: 'figure', wikiTitle: 'Safiatuddin dari Aceh', name: 'Sultanah Safiatuddin', year: 1641, yearEnd: 1675, location: 'Banda Aceh', region: 'Aceh', lat: 5.55, lng: 95.32, description: 'Putri Iskandar Muda dan ratu pertama Aceh yang memerintah setelah Iskandar Tsani wafat.' },

  // --- Ternate, Tidore, Gowa-Tallo ---
  baabullah: { kind: 'figure', wikiTitle: 'Sultan Baabullah', name: 'Sultan Baabullah', year: 1570, yearEnd: 1583, location: 'Ternate', region: 'Maluku Utara', lat: 0.79, lng: 127.38, description: 'Sultan Ternate yang membalas pembunuhan ayahnya, Sultan Hairun, dan mengusir Portugis dari Ternate pada 1575.' },
  usir_portugis: { kind: 'event', name: 'Terusirnya Portugis dari Ternate', year: 1575, location: 'Ternate', region: 'Maluku Utara', lat: 0.79, lng: 127.38, description: 'Setelah pengepungan bertahun-tahun, Portugis meninggalkan benteng di Ternate. Pengaruh Ternate meluas hingga disebut menguasai 72 negeri.' },
  nuku: { kind: 'figure', wikiTitle: 'Sultan Nuku', name: 'Sultan Nuku', year: 1780, yearEnd: 1805, location: 'Tidore', region: 'Maluku Utara', lat: 0.68, lng: 127.4, description: 'Sultan Tidore yang berhasil melawan VOC dan membawa Tidore ke masa kejayaan pada akhir abad ke-18.' },
  hasanuddin: { kind: 'figure', wikiTitle: 'Sultan Hasanuddin', name: 'Sultan Hasanuddin', year: 1653, yearEnd: 1669, location: 'Somba Opu, Gowa', region: 'Sulawesi Selatan', lat: -5.19, lng: 119.41, description: 'Sultan Gowa yang gigih melawan monopoli VOC sehingga dijuluki "Ayam Jantan dari Timur".' },
  bongaya: { kind: 'event', wikiTitle: 'Perjanjian Bongaya', name: 'Perjanjian Bongaya', year: 1667, location: 'Bongaya, Makassar', region: 'Sulawesi Selatan', lat: -5.15, lng: 119.42, description: 'Perjanjian 18 November 1667 yang mengakhiri perang Gowa melawan VOC; Gowa harus mengakui monopoli dagang VOC.' },

  // --- Perlawanan terhadap kolonial ---
  pattimura: { kind: 'figure', wikiTitle: 'Pattimura', name: 'Kapitan Pattimura', year: 1817, location: 'Saparua, Maluku Tengah', region: 'Maluku', lat: -3.58, lng: 128.66, description: 'Thomas Matulessy, pemimpin perlawanan rakyat Maluku pada 1817; dihukum gantung Belanda pada Desember 1817.' },
  duurstede: { kind: 'event', name: 'Perebutan Benteng Duurstede', year: 1817, location: 'Saparua, Maluku Tengah', region: 'Maluku', lat: -3.58, lng: 128.66, description: 'Pasukan Pattimura merebut Benteng Duurstede di Saparua pada Mei 1817.' },
  imam_bonjol: { kind: 'figure', wikiTitle: 'Tuanku Imam Bonjol', name: 'Tuanku Imam Bonjol', year: 1821, yearEnd: 1837, location: 'Bonjol, Pasaman', region: 'Sumatera Barat', lat: 0.03, lng: 100.22, description: 'Pemimpin kaum Padri melawan Belanda; ditangkap setelah Benteng Bonjol jatuh pada 1837 lalu diasingkan hingga wafat di Minahasa.' },
  diponegoro: { kind: 'figure', wikiTitle: 'Pangeran Diponegoro', name: 'Pangeran Diponegoro', year: 1825, yearEnd: 1830, location: 'Tegalrejo, Yogyakarta', region: 'DI Yogyakarta', lat: -7.78, lng: 110.35, description: 'Pangeran Yogyakarta yang memimpin Perang Jawa (1825–1830), salah satu perang termahal bagi Belanda.' },
  penangkapan_diponegoro: { kind: 'event', name: 'Penangkapan Pangeran Diponegoro', year: 1830, location: 'Magelang', region: 'Jawa Tengah', lat: -7.48, lng: 110.22, description: 'Diponegoro ditangkap Jenderal De Kock saat diundang berunding di Magelang pada 28 Maret 1830, lalu diasingkan ke Manado dan Makassar.' },
  perang_aceh: { kind: 'event', wikiTitle: 'Perang Aceh', name: 'Perang Aceh', year: 1873, yearEnd: 1904, location: 'Banda Aceh', region: 'Aceh', lat: 5.55, lng: 95.32, description: 'Perang panjang rakyat Aceh melawan Belanda dengan tokoh Teuku Umar, Cut Nyak Dhien, dan Teuku Cik Di Tiro.' },
  cut_nyak_dhien: { kind: 'figure', wikiTitle: 'Cut Nyak Dhien', name: 'Cut Nyak Dhien', year: 1880, yearEnd: 1905, location: 'Meulaboh, Aceh Barat', region: 'Aceh', lat: 4.14, lng: 96.13, description: 'Pejuang perempuan Aceh yang melanjutkan perlawanan setelah suaminya, Teuku Umar, gugur; ditangkap 1905 dan diasingkan ke Sumedang.' },

  // --- Organisasi pergerakan nasional ---
  sarekat_islam: { kind: 'event', wikiTitle: 'Sarekat Islam', name: 'Berdirinya Sarekat Islam', year: 1912, location: 'Surakarta', region: 'Jawa Tengah', lat: -7.57, lng: 110.82, description: 'Berawal dari Sarekat Dagang Islam yang didirikan Haji Samanhudi; di bawah H.O.S. Tjokroaminoto menjadi organisasi massa terbesar pada masanya.' },
  tjokroaminoto: { kind: 'figure', wikiTitle: 'Oemar Said Tjokroaminoto', name: 'H.O.S. Tjokroaminoto', year: 1912, location: 'Surabaya', region: 'Jawa Timur', lat: -7.25, lng: 112.75, description: 'Pemimpin Sarekat Islam yang dijuluki "Raja Jawa tanpa Mahkota"; rumahnya di Surabaya menjadi tempat belajar tokoh muda seperti Sukarno.' },
  indische_partij: { kind: 'event', wikiTitle: 'Indische Partij', name: 'Berdirinya Indische Partij', year: 1912, location: 'Bandung', region: 'Jawa Barat', lat: -6.91, lng: 107.61, description: 'Partai politik pertama di Hindia Belanda (25 Desember 1912) yang terang-terangan menuntut kemerdekaan; didirikan Tiga Serangkai.' },
  muhammadiyah: { kind: 'event', wikiTitle: 'Muhammadiyah', name: 'Berdirinya Muhammadiyah', year: 1912, location: 'Kauman, Yogyakarta', region: 'DI Yogyakarta', lat: -7.8, lng: 110.36, description: 'Organisasi Islam yang didirikan K.H. Ahmad Dahlan pada 18 November 1912, bergerak di bidang pendidikan, kesehatan, dan sosial.' },
  ki_hajar: { kind: 'figure', wikiTitle: 'Ki Hadjar Dewantara', name: 'Ki Hajar Dewantara', year: 1922, location: 'Yogyakarta', region: 'DI Yogyakarta', lat: -7.8, lng: 110.37, description: 'Nama asli Suwardi Suryaningrat; anggota Tiga Serangkai yang mendirikan Taman Siswa (1922). Hari lahirnya, 2 Mei, diperingati sebagai Hari Pendidikan Nasional.' },
  pni: { kind: 'event', wikiTitle: 'Partai Nasional Indonesia', name: 'Berdirinya Partai Nasional Indonesia', year: 1927, location: 'Bandung', region: 'Jawa Barat', lat: -6.91, lng: 107.61, description: 'PNI didirikan Sukarno dan kawan-kawan pada 4 Juli 1927 dengan sikap nonkooperatif terhadap pemerintah kolonial.' },
  indonesia_menggugat: { kind: 'event', wikiTitle: 'Indonesia Menggugat', name: 'Pidato Indonesia Menggugat', year: 1930, location: 'Gedung Landraad, Bandung', region: 'Jawa Barat', lat: -6.92, lng: 107.61, description: 'Pidato pembelaan Sukarno di pengadilan kolonial Bandung yang mengecam penjajahan.' },

  // --- Pendudukan Jepang ---
  kalijati: { kind: 'event', wikiTitle: 'Perjanjian Kalijati', name: 'Perjanjian Kalijati', year: 1942, location: 'Kalijati, Subang', region: 'Jawa Barat', lat: -6.53, lng: 107.66, description: 'Belanda menyerah tanpa syarat kepada Jepang pada 8 Maret 1942; berakhirlah kekuasaan Hindia Belanda.' },
  putera: { kind: 'event', wikiTitle: 'Pusat Tenaga Rakyat', name: 'Pembentukan Putera', year: 1943, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Pusat Tenaga Rakyat dipimpin Empat Serangkai: Sukarno, Mohammad Hatta, Ki Hajar Dewantara, dan K.H. Mas Mansur.' },
  peta: { kind: 'event', wikiTitle: 'Pembela Tanah Air', name: 'Pembentukan PETA', year: 1943, location: 'Bogor', region: 'Jawa Barat', lat: -6.6, lng: 106.8, description: 'Pembela Tanah Air dibentuk Oktober 1943 sebagai tentara sukarela; banyak perwiranya kelak menjadi inti TNI.' },
  romusha: { kind: 'event', wikiTitle: 'Romusha', name: 'Pengerahan Romusha', year: 1942, yearEnd: 1945, location: 'Pulau Jawa', region: 'Jawa', lat: -7.3, lng: 110.0, description: 'Kerja paksa membangun jalan, rel, benteng, dan lapangan udara; banyak pekerja meninggal karena kelaparan dan penyakit.' },
  supriyadi: { kind: 'figure', wikiTitle: 'Supriyadi', name: 'Supriyadi', year: 1945, location: 'Blitar', region: 'Jawa Timur', lat: -8.1, lng: 112.16, description: 'Komandan peleton PETA yang memimpin pemberontakan di Blitar pada 14 Februari 1945; nasibnya setelah itu tidak diketahui.' },

  // --- BPUPKI & PPKI ---
  bpupki: { kind: 'event', wikiTitle: 'Badan Penyelidik Usaha-usaha Persiapan Kemerdekaan', name: 'Sidang Pertama BPUPKI', year: 1945, location: 'Gedung Chuo Sangi In (Gedung Pancasila), Jakarta', region: 'DKI Jakarta', lat: -6.17, lng: 106.83, description: 'Sidang 29 Mei–1 Juni 1945 yang membahas dasar negara; Muh. Yamin, Soepomo, dan Sukarno menyampaikan usulan.' },
  radjiman: { kind: 'figure', wikiTitle: 'Radjiman Wedyodiningrat', name: 'dr. Radjiman Wedyodiningrat', year: 1945, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.17, lng: 106.83, description: 'Ketua BPUPKI; ia membuka sidang dengan pertanyaan tentang dasar negara Indonesia merdeka.' },
  lahir_pancasila: { kind: 'event', wikiTitle: 'Hari Lahir Pancasila', name: 'Pidato Lahirnya Pancasila', year: 1945, location: 'Gedung Chuo Sangi In (Gedung Pancasila), Jakarta', region: 'DKI Jakarta', lat: -6.17, lng: 106.83, description: 'Pidato Sukarno pada 1 Juni 1945 yang pertama kali memakai istilah "Pancasila"; kini diperingati sebagai Hari Lahir Pancasila.' },
  piagam_jakarta: { kind: 'event', wikiTitle: 'Piagam Jakarta', name: 'Piagam Jakarta', year: 1945, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.19, lng: 106.83, description: 'Rumusan dasar negara karya Panitia Sembilan pada 22 Juni 1945, kemudian menjadi dasar Pembukaan UUD 1945.' },
  sidang_ppki: { kind: 'event', wikiTitle: 'Panitia Persiapan Kemerdekaan Indonesia', name: 'Sidang PPKI 18 Agustus 1945', year: 1945, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.17, lng: 106.83, description: 'PPKI mengesahkan UUD 1945 serta memilih Sukarno dan Mohammad Hatta sebagai presiden dan wakil presiden.' },

  // --- Proklamasi ---
  rengasdengklok: { kind: 'event', wikiTitle: 'Peristiwa Rengasdengklok', name: 'Peristiwa Rengasdengklok', year: 1945, location: 'Rengasdengklok, Karawang', region: 'Jawa Barat', lat: -6.16, lng: 107.3, description: 'Pada 16 Agustus 1945 golongan muda membawa Sukarno dan Hatta ke Rengasdengklok agar proklamasi segera dilakukan tanpa campur tangan Jepang.' },
  rumah_maeda: { kind: 'event', wikiTitle: 'Museum Perumusan Naskah Proklamasi', name: 'Perumusan Naskah Proklamasi', year: 1945, location: 'Rumah Laksamana Maeda, Menteng, Jakarta', region: 'DKI Jakarta', lat: -6.2, lng: 106.83, description: 'Naskah proklamasi dirumuskan Sukarno, Hatta, dan Ahmad Soebardjo pada dini hari 17 Agustus 1945, lalu diketik Sayuti Melik.' },
  sayuti_melik: { kind: 'figure', wikiTitle: 'Sayuti Melik', name: 'Sayuti Melik', year: 1945, location: 'Menteng, Jakarta', region: 'DKI Jakarta', lat: -6.2, lng: 106.83, description: 'Tokoh golongan muda yang mengetik naskah proklamasi dengan beberapa perubahan kecil dari tulisan tangan Sukarno.' },
  proklamasi: { kind: 'event', wikiTitle: 'Proklamasi Kemerdekaan Indonesia', name: 'Pembacaan Proklamasi Kemerdekaan', year: 1945, location: 'Jalan Pegangsaan Timur 56, Jakarta', region: 'DKI Jakarta', lat: -6.2, lng: 106.85, description: 'Sukarno membacakan teks proklamasi pada Jumat, 17 Agustus 1945 pukul 10.00, didampingi Mohammad Hatta.' },
  fatmawati: { kind: 'figure', wikiTitle: 'Fatmawati', name: 'Fatmawati', year: 1945, location: 'Jalan Pegangsaan Timur 56, Jakarta', region: 'DKI Jakarta', lat: -6.2, lng: 106.85, description: 'Istri Sukarno yang menjahit bendera Merah Putih yang dikibarkan saat proklamasi (Sang Saka Merah Putih).' },

  // --- Pertempuran mempertahankan kemerdekaan ---
  hotel_yamato: { kind: 'event', wikiTitle: 'Insiden Hotel Yamato', name: 'Insiden Hotel Yamato', year: 1945, location: 'Hotel Yamato (Hotel Majapahit), Surabaya', region: 'Jawa Timur', lat: -7.26, lng: 112.74, description: 'Pada 19 September 1945 pemuda Surabaya merobek bagian biru bendera Belanda di puncak hotel sehingga tersisa Merah Putih.' },
  pertempuran_surabaya: { kind: 'event', wikiTitle: 'Pertempuran Surabaya', name: 'Pertempuran Surabaya', year: 1945, location: 'Surabaya', region: 'Jawa Timur', lat: -7.25, lng: 112.75, description: 'Pertempuran besar mulai 10 November 1945 melawan pasukan Inggris setelah tewasnya Brigjen Mallaby; kini diperingati sebagai Hari Pahlawan.' },
  bung_tomo: { kind: 'figure', wikiTitle: 'Bung Tomo', name: 'Bung Tomo', year: 1945, location: 'Surabaya', region: 'Jawa Timur', lat: -7.25, lng: 112.75, description: 'Sutomo, pemimpin pemuda yang membakar semangat rakyat Surabaya lewat siaran radio.' },
  ambarawa: { kind: 'event', wikiTitle: 'Palagan Ambarawa', name: 'Palagan Ambarawa', year: 1945, location: 'Ambarawa, Semarang', region: 'Jawa Tengah', lat: -7.26, lng: 110.4, description: 'Pertempuran yang dimenangkan pasukan Kolonel Soedirman pada 15 Desember 1945; tanggalnya diperingati sebagai Hari Juang TNI AD.' },
  bandung_lautan_api: { kind: 'event', wikiTitle: 'Bandung Lautan Api', name: 'Bandung Lautan Api', year: 1946, location: 'Bandung', region: 'Jawa Barat', lat: -6.92, lng: 107.61, description: 'Pada 24 Maret 1946 pejuang dan warga membakar Bandung bagian selatan agar tidak dapat dipakai Sekutu dan NICA.' },
  margarana: { kind: 'event', wikiTitle: 'Puputan Margarana', name: 'Puputan Margarana', year: 1946, location: 'Marga, Tabanan', region: 'Bali', lat: -8.47, lng: 115.15, description: 'Pertempuran habis-habisan pasukan I Gusti Ngurah Rai melawan Belanda pada 20 November 1946.' },

  // --- Diplomasi & agresi militer ---
  linggarjati: { kind: 'event', wikiTitle: 'Perjanjian Linggarjati', name: 'Perjanjian Linggarjati', year: 1946, location: 'Linggarjati, Kuningan', region: 'Jawa Barat', lat: -6.89, lng: 108.47, description: 'Perundingan November 1946 (ditandatangani Maret 1947): Belanda mengakui secara de facto wilayah RI atas Jawa, Sumatra, dan Madura.' },
  renville: { kind: 'event', wikiTitle: 'Perjanjian Renville', name: 'Perjanjian Renville', year: 1948, location: 'Kapal USS Renville, Teluk Jakarta', region: 'DKI Jakarta', lat: -6.1, lng: 106.8, description: 'Perjanjian 17 Januari 1948 yang mempersempit wilayah RI sesuai garis Van Mook; pasukan TNI harus hijrah dari daerah kantong.' },
  agresi_kedua: { kind: 'event', wikiTitle: 'Agresi Militer Belanda II', name: 'Agresi Militer Belanda II', year: 1948, location: 'Yogyakarta', region: 'DI Yogyakarta', lat: -7.8, lng: 110.36, description: 'Pada 19 Desember 1948 Belanda menduduki ibu kota Yogyakarta dan menawan Sukarno, Hatta, dan sejumlah menteri.' },
  pdri: { kind: 'event', wikiTitle: 'Pemerintahan Darurat Republik Indonesia', name: 'Pemerintahan Darurat Republik Indonesia', year: 1948, yearEnd: 1949, location: 'Bukittinggi', region: 'Sumatera Barat', lat: -0.3, lng: 100.37, description: 'Pemerintahan darurat yang dipimpin Sjafruddin Prawiranegara agar Republik tetap ada ketika para pemimpin ditawan.' },
  soedirman: { kind: 'figure', wikiTitle: 'Soedirman', name: 'Jenderal Soedirman', year: 1948, yearEnd: 1949, location: 'Yogyakarta', region: 'DI Yogyakarta', lat: -7.8, lng: 110.36, description: 'Panglima Besar TNI yang memimpin perang gerilya meski sedang sakit parah.' },
  serangan_umum: { kind: 'event', wikiTitle: 'Serangan Umum 1 Maret 1949', name: 'Serangan Umum 1 Maret 1949', year: 1949, location: 'Yogyakarta', region: 'DI Yogyakarta', lat: -7.8, lng: 110.36, description: 'TNI menguasai Yogyakarta selama enam jam untuk membuktikan kepada dunia bahwa Republik dan tentaranya masih ada.' },
  kmb: { kind: 'event', wikiTitle: 'Konferensi Meja Bundar', name: 'Konferensi Meja Bundar', year: 1949, location: 'Den Haag', region: 'Belanda', lat: 52.08, lng: 4.3, description: 'Konferensi 23 Agustus–2 November 1949; Belanda menyerahkan kedaulatan kepada Republik Indonesia Serikat pada 27 Desember 1949.' },

  // --- Demokrasi Liberal ---
  mosi_integral: { kind: 'event', wikiTitle: 'Mosi Integral Natsir', name: 'Mosi Integral Natsir', year: 1950, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Mosi Mohammad Natsir di parlemen RIS (3 April 1950) yang mendorong kembalinya Indonesia ke bentuk negara kesatuan pada 17 Agustus 1950.' },
  kaa: { kind: 'event', wikiTitle: 'Konferensi Asia–Afrika', name: 'Konferensi Asia-Afrika', year: 1955, location: 'Gedung Merdeka, Bandung', region: 'Jawa Barat', lat: -6.92, lng: 107.61, description: 'Konferensi 18–24 April 1955 yang dihadiri 29 negara dan menghasilkan Dasasila Bandung.' },
  pemilu_1955: { kind: 'event', wikiTitle: 'Pemilihan umum legislatif Indonesia 1955', name: 'Pemilu 1955', year: 1955, location: 'Seluruh Indonesia', region: 'Indonesia', lat: -6.18, lng: 106.83, description: 'Pemilu pertama Indonesia untuk memilih anggota DPR (29 September) dan Konstituante (15 Desember); empat besar: PNI, Masyumi, NU, dan PKI.' },
  prri: { kind: 'event', wikiTitle: 'Pemerintahan Revolusioner Republik Indonesia', name: 'PRRI dan Permesta', year: 1957, yearEnd: 1961, location: 'Padang', region: 'Sumatera Barat', lat: -0.95, lng: 100.35, description: 'Gerakan daerah di Sumatra dan Sulawesi yang menentang pemerintah pusat karena ketimpangan pembangunan dan pengaruh PKI; ditumpas lewat operasi militer.' },

  // --- Demokrasi Terpimpin ---
  dekrit: { kind: 'event', wikiTitle: 'Dekret Presiden 5 Juli 1959', name: 'Dekrit Presiden 5 Juli 1959', year: 1959, location: 'Istana Merdeka, Jakarta', region: 'DKI Jakarta', lat: -6.17, lng: 106.82, description: 'Dekrit yang membubarkan Konstituante dan memberlakukan kembali UUD 1945; awal Demokrasi Terpimpin.' },
  trikora: { kind: 'event', wikiTitle: 'Operasi Trikora', name: 'Tri Komando Rakyat (Trikora)', year: 1961, location: 'Alun-alun Utara, Yogyakarta', region: 'DI Yogyakarta', lat: -7.8, lng: 110.36, description: 'Seruan Presiden Sukarno pada 19 Desember 1961 untuk membebaskan Irian Barat dari Belanda.' },
  new_york: { kind: 'event', wikiTitle: 'Perjanjian New York', name: 'Perjanjian New York', year: 1962, location: 'New York', region: 'Amerika Serikat', lat: 40.75, lng: -73.97, description: 'Perjanjian 15 Agustus 1962: Belanda menyerahkan Irian Barat melalui UNTEA; status akhirnya ditentukan lewat Pepera 1969.' },
  dwikora: { kind: 'event', wikiTitle: 'Konfrontasi Indonesia–Malaysia', name: 'Dwi Komando Rakyat (Dwikora)', year: 1964, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Seruan 3 Mei 1964 dalam konfrontasi Indonesia menentang pembentukan Federasi Malaysia.' },
  keluar_pbb: { kind: 'event', name: 'Indonesia Keluar dari PBB', year: 1965, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Pada 7 Januari 1965 Indonesia keluar dari PBB sebagai protes atas terpilihnya Malaysia menjadi anggota tidak tetap Dewan Keamanan.' },

  // --- G30S 1965 ---
  g30s: { kind: 'event', wikiTitle: 'Gerakan 30 September', name: 'Gerakan 30 September', year: 1965, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Pada dini hari 1 Oktober 1965 pasukan yang menamakan diri Gerakan 30 September menculik dan membunuh enam jenderal dan seorang perwira TNI AD.' },
  lubang_buaya: { kind: 'event', wikiTitle: 'Lubang Buaya', name: 'Penemuan Jenazah di Lubang Buaya', year: 1965, location: 'Lubang Buaya, Cipayung, Jakarta Timur', region: 'DKI Jakarta', lat: -6.29, lng: 106.9, description: 'Jenazah para perwira ditemukan di sebuah sumur tua pada 3 Oktober 1965. Kini menjadi Monumen Pancasila Sakti.' },
  ahmad_yani: { kind: 'figure', wikiTitle: 'Ahmad Yani', name: 'Jenderal Ahmad Yani', year: 1965, location: 'Menteng, Jakarta', region: 'DKI Jakarta', lat: -6.2, lng: 106.83, description: 'Menteri/Panglima Angkatan Darat yang tewas dalam peristiwa 1 Oktober 1965; diangkat sebagai Pahlawan Revolusi.' },
  pembunuhan_1965: { kind: 'event', wikiTitle: 'Pembantaian di Indonesia 1965–1966', name: 'Kekerasan Massal 1965–1966', year: 1965, yearEnd: 1966, location: 'Jawa, Bali, Sumatra, dan daerah lain', region: 'Indonesia', lat: -7.3, lng: 110.0, description: 'Pembunuhan dan penahanan massal terhadap orang yang dituduh anggota atau simpatisan PKI; korban tewas diperkirakan ratusan ribu jiwa, banyak yang ditahan tanpa pengadilan.' },
  tritura: { kind: 'event', wikiTitle: 'Tri Tuntutan Rakyat', name: 'Tritura', year: 1966, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Tiga tuntutan mahasiswa dan pelajar (10 Januari 1966): bubarkan PKI, rombak Kabinet Dwikora, dan turunkan harga.' },
  supersemar: { kind: 'event', wikiTitle: 'Surat Perintah Sebelas Maret', name: 'Supersemar', year: 1966, location: 'Istana Bogor', region: 'Jawa Barat', lat: -6.6, lng: 106.8, description: 'Surat Perintah Sebelas Maret 1966 dari Sukarno kepada Letjen Soeharto; naskah aslinya hingga kini belum ditemukan.' },

  // --- Orde Baru ---
  asean: { kind: 'event', wikiTitle: 'Deklarasi Bangkok', name: 'Deklarasi Bangkok (Berdirinya ASEAN)', year: 1967, location: 'Bangkok', region: 'Thailand', lat: 13.75, lng: 100.5, description: 'Pada 8 Agustus 1967 Indonesia, Malaysia, Filipina, Singapura, dan Thailand mendirikan ASEAN; Indonesia diwakili Menlu Adam Malik.' },
  adam_malik: { kind: 'figure', wikiTitle: 'Adam Malik', name: 'Adam Malik', year: 1967, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Menteri Luar Negeri yang ikut mendirikan ASEAN; kelak menjadi Wakil Presiden (1978–1983).' },
  fusi_parpol: { kind: 'event', name: 'Fusi Partai Politik 1973', year: 1973, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Penyederhanaan partai menjadi dua partai (PPP dan PDI) ditambah Golongan Karya.' },
  timtim: { kind: 'event', name: 'Integrasi Timor Timur', year: 1976, location: 'Dili', region: 'Timor Timur', lat: -8.56, lng: 125.57, description: 'Timor Timur dijadikan provinsi ke-27 Indonesia pada 1976 setelah operasi militer 1975; integrasi ini tidak diakui PBB.' },
  soeharto: { kind: 'figure', wikiTitle: 'Soeharto', name: 'Soeharto', year: 1967, yearEnd: 1998, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Presiden kedua Indonesia (pejabat presiden 1967, presiden 1968–1998) yang memimpin pemerintahan Orde Baru.' },
  repelita: { kind: 'event', wikiTitle: 'Rencana Pembangunan Lima Tahun', name: 'Dimulainya Repelita I', year: 1969, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Rencana Pembangunan Lima Tahun pertama dimulai 1 April 1969 dengan fokus pertanian dan infrastruktur.' },
  malari: { kind: 'event', wikiTitle: 'Peristiwa Malari', name: 'Peristiwa Malari', year: 1974, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Demonstrasi dan kerusuhan 15 Januari 1974 saat kunjungan PM Jepang Kakuei Tanaka, memprotes dominasi modal asing.' },
  swasembada: { kind: 'event', name: 'Swasembada Beras', year: 1984, location: 'Indonesia', region: 'Indonesia', lat: -7.3, lng: 110.0, description: 'Indonesia mencapai swasembada beras pada 1984 dan mendapat penghargaan dari FAO pada 1985.' },

  // --- Reformasi ---
  krismon: { kind: 'event', wikiTitle: 'Krisis finansial Asia 1997', name: 'Krisis Moneter 1997–1998', year: 1997, yearEnd: 1998, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Krisis yang bermula dari jatuhnya baht Thailand; nilai rupiah anjlok tajam, harga melonjak, dan banyak perusahaan bangkrut.' },
  trisakti: { kind: 'event', wikiTitle: 'Tragedi Trisakti', name: 'Tragedi Trisakti', year: 1998, location: 'Universitas Trisakti, Grogol, Jakarta Barat', region: 'DKI Jakarta', lat: -6.17, lng: 106.79, description: 'Empat mahasiswa Universitas Trisakti tewas tertembak saat demonstrasi pada 12 Mei 1998.' },
  kerusuhan_mei: { kind: 'event', wikiTitle: 'Kerusuhan Mei 1998', name: 'Kerusuhan Mei 1998', year: 1998, location: 'Jakarta dan kota lain', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Kerusuhan 13–15 Mei 1998 berupa penjarahan, pembakaran, dan kekerasan, termasuk terhadap warga keturunan Tionghoa.' },
  soeharto_mundur: { kind: 'event', name: 'Pengunduran Diri Soeharto', year: 1998, location: 'Istana Merdeka, Jakarta', region: 'DKI Jakarta', lat: -6.17, lng: 106.82, description: 'Pada 21 Mei 1998 Soeharto mengundurkan diri dan B.J. Habibie dilantik menjadi presiden.' },
  habibie: { kind: 'figure', wikiTitle: 'Bacharuddin Jusuf Habibie', name: 'B.J. Habibie', year: 1998, yearEnd: 1999, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Presiden ketiga Indonesia yang membuka kebebasan pers, menyelenggarakan Pemilu 1999, dan menyetujui referendum Timor Timur.' },
  referendum_timtim: { kind: 'event', name: 'Referendum Timor Timur', year: 1999, location: 'Dili', region: 'Timor Timur', lat: -8.56, lng: 125.57, description: 'Jajak pendapat 30 Agustus 1999; sekitar 78,5% pemilih memilih merdeka. Timor Leste merdeka pada 2002.' },
  gus_dur: { kind: 'figure', wikiTitle: 'Abdurrahman Wahid', name: 'Abdurrahman Wahid (Gus Dur)', year: 1999, yearEnd: 2001, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Presiden keempat; mencabut larangan perayaan budaya Tionghoa sehingga Imlek dapat dirayakan secara terbuka.' },
  megawati: { kind: 'figure', wikiTitle: 'Megawati Soekarnoputri', name: 'Megawati Soekarnoputri', year: 2001, yearEnd: 2004, location: 'Jakarta', region: 'DKI Jakarta', lat: -6.18, lng: 106.83, description: 'Presiden kelima dan presiden perempuan pertama Indonesia; pada masanya KPK dibentuk.' },
  amandemen: { kind: 'event', wikiTitle: 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945', name: 'Amandemen UUD 1945', year: 1999, yearEnd: 2002, location: 'Gedung MPR/DPR, Jakarta', region: 'DKI Jakarta', lat: -6.21, lng: 106.8, description: 'Empat kali perubahan UUD 1945: membatasi masa jabatan presiden, pemilihan presiden langsung, serta membentuk MK dan DPD.' },
  pilpres_2004: { kind: 'event', name: 'Pemilihan Presiden Langsung Pertama', year: 2004, location: 'Seluruh Indonesia', region: 'Indonesia', lat: -6.18, lng: 106.83, description: 'Rakyat memilih presiden secara langsung untuk pertama kalinya; Susilo Bambang Yudhoyono dan Jusuf Kalla terpilih.' },
  helsinki: { kind: 'event', wikiTitle: 'Kesepakatan Helsinki', name: 'Perjanjian Damai Helsinki', year: 2005, location: 'Helsinki', region: 'Finlandia', lat: 60.17, lng: 24.94, description: 'Nota kesepahaman 15 Agustus 2005 antara Pemerintah RI dan GAM yang mengakhiri konflik bersenjata di Aceh.' },
};

/**
 * Soal pilihan ganda. Di sini jawaban benar boleh ditulis di posisi mana saja; saat dimuat, opsi benar
 * dipindah ke posisi yang ditentukan dari hash teks soal (deterministik, merata di A–D) supaya kunci
 * jawaban tidak menumpuk di satu huruf. Opsi yang semuanya angka (mis. tahun) tetap urut.
 */
function q(question, options, answer, explanation) {
  if (options.every((o) => /^\d/.test(o))) return { question, options, answer, explanation };
  let hash = 0;
  for (const ch of question) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
  const target = hash % options.length;
  const opts = [...options];
  [opts[answer], opts[target]] = [opts[target], opts[answer]];
  return { question, options: opts, answer: target, explanation };
}

// ---------------- Curriculum + Assessment ----------------
const eras = [
  {
    slug: 'kerajaan-hindu-buddha',
    title: 'Kerajaan Hindu-Buddha',
    description: 'Masa kerajaan bercorak Hindu dan Buddha di Nusantara, dari Kutai hingga Majapahit.',
    startYear: 400,
    endYear: 1527,
    chapters: [
      {
        slug: 'kutai-dan-tarumanegara',
        videoUrl: yt('XniDSaQbsqo'),
        wikiTitle: 'Kerajaan Kutai Martapura',
        title: 'Kutai dan Tarumanegara',
        topicTags: ['kutai', 'tarumanegara', 'mulawarman', 'purnawarman', 'yupa', 'hindu'],
        summary:
          'Kutai di tepi Sungai Mahakam, Kalimantan Timur, dikenal sebagai kerajaan Hindu tertua di Indonesia. Bukti utamanya adalah tujuh Prasasti Yupa berhuruf Pallawa dan berbahasa Sanskerta dari sekitar abad ke-4 atau ke-5 M. Prasasti itu menyebut silsilah Kudungga, Aswawarman, dan Mulawarman, raja yang menyedekahkan 20.000 ekor sapi kepada kaum brahmana.\n\n' +
          'Tarumanegara berkembang di Jawa Barat pada abad ke-5 dengan raja terkenalnya Purnawarman, pemuja Dewa Wisnu. Peninggalannya antara lain Prasasti Ciaruteun (telapak kaki Purnawarman), Kebon Kopi (telapak kaki gajah), dan Tugu yang mencatat penggalian Sungai Gomati dan Candrabhaga untuk irigasi dan pencegahan banjir.',
        items: ['yupa', 'mulawarman', 'purnawarman', 'ciaruteun', 'tugu'],
        questions: [
          q('Tujuh prasasti peninggalan Kerajaan Kutai yang menjadi bukti tertulis tertua kerajaan Hindu di Indonesia disebut...', ['Prasasti Ciaruteun', 'Prasasti Yupa', 'Prasasti Kedukan Bukit', 'Prasasti Canggal'], 1, 'Prasasti Yupa berupa tiang batu peninggalan Kutai di Muara Kaman, Kalimantan Timur.'),
          q('Raja Kutai yang menurut prasasti menyedekahkan 20.000 ekor sapi kepada kaum brahmana adalah...', ['Kudungga', 'Aswawarman', 'Mulawarman', 'Purnawarman'], 2, 'Prasasti Yupa memuji kedermawanan Mulawarman yang menyedekahkan 20.000 ekor sapi.'),
          q('Prasasti Yupa ditulis dengan huruf dan bahasa...', ['Pallawa dan Sanskerta', 'Kawi dan Jawa Kuno', 'Pallawa dan Melayu Kuno', 'Pranagari dan Sanskerta'], 0, 'Huruf Pallawa dan bahasa Sanskerta menunjukkan pengaruh budaya India Selatan.'),
          q('Prasasti Tugu mencatat bahwa Raja Purnawarman memerintahkan...', ['Pembangunan Candi Borobudur', 'Penggalian Sungai Gomati dan Candrabhaga', 'Pengiriman utusan ke Tiongkok', 'Penaklukan Kerajaan Kutai'], 1, 'Penggalian sungai sepanjang 6.122 tombak dilakukan untuk irigasi dan mencegah banjir.'),
          q('Pahatan yang terdapat pada Prasasti Ciaruteun adalah...', ['Gambar gajah Airawata', 'Sepasang telapak kaki Purnawarman', 'Relief kapal dagang', 'Lambang cakra Wisnu'], 1, 'Telapak kaki Purnawarman di Prasasti Ciaruteun diibaratkan telapak kaki Dewa Wisnu.'),
        ],
      },
      {
        slug: 'sriwijaya',
        videoUrl: yt('43CQrEaUmbM'),
        wikiTitle: 'Sriwijaya',
        title: 'Sriwijaya: Kerajaan Maritim',
        topicTags: ['sriwijaya', 'palembang', 'buddha', 'maritim', 'balaputradewa'],
        summary:
          'Sriwijaya berpusat di sekitar Palembang, Sumatera Selatan, dan muncul pada abad ke-7. Prasasti Kedukan Bukit (682 M) berbahasa Melayu Kuno menceritakan perjalanan suci Dapunta Hyang Sri Jayanasa. Kekuatan Sriwijaya bertumpu pada penguasaan jalur perdagangan laut, terutama Selat Malaka dan Selat Sunda.\n\n' +
          'Sriwijaya juga menjadi pusat pembelajaran agama Buddha; biksu Tiongkok I-Tsing singgah di sana pada 671 M. Pada abad ke-9 Balaputradewa dari wangsa Syailendra memerintah dan disebut dalam Prasasti Nalanda di India. Serangan Kerajaan Chola dari India Selatan pada 1025 melemahkan dominasi Sriwijaya.',
        items: ['kedukanBukit', 'jayanasa', 'itsing', 'balaputradewa', 'chola'],
        questions: [
          q('Prasasti tertua Sriwijaya (682 M) yang menceritakan perjalanan suci Dapunta Hyang adalah...', ['Talang Tuwo', 'Kota Kapur', 'Kedukan Bukit', 'Karang Berahi'], 2, 'Prasasti Kedukan Bukit bertarikh 605 Saka atau 682 M dan ditemukan di Palembang.'),
          q('Biksu dari Tiongkok yang pada abad ke-7 singgah dan belajar di Sriwijaya adalah...', ['Fa-Hien', 'I-Tsing', 'Ma Huan', 'Xuanzang'], 1, 'I-Tsing singgah di Sriwijaya pada 671 M dan mencatatnya sebagai pusat pembelajaran Buddha.'),
          q('Sumber kekuatan utama Kerajaan Sriwijaya adalah...', ['Pertanian padi di pedalaman Jawa', 'Penguasaan jalur perdagangan laut seperti Selat Malaka', 'Tambang emas di Kalimantan', 'Perdagangan kuda dengan Persia'], 1, 'Sriwijaya adalah kerajaan maritim yang mengendalikan jalur dagang Selat Malaka dan Selat Sunda.'),
          q('Raja Sriwijaya keturunan wangsa Syailendra yang disebut dalam Prasasti Nalanda adalah...', ['Samaratungga', 'Balaputradewa', 'Dharmawangsa', 'Sanjaya'], 1, 'Balaputradewa membangun asrama bagi pelajar Sriwijaya di Nalanda, India.'),
          q('Kerajaan dari India yang menyerang Sriwijaya pada tahun 1025 adalah...', ['Gupta', 'Maurya', 'Chola', 'Mughal'], 2, 'Rajendra Chola I dari Kerajaan Chola menyerang pusat-pusat Sriwijaya pada 1025.'),
        ],
      },
      {
        slug: 'mataram-kuno',
        videoUrl: yt('iEmaSnG3YBU'),
        wikiTitle: 'Kerajaan Medang',
        title: 'Mataram Kuno: Borobudur dan Prambanan',
        topicTags: ['mataram kuno', 'medang', 'sanjaya', 'syailendra', 'borobudur', 'prambanan', 'mpu sindok'],
        summary:
          'Kerajaan Mataram Kuno (Medang) berkembang di Jawa Tengah sejak abad ke-8. Prasasti Canggal (732 M) mencatat Raja Sanjaya mendirikan lingga di bukit Kunjarakunja. Kerajaan ini dikenal dengan dua wangsa: wangsa Sanjaya yang beragama Hindu Siwa dan wangsa Syailendra yang beragama Buddha Mahayana.\n\n' +
          'Wangsa Syailendra membangun Candi Borobudur, yang diperkirakan rampung pada masa Raja Samaratungga (sekitar 825 M). Pernikahan Rakai Pikatan dari wangsa Sanjaya dengan Pramodawardhani, putri Samaratungga, menyatukan kedua wangsa. Rakai Pikatan dikaitkan dengan pembangunan Candi Prambanan, candi Hindu terbesar di Indonesia (sekitar 856 M).\n\n' +
          'Pada 929 M Mpu Sindok memindahkan pusat kerajaan ke Jawa Timur dan mendirikan wangsa Isyana. Penyebabnya diduga letusan Gunung Merapi dan ancaman dari Sriwijaya.',
        items: ['canggal', 'sanjaya', 'borobudur', 'rakai_pikatan', 'prambanan', 'mpu_sindok'],
        questions: [
          q('Prasasti Canggal (732 M) mencatat pendirian lingga di bukit Kunjarakunja oleh raja...', ['Sanjaya', 'Samaratungga', 'Mpu Sindok', 'Balaputradewa'], 0, 'Prasasti Canggal ditemukan di Gunung Wukir, Magelang, dan menyebut Raja Sanjaya.'),
          q('Candi Borobudur dibangun oleh wangsa...', ['Sanjaya', 'Syailendra', 'Isyana', 'Rajasa'], 1, 'Wangsa Syailendra menganut Buddha Mahayana dan membangun Borobudur.'),
          q('Pernikahan yang menyatukan wangsa Sanjaya dan wangsa Syailendra adalah pernikahan antara...', ['Ken Arok dan Ken Dedes', 'Rakai Pikatan dan Pramodawardhani', 'Raden Wijaya dan Gayatri', 'Airlangga dan putri Dharmawangsa'], 1, 'Rakai Pikatan (Sanjaya) menikahi Pramodawardhani, putri Samaratungga (Syailendra).'),
          q('Candi Prambanan merupakan candi yang bercorak...', ['Buddha Mahayana', 'Hindu', 'Islam', 'Buddha Hinayana'], 1, 'Prambanan adalah kompleks candi Hindu untuk Trimurti: Siwa, Wisnu, dan Brahma.'),
          q('Pada tahun 929 M pusat Kerajaan Mataram Kuno dipindahkan ke Jawa Timur oleh...', ['Rakai Pikatan', 'Dyah Balitung', 'Mpu Sindok', 'Airlangga'], 2, 'Mpu Sindok memindahkan pusat kerajaan dan mendirikan wangsa Isyana.'),
        ],
      },
      {
        slug: 'kediri-dan-singhasari',
        videoUrl: yt('h7heeSmzNfQ'),
        wikiTitle: 'Singasari',
        title: 'Kediri dan Singhasari',
        topicTags: ['kediri', 'singhasari', 'singasari', 'airlangga', 'jayabaya', 'ken arok', 'kertanegara'],
        summary:
          'Airlangga (memerintah 1019–1042) membangun kembali kerajaan di Jawa Timur. Sebelum turun takhta, ia membagi kerajaannya menjadi Janggala dan Panjalu (Kediri) agar kedua putranya tidak berebut takhta. Kediri mencapai kejayaan pada masa Jayabaya (1135–1157), yang terkenal dengan ramalan "Jangka Jayabaya". Pada masa itu Mpu Sedah dan Mpu Panuluh menulis Kakawin Bharatayudha.\n\n' +
          'Pada 1222 Ken Arok mengalahkan Kertajaya, raja terakhir Kediri, dalam Pertempuran Ganter, lalu mendirikan Singhasari dan wangsa Rajasa. Raja terbesar Singhasari, Kertanegara (1268–1292), mencanangkan Ekspedisi Pamalayu (1275) ke Sumatra dan menolak tunduk kepada Kubilai Khan dari Mongol. Pada 1292 Kertanegara tewas akibat serangan Jayakatwang dari Kediri. Menantunya, Raden Wijaya, kemudian mendirikan Majapahit.',
        items: ['airlangga', 'jayabaya', 'ken_arok', 'ganter', 'kertanegara', 'pamalayu'],
        questions: [
          q('Airlangga membagi kerajaannya menjadi dua, yaitu...', ['Janggala dan Panjalu (Kediri)', 'Kediri dan Singhasari', 'Pajang dan Demak', 'Galuh dan Sunda'], 0, 'Pembagian ini dilakukan dengan bantuan Mpu Bharada agar kedua putra Airlangga tidak berebut takhta.'),
          q('Raja Kediri yang terkenal dengan ramalan tentang masa depan Jawa adalah...', ['Kertajaya', 'Jayabaya', 'Kameswara', 'Airlangga'], 1, 'Ramalan yang dikaitkan dengannya dikenal sebagai "Jangka Jayabaya".'),
          q('Kakawin Bharatayudha dari masa Kediri ditulis oleh...', ['Mpu Prapanca', 'Mpu Tantular', 'Mpu Sedah dan Mpu Panuluh', 'Mpu Kanwa'], 2, 'Kakawin Bharatayudha digubah pada masa Raja Jayabaya.'),
          q('Ken Arok mendirikan Singhasari setelah mengalahkan Kertajaya dalam Pertempuran Ganter pada tahun...', ['1042', '1222', '1275', '1293'], 1, 'Kemenangan di Ganter (1222) mengakhiri Kerajaan Kediri.'),
          q('Ekspedisi Pamalayu (1275) ke Sumatra dicanangkan oleh raja Singhasari...', ['Ken Arok', 'Anusapati', 'Kertanegara', 'Raden Wijaya'], 2, 'Kertanegara ingin memperluas pengaruh Singhasari dan membendung ancaman Mongol.'),
        ],
      },
      {
        slug: 'majapahit',
        videoUrl: yt('SFiwETBVP1c'),
        wikiTitle: 'Majapahit',
        title: 'Majapahit',
        topicTags: ['majapahit', 'gajah mada', 'hayam wuruk', 'sumpah palapa', 'raden wijaya'],
        summary:
          'Majapahit didirikan Raden Wijaya pada 1293 di Trowulan, Jawa Timur. Ia memanfaatkan pasukan Mongol untuk mengalahkan Jayakatwang dari Kediri, lalu berbalik mengusir pasukan Mongol.\n\n' +
          'Pada 1336 Gajah Mada mengucapkan Sumpah Palapa untuk menyatukan Nusantara. Majapahit mencapai puncak kejayaan pada masa Hayam Wuruk (1350–1389). Karya sastra penting dari masa ini adalah Kakawin Negarakertagama karya Mpu Prapanca (1365) dan Kakawin Sutasoma karya Mpu Tantular, sumber semboyan "Bhinneka Tunggal Ika".',
        items: ['majapahit', 'raden_wijaya', 'palapa', 'gajah_mada', 'hayam_wuruk', 'negarakertagama'],
        questions: [
          q('Pendiri Kerajaan Majapahit adalah...', ['Hayam Wuruk', 'Ken Arok', 'Raden Wijaya', 'Jayakatwang'], 2, 'Raden Wijaya mendirikan Majapahit pada 1293 dan bergelar Kertarajasa Jayawardhana.'),
          q('Sumpah Palapa untuk menyatukan Nusantara diucapkan oleh...', ['Hayam Wuruk', 'Gajah Mada', 'Mpu Prapanca', 'Tribhuwana Tunggadewi'], 1, 'Gajah Mada mengucapkan Sumpah Palapa pada 1336 saat diangkat menjadi mahapatih.'),
          q('Semboyan "Bhinneka Tunggal Ika" berasal dari kitab...', ['Negarakertagama karya Mpu Prapanca', 'Sutasoma karya Mpu Tantular', 'Arjunawiwaha karya Mpu Kanwa', 'Pararaton'], 1, 'Kalimat "Bhinneka tunggal ika tan hana dharma mangrwa" terdapat dalam Kakawin Sutasoma.'),
          q('Majapahit mencapai puncak kejayaan pada masa pemerintahan...', ['Raden Wijaya', 'Jayanegara', 'Hayam Wuruk', 'Wikramawardhana'], 2, 'Hayam Wuruk memerintah 1350–1389 didampingi Mahapatih Gajah Mada.'),
          q('Kitab Negarakertagama (1365) yang menggambarkan wilayah dan kehidupan Majapahit ditulis oleh...', ['Mpu Tantular', 'Mpu Prapanca', 'Mpu Sedah', 'Mpu Panuluh'], 1, 'Mpu Prapanca menulis Negarakertagama, juga dikenal sebagai Desawarnana.'),
        ],
      },
    ],
  },
  {
    slug: 'kerajaan-islam',
    title: 'Kerajaan Islam',
    description: 'Masa kesultanan Islam di Nusantara, dari Samudra Pasai hingga terbaginya Mataram.',
    startYear: 1267,
    endYear: 1755,
    chapters: [
      {
        slug: 'samudra-pasai',
        videoUrl: yt('63Uvg-KAJhM'),
        wikiTitle: 'Kesultanan Samudera Pasai',
        title: 'Samudra Pasai',
        topicTags: ['samudra pasai', 'pasai', 'aceh', 'malik as-saleh', 'islam'],
        summary:
          'Samudra Pasai di pesisir utara Aceh dikenal sebagai kerajaan Islam pertama di Nusantara. Pendirinya, Sultan Malik as-Saleh (Meurah Silu), wafat pada 1297; nisan makamnya yang bertarikh 696 H menjadi bukti penting.\n\n' +
          'Letaknya di Selat Malaka menjadikan Pasai bandar dagang dan pusat penyebaran Islam. Pasai mencetak mata uang emas (dirham). Penjelajah Maroko Ibnu Battuta singgah di sana pada 1345. Pada awal abad ke-16 Pasai melemah akibat serangan Portugis dan kemudian berada di bawah Kesultanan Aceh.',
        items: ['malik_saleh', 'nisan_malik', 'ibnu_battuta'],
        questions: [
          q('Kerajaan yang dikenal sebagai kerajaan Islam pertama di Indonesia adalah...', ['Demak', 'Samudra Pasai', 'Ternate', 'Gowa-Tallo'], 1, 'Samudra Pasai berdiri pada abad ke-13 di pesisir utara Aceh.'),
          q('Pendiri Kesultanan Samudra Pasai adalah...', ['Raden Patah', 'Sultan Iskandar Muda', 'Sultan Malik as-Saleh', 'Sultan Agung'], 2, 'Sultan Malik as-Saleh, bernama asli Meurah Silu, wafat pada 1297.'),
          q('Penjelajah asal Maroko yang singgah di Samudra Pasai pada 1345 adalah...', ['Vasco da Gama', 'Ibnu Battuta', 'Ferdinand Magellan', 'Christopher Columbus'], 1, 'Ibnu Battuta mencatat kunjungannya ke Pasai dalam kitab perjalanannya, Rihlah.'),
          q('Bukti penting keberadaan Samudra Pasai sebagai kerajaan Islam adalah...', ['Prasasti Yupa', 'Nisan makam Sultan Malik as-Saleh bertarikh 1297', 'Candi Muara Takus', 'Prasasti Kedukan Bukit'], 1, 'Nisan bertarikh 696 H/1297 M menunjukkan Islam telah menjadi agama kerajaan.'),
          q('Mata uang yang dicetak Kesultanan Samudra Pasai adalah...', ['Gulden', 'Dirham emas', 'Ringgit perak', 'Uang kepeng Tiongkok'], 1, 'Pasai mencetak dirham (deureuham) emas sebagai alat tukar perdagangan.'),
        ],
      },
      {
        slug: 'demak',
        videoUrl: yt('EYS05ShzUwk'),
        wikiTitle: 'Kesultanan Demak',
        title: 'Kesultanan Demak',
        topicTags: ['demak', 'raden patah', 'wali songo', 'pati unus', 'fatahillah', 'islam'],
        summary:
          'Demak di pesisir utara Jawa Tengah adalah kerajaan Islam pertama di Pulau Jawa, didirikan Raden Patah sekitar 1478 seiring melemahnya Majapahit. Masjid Agung Demak yang menurut tradisi dibangun Wali Songo menjadi pusat dakwah Islam.\n\n' +
          'Pada 1513 Pati Unus memimpin serangan laut ke Portugis di Malaka sehingga dijuluki Pangeran Sabrang Lor. Pada masa Sultan Trenggana, Fatahillah merebut Sunda Kelapa pada 1527 dan menamainya Jayakarta, cikal bakal Jakarta.',
        items: ['demak', 'raden_patah', 'masjid_demak', 'pati_unus', 'sunda_kelapa', 'fatahillah'],
        questions: [
          q('Pendiri Kesultanan Demak adalah...', ['Sultan Trenggana', 'Raden Patah', 'Pati Unus', 'Sunan Kalijaga'], 1, 'Raden Patah mendirikan Demak, kerajaan Islam pertama di Jawa.'),
          q('Pati Unus dijuluki Pangeran Sabrang Lor karena memimpin serangan terhadap Portugis di...', ['Goa', 'Ambon', 'Malaka', 'Batavia'], 2, '"Sabrang lor" berarti menyeberang ke utara, yaitu ke Malaka.'),
          q('Setelah merebut Sunda Kelapa pada 1527, Fatahillah mengganti namanya menjadi...', ['Batavia', 'Jayakarta', 'Banten', 'Cirebon'], 1, 'Jayakarta berarti "kemenangan yang sempurna"; tanggal 22 Juni 1527 kini diperingati sebagai hari jadi Jakarta.'),
          q('Salah satu tiang utama Masjid Agung Demak yang terbuat dari potongan kayu (saka tatal) menurut tradisi dibuat oleh...', ['Sunan Ampel', 'Sunan Giri', 'Sunan Kalijaga', 'Sunan Gunung Jati'], 2, 'Saka tatal Masjid Agung Demak dikaitkan dengan Sunan Kalijaga.'),
          q('Sultan Demak yang memperluas wilayah kerajaan dan mengutus Fatahillah ke Sunda Kelapa adalah...', ['Raden Patah', 'Sultan Trenggana', 'Sunan Prawoto', 'Arya Penangsang'], 1, 'Sultan Trenggana memerintah setelah Pati Unus dan memperluas pengaruh Demak.'),
        ],
      },
      {
        slug: 'kesultanan-aceh',
        videoUrl: yt('HdAQOFMTnVE'),
        wikiTitle: 'Kesultanan Aceh',
        title: 'Kesultanan Aceh Darussalam',
        topicTags: ['aceh', 'iskandar muda', 'ali mughayat syah', 'serambi mekah', 'islam'],
        summary:
          'Kesultanan Aceh berdiri di ujung utara Sumatra pada awal abad ke-16 dengan sultan pertama Ali Mughayat Syah. Aceh berkembang pesat setelah Portugis merebut Malaka pada 1511, karena banyak pedagang Muslim memindahkan kegiatan dagangnya ke Aceh. Aceh juga dijuluki "Serambi Mekah" karena menjadi pusat studi Islam dan tempat singgah jemaah haji.\n\n' +
          'Puncak kejayaan dicapai pada masa Sultan Iskandar Muda (1607–1636). Ia menguasai pesisir barat dan timur Sumatra serta menyerang Portugis di Malaka pada 1629, meski gagal. Ulama besar seperti Hamzah Fansuri, Syamsuddin as-Sumatrani, dan Nuruddin ar-Raniri, penulis kitab Bustanussalatin, berkarya di Aceh. Setelah Iskandar Tsani wafat, Aceh beberapa kali dipimpin ratu, dimulai dari Sultanah Safiatuddin (1641–1675).',
        items: ['ali_mughayat', 'iskandar_muda', 'serangan_malaka', 'bustanussalatin', 'safiatuddin'],
        questions: [
          q('Peristiwa yang mendorong berkembangnya Aceh sebagai pusat dagang pada awal abad ke-16 adalah...', ['Runtuhnya Majapahit', 'Jatuhnya Malaka ke tangan Portugis pada 1511', 'Kedatangan VOC di Banten', 'Berdirinya Kesultanan Demak'], 1, 'Pedagang Muslim memindahkan kegiatan dagang dari Malaka ke Aceh.'),
          q('Kesultanan Aceh mencapai puncak kejayaan pada masa pemerintahan...', ['Sultan Ali Mughayat Syah', 'Sultan Iskandar Muda', 'Sultan Iskandar Tsani', 'Sultanah Safiatuddin'], 1, 'Iskandar Muda memerintah 1607–1636 dan menguasai sebagian besar pesisir Sumatra.'),
          q('Sultan pertama Kesultanan Aceh Darussalam adalah...', ['Ali Mughayat Syah', 'Iskandar Tsani', 'Malik as-Saleh', 'Sultan Baabullah'], 0, 'Ali Mughayat Syah menyatukan kerajaan-kerajaan kecil di ujung utara Sumatra.'),
          q('Kitab Bustanussalatin ditulis oleh ulama Aceh bernama...', ['Hamzah Fansuri', 'Nuruddin ar-Raniri', 'Syamsuddin as-Sumatrani', 'Abdurrauf as-Singkili'], 1, 'Nuruddin ar-Raniri menulis Bustanussalatin pada masa Sultan Iskandar Tsani.'),
          q('Ratu pertama yang memimpin Kesultanan Aceh adalah...', ['Sultanah Safiatuddin', 'Cut Nyak Dhien', 'Tribhuwana Tunggadewi', 'Ratu Kalinyamat'], 0, 'Safiatuddin, putri Iskandar Muda, memerintah 1641–1675.'),
        ],
      },
      {
        slug: 'ternate-tidore-gowa-tallo',
        videoUrl: yt('gOC7M7YJaNQ'),
        wikiTitle: 'Kesultanan Ternate',
        title: 'Ternate, Tidore, dan Gowa-Tallo',
        topicTags: ['ternate', 'tidore', 'gowa', 'tallo', 'makassar', 'baabullah', 'hasanuddin', 'maluku', 'rempah'],
        summary:
          'Di Maluku, Ternate dan Tidore tumbuh kaya dari perdagangan cengkih. Ternate memimpin persekutuan Uli Lima (persekutuan lima), sedangkan Tidore memimpin Uli Siwa (persekutuan sembilan). Portugis bersekutu dengan Ternate dan Spanyol dengan Tidore, tetapi monopoli dagang bangsa Eropa memicu perlawanan. Setelah Sultan Hairun dibunuh Portugis pada 1570, putranya, Sultan Baabullah, mengusir Portugis dari Ternate pada 1575. Pada akhir abad ke-18 Sultan Nuku dari Tidore berhasil melawan VOC.\n\n' +
          'Di Sulawesi Selatan, Kerajaan Gowa dan Tallo bersatu dengan pusat di Makassar dan menerima Islam pada awal abad ke-17. Makassar menjadi bandar dagang bebas yang ramai. Sultan Hasanuddin (1653–1669), yang dijuluki "Ayam Jantan dari Timur", menentang monopoli VOC. Setelah perang besar, Gowa terpaksa menandatangani Perjanjian Bongaya pada 1667.',
        items: ['baabullah', 'usir_portugis', 'nuku', 'hasanuddin', 'bongaya'],
        questions: [
          q('Persekutuan dagang di Maluku yang dipimpin Ternate disebut...', ['Uli Lima', 'Uli Siwa', 'Pamalayu', 'Hongi'], 0, 'Uli Lima berarti persekutuan lima; Tidore memimpin Uli Siwa (sembilan).'),
          q('Sultan Ternate yang berhasil mengusir Portugis pada 1575 adalah...', ['Sultan Hairun', 'Sultan Baabullah', 'Sultan Nuku', 'Sultan Zainal Abidin'], 1, 'Baabullah membalas pembunuhan ayahnya, Sultan Hairun, oleh Portugis.'),
          q('Sultan Gowa yang dijuluki "Ayam Jantan dari Timur" adalah...', ['Sultan Alauddin', 'Sultan Hasanuddin', 'Arung Palakka', 'Sultan Nuku'], 1, 'Julukan itu diberikan karena keberaniannya melawan VOC.'),
          q('Perjanjian tahun 1667 yang mengakhiri perang antara Gowa dan VOC adalah...', ['Perjanjian Giyanti', 'Perjanjian Bongaya', 'Perjanjian Salatiga', 'Perjanjian Linggarjati'], 1, 'Perjanjian Bongaya memaksa Gowa mengakui monopoli dagang VOC.'),
          q('Sultan Tidore yang berhasil melawan VOC pada akhir abad ke-18 adalah...', ['Sultan Baabullah', 'Sultan Nuku', 'Sultan Hasanuddin', 'Sultan Ageng Tirtayasa'], 1, 'Sultan Nuku membawa Tidore ke masa kejayaan dan melawan VOC.'),
        ],
      },
      {
        slug: 'mataram-islam',
        videoUrl: yt('6XoF-pUGBHs'),
        wikiTitle: 'Kesunanan Mataram',
        title: 'Mataram Islam',
        topicTags: ['mataram', 'mataram islam', 'sultan agung', 'panembahan senopati', 'giyanti'],
        summary:
          'Mataram Islam didirikan Sutawijaya, bergelar Panembahan Senopati, sekitar 1586 dengan pusat awal di Kotagede, Yogyakarta. Wilayah itu semula hutan Mentaok yang dihadiahkan Sultan Hadiwijaya dari Pajang kepada ayahnya, Ki Ageng Pemanahan.\n\n' +
          'Puncak kejayaan dicapai pada masa Sultan Agung (1613–1645), yang dua kali menyerang VOC di Batavia (1628 dan 1629) dan memperkenalkan kalender Jawa yang memadukan kalender Saka dan Hijriah. Konflik internal dan campur tangan VOC berujung pada Perjanjian Giyanti (1755) yang membagi Mataram menjadi Kasunanan Surakarta dan Kesultanan Yogyakarta.',
        items: ['mataram', 'senopati', 'sultan_agung', 'serangan_batavia', 'giyanti'],
        questions: [
          q('Raja Mataram Islam yang menyerang VOC di Batavia pada 1628 dan 1629 adalah...', ['Panembahan Senopati', 'Sultan Agung', 'Amangkurat I', 'Hamengkubuwono I'], 1, 'Serangan Sultan Agung gagal, antara lain karena lumbung padi pasukan Mataram dihancurkan VOC.'),
          q('Perjanjian Giyanti (1755) membagi Mataram menjadi...', ['Pajang dan Demak', 'Kasunanan Surakarta dan Kesultanan Yogyakarta', 'Banten dan Cirebon', 'Mangkunegaran dan Pakualaman'], 1, 'Perjanjian Giyanti dikenal dengan istilah palihan nagari (pembagian negeri).'),
          q('Nama asli pendiri Mataram Islam yang bergelar Panembahan Senopati adalah...', ['Ki Ageng Pemanahan', 'Jaka Tingkir', 'Sutawijaya', 'Raden Mas Said'], 2, 'Sutawijaya adalah putra Ki Ageng Pemanahan.'),
          q('Pusat pemerintahan awal Kesultanan Mataram Islam terletak di...', ['Kartasura', 'Kotagede', 'Plered', 'Surakarta'], 1, 'Kotagede menjadi pusat awal sebelum ibu kota berpindah ke Kerta, Plered, Kartasura, dan Surakarta.'),
          q('Kalender Jawa yang diperkenalkan Sultan Agung merupakan perpaduan antara kalender...', ['Masehi dan Saka', 'Saka dan Hijriah', 'Masehi dan Hijriah', 'Tionghoa dan Saka'], 1, 'Kalender Jawa memakai hitungan bulan seperti Hijriah tetapi melanjutkan angka tahun Saka.'),
        ],
      },
    ],
  },
  {
    slug: 'masa-kolonial',
    title: 'Masa Kolonial',
    description: 'Masa VOC dan pemerintahan Hindia Belanda hingga lahirnya pergerakan nasional.',
    startYear: 1596,
    endYear: 1942,
    chapters: [
      {
        slug: 'voc',
        videoUrl: yt('o7x2vcUNh2c'),
        wikiTitle: 'Perusahaan Hindia Timur Belanda',
        title: 'VOC dan Monopoli Rempah',
        topicTags: ['voc', 'kolonial', 'belanda', 'rempah', 'batavia', 'jp coen'],
        summary:
          'Ekspedisi Belanda pertama di bawah Cornelis de Houtman tiba di Banten pada 1596. Untuk mengurangi persaingan antarpedagang, Belanda mendirikan VOC (Vereenigde Oostindische Compagnie) pada 20 Maret 1602 dan memberinya hak oktroi: hak monopoli dagang, membentuk tentara, mencetak uang, dan membuat perjanjian.\n\n' +
          'Pada 1619 Gubernur Jenderal Jan Pieterszoon Coen merebut Jayakarta dan mendirikan Batavia. VOC menegakkan monopoli rempah di Maluku antara lain melalui pelayaran hongi. Korupsi, utang besar, dan biaya perang membuat VOC dibubarkan pada 31 Desember 1799.',
        items: ['houtman', 'voc', 'coen', 'batavia', 'voc_bubar'],
        questions: [
          q('VOC didirikan pada tahun...', ['1596', '1602', '1619', '1799'], 1, 'VOC didirikan pada 20 Maret 1602 di Belanda.'),
          q('Hak istimewa yang diberikan pemerintah Belanda kepada VOC disebut...', ['Hak ulayat', 'Hak oktroi', 'Hak veto', 'Hak erfpacht'], 1, 'Hak oktroi mencakup monopoli dagang, membentuk tentara, mencetak uang, dan membuat perjanjian.'),
          q('Gubernur Jenderal VOC yang merebut Jayakarta pada 1619 dan menggantinya menjadi Batavia adalah...', ['Herman Willem Daendels', 'Jan Pieterszoon Coen', 'Cornelis de Houtman', 'Johannes van den Bosch'], 1, 'J.P. Coen menjadikan Batavia pusat kekuasaan VOC di Asia.'),
          q('Pelayaran hongi adalah...', ['Ekspedisi pertama Belanda ke Banten', 'Patroli kapal VOC di Maluku untuk menjaga monopoli rempah', 'Jalur dagang Sriwijaya', 'Pelayaran haji pada masa kolonial'], 1, 'Dengan kapal kora-kora, VOC mengawasi dan menghukum pelanggar monopoli cengkih dan pala.'),
          q('Penyebab utama VOC dibubarkan pada 31 Desember 1799 adalah...', ['Kalah perang melawan Mataram', 'Korupsi pegawai dan utang yang sangat besar', 'Rempah-rempah tidak laku lagi', 'Diserang Kerajaan Chola'], 1, 'Korupsi, utang, dan biaya perang membuat VOC bangkrut; asetnya diambil alih pemerintah Belanda.'),
        ],
      },
      {
        slug: 'perlawanan-terhadap-kolonial',
        videoUrl: yt('zwzigVfABpk'),
        wikiTitle: 'Perang Diponegoro',
        title: 'Perlawanan Rakyat terhadap Kolonial',
        topicTags: ['perlawanan', 'pattimura', 'perang padri', 'imam bonjol', 'diponegoro', 'perang jawa', 'perang aceh', 'cut nyak dhien'],
        summary:
          'Pada abad ke-19 rakyat di berbagai daerah melawan kekuasaan kolonial. Di Maluku, Thomas Matulessy (Kapitan Pattimura) memimpin perlawanan pada 1817 dan merebut Benteng Duurstede di Saparua. Ia akhirnya ditangkap dan dihukum gantung, sedangkan Martha Christina Tiahahu ikut berjuang di usia muda.\n\n' +
          'Perang Padri di Sumatera Barat (1803–1838) awalnya merupakan pertentangan antara kaum Padri dan kaum Adat. Setelah Belanda ikut campur, Tuanku Imam Bonjol memimpin perlawanan hingga Benteng Bonjol jatuh pada 1837. Perang Diponegoro atau Perang Jawa (1825–1830) dipicu pemasangan patok jalan di tanah leluhur Diponegoro di Tegalrejo. Belanda menerapkan siasat benteng stelsel dan akhirnya menangkap Diponegoro lewat tipu daya perundingan di Magelang pada 1830.\n\n' +
          'Perang Aceh (1873–1904) menjadi salah satu perang terpanjang. Tokohnya antara lain Teuku Umar, Cut Nyak Dhien, dan Teuku Cik Di Tiro. Belanda baru bisa menguasai Aceh setelah memakai saran Snouck Hurgronje untuk memisahkan kaum ulama dari kaum bangsawan (uleebalang).',
        items: ['pattimura', 'duurstede', 'imam_bonjol', 'diponegoro', 'penangkapan_diponegoro', 'perang_aceh', 'cut_nyak_dhien'],
        questions: [
          q('Pada 1817 Kapitan Pattimura memimpin rakyat Maluku dan berhasil merebut benteng...', ['Vredeburg', 'Duurstede', 'Rotterdam', 'Marlborough'], 1, 'Benteng Duurstede terletak di Pulau Saparua.'),
          q('Perang Padri di Sumatera Barat pada awalnya merupakan pertentangan antara...', ['Kaum Padri dan kaum Adat', 'Aceh dan Belanda', 'Kaum Padri dan Portugis', 'Minangkabau dan Mataram'], 0, 'Belanda kemudian ikut campur dengan memihak kaum Adat sehingga perang meluas.'),
          q('Pemicu langsung Perang Diponegoro (1825–1830) adalah...', ['Penerapan Tanam Paksa', 'Pemasangan patok jalan di tanah leluhur Diponegoro di Tegalrejo', 'Pembubaran VOC', 'Penangkapan Sultan Hamengkubuwono'], 1, 'Patok jalan dipasang tanpa izin melewati tanah dan makam leluhur Diponegoro.'),
          q('Siasat Belanda membangun pos-pos pertahanan untuk mempersempit ruang gerak pasukan Diponegoro disebut...', ['Benteng stelsel', 'Cultuurstelsel', 'Pelayaran hongi', 'Politik pintu terbuka'], 0, 'Benteng stelsel diterapkan Jenderal De Kock sejak 1827.'),
          q('Ahli yang menyarankan Belanda memisahkan kaum ulama dari kaum bangsawan dalam Perang Aceh adalah...', ['Van Heutsz', 'Snouck Hurgronje', 'Daendels', 'De Kock'], 1, 'Snouck Hurgronje menyamar dan meneliti masyarakat Aceh sebelum memberi saran itu.'),
        ],
      },
      {
        slug: 'tanam-paksa',
        videoUrl: yt('-8Wwtt0ViD0'),
        wikiTitle: 'Cultuurstelsel',
        title: 'Tanam Paksa (Cultuurstelsel)',
        topicTags: ['tanam paksa', 'cultuurstelsel', 'van den bosch', 'multatuli', 'max havelaar', 'kolonial'],
        summary:
          'Tanam Paksa (Cultuurstelsel) diberlakukan Gubernur Jenderal Johannes van den Bosch mulai 1830 untuk mengisi kas Belanda yang kosong. Petani wajib menyisihkan seperlima tanahnya untuk tanaman ekspor seperti kopi, tebu, dan nila, sedangkan yang tidak punya tanah wajib bekerja di perkebunan pemerintah.\n\n' +
          'Dalam praktiknya terjadi banyak penyimpangan yang menimbulkan bencana kelaparan, misalnya di Cirebon, Demak, dan Grobogan. Kritik datang antara lain dari Eduard Douwes Dekker (Multatuli) melalui novel Max Havelaar (1860). Tanam Paksa dihapus bertahap dan digantikan sistem ekonomi liberal setelah Undang-Undang Agraria 1870.',
        items: ['van_den_bosch', 'tanam_paksa', 'grobogan', 'multatuli', 'max_havelaar', 'uu_agraria'],
        questions: [
          q('Tokoh yang memberlakukan sistem Tanam Paksa pada 1830 adalah...', ['Herman Willem Daendels', 'Thomas Stamford Raffles', 'Johannes van den Bosch', 'Jan Pieterszoon Coen'], 2, 'Van den Bosch memberlakukan Cultuurstelsel untuk mengisi kas Belanda.'),
          q('Menurut aturan Tanam Paksa, petani wajib menyerahkan tanahnya untuk tanaman ekspor sebesar...', ['Setengah', 'Seperlima', 'Sepersepuluh', 'Seluruhnya'], 1, 'Aturannya seperlima tanah, meski dalam praktik sering jauh lebih besar.'),
          q('Novel Max Havelaar yang mengkritik Tanam Paksa ditulis oleh...', ['Van Deventer', 'Eduard Douwes Dekker (Multatuli)', 'Snouck Hurgronje', 'Raffles'], 1, 'Douwes Dekker memakai nama pena Multatuli dan pernah menjadi asisten residen Lebak.'),
          q('Contoh tanaman wajib dalam sistem Tanam Paksa adalah...', ['Padi, jagung, dan singkong', 'Kopi, tebu, dan nila', 'Karet dan kelapa sawit', 'Cengkih dan pala saja'], 1, 'Tanaman yang laku di pasar Eropa seperti kopi, tebu, dan nila (indigo) diwajibkan.'),
          q('Berakhirnya Tanam Paksa dan dimulainya era ekonomi liberal ditandai oleh Undang-Undang Agraria tahun...', ['1830', '1860', '1870', '1901'], 2, 'Agrarische Wet 1870 membuka Hindia Belanda bagi penanaman modal swasta.'),
        ],
      },
      {
        slug: 'politik-etis-dan-kebangkitan-nasional',
        videoUrl: yt('EmvmaK-isW0'),
        wikiTitle: 'Politik Etis',
        title: 'Politik Etis dan Kebangkitan Nasional',
        topicTags: ['politik etis', 'budi utomo', 'kebangkitan nasional', 'sumpah pemuda', 'van deventer'],
        summary:
          'Pada 1899 C. Th. van Deventer menulis artikel "Een Eereschuld" (Utang Kehormatan) yang menyatakan Belanda berutang budi kepada rakyat Hindia Belanda. Pada 1901 Politik Etis diberlakukan dengan tiga program: irigasi, emigrasi, dan edukasi.\n\n' +
          'Pendidikan melahirkan golongan terpelajar yang memelopori pergerakan nasional. Budi Utomo didirikan mahasiswa STOVIA, antara lain dr. Sutomo, pada 20 Mei 1908; tanggal itu diperingati sebagai Hari Kebangkitan Nasional. Semangat persatuan memuncak dalam Sumpah Pemuda pada Kongres Pemuda II, 28 Oktober 1928.',
        items: ['van_deventer', 'eereschuld', 'politik_etis', 'budi_utomo', 'sutomo', 'sumpah_pemuda'],
        questions: [
          q('Tokoh Belanda yang menulis artikel "Een Eereschuld" (Utang Kehormatan) pada 1899 adalah...', ['Multatuli', 'C. Th. van Deventer', 'Johannes van den Bosch', 'Snouck Hurgronje'], 1, 'Artikel van Deventer di majalah De Gids mendorong lahirnya Politik Etis.'),
          q('Tiga program Politik Etis adalah...', ['Irigasi, emigrasi, edukasi', 'Industri, ekspor, edukasi', 'Irigasi, ekspor, ekonomi', 'Emigrasi, ekonomi, kesehatan'], 0, 'Trias Politik Etis: irigasi (pengairan), emigrasi (perpindahan penduduk), dan edukasi (pendidikan).'),
          q('Budi Utomo didirikan pada 20 Mei 1908 oleh para mahasiswa...', ['Technische Hoogeschool Bandung', 'STOVIA', 'Rechtshoogeschool', 'Universitas Leiden'], 1, 'STOVIA adalah sekolah kedokteran bumiputra di Batavia.'),
          q('Tanggal berdirinya Budi Utomo kini diperingati sebagai...', ['Hari Sumpah Pemuda', 'Hari Pendidikan Nasional', 'Hari Kebangkitan Nasional', 'Hari Pahlawan'], 2, 'Setiap 20 Mei diperingati sebagai Hari Kebangkitan Nasional.'),
          q('Sumpah Pemuda diikrarkan pada Kongres Pemuda II tanggal...', ['20 Mei 1908', '28 Oktober 1928', '17 Agustus 1945', '10 November 1945'], 1, 'Sumpah Pemuda menegaskan satu tanah air, satu bangsa, dan bahasa persatuan Indonesia.'),
        ],
      },
      {
        slug: 'organisasi-pergerakan-nasional',
        videoUrl: yt('-WdlE8EjR80'),
        wikiTitle: 'Kebangkitan Nasional Indonesia',
        title: 'Organisasi Pergerakan Nasional',
        topicTags: ['pergerakan nasional', 'sarekat islam', 'indische partij', 'muhammadiyah', 'taman siswa', 'perhimpunan indonesia', 'pni', 'sukarno'],
        summary:
          'Setelah Budi Utomo, muncul berbagai organisasi pergerakan. Sarekat Islam berawal dari Sarekat Dagang Islam yang didirikan Haji Samanhudi di Solo, lalu menjadi organisasi massa terbesar di bawah H.O.S. Tjokroaminoto. Indische Partij (1912), partai politik pertama yang menuntut kemerdekaan, didirikan Tiga Serangkai: E.F.E. Douwes Dekker, Tjipto Mangoenkoesoemo, dan Suwardi Suryaningrat. Tulisan Suwardi, "Als ik een Nederlander was" (Seandainya Aku Seorang Belanda), membuat ketiganya diasingkan.\n\n' +
          'Di bidang sosial dan pendidikan, K.H. Ahmad Dahlan mendirikan Muhammadiyah (1912), Suwardi yang kemudian bernama Ki Hajar Dewantara mendirikan Taman Siswa (1922), dan Nahdlatul Ulama berdiri pada 1926. Di Belanda, Perhimpunan Indonesia dengan tokoh Mohammad Hatta menyuarakan kemerdekaan.\n\n' +
          'Sukarno dan kawan-kawan mendirikan Partai Nasional Indonesia (PNI) di Bandung pada 4 Juli 1927 dengan sikap nonkooperatif, yaitu menolak bekerja sama dengan pemerintah kolonial. Ketika diadili pada 1930, Sukarno membacakan pidato pembelaan "Indonesia Menggugat".',
        items: ['sarekat_islam', 'tjokroaminoto', 'indische_partij', 'muhammadiyah', 'ki_hajar', 'pni', 'indonesia_menggugat'],
        questions: [
          q('Sarekat Islam yang berawal dari Sarekat Dagang Islam menjadi organisasi massa terbesar di bawah pimpinan...', ['Haji Samanhudi', 'H.O.S. Tjokroaminoto', 'K.H. Ahmad Dahlan', 'Tan Malaka'], 1, 'Tjokroaminoto dijuluki "Raja Jawa tanpa Mahkota".'),
          q('Tiga Serangkai pendiri Indische Partij adalah...', ['Sukarno, Hatta, dan Sjahrir', 'Douwes Dekker, Tjipto Mangoenkoesoemo, dan Suwardi Suryaningrat', 'Sutomo, Wahidin, dan Gunawan', 'Tjokroaminoto, Samanhudi, dan Agus Salim'], 1, 'Indische Partij (1912) adalah partai politik pertama di Hindia Belanda.'),
          q('Tulisan "Als ik een Nederlander was" (Seandainya Aku Seorang Belanda) ditulis oleh...', ['Douwes Dekker', 'Tjipto Mangoenkoesoemo', 'Suwardi Suryaningrat', 'Mohammad Hatta'], 2, 'Tulisan itu menyindir rencana perayaan kemerdekaan Belanda di tanah jajahan.'),
          q('Muhammadiyah didirikan pada 1912 di Yogyakarta oleh...', ['K.H. Hasyim Asy\'ari', 'K.H. Ahmad Dahlan', 'Haji Samanhudi', 'H.O.S. Tjokroaminoto'], 1, 'Muhammadiyah bergerak di bidang pendidikan, kesehatan, dan sosial.'),
          q('Partai Nasional Indonesia (PNI) didirikan pada 4 Juli 1927 di Bandung oleh...', ['Mohammad Hatta', 'Sukarno', 'Sutan Sjahrir', 'Tan Malaka'], 1, 'PNI bersikap nonkooperatif terhadap pemerintah kolonial.'),
        ],
      },
    ],
  },
  {
    slug: 'pendudukan-jepang-dan-proklamasi',
    title: 'Pendudukan Jepang dan Proklamasi',
    description: 'Masa pendudukan Jepang, persiapan kemerdekaan, hingga Proklamasi 17 Agustus 1945.',
    startYear: 1942,
    endYear: 1945,
    chapters: [
      {
        slug: 'pendudukan-jepang',
        videoUrl: yt('ZywDuBwLVjc'),
        wikiTitle: 'Pendudukan Jepang di Hindia Belanda',
        title: 'Masa Pendudukan Jepang',
        topicTags: ['jepang', 'pendudukan jepang', 'romusha', 'peta', 'putera', 'kalijati'],
        summary:
          'Jepang mendarat di Hindia Belanda pada awal 1942. Belanda menyerah tanpa syarat lewat Perjanjian Kalijati pada 8 Maret 1942. Untuk menarik dukungan, Jepang menyebarkan propaganda 3A: Jepang pelindung Asia, Jepang cahaya Asia, dan Jepang pemimpin Asia.\n\n' +
          'Jepang membentuk organisasi untuk mengerahkan rakyat, misalnya Putera (Pusat Tenaga Rakyat, 1943) yang dipimpin Empat Serangkai: Sukarno, Mohammad Hatta, Ki Hajar Dewantara, dan K.H. Mas Mansur. Dibentuk pula barisan semimiliter seperti Seinendan dan Keibodan, serta pasukan PETA (Pembela Tanah Air) dan Heiho. Pelatihan militer ini kelak berguna dalam perang kemerdekaan.\n\n' +
          'Rakyat menderita akibat romusha (kerja paksa) dan kewajiban menyerahkan hasil panen. Perlawanan muncul, antara lain di Singaparna (1944) yang dipimpin K.H. Zainal Mustafa dan pemberontakan PETA di Blitar pada 14 Februari 1945 yang dipimpin Supriyadi.',
        items: ['kalijati', 'putera', 'peta', 'romusha', 'supriyadi'],
        questions: [
          q('Belanda menyerah tanpa syarat kepada Jepang pada 8 Maret 1942 melalui Perjanjian...', ['Kalijati', 'Linggarjati', 'Renville', 'Bongaya'], 0, 'Penyerahan di Kalijati, Subang, mengakhiri kekuasaan Hindia Belanda.'),
          q('Isi propaganda 3A yang disebarkan Jepang adalah...', ['Asia untuk Asia, Asia bersatu, Asia merdeka', 'Jepang pelindung Asia, Jepang cahaya Asia, Jepang pemimpin Asia', 'Aman, adil, dan akrab', 'Angkatan darat, angkatan laut, angkatan udara'], 1, 'Propaganda 3A dipakai untuk menarik simpati rakyat Indonesia.'),
          q('Empat Serangkai yang memimpin Putera adalah...', ['Sukarno, Hatta, Ki Hajar Dewantara, dan K.H. Mas Mansur', 'Sukarno, Hatta, Sjahrir, dan Tan Malaka', 'Tjokroaminoto, Agus Salim, Abdul Muis, dan Samanhudi', 'Sutomo, Wahidin, Gunawan, dan Suradji'], 0, 'Putera dibentuk pada 1943 untuk mengerahkan rakyat membantu Jepang.'),
          q('Romusha pada masa pendudukan Jepang adalah...', ['Tentara sukarela bentukan Jepang', 'Pengerahan tenaga kerja paksa', 'Organisasi pemuda', 'Pajak hasil bumi'], 1, 'Romusha dipaksa membangun jalan, rel, benteng, dan lapangan udara.'),
          q('Pemberontakan PETA di Blitar pada 14 Februari 1945 dipimpin oleh...', ['Supriyadi', 'K.H. Zainal Mustafa', 'Soedirman', 'Gatot Mangkupraja'], 0, 'Supriyadi adalah komandan peleton PETA; nasibnya setelah pemberontakan tidak diketahui.'),
        ],
      },
      {
        slug: 'bpupki-dan-ppki',
        videoUrl: yt('Vcp5ILFrZ94'),
        wikiTitle: 'Badan Penyelidik Usaha-usaha Persiapan Kemerdekaan',
        title: 'BPUPKI, PPKI, dan Lahirnya Pancasila',
        topicTags: ['bpupki', 'ppki', 'pancasila', 'piagam jakarta', 'uud 1945', 'panitia sembilan'],
        summary:
          'Ketika posisinya makin terdesak dalam Perang Pasifik, Jepang menjanjikan kemerdekaan dan membentuk BPUPKI (Dokuritsu Junbi Cosakai) yang diketuai dr. Radjiman Wedyodiningrat. Dalam sidang pertama (29 Mei–1 Juni 1945), Muh. Yamin, Soepomo, dan Sukarno menyampaikan usulan dasar negara. Pada 1 Juni 1945 Sukarno pertama kali memakai istilah "Pancasila".\n\n' +
          'Panitia Sembilan kemudian merumuskan Piagam Jakarta pada 22 Juni 1945. Sidang kedua BPUPKI (10–17 Juli 1945) membahas rancangan undang-undang dasar. BPUPKI lalu dibubarkan dan diganti PPKI (Dokuritsu Junbi Inkai) yang diketuai Sukarno dengan wakil Mohammad Hatta.\n\n' +
          'Pada 18 Agustus 1945 PPKI mengesahkan UUD 1945 serta memilih Sukarno dan Hatta sebagai presiden dan wakil presiden. Demi persatuan, setelah ada keberatan dari wakil Indonesia bagian timur, tujuh kata dalam sila pertama Piagam Jakarta diganti menjadi "Ketuhanan Yang Maha Esa".',
        items: ['bpupki', 'radjiman', 'lahir_pancasila', 'piagam_jakarta', 'sidang_ppki'],
        questions: [
          q('Ketua BPUPKI adalah...', ['Sukarno', 'Mohammad Hatta', 'dr. Radjiman Wedyodiningrat', 'Soepomo'], 2, 'Radjiman membuka sidang dengan pertanyaan tentang dasar negara.'),
          q('Istilah "Pancasila" pertama kali dikemukakan dalam sidang BPUPKI tanggal 1 Juni 1945 oleh...', ['Muh. Yamin', 'Soepomo', 'Sukarno', 'Mohammad Hatta'], 2, 'Tanggal 1 Juni kini diperingati sebagai Hari Lahir Pancasila.'),
          q('Rumusan dasar negara yang disusun Panitia Sembilan pada 22 Juni 1945 dikenal sebagai...', ['Piagam Jakarta', 'Dekrit Presiden', 'Manifesto Politik', 'Tritura'], 0, 'Piagam Jakarta kemudian menjadi dasar Pembukaan UUD 1945.'),
          q('Salah satu hasil sidang PPKI pada 18 Agustus 1945 adalah...', ['Membentuk BPUPKI', 'Mengesahkan UUD 1945 serta memilih presiden dan wakil presiden', 'Membacakan teks proklamasi', 'Membubarkan KNIP'], 1, 'PPKI memilih Sukarno sebagai presiden dan Hatta sebagai wakil presiden.'),
          q('Tujuh kata dalam sila pertama Piagam Jakarta diganti menjadi "Ketuhanan Yang Maha Esa" dengan tujuan...', ['Memenuhi permintaan Jepang', 'Menjaga persatuan setelah ada keberatan dari wakil Indonesia bagian timur', 'Menyesuaikan dengan UUD Belanda', 'Mempersingkat teks UUD'], 1, 'Perubahan ini disepakati demi keutuhan bangsa yang majemuk.'),
        ],
      },
      {
        slug: 'proklamasi-kemerdekaan',
        videoUrl: yt('DoFQZNaZC2k'),
        wikiTitle: 'Proklamasi Kemerdekaan Indonesia',
        title: 'Proklamasi Kemerdekaan 17 Agustus 1945',
        topicTags: ['proklamasi', 'rengasdengklok', 'sukarno', 'hatta', 'sayuti melik', '17 agustus 1945'],
        summary:
          'Setelah bom atom dijatuhkan di Hiroshima (6 Agustus) dan Nagasaki (9 Agustus), Jepang menyerah kepada Sekutu pada 15 Agustus 1945. Indonesia berada dalam kekosongan kekuasaan (vacuum of power). Golongan muda seperti Sukarni, Wikana, dan Chaerul Saleh mendesak agar kemerdekaan segera diproklamasikan, sedangkan golongan tua ingin menunggu sidang PPKI.\n\n' +
          'Pada 16 Agustus 1945 dini hari golongan muda membawa Sukarno dan Hatta ke Rengasdengklok, Karawang. Setelah Ahmad Soebardjo menjamin proklamasi dilakukan esok harinya, keduanya dibawa kembali ke Jakarta. Naskah proklamasi dirumuskan di rumah Laksamana Tadashi Maeda oleh Sukarno, Hatta, dan Ahmad Soebardjo, lalu diketik Sayuti Melik dan ditandatangani Sukarno-Hatta atas nama bangsa Indonesia.\n\n' +
          'Proklamasi dibacakan pada 17 Agustus 1945 pukul 10.00 di Jalan Pegangsaan Timur 56, Jakarta. Bendera Merah Putih jahitan Fatmawati dikibarkan, dan berita proklamasi disebarkan lewat radio, surat kabar, dan selebaran.',
        items: ['rengasdengklok', 'rumah_maeda', 'sayuti_melik', 'proklamasi', 'fatmawati'],
        questions: [
          q('Golongan muda membawa Sukarno dan Hatta ke Rengasdengklok pada 16 Agustus 1945 dengan tujuan...', ['Melindungi mereka dari serangan Sekutu', 'Menjauhkan mereka dari pengaruh Jepang dan mendesak proklamasi segera', 'Mengadakan sidang PPKI', 'Menemui pimpinan tentara Jepang'], 1, 'Golongan muda ingin proklamasi dilakukan tanpa menunggu janji Jepang.'),
          q('Naskah proklamasi dirumuskan di rumah...', ['Sukarno di Pegangsaan Timur', 'Laksamana Tadashi Maeda', 'Ahmad Soebardjo', 'Djiaw Kie Siong di Rengasdengklok'], 1, 'Rumah Maeda kini menjadi Museum Perumusan Naskah Proklamasi.'),
          q('Naskah proklamasi diketik oleh...', ['Sukarni', 'Sayuti Melik', 'B.M. Diah', 'Ahmad Soebardjo'], 1, 'Sayuti Melik mengetik naskah dengan beberapa perubahan kecil dari tulisan tangan Sukarno.'),
          q('Proklamasi kemerdekaan dibacakan di...', ['Lapangan Ikada', 'Jalan Pegangsaan Timur 56, Jakarta', 'Gedung Chuo Sangi In', 'Rengasdengklok'], 1, 'Pembacaan dilakukan pada Jumat, 17 Agustus 1945 pukul 10.00.'),
          q('Bendera Merah Putih yang dikibarkan saat proklamasi dijahit oleh...', ['Fatmawati', 'Rahmi Hatta', 'S.K. Trimurti', 'Inggit Garnasih'], 0, 'Bendera itu kini dikenal sebagai Sang Saka Merah Putih.'),
        ],
      },
    ],
  },
  {
    slug: 'revolusi-kemerdekaan',
    title: 'Revolusi Kemerdekaan',
    description: 'Perjuangan bersenjata dan diplomasi untuk mempertahankan kemerdekaan, 1945–1949.',
    startYear: 1945,
    endYear: 1949,
    chapters: [
      {
        slug: 'pertempuran-mempertahankan-kemerdekaan',
        videoUrl: yt('Wxfa8gCHlow'),
        wikiTitle: 'Pertempuran Surabaya',
        title: 'Pertempuran Mempertahankan Kemerdekaan',
        topicTags: ['revolusi', 'pertempuran surabaya', '10 november', 'bung tomo', 'ambarawa', 'bandung lautan api', 'margarana'],
        summary:
          'Pada September 1945 pasukan Sekutu (AFNEI) datang untuk melucuti tentara Jepang, tetapi kedatangannya diboncengi NICA yang ingin memulihkan kekuasaan Belanda. Bentrokan pun terjadi di banyak daerah. Di Surabaya, pemuda merobek bagian biru bendera Belanda di Hotel Yamato pada 19 September 1945.\n\n' +
          'Setelah Brigjen A.W.S. Mallaby tewas pada akhir Oktober 1945, Inggris mengeluarkan ultimatum dan menyerang Surabaya mulai 10 November 1945. Bung Tomo membakar semangat rakyat lewat siaran radio, dan tanggal itu kini diperingati sebagai Hari Pahlawan.\n\n' +
          'Pertempuran lain antara lain Palagan Ambarawa yang dimenangkan pasukan Kolonel Soedirman pada 15 Desember 1945, Bandung Lautan Api pada 24 Maret 1946 ketika pejuang membakar Bandung bagian selatan, Pertempuran Medan Area, dan Puputan Margarana di Bali pada 20 November 1946 yang dipimpin I Gusti Ngurah Rai.',
        items: ['hotel_yamato', 'pertempuran_surabaya', 'bung_tomo', 'ambarawa', 'bandung_lautan_api', 'margarana'],
        questions: [
          q('Peristiwa perobekan bendera Belanda di Surabaya pada 19 September 1945 terjadi di...', ['Hotel Yamato', 'Gedung Grahadi', 'Jembatan Merah', 'Tugu Pahlawan'], 0, 'Bagian biru dirobek sehingga tersisa Merah Putih.'),
          q('Pertempuran Surabaya diperingati setiap tahun sebagai Hari Pahlawan pada tanggal...', ['17 Agustus', '10 November', '15 Desember', '1 Oktober'], 1, 'Serangan besar Inggris dimulai pada 10 November 1945.'),
          q('Tokoh yang membakar semangat rakyat Surabaya lewat siaran radio adalah...', ['Bung Tomo', 'Bung Hatta', 'Bung Karno', 'Bung Sjahrir'], 0, 'Sutomo atau Bung Tomo memimpin Barisan Pemberontakan Rakyat Indonesia.'),
          q('Peristiwa ketika pejuang membakar kotanya sendiri agar tidak dipakai Sekutu pada Maret 1946 dikenal sebagai...', ['Palagan Ambarawa', 'Medan Area', 'Bandung Lautan Api', 'Puputan Margarana'], 2, 'Peristiwa ini menginspirasi lagu "Halo-Halo Bandung".'),
          q('Puputan Margarana di Bali pada 20 November 1946 dipimpin oleh...', ['I Gusti Ngurah Rai', 'I Gusti Ketut Jelantik', 'Kolonel Soedirman', 'Robert Wolter Monginsidi'], 0, 'Puputan berarti bertempur habis-habisan sampai titik darah penghabisan.'),
        ],
      },
      {
        slug: 'diplomasi-dan-agresi-militer',
        videoUrl: yt('WVHNAOELDgk'),
        wikiTitle: 'Revolusi Nasional Indonesia',
        title: 'Diplomasi dan Agresi Militer Belanda',
        topicTags: ['diplomasi', 'linggarjati', 'renville', 'agresi militer', 'pdri', 'serangan umum 1 maret', 'roem-roijen', 'kmb'],
        summary:
          'Selain bertempur, Indonesia berjuang lewat perundingan. Perjanjian Linggarjati (disepakati November 1946, ditandatangani Maret 1947) membuat Belanda mengakui secara de facto wilayah RI atas Jawa, Sumatra, dan Madura. Namun Belanda melancarkan Agresi Militer I pada 21 Juli 1947. PBB lalu membentuk Komisi Tiga Negara (Australia, Belgia, dan Amerika Serikat).\n\n' +
          'Perjanjian Renville (17 Januari 1948) mempersempit wilayah RI. Pada September 1948 terjadi pemberontakan PKI di Madiun yang dipimpin Musso, dan pemerintah menumpasnya. Pada 19 Desember 1948 Belanda melancarkan Agresi Militer II, menduduki Yogyakarta, dan menawan Sukarno, Hatta, serta sejumlah menteri. Sjafruddin Prawiranegara membentuk Pemerintahan Darurat Republik Indonesia (PDRI) di Sumatera Barat, sementara Jenderal Soedirman memimpin perang gerilya.\n\n' +
          'Serangan Umum 1 Maret 1949 di Yogyakarta membuktikan kepada dunia bahwa TNI masih ada. Setelah Perjanjian Roem-Roijen (Mei 1949) dan Konferensi Meja Bundar di Den Haag, Belanda menyerahkan kedaulatan kepada Republik Indonesia Serikat pada 27 Desember 1949.',
        items: ['linggarjati', 'renville', 'agresi_kedua', 'pdri', 'soedirman', 'serangan_umum', 'kmb'],
        questions: [
          q('Isi Perjanjian Linggarjati antara lain Belanda mengakui secara de facto wilayah RI atas...', ['Seluruh Hindia Belanda', 'Jawa, Sumatra, dan Madura', 'Jawa dan Bali saja', 'Sumatra dan Kalimantan'], 1, 'Linggarjati juga merencanakan pembentukan Negara Indonesia Serikat.'),
          q('Komisi Tiga Negara yang dibentuk PBB setelah Agresi Militer I beranggotakan...', ['Australia, Belgia, dan Amerika Serikat', 'Inggris, India, dan Belanda', 'Australia, India, dan Jepang', 'Amerika Serikat, Inggris, dan Prancis'], 0, 'Australia dipilih Indonesia, Belgia dipilih Belanda, dan Amerika Serikat dipilih keduanya.'),
          q('Ketika para pemimpin ditawan dalam Agresi Militer II, Pemerintahan Darurat Republik Indonesia dibentuk oleh...', ['Sutan Sjahrir', 'Sjafruddin Prawiranegara', 'Amir Sjarifuddin', 'Mohammad Natsir'], 1, 'PDRI dibentuk di Sumatera Barat agar Republik tetap memiliki pemerintahan.'),
          q('Serangan Umum 1 Maret 1949 dilakukan untuk merebut kembali kota...', ['Jakarta', 'Surabaya', 'Yogyakarta', 'Bandung'], 2, 'TNI menguasai Yogyakarta selama enam jam dan beritanya tersiar ke dunia.'),
          q('Sesuai hasil Konferensi Meja Bundar, Belanda menyerahkan kedaulatan kepada Indonesia pada...', ['17 Agustus 1945', '27 Desember 1949', '17 Agustus 1950', '1 Mei 1963'], 1, 'Kedaulatan diserahkan kepada Republik Indonesia Serikat (RIS).'),
        ],
      },
    ],
  },
  {
    slug: 'orde-lama',
    title: 'Masa Orde Lama',
    description: 'Masa Demokrasi Liberal dan Demokrasi Terpimpin hingga peristiwa 1965–1966.',
    startYear: 1950,
    endYear: 1966,
    chapters: [
      {
        slug: 'demokrasi-liberal',
        videoUrl: yt('fI6Ow_ZRfiE'),
        wikiTitle: 'Era Demokrasi Liberal (1950–1959)',
        title: 'Demokrasi Liberal (1950–1959)',
        topicTags: ['demokrasi liberal', 'demokrasi parlementer', 'uuds 1950', 'kaa', 'pemilu 1955', 'konstituante', 'natsir'],
        summary:
          'Bentuk Republik Indonesia Serikat tidak bertahan lama. Mosi Integral Mohammad Natsir mendorong Indonesia kembali menjadi negara kesatuan pada 17 Agustus 1950 dengan UUD Sementara 1950. Indonesia memakai sistem parlementer: kabinet bertanggung jawab kepada parlemen. Karena banyak partai dan sering terjadi mosi tidak percaya, tujuh kabinet silih berganti, mulai dari Kabinet Natsir hingga Kabinet Djuanda.\n\n' +
          'Pada masa Kabinet Ali Sastroamidjojo I, Indonesia menjadi tuan rumah Konferensi Asia-Afrika di Bandung (18–24 April 1955) yang menghasilkan Dasasila Bandung. Pemilu pertama tahun 1955 memilih anggota DPR (29 September) dan Konstituante (15 Desember); empat partai terbesar adalah PNI, Masyumi, NU, dan PKI.\n\n' +
          'Masa ini juga diwarnai gerakan yang menentang pemerintah pusat, seperti DI/TII, APRA, RMS, serta PRRI dan Permesta. Konstituante gagal menyepakati undang-undang dasar baru, sehingga muncul desakan untuk kembali ke UUD 1945.',
        items: ['mosi_integral', 'kaa', 'pemilu_1955', 'prri'],
        questions: [
          q('Undang-undang dasar yang berlaku pada masa Demokrasi Liberal (1950–1959) adalah...', ['UUD 1945', 'Konstitusi RIS', 'UUDS 1950', 'Piagam Jakarta'], 2, 'UUDS 1950 menetapkan sistem pemerintahan parlementer.'),
          q('Mosi yang mendorong kembalinya Indonesia ke bentuk negara kesatuan pada 1950 diajukan oleh...', ['Mohammad Natsir', 'Sukiman', 'Wilopo', 'Ali Sastroamidjojo'], 0, 'Mosi Integral Natsir diajukan di parlemen RIS pada 3 April 1950.'),
          q('Konferensi Asia-Afrika tahun 1955 diselenggarakan di kota...', ['Jakarta', 'Bandung', 'Bogor', 'Yogyakarta'], 1, 'KAA berlangsung di Gedung Merdeka dan menghasilkan Dasasila Bandung.'),
          q('Pemilu 1955 diselenggarakan untuk memilih anggota...', ['DPR dan Konstituante', 'MPR dan DPA', 'Presiden dan wakil presiden', 'DPRD dan kepala daerah'], 0, 'Pemungutan suara DPR pada 29 September dan Konstituante pada 15 Desember 1955.'),
          q('Ciri utama masa Demokrasi Liberal adalah...', ['Presiden memegang kekuasaan penuh', 'Kabinet sering jatuh-bangun karena sistem parlementer dengan banyak partai', 'Hanya ada tiga partai politik', 'Tidak ada pemilihan umum'], 1, 'Dalam sembilan tahun terdapat tujuh kabinet.'),
        ],
      },
      {
        slug: 'demokrasi-terpimpin',
        videoUrl: yt('rNTCP6QDLwM'),
        wikiTitle: 'Demokrasi Terpimpin',
        title: 'Demokrasi Terpimpin (1959–1965)',
        topicTags: ['demokrasi terpimpin', 'dekrit presiden', 'nasakom', 'trikora', 'irian barat', 'dwikora', 'konfrontasi malaysia'],
        summary:
          'Pada 5 Juli 1959 Presiden Sukarno mengeluarkan Dekrit Presiden yang membubarkan Konstituante, memberlakukan kembali UUD 1945, dan merencanakan pembentukan MPRS serta DPAS. Dimulailah Demokrasi Terpimpin, ketika kekuasaan terpusat pada presiden. Sukarno mengusung konsep Nasakom (Nasionalis, Agama, Komunis) dan Manipol-USDEK. DPR hasil pemilu dibubarkan pada 1960 dan diganti DPR Gotong Royong, sedangkan MPRS mengangkat Sukarno sebagai presiden seumur hidup pada 1963.\n\n' +
          'Dalam politik luar negeri, Sukarno mengumumkan Trikora pada 19 Desember 1961 untuk membebaskan Irian Barat. Melalui Perjanjian New York (1962), Irian Barat diserahkan lewat UNTEA kepada Indonesia pada 1963. Indonesia juga menentang pembentukan Malaysia lewat Dwikora (1964) dan keluar dari PBB pada Januari 1965.\n\n' +
          'Di dalam negeri, ekonomi memburuk dengan inflasi yang sangat tinggi, sedangkan persaingan politik antara Angkatan Darat dan PKI makin tajam.',
        items: ['dekrit', 'trikora', 'new_york', 'dwikora', 'keluar_pbb'],
        questions: [
          q('Salah satu isi Dekrit Presiden 5 Juli 1959 adalah...', ['Membubarkan Konstituante dan memberlakukan kembali UUD 1945', 'Membubarkan PKI', 'Membentuk Republik Indonesia Serikat', 'Menyelenggarakan pemilu ulang'], 0, 'Dekrit juga menyatakan UUDS 1950 tidak berlaku lagi.'),
          q('Nasakom yang diusung Sukarno merupakan singkatan dari...', ['Nasional, Sosial, Komunal', 'Nasionalis, Agama, Komunis', 'Nasionalis, Sosialis, Komunis', 'Negara, Agama, Komunitas'], 1, 'Nasakom dimaksudkan untuk menyatukan tiga aliran politik besar.'),
          q('Trikora (19 Desember 1961) dikumandangkan untuk...', ['Menentang pembentukan Malaysia', 'Membebaskan Irian Barat dari Belanda', 'Menumpas PRRI', 'Keluar dari PBB'], 1, 'Trikora diumumkan di Yogyakarta.'),
          q('Dwikora (1964) berkaitan dengan...', ['Pembebasan Irian Barat', 'Konfrontasi dengan Malaysia', 'Penumpasan DI/TII', 'Konferensi Asia-Afrika'], 1, 'Indonesia menentang pembentukan Federasi Malaysia.'),
          q('Pada 7 Januari 1965 Indonesia keluar dari PBB sebagai protes terhadap...', ['Agresi Militer Belanda', 'Terpilihnya Malaysia menjadi anggota tidak tetap Dewan Keamanan PBB', 'Embargo ekonomi Amerika Serikat', 'Penolakan atas Trikora'], 1, 'Indonesia kembali menjadi anggota PBB pada 1966.'),
        ],
      },
      {
        slug: 'g30s-1965',
        videoUrl: yt('60_4nNqRCbw'),
        wikiTitle: 'Gerakan 30 September',
        title: 'Peristiwa G30S 1965 dan Supersemar',
        topicTags: ['g30s', 'g30s/pki', '1965', 'gerakan 30 september', 'lubang buaya', 'tritura', 'supersemar', 'pki'],
        summary:
          'Pada dini hari 1 Oktober 1965, pasukan yang menamakan diri Gerakan 30 September, dengan pemimpin lapangan Letkol Untung dari Resimen Cakrabirawa, menculik dan membunuh enam jenderal dan seorang perwira Angkatan Darat: Ahmad Yani, R. Soeprapto, M.T. Haryono, S. Parman, D.I. Pandjaitan, Sutoyo Siswomiharjo, dan Lettu Pierre Tendean. Jenderal A.H. Nasution lolos, tetapi putrinya, Ade Irma Suryani, tewas. Jenazah para korban ditemukan di sebuah sumur tua di Lubang Buaya. Di Yogyakarta, Kolonel Katamso dan Letkol Sugiyono juga dibunuh.\n\n' +
          'Mayjen Soeharto, Panglima Kostrad, memimpin penumpasan gerakan ini. Angkatan Darat dan pemerintah menyatakan PKI sebagai dalangnya, sehingga peristiwa ini dikenal dengan sebutan G30S/PKI dalam versi resmi Orde Baru. Sejarawan hingga kini masih memperdebatkan peran berbagai pihak. Setelah itu terjadi kekerasan massal pada 1965–1966 terhadap orang yang dituduh anggota atau simpatisan PKI; korban tewas diperkirakan ratusan ribu jiwa, dan banyak orang ditahan tanpa pengadilan.\n\n' +
          'Mahasiswa dan pelajar menyuarakan Tritura (10 Januari 1966): bubarkan PKI, rombak Kabinet Dwikora, dan turunkan harga. Pada 11 Maret 1966 Sukarno menandatangani Supersemar yang memberi Soeharto wewenang mengambil tindakan yang dianggap perlu untuk memulihkan keamanan. Keesokan harinya Soeharto membubarkan PKI. Naskah asli Supersemar hingga kini belum ditemukan.',
        items: ['g30s', 'lubang_buaya', 'ahmad_yani', 'pembunuhan_1965', 'tritura', 'supersemar'],
        questions: [
          q('Pemimpin lapangan Gerakan 30 September 1965 adalah...', ['Letkol Untung', 'Mayjen Soeharto', 'Jenderal A.H. Nasution', 'Kolonel Katamso'], 0, 'Letkol Untung adalah komandan batalion Resimen Cakrabirawa, pasukan pengawal presiden.'),
          q('Jenazah para perwira korban peristiwa 1 Oktober 1965 ditemukan di...', ['Lubang Buaya', 'Rengasdengklok', 'Kalibata', 'Halim Perdanakusuma'], 0, 'Lokasinya kini menjadi Monumen Pancasila Sakti.'),
          q('Jenderal yang lolos dari penculikan, tetapi putrinya menjadi korban, adalah...', ['Ahmad Yani', 'A.H. Nasution', 'S. Parman', 'D.I. Pandjaitan'], 1, 'Putri Nasution, Ade Irma Suryani, tewas tertembak; ajudannya, Pierre Tendean, diculik.'),
          q('Isi Tritura yang disuarakan mahasiswa pada 10 Januari 1966 adalah...', ['Bubarkan PKI, rombak Kabinet Dwikora, turunkan harga', 'Bubarkan Konstituante, kembali ke UUD 1945, bentuk MPRS', 'Bebaskan Irian Barat, ganyang Malaysia, keluar dari PBB', 'Reformasi, hapus KKN, adili Soeharto'], 0, 'Tritura disuarakan antara lain oleh KAMI dan KAPPI.'),
          q('Supersemar (11 Maret 1966) berisi...', ['Pengunduran diri Sukarno', 'Perintah Sukarno kepada Soeharto untuk mengambil tindakan yang dianggap perlu demi keamanan', 'Pembentukan Kabinet Pembangunan', 'Pengangkatan Soeharto sebagai presiden'], 1, 'Soeharto memakai Supersemar untuk membubarkan PKI. Naskah aslinya belum ditemukan.'),
        ],
      },
    ],
  },
  {
    slug: 'orde-baru',
    title: 'Masa Orde Baru',
    description: 'Pemerintahan Presiden Soeharto: stabilitas politik, pembangunan ekonomi, dan kritik terhadapnya.',
    startYear: 1966,
    endYear: 1998,
    chapters: [
      {
        slug: 'politik-orde-baru',
        videoUrl: yt('bWtlxoFn5_A'),
        wikiTitle: 'Orde Baru',
        title: 'Lahirnya Orde Baru dan Kebijakan Politiknya',
        topicTags: ['orde baru', 'soeharto', 'asean', 'fusi partai', 'dwifungsi abri', 'p4', 'timor timur'],
        summary:
          'Sidang Istimewa MPRS pada Maret 1967 mencabut kekuasaan Sukarno dan mengangkat Soeharto sebagai pejabat presiden; pada 1968 ia dilantik menjadi presiden. Pemerintahan ini menamakan diri Orde Baru. Dalam politik luar negeri, Indonesia mengakhiri konfrontasi dengan Malaysia, kembali menjadi anggota PBB pada 1966, dan ikut mendirikan ASEAN lewat Deklarasi Bangkok pada 8 Agustus 1967 bersama Malaysia, Filipina, Singapura, dan Thailand.\n\n' +
          'Di dalam negeri, Orde Baru menekankan stabilitas politik. Pada 1973 partai-partai difusikan menjadi PPP dan PDI, ditambah Golongan Karya (Golkar) yang selalu menang pemilu sejak 1971 hingga 1997. ABRI menjalankan dwifungsi, yaitu peran pertahanan-keamanan sekaligus sosial-politik. Pemerintah mengadakan penataran P4 (Pedoman Penghayatan dan Pengamalan Pancasila) dan mewajibkan Pancasila sebagai satu-satunya asas organisasi.\n\n' +
          'Pada 1976 Timor Timur dijadikan provinsi ke-27, meski integrasi itu tidak diakui PBB. Stabilitas tersebut dibayar dengan pembatasan kebebasan berpendapat dan pers, termasuk pembredelan media.',
        items: ['soeharto', 'asean', 'adam_malik', 'fusi_parpol', 'timtim'],
        questions: [
          q('ASEAN didirikan pada 8 Agustus 1967 melalui...', ['Deklarasi Bangkok', 'Dasasila Bandung', 'Perjanjian New York', 'Deklarasi Djuanda'], 0, 'Indonesia diwakili Menteri Luar Negeri Adam Malik.'),
          q('Fusi partai politik tahun 1973 menyederhanakan peserta pemilu menjadi...', ['PNI, Masyumi, NU', 'PPP, Golkar, PDI', 'PKB, PAN, PDI-P', 'Golkar dan PNI'], 1, 'Partai-partai Islam bergabung ke PPP; partai nasionalis dan Kristen ke PDI.'),
          q('Konsep yang memberi ABRI peran pertahanan-keamanan sekaligus peran sosial-politik disebut...', ['Dwikora', 'Dwifungsi ABRI', 'Trilogi Pembangunan', 'Sapta Marga'], 1, 'Penghapusan dwifungsi ABRI kemudian menjadi salah satu tuntutan Reformasi.'),
          q('Penataran P4 pada masa Orde Baru bertujuan...', ['Melatih tentara cadangan', 'Memasyarakatkan pedoman penghayatan dan pengamalan Pancasila', 'Meningkatkan produksi pertanian', 'Mempersiapkan pemilu'], 1, 'P4 juga dikenal sebagai Ekaprasetia Pancakarsa.'),
          q('Indonesia kembali menjadi anggota PBB pada tahun...', ['1965', '1966', '1967', '1969'], 1, 'Indonesia kembali ke PBB pada 28 September 1966.'),
        ],
      },
      {
        slug: 'pembangunan-ekonomi-orde-baru',
        videoUrl: yt('tchX34y5XgU'),
        wikiTitle: 'Rencana Pembangunan Lima Tahun',
        title: 'Pembangunan Ekonomi Orde Baru',
        topicTags: ['orde baru', 'repelita', 'trilogi pembangunan', 'swasembada beras', 'iggi', 'malari', 'kkn'],
        summary:
          'Orde Baru mewarisi ekonomi yang terpuruk dengan inflasi ratusan persen. Pemerintah merumuskan Trilogi Pembangunan: stabilitas nasional yang dinamis, pertumbuhan ekonomi yang tinggi, dan pemerataan pembangunan. Modal asing dibuka lewat UU Penanaman Modal Asing 1967, dan pinjaman luar negeri dikoordinasikan oleh IGGI.\n\n' +
          'Pembangunan dilaksanakan lewat Rencana Pembangunan Lima Tahun (Repelita) yang dimulai 1 April 1969. Lonjakan harga minyak pada 1970-an menambah pemasukan negara. Program revolusi hijau seperti Bimas membuat Indonesia mencapai swasembada beras pada 1984 dan mendapat penghargaan FAO pada 1985. Program Keluarga Berencana, transmigrasi, dan pembangunan SD Inpres juga digalakkan.\n\n' +
          'Di sisi lain, pembangunan disertai korupsi, kolusi, dan nepotisme (KKN), utang luar negeri yang besar, serta kesenjangan. Ketidakpuasan pernah meledak dalam Peristiwa Malari pada 15 Januari 1974. Fondasi ekonomi yang rapuh akhirnya runtuh saat krisis moneter 1997.',
        items: ['repelita', 'malari', 'swasembada', 'soeharto'],
        questions: [
          q('Isi Trilogi Pembangunan Orde Baru adalah...', ['Irigasi, emigrasi, edukasi', 'Stabilitas nasional, pertumbuhan ekonomi, pemerataan pembangunan', 'Sandang, pangan, papan', 'Pertanian, industri, jasa'], 1, 'Trilogi Pembangunan menjadi arah kebijakan ekonomi Orde Baru.'),
          q('Repelita I dimulai pada tahun...', ['1966', '1969', '1974', '1984'], 1, 'Repelita I dimulai 1 April 1969 dengan fokus pertanian dan infrastruktur.'),
          q('Indonesia mencapai swasembada beras pada tahun...', ['1974', '1979', '1984', '1997'], 2, 'Keberhasilan ini mendapat penghargaan dari FAO pada 1985.'),
          q('Peristiwa Malari (15 Januari 1974) terjadi saat kunjungan Perdana Menteri Jepang dan memprotes...', ['Pembubaran partai', 'Dominasi modal asing', 'Integrasi Timor Timur', 'Kenaikan pajak tanah'], 1, 'Malari adalah singkatan dari Malapetaka Lima Belas Januari.'),
          q('Kelompok negara kreditor yang dibentuk pada 1967 untuk mengoordinasikan pinjaman bagi Indonesia adalah...', ['IMF', 'IGGI', 'ASEAN', 'OPEC'], 1, 'IGGI (Inter-Governmental Group on Indonesia) kemudian diganti CGI pada 1992.'),
        ],
      },
    ],
  },
  {
    slug: 'reformasi',
    title: 'Masa Reformasi',
    description: 'Runtuhnya Orde Baru pada 1998 dan perubahan menuju demokrasi.',
    startYear: 1998,
    endYear: 2005,
    chapters: [
      {
        slug: 'reformasi-1998',
        videoUrl: yt('zMBr6FPgo3E'),
        wikiTitle: 'Kejatuhan Soeharto',
        title: 'Krisis 1997 dan Reformasi 1998',
        topicTags: ['reformasi', '1998', 'krisis moneter', 'trisakti', 'kerusuhan mei', 'soeharto', 'habibie'],
        summary:
          'Krisis moneter yang bermula dari jatuhnya mata uang baht Thailand pada Juli 1997 menghantam Indonesia. Nilai rupiah anjlok tajam terhadap dolar AS, harga kebutuhan pokok melonjak, dan banyak perusahaan bangkrut. Meski begitu, MPR kembali memilih Soeharto sebagai presiden pada Maret 1998, dan mahasiswa di berbagai kota berdemonstrasi menuntut reformasi.\n\n' +
          'Pada 12 Mei 1998 empat mahasiswa Universitas Trisakti tewas tertembak dalam demonstrasi. Pada 13–15 Mei 1998 terjadi kerusuhan di Jakarta dan kota lain, termasuk kekerasan terhadap warga keturunan Tionghoa. Mahasiswa kemudian menduduki gedung DPR/MPR. Pada 21 Mei 1998 Soeharto mengundurkan diri dan Wakil Presiden B.J. Habibie dilantik menjadi presiden.\n\n' +
          'Gerakan reformasi membawa sejumlah agenda, antara lain amandemen UUD 1945, penghapusan dwifungsi ABRI, penegakan hukum dan pemberantasan KKN, otonomi daerah, serta kebebasan pers.',
        items: ['krismon', 'trisakti', 'kerusuhan_mei', 'soeharto_mundur', 'habibie'],
        questions: [
          q('Krisis moneter 1997 di Asia bermula dari jatuhnya mata uang...', ['Yen Jepang', 'Baht Thailand', 'Ringgit Malaysia', 'Won Korea Selatan'], 1, 'Krisis menyebar ke berbagai negara Asia, termasuk Indonesia.'),
          q('Dalam Tragedi Trisakti 12 Mei 1998...', ['Gedung DPR diduduki mahasiswa', 'Empat mahasiswa Universitas Trisakti tewas tertembak', 'Soeharto mengundurkan diri', 'Kabinet Pembangunan VII dibubarkan'], 1, 'Peristiwa ini memicu gelombang protes yang lebih besar.'),
          q('Soeharto mengundurkan diri dari jabatan presiden pada...', ['12 Mei 1998', '21 Mei 1998', '17 Agustus 1998', '20 Oktober 1999'], 1, 'Pengunduran diri diumumkan di Istana Merdeka.'),
          q('Presiden yang menggantikan Soeharto pada 1998 adalah...', ['Abdurrahman Wahid', 'B.J. Habibie', 'Megawati Soekarnoputri', 'Amien Rais'], 1, 'Habibie sebelumnya menjabat wakil presiden.'),
          q('Salah satu agenda reformasi adalah...', ['Memperpanjang masa jabatan presiden', 'Amandemen UUD 1945 dan penghapusan dwifungsi ABRI', 'Kembali ke UUDS 1950', 'Menghapus pemilu'], 1, 'Agenda lain: berantas KKN, otonomi daerah, dan kebebasan pers.'),
        ],
      },
      {
        slug: 'demokratisasi-masa-reformasi',
        videoUrl: yt('UBXmEma0Zvc'),
        wikiTitle: 'Era Reformasi',
        title: 'Demokratisasi Masa Reformasi',
        topicTags: ['reformasi', 'habibie', 'gus dur', 'megawati', 'amandemen uud 1945', 'otonomi daerah', 'pemilu 2004', 'timor leste', 'helsinki'],
        summary:
          'Presiden B.J. Habibie (1998–1999) membuka kebebasan pers, membebaskan tahanan politik, mengesahkan undang-undang otonomi daerah, dan menyelenggarakan Pemilu 1999 yang diikuti 48 partai. Ia juga menyetujui referendum di Timor Timur pada 30 Agustus 1999; mayoritas pemilih memilih merdeka, dan Timor Leste resmi merdeka pada 2002.\n\n' +
          'Presiden Abdurrahman Wahid atau Gus Dur (1999–2001) mencabut larangan perayaan budaya Tionghoa sehingga Imlek dapat dirayakan secara terbuka, tetapi ia diberhentikan MPR pada 2001. Megawati Soekarnoputri (2001–2004) menjadi presiden perempuan pertama, dan pada masanya Komisi Pemberantasan Korupsi (KPK) dibentuk.\n\n' +
          'UUD 1945 diamandemen empat kali (1999–2002): masa jabatan presiden dibatasi dua periode, presiden dipilih langsung oleh rakyat, serta dibentuk Mahkamah Konstitusi dan DPD. Pemilihan presiden langsung pertama pada 2004 dimenangkan Susilo Bambang Yudhoyono dan Jusuf Kalla. Pada 15 Agustus 2005 pemerintah dan GAM menandatangani perjanjian damai di Helsinki yang mengakhiri konflik bersenjata di Aceh.',
        items: ['habibie', 'referendum_timtim', 'gus_dur', 'megawati', 'amandemen', 'pilpres_2004', 'helsinki'],
        questions: [
          q('UUD 1945 diamandemen pada masa Reformasi sebanyak...', ['Dua kali', 'Tiga kali', 'Empat kali', 'Lima kali'], 2, 'Amandemen dilakukan setiap tahun dari 1999 sampai 2002.'),
          q('Referendum Timor Timur tahun 1999 berlangsung pada masa pemerintahan presiden...', ['Soeharto', 'B.J. Habibie', 'Abdurrahman Wahid', 'Megawati Soekarnoputri'], 1, 'Mayoritas pemilih memilih merdeka; Timor Leste merdeka pada 2002.'),
          q('Presiden perempuan pertama Indonesia adalah...', ['Megawati Soekarnoputri', 'Fatmawati', 'Sri Mulyani', 'Khofifah Indar Parawansa'], 0, 'Megawati menjabat presiden pada 2001–2004.'),
          q('Pemilihan presiden secara langsung oleh rakyat pertama kali diselenggarakan pada tahun...', ['1999', '2004', '2009', '2014'], 1, 'Susilo Bambang Yudhoyono dan Jusuf Kalla terpilih pada Pemilu 2004.'),
          q('Perjanjian damai tahun 2005 yang mengakhiri konflik bersenjata di Aceh ditandatangani di...', ['Jenewa', 'Helsinki', 'Den Haag', 'Kuala Lumpur'], 1, 'Nota kesepahaman ditandatangani Pemerintah RI dan GAM pada 15 Agustus 2005.'),
        ],
      },
    ],
  },
];

module.exports = { items, eras };
