import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Api } from '../lib/api';
import { colors, font, radius, space } from '../lib/theme';

/**
 * Rekomendasi kelas dari Edvanta (classroom-service kelompok mitra), lewat backend kita:
 * GET /chapters/:id/related-classes. Dimuat terpisah dari detail bab supaya halaman bab tidak
 * ikut lambat. Tidak menampilkan apa pun bila Edvanta tidak tersedia atau tidak ada kelas.
 */
export function EdvantaCard({ chapterId, style }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    setData(null);
    Api.relatedClasses(chapterId)
      .then((res) => alive && setData(res))
      .catch(() => {}); // fitur tambahan: gagal = disembunyikan, bab tetap bisa dipelajari
    return () => {
      alive = false;
    };
  }, [chapterId]);

  if (!data?.classes?.length) return null;
  const heading = data.match === 'topic' ? 'Kelas terkait di Edvanta' : 'Coba juga kelas di Edvanta';

  return (
    <View style={[styles.card, style]}>
      <View style={styles.head}>
        <Ionicons name="school-outline" size={18} color={colors.navy} />
        <Text style={styles.heading}>{heading}</Text>
      </View>
      {data.classes.map((c) => (
        <View key={c.id} style={styles.item}>
          <Text style={styles.title} numberOfLines={2}>
            {c.title}
          </Text>
          {c.description ? (
            <Text style={styles.desc} numberOfLines={2}>
              {c.description}
            </Text>
          ) : null}
          <View style={styles.meta}>
            {c.category ? <Text style={styles.chip}>{c.category}</Text> : null}
            {c.lessonCount != null ? <Text style={styles.metaText}>{c.lessonCount} materi</Text> : null}
          </View>
        </View>
      ))}
      <Text style={styles.attribution}>
        Data dari {data.source?.name || 'Edvanta'}, layanan kelas digital kelompok mitra. Cari kelasnya di aplikasi Edvanta.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heading: { ...font.extrabold, fontSize: 13, color: colors.navy },
  item: { gap: 4, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border },
  title: { ...font.extrabold, fontSize: 15, color: colors.text },
  desc: { ...font.regular, fontSize: 13, lineHeight: 20, color: colors.body },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  chip: {
    ...font.bold,
    fontSize: 11,
    color: colors.goldInk,
    backgroundColor: colors.goldSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  metaText: { ...font.medium, fontSize: 12, color: colors.muted },
  attribution: { ...font.regular, fontSize: 11, color: colors.muted },
});
