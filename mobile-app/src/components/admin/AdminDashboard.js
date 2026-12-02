import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Api } from '../../lib/api';
import { useSession } from '../../lib/session';
import { useFetch } from '../../lib/useFetch';
import { timeAgo } from '../../lib/format';
import { Avatar } from '../Avatar';
import { ErrorView, Loading, Pill, SectionTitle } from '../ui';
import { Kawung } from '../Ornament';
import { LingogoCard } from '../LingogoCard';
import { EdvantaCard } from '../EdvantaCard';
import { colors, font, radius, space } from '../../lib/theme';

/**
 * Dasbor admin: ringkasan siswa & kuis, draf soal AI yang menunggu, aktivitas terbaru,
 * data dari API kelompok mitra (LingoGo & Edvanta), dan status API key mitra.
 */
export function AdminDashboard() {
  const router = useRouter();
  const { user } = useSession();
  const { data, error, loading, refreshing, refresh, reload } = useFetch(() => Api.adminOverview());
  const { data: keys } = useFetch(() => Api.adminApiKeys());

  if (loading) return <Loading />;
  if (error && !data) return <ErrorView error={error} onRetry={reload} />;

  const q = data.questions;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.navy} />}
      >
        <View style={styles.header}>
          <Avatar user={user} size={48} />
          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>PANEL ADMIN</Text>
            <Text style={styles.name} numberOfLines={1}>
              {user?.name || 'Admin'}
            </Text>
          </View>
        </View>

        {/* Ringkasan utama */}
        <View style={styles.hero}>
          <Kawung size={140} style={{ right: -30, top: -30 }} />
          <Text style={styles.heroKicker}>Siswa terdaftar</Text>
          <Text style={styles.heroBig}>{data.students}</Text>
          <Text style={styles.heroNote}>
            {data.activeStudents7Days} aktif mengerjakan kuis dalam 7 hari terakhir · {data.placementTaken} sudah ikut tes awal
          </Text>
        </View>

        <View style={styles.tiles}>
          <Tile icon="library-outline" label="Materi" value={`${data.chapters} bab`} note={`${data.eras} era`} onPress={() => router.navigate('/materi')} />
          <Tile icon="help-circle-outline" label="Soal aktif" value={q.approved} note={`${q.ai} dibuat AI`} onPress={() => router.navigate('/materi')} />
          <Tile icon="create-outline" label="Kuis dikerjakan" value={data.attempts.total} note={`${data.attempts.last7Days} dalam 7 hari`} />
          <Tile
            icon="checkmark-done-outline"
            label="Tingkat lulus"
            value={data.attempts.passRate == null ? '–' : `${data.attempts.passRate}%`}
            note="dari semua percobaan"
          />
        </View>

        {q.draft > 0 && (
          <Pressable onPress={() => router.navigate('/materi')} style={({ pressed }) => [styles.draftBanner, pressed && { opacity: 0.9 }]}>
            <Ionicons name="sparkles" size={22} color={colors.goldInk} />
            <View style={{ flex: 1 }}>
              <Text style={styles.draftTitle}>{q.draft} soal draf menunggu persetujuan</Text>
              <Text style={styles.draftText}>Periksa kunci jawabannya, lalu setujui agar muncul di kuis siswa.</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.goldInk} />
          </Pressable>
        )}

        <SectionTitle>Aktivitas kuis terbaru</SectionTitle>
        <View style={styles.card}>
          {data.recentAttempts.length === 0 ? (
            <Text style={styles.empty}>Belum ada siswa yang mengerjakan kuis.</Text>
          ) : (
            data.recentAttempts.map((a, i) => (
              <Pressable
                key={a.id}
                onPress={() => router.push(`/admin/student/${a.user.id}`)}
                style={({ pressed }) => [styles.row, i > 0 && styles.rowBorder, pressed && { opacity: 0.7 }]}
              >
                <Avatar user={{ name: a.user.name }} avatarId={a.user.avatarId} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {a.user.name}
                  </Text>
                  <Text style={styles.rowSub} numberOfLines={1}>
                    {a.chapter.title} · {timeAgo(a.submittedAt)}
                  </Text>
                </View>
                <Pill color={a.passed ? colors.successInk : colors.dangerInk} bg={a.passed ? colors.successSoft : colors.dangerSoft}>
                  {String(a.score)}
                </Pill>
              </Pressable>
            ))
          )}
        </View>

        <SectionTitle>Data dari kelompok mitra</SectionTitle>
        <LingogoCard style={{ marginTop: 0 }} />
        <EdvantaCard style={{ marginTop: space.md }} />

        <SectionTitle>API key kelompok mitra</SectionTitle>
        <View style={styles.card}>
          {!keys?.data?.length ? (
            <Text style={styles.empty}>Belum ada API key yang diterbitkan.</Text>
          ) : (
            keys.data.map((k, i) => (
              <View key={k.id} style={[styles.row, i > 0 && styles.rowBorder]}>
                <Ionicons name="key-outline" size={20} color={k.active ? colors.navy : colors.muted} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>{k.clientName}</Text>
                  <Text style={styles.rowSub}>
                    {k.keyPrefix}… · dipakai {timeAgo(k.lastUsedAt)}
                  </Text>
                </View>
                <Pill color={k.active ? colors.successInk : colors.muted} bg={k.active ? colors.successSoft : colors.sand}>
                  {k.active ? 'Aktif' : 'Dicabut'}
                </Pill>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Tile({ icon, label, value, note, onPress }) {
  const body = (
    <>
      <View style={styles.tileHead}>
        <Text style={styles.tileLabel}>{label}</Text>
        <Ionicons name={icon} size={18} color={colors.navy} />
      </View>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.tileNote}>{note}</Text>
    </>
  );
  return onPress ? (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]}>
      {body}
    </Pressable>
  ) : (
    <View style={styles.tile}>{body}</View>
  );
}

const styles = StyleSheet.create({
  container: { padding: space.xl, paddingBottom: 40, gap: space.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  kicker: { ...font.bold, fontSize: 11, letterSpacing: 0.6, color: colors.goldInk },
  name: { ...font.extrabold, fontSize: 20, color: colors.text },
  hero: { backgroundColor: colors.navy, borderRadius: radius.xl, padding: space.xl, gap: 4, overflow: 'hidden' },
  heroKicker: { ...font.semibold, fontSize: 13, color: colors.onNavy },
  heroBig: { ...font.extrabold, fontSize: 40, color: '#FFFFFF' },
  heroNote: { ...font.regular, fontSize: 13, lineHeight: 19, color: colors.onNavy },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: 4,
  },
  tileHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tileLabel: { ...font.semibold, fontSize: 12, color: colors.muted },
  tileValue: { ...font.extrabold, fontSize: 22, color: colors.text },
  tileNote: { ...font.regular, fontSize: 12, color: colors.muted },
  draftBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.goldSoft,
    borderRadius: radius.lg,
    padding: space.lg,
  },
  draftTitle: { ...font.extrabold, fontSize: 14, color: colors.goldInkDark },
  draftText: { ...font.regular, fontSize: 12, lineHeight: 17, color: colors.goldInk },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  rowTitle: { ...font.bold, fontSize: 14, color: colors.text },
  rowSub: { ...font.regular, fontSize: 12, color: colors.muted },
  empty: { ...font.regular, fontSize: 13, color: colors.muted, paddingVertical: space.lg },
});
