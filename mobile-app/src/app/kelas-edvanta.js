import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Api } from '../lib/api';
import { useFetch } from '../lib/useFetch';
import { ErrorView, IconButton, Loading } from '../components/ui';
import { colors, font, radius, space } from '../lib/theme';

/**
 * Kelas Edvanta: katalog kelas dari Edvanta (classroom-service kelompok mitra), lewat backend kita.
 * Menampilkan kelas yang terkait topik bab yang sedang dipelajari, semua kelas, dan pencarian.
 */
export default function KelasEdvantaScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const chapterId = params.chapterId ? String(params.chapterId) : undefined;
  const [query, setQuery] = useState('');
  const [q, setQ] = useState(''); // kata yang benar-benar dicari (setelah tekan cari)

  const { data, error, loading, reload } = useFetch(() => Api.edvantaClasses({ chapterId, q: q || undefined }), [chapterId, q]);

  function runSearch() {
    const t = query.trim();
    setQ(t.length >= 2 ? t : '');
  }

  function clearSearch() {
    setQuery('');
    setQ('');
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="light" />
      <View style={[styles.hero, { paddingTop: insets.top + space.md }]}>
        <IconButton icon="arrow-back" label="Kembali" dark onPress={() => router.back()} />
        <Text style={styles.kicker}>KELAS EDVANTA</Text>
        <Text style={styles.heroTitle}>Belajar lebih lanjut</Text>
        <Text style={styles.heroSub}>
          {data?.available ? `${data.totalItems} kelas ${q ? `untuk "${q}"` : 'tersedia'} · ` : ''}Edvanta, layanan kelas digital mitra
        </Text>

        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={runSearch}
            placeholder="Cari kelas, mis. sejarah"
            placeholderTextColor={colors.muted2}
            returnKeyType="search"
            style={styles.searchInput}
            maxLength={60}
          />
          {q ? (
            <Pressable onPress={clearSearch} hitSlop={10} accessibilityLabel="Hapus pencarian">
              <Ionicons name="close-circle" size={20} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {loading ? (
        <Loading text="Memuat kelas dari Edvanta..." />
      ) : error && !data ? (
        <ErrorView error={error} onRetry={reload} />
      ) : !data?.available ? (
        <View style={styles.empty}>
          <Ionicons name="cloud-offline-outline" size={36} color={colors.muted} />
          <Text style={styles.emptyText}>Edvanta sedang tidak tersedia. Coba lagi nanti.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: space.xl, paddingBottom: 40 + insets.bottom, gap: space.lg }}>
          {data.related?.length ? (
            <Section title={`Terkait ${data.chapter?.title || 'materimu'}`} classes={data.related} />
          ) : null}

          {data.classes.length ? (
            <Section title={q ? 'Hasil pencarian' : 'Semua kelas'} classes={data.classes} />
          ) : (
            <Text style={styles.emptyText}>{q ? `Tidak ada kelas untuk "${q}".` : 'Belum ada kelas di Edvanta.'}</Text>
          )}

          {data.totalItems > data.classes.length ? (
            <Text style={styles.attribution}>
              Menampilkan {data.classes.length} dari {data.totalItems} kelas. Gunakan pencarian untuk kelas lainnya.
            </Text>
          ) : null}
          <Text style={styles.attribution}>Data kelas dari Edvanta, layanan kelas digital kelompok mitra.</Text>
        </ScrollView>
      )}
    </View>
  );
}

function Section({ title, classes }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {classes.map((c) => (
        <View key={c.id} style={styles.item}>
          <Text style={styles.itemTitle}>{c.title}</Text>
          {c.description ? <Text style={styles.itemDesc}>{c.description}</Text> : null}
          <View style={styles.meta}>
            {c.category ? <Text style={styles.chip}>{c.category}</Text> : null}
            {c.lessonCount != null ? <Text style={styles.metaText}>{c.lessonCount} materi</Text> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navy, paddingHorizontal: space.xl, paddingBottom: space.lg, gap: 6 },
  kicker: { ...font.bold, fontSize: 11, letterSpacing: 0.6, color: colors.goldLight, marginTop: space.md },
  heroTitle: { ...font.extrabold, fontSize: 24, color: '#FFFFFF' },
  heroSub: { ...font.medium, fontSize: 13, color: colors.onNavy },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    marginTop: space.md,
    minHeight: 46,
  },
  searchInput: { flex: 1, ...font.medium, fontSize: 15, color: colors.text, paddingVertical: 10 },
  sectionTitle: { ...font.extrabold, fontSize: 16, color: colors.text },
  item: { padding: 14, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, gap: 4 },
  itemTitle: { ...font.extrabold, fontSize: 16, color: colors.navy },
  itemDesc: { ...font.regular, fontSize: 14, lineHeight: 21, color: colors.body },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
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
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: space.xl },
  emptyText: { ...font.medium, fontSize: 14, color: colors.muted, textAlign: 'center' },
  attribution: { ...font.regular, fontSize: 11, color: colors.muted, textAlign: 'center' },
});
