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

  // Kartu ringkas tanpa pratinjau frasa; isi lengkap (alasan kota + semua frasa) ada di /sapa-nusantara.
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: '/sapa-nusantara', params: { code: city.code, ...(data.reason ? { reason: data.reason } : {}) } })
      }
      accessibilityRole="button"
      accessibilityLabel={`Sapa Nusantara: ${language?.name} dari ${city.name}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.92 }, style]}
    >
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: space.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: space.md,
  },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  kicker: { ...font.bold, fontSize: 11, letterSpacing: 0.6, color: colors.goldInk },
  title: { ...font.extrabold, fontSize: 15, color: colors.text },
});
