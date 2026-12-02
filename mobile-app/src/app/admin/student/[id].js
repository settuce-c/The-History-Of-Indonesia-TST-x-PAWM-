import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Api } from '../../../lib/api';
import { useFetch } from '../../../lib/useFetch';
import { formatDate, timeAgo } from '../../../lib/format';
import { Avatar } from '../../../components/Avatar';
import { ErrorView, IconButton, Loading, Pill, ProgressBar } from '../../../components/ui';
import { colors, font, radius, space, statusStyle } from '../../../lib/theme';

/** Admin › Detail siswa: ringkasan, hasil tes awal, progres per era & bab, riwayat kuis. */
export default function AdminStudentScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, error, loading, refreshing, refresh, reload } = useFetch(() => Api.adminStudent(id), [id]);

  if (loading) return <Loading />;
  if (error && !data) return <ErrorView error={error} onRetry={reload} />;

  const s = data.summary;
  const placement = data.placement;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 + insets.bottom }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.goldLight} />}
      >
        <View style={[styles.hero, { paddingTop: insets.top + space.md }]}>
          <IconButton icon="arrow-back" label="Kembali" dark onPress={() => router.back()} />
          <View style={styles.identity}>
            <Avatar user={data} size={64} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{data.name}</Text>
              <Text style={styles.email}>{data.email}</Text>
              <Text style={styles.joined}>Bergabung {formatDate(data.createdAt)}</Text>
            </View>
          </View>
          <View style={styles.stats}>
            <Stat value={`${s.completedChapters}/${s.totalChapters}`} label="Bab selesai" />
            <Stat value={s.averageScore ?? '–'} label="Rata-rata" />
            <Stat value={s.badgeCount} label="Lencana" />
            <Stat value={s.completedEras} label="Era tuntas" />
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.sectionTitle}>Tes awal</Text>
          <View style={styles.card}>
            {!placement?.taken ? (
              <Text style={styles.muted}>Belum mengikuti tes awal.</Text>
            ) : (
              <View style={{ gap: 6 }}>
                <Text style={styles.rowSub}>Dikerjakan {formatDate(placement.takenAt)}</Text>
                {placement.eras.map((e) => (
                  <View key={e.eraId} style={styles.placementRow}>
                    <Text style={[styles.rowTitle, { flex: 1 }]} numberOfLines={1}>
                      {e.title}
                    </Text>
                    <Pill color={e.mastered ? colors.successInk : colors.muted} bg={e.mastered ? colors.successSoft : colors.sand}>
                      {e.score == null ? '–' : `${e.score}${e.mastered ? ' · dikuasai' : ''}`}
                    </Pill>
                  </View>
                ))}
              </View>
            )}
          </View>

          <Text style={styles.sectionTitle}>Progres per era</Text>
          {data.eras.map((era) => (
            <View key={era.id} style={styles.card}>
              <View style={styles.eraHead}>
                <Text style={[styles.eraTitle, { flex: 1 }]}>{era.title}</Text>
                {era.badgeEarned ? <Ionicons name="medal" size={18} color={colors.gold} /> : null}
                <Pill color={(statusStyle[era.status] || statusStyle.locked).color} bg={(statusStyle[era.status] || statusStyle.locked).bg}>
                  {(statusStyle[era.status] || statusStyle.locked).label}
                </Pill>
              </View>
              <ProgressBar value={era.completedChapters} total={era.chapterCount} height={6} color={colors.navy} />
              {era.chapters.map((c) => {
                const st = statusStyle[c.status] || statusStyle.locked;
                return (
                  <Pressable key={c.id} onPress={() => router.push(`/admin/chapter/${c.id}`)} style={({ pressed }) => [styles.chapterRow, pressed && { opacity: 0.7 }]}>
                    <Ionicons name={st.icon} size={16} color={st.color} />
                    <Text style={styles.chapterTitle} numberOfLines={1}>
                      {c.title}
                    </Text>
                    <Text style={[styles.chapterScore, { color: c.passed ? colors.successInk : colors.muted }]}>{c.bestScore ?? '–'}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}

          <Text style={styles.sectionTitle}>Riwayat kuis terakhir</Text>
          <View style={styles.card}>
            {data.recentAttempts.length === 0 ? (
              <Text style={styles.muted}>Belum pernah mengerjakan kuis.</Text>
            ) : (
              data.recentAttempts.map((a, i) => (
                <View key={a.id} style={[styles.attemptRow, i > 0 && styles.rowBorder]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {a.chapter.title}
                    </Text>
                    <Text style={styles.rowSub}>{timeAgo(a.submittedAt)}</Text>
                  </View>
                  <Pill color={a.passed ? colors.successInk : colors.dangerInk} bg={a.passed ? colors.successSoft : colors.dangerSoft}>
                    {`${a.score}${a.passed ? ' · lulus' : ''}`}
                  </Pill>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({ value, label }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navy, paddingHorizontal: space.xl, paddingBottom: space.xl, gap: space.md },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { ...font.extrabold, fontSize: 20, color: '#FFFFFF' },
  email: { ...font.medium, fontSize: 13, color: colors.onNavy },
  joined: { ...font.regular, fontSize: 12, color: colors.goldLight, marginTop: 2 },
  stats: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: radius.md, paddingVertical: 12 },
  statValue: { ...font.extrabold, fontSize: 18, color: '#FFFFFF' },
  statLabel: { ...font.medium, fontSize: 11, color: colors.onNavy },
  body: { padding: space.xl, gap: space.md },
  sectionTitle: { ...font.extrabold, fontSize: 16, color: colors.text, marginTop: space.sm },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: space.lg, gap: 10 },
  muted: { ...font.regular, fontSize: 13, color: colors.muted },
  placementRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eraHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eraTitle: { ...font.extrabold, fontSize: 15, color: colors.text },
  chapterRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  chapterTitle: { flex: 1, ...font.medium, fontSize: 14, color: colors.body },
  chapterScore: { ...font.extrabold, fontSize: 14 },
  attemptRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  rowTitle: { ...font.bold, fontSize: 14, color: colors.text },
  rowSub: { ...font.regular, fontSize: 12, color: colors.muted },
});
