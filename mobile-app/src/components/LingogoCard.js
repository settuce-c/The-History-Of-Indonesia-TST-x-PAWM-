import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Api } from '../lib/api';
import { colors, font, radius, space } from '../lib/theme';

/**
 * "Sapa Nusantara" di dashboard: bahasa daerah dari kota bersejarah bab yang sedang dipelajari.
 * Data dari LingoGo (API kelompok mitra) lewat backend kita: GET /lingogo/featured.
 * Tidak menampilkan apa pun bila LingoGo tidak tersedia.
 */
export function LingogoCard({ chapterId, style }) {
  const router = useRouter();
  const [data, setData] = useState(null);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      Api.lingogoFeatured(chapterId)
        .then((res) => alive && setData(res))
        .catch(() => {}); // fitur tambahan: gagal = disembunyikan
      return () => {
        alive = false;
      };
    }, [chapterId])
  );

  if (!data?.available || !data.phrases?.length) return null;
  const { city, language } = data;

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/sapa-nusantara', params: { code: city.code } })}
      accessibilityRole="button"
      accessibilityLabel={`Sapa Nusantara: ${language?.name} dari ${city.name}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.92 }, style]}
    >
      <View style={styles.head}>
        <View style={styles.icon}>
          <Ionicons name="chatbubbles" size={18} color={colors.goldInk} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>SAPA NUSANTARA</Text>
          <Text style={styles.title} numberOfLines={1}>
            {language?.name || 'Bahasa daerah'} · {city.name}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.muted} />
      </View>

      {data.reason ? <Text style={styles.reason}>{data.reason}</Text> : null}

      <View style={styles.phrases}>
        {data.phrases.map((p) => (
          <View key={p.key} style={styles.phrase}>
            <Text style={styles.text}>{p.text}</Text>
            {p.pronunciation ? <Text style={styles.pron}>/{p.pronunciation}/</Text> : null}
            {p.meaning ? <Text style={styles.meaning}>{p.meaning}</Text> : null}
          </View>
        ))}
      </View>

      <Text style={styles.footer}>
        {data.phraseCount > data.phrases.length ? `Lihat ${data.phraseCount} frasa · ` : ''}Data dari {data.source?.name || 'LingoGo'}
        {language?.isApproximate ? ' · memakai bahasa terdekat' : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: space.lg, borderRadius: radius.xl, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, gap: 10, marginTop: space.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  kicker: { ...font.bold, fontSize: 11, letterSpacing: 0.6, color: colors.goldInk },
  title: { ...font.extrabold, fontSize: 15, color: colors.text },
  reason: { ...font.regular, fontSize: 13, lineHeight: 19, color: colors.body },
  phrases: { gap: 8 },
  phrase: { padding: 12, borderRadius: radius.md, backgroundColor: colors.bg, gap: 2 },
  text: { ...font.extrabold, fontSize: 16, color: colors.navy },
  pron: { ...font.medium, fontSize: 12, color: colors.muted },
  meaning: { ...font.semibold, fontSize: 13, color: colors.body },
  footer: { ...font.regular, fontSize: 11, color: colors.muted },
});
