import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Api, errorMessage } from '../lib/api';
import { useFetch } from '../lib/useFetch';
import { ErrorView, IconButton, Loading } from '../components/ui';
import { colors, font, radius, space } from '../lib/theme';

/**
 * Sapa Nusantara: buku frasa bahasa daerah satu kota (LingoGo, lewat backend kita),
 * dengan pencarian kota lain dan pilihan bahasa bila kota punya lebih dari satu bahasa daerah.
 */
export default function SapaNusantaraScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState(String(params.code || '3471')); // bawaan: Kota Yogyakarta
  const [lang, setLang] = useState(null);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState({ loading: false, cities: null, error: null });

  const { data, error, loading, reload } = useFetch(() => Api.lingogoPhrasebook(code, lang), [code, lang]);

  async function runSearch() {
    const q = query.trim();
    if (q.length < 2) return;
    setSearch({ loading: true, cities: null, error: null });
    try {
      const res = await Api.lingogoCities(q);
      setSearch({ loading: false, cities: res.cities || [], error: res.available ? null : 'LingoGo sedang tidak tersedia.' });
    } catch (e) {
      setSearch({ loading: false, cities: null, error: errorMessage(e) });
    }
  }

  function pickCity(c) {
    setCode(c.code);
    setLang(null);
    setQuery('');
    setSearch({ loading: false, cities: null, error: null });
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="light" />
      <View style={[styles.hero, { paddingTop: insets.top + space.md }]}>
        <IconButton icon="arrow-back" label="Kembali" dark onPress={() => router.back()} />
        <Text style={styles.kicker}>SAPA NUSANTARA</Text>
        <Text style={styles.heroTitle}>{data?.city?.name || 'Bahasa daerah'}</Text>
        {data?.city?.province ? (
          <Text style={styles.heroSub}>
            {data.city.province} · {data.language?.name}
            {data.language?.nativeName && data.language.nativeName !== data.language.name ? ` (${data.language.nativeName})` : ''}
          </Text>
        ) : null}

        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={runSearch}
            placeholder="Cari kota lain, mis. Medan"
            placeholderTextColor={colors.muted2}
            returnKeyType="search"
            style={styles.searchInput}
            maxLength={60}
          />
          {search.loading ? <ActivityIndicator color={colors.navy} /> : null}
        </View>
      </View>

      {search.cities || search.error ? (
        <View style={styles.results}>
          {search.error ? <Text style={styles.muted}>{search.error}</Text> : null}
          {search.cities?.length === 0 ? <Text style={styles.muted}>Kota tidak ditemukan di LingoGo.</Text> : null}
          {search.cities?.map((c) => (
            <Pressable key={c.code} onPress={() => pickCity(c)} style={({ pressed }) => [styles.result, pressed && { opacity: 0.8 }]}>
              <Text style={styles.resultName}>{c.name}</Text>
              <Text style={styles.muted}>
                {c.province}
                {c.languages?.[0] ? ` · ${c.languages[0].name}` : ''}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {loading ? (
        <Loading text="Memuat frasa dari LingoGo..." />
      ) : error && !data ? (
        <ErrorView error={error} onRetry={reload} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: space.xl, paddingBottom: 40 + insets.bottom, gap: space.lg }}>
          {data.availableLanguages?.length > 1 ? (
            <View style={styles.langRow}>
              {data.availableLanguages.map((l) => {
                const active = l.code === data.language?.code;
                return (
                  <Pressable key={l.code} onPress={() => setLang(l.code)} style={[styles.langChip, active && styles.langChipActive]}>
                    <Text style={[styles.langChipText, active && { color: '#FFFFFF' }]}>{l.name}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {/* Alasan kota ini dipilih (dari kartu dashboard), hanya untuk kota awal, bukan hasil pencarian */}
          {params.reason && String(params.code) === String(data.city?.code) ? (
            <View style={styles.reasonBox}>
              <Ionicons name="location-outline" size={18} color={colors.goldInk} />
              <Text style={styles.reasonText}>{String(params.reason)}</Text>
            </View>
          ) : null}

          {data.language?.isApproximate ? (
            <Text style={styles.note}>Data asli bahasa ini belum ada di LingoGo; frasa memakai bahasa terdekat.</Text>
          ) : null}

          {data.categories.map((cat) => (
            <View key={cat.code} style={{ gap: 8 }}>
              <Text style={styles.catTitle}>{cat.name}</Text>
              {cat.phrases.map((p) => (
                <View key={p.key} style={styles.phrase}>
                  <Text style={styles.text}>{p.text}</Text>
                  {p.pronunciation ? <Text style={styles.pron}>/{p.pronunciation}/</Text> : null}
                  {p.meaning ? <Text style={styles.meaning}>{p.meaning}</Text> : null}
                </View>
              ))}
            </View>
          ))}

          <Text style={styles.attribution}>Data bahasa daerah dari LingoGo, layanan bahasa wisata kelompok mitra.</Text>
        </ScrollView>
      )}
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
  results: { backgroundColor: colors.card, borderBottomWidth: 1, borderColor: colors.border, paddingHorizontal: space.xl, paddingVertical: space.sm },
  result: { paddingVertical: 10, borderBottomWidth: 1, borderColor: colors.border, gap: 2 },
  resultName: { ...font.bold, fontSize: 15, color: colors.text },
  muted: { ...font.regular, fontSize: 13, color: colors.muted },
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.sand },
  langChipActive: { backgroundColor: colors.navy },
  langChipText: { ...font.bold, fontSize: 13, color: colors.text },
  reasonBox: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: radius.md, backgroundColor: colors.goldSoft },
  reasonText: { flex: 1, ...font.medium, fontSize: 14, lineHeight: 21, color: colors.body },
  note: { ...font.medium, fontSize: 12, color: colors.goldInk, backgroundColor: colors.goldSoft, padding: 10, borderRadius: radius.sm, overflow: 'hidden' },
  catTitle: { ...font.extrabold, fontSize: 16, color: colors.text },
  phrase: { padding: 14, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, gap: 2 },
  text: { ...font.extrabold, fontSize: 17, color: colors.navy },
  pron: { ...font.medium, fontSize: 12, color: colors.muted },
  meaning: { ...font.semibold, fontSize: 14, color: colors.body },
  attribution: { ...font.regular, fontSize: 11, color: colors.muted, textAlign: 'center' },
});
