import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Api } from '../lib/api';
import { colors, font, radius, space } from '../lib/theme';

/**
 * Kartu ringkas "Kelas Edvanta" (tanpa pratinjau isi). Dipencet -> halaman lengkap /kelas-edvanta.
 * Data dari Edvanta (classroom-service kelompok mitra) lewat backend kita: GET /edvanta/classes.
 * Tidak menampilkan apa pun bila Edvanta tidak tersedia atau tidak punya kelas.
 */
export function EdvantaCard({ chapterId, style }) {
  const router = useRouter();
  const [data, setData] = useState(null);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      Api.edvantaClasses({ chapterId })
        .then((res) => alive && setData(res))
        .catch(() => {}); // fitur tambahan: gagal = disembunyikan
      return () => {
        alive = false;
      };
    }, [chapterId])
  );

  if (!data?.available || !data.totalItems) return null;
  const related = data.related?.length || 0;
  const subtitle = related
    ? `${related} kelas terkait ${data.chapter?.title || 'materimu'}`
    : `${data.totalItems} kelas untuk dijelajahi`;

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/kelas-edvanta', params: chapterId != null ? { chapterId: String(chapterId) } : {} })}
      accessibilityRole="button"
      accessibilityLabel={`Kelas Edvanta: ${subtitle}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.92 }, style]}
    >
      <View style={styles.icon}>
        <Ionicons name="school" size={18} color={colors.navy} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.kicker}>KELAS EDVANTA</Text>
        <Text style={styles.title} numberOfLines={1}>
          {subtitle}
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
  },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.navySoft, alignItems: 'center', justifyContent: 'center' },
  kicker: { ...font.bold, fontSize: 11, letterSpacing: 0.6, color: colors.navy },
  title: { ...font.extrabold, fontSize: 15, color: colors.text },
});
