import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Api } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { timeAgo } from '../../lib/format';
import { Avatar } from '../../components/Avatar';
import { ErrorView, Loading, ProgressBar, ScreenTitle } from '../../components/ui';
import { colors, font, radius, space } from '../../lib/theme';

/** Admin › Siswa: semua akun siswa + progres belajar, bisa dicari berdasarkan nama/email. */
export default function AdminSiswaScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const { data, error, loading, refreshing, refresh, reload } = useFetch(() => Api.adminStudents());

  if (loading) return <Loading />;
  if (error && !data) return <ErrorView error={error} onRetry={reload} />;

  const all = data.data;
  const q = query.trim().toLowerCase();
  const shown = q ? all.filter((s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)) : all;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.navy} />}
      >
        <ScreenTitle title="Siswa" subtitle={`${all.length} akun siswa terdaftar. Pilih siswa untuk melihat progres per era dan riwayat kuisnya.`} />

        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cari nama atau email"
            placeholderTextColor={colors.muted2}
            autoCapitalize="none"
            style={styles.searchInput}
          />
        </View>

        {shown.length === 0 ? (
          <Text style={styles.empty}>{all.length ? 'Tidak ada siswa yang cocok.' : 'Belum ada siswa yang mendaftar.'}</Text>
        ) : (
          shown.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => router.push(`/admin/student/${s.id}`)}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.top}>
                <Avatar user={s} size={44} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name} numberOfLines={1}>
                    {s.name}
                  </Text>
                  <Text style={styles.email} numberOfLines={1}>
                    {s.email}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.muted} />
              </View>
              <View style={styles.progressRow}>
                <ProgressBar value={s.completedChapters} total={s.totalChapters} height={6} color={colors.navy} style={{ flex: 1 }} />
                <Text style={styles.progressText}>
                  {s.completedChapters}/{s.totalChapters} bab
                </Text>
              </View>
              <Text style={styles.meta}>
                Rata-rata {s.averageScore ?? '–'} · {s.attempts} kuis · {s.badgeCount} lencana · aktif {timeAgo(s.lastActiveAt)}
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: space.xl, paddingBottom: 40, gap: space.md },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    minHeight: 46,
  },
  searchInput: { flex: 1, ...font.medium, fontSize: 15, color: colors.text, paddingVertical: 10 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: space.lg, gap: 10 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { ...font.extrabold, fontSize: 15, color: colors.text },
  email: { ...font.regular, fontSize: 12, color: colors.muted },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  progressText: { ...font.bold, fontSize: 12, color: colors.navy },
  meta: { ...font.regular, fontSize: 12, color: colors.muted },
  empty: { ...font.medium, fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: space.xl },
});
