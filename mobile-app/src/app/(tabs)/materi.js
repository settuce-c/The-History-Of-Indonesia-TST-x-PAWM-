import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Api } from '../../lib/api';
import { useFetch } from '../../lib/useFetch';
import { ErrorView, Loading, Pill, ScreenTitle } from '../../components/ui';
import { colors, font, radius, space } from '../../lib/theme';

/** Admin › Materi: semua era & bab + jumlah soal aktif/draf + siswa yang menuntaskan. */
export default function AdminMateriScreen() {
  const router = useRouter();
  const { data, error, loading, refreshing, refresh, reload } = useFetch(() => Api.adminCurriculum());

  if (loading) return <Loading />;
  if (error && !data) return <ErrorView error={error} onRetry={reload} />;

  const eras = data.data;
  const drafts = eras.reduce((n, e) => n + e.chapters.reduce((m, c) => m + c.draftCount, 0), 0);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.navy} />}
      >
        <ScreenTitle
          title="Materi"
          subtitle={`${eras.length} era · ${eras.reduce((n, e) => n + e.chapters.length, 0)} bab${drafts ? ` · ${drafts} soal draf menunggu` : ''}. Pilih bab untuk melihat soal, kunci jawaban, membuat soal dengan AI, dan hasil siswa.`}
        />

        {eras.map((era, i) => (
          <View key={era.id} style={{ gap: 8 }}>
            <View style={styles.eraHead}>
              <Text style={styles.eraNum}>{i + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.eraTitle}>{era.title}</Text>
                {era.startYear != null ? (
                  <Text style={styles.eraYears}>
                    {era.startYear} – {era.endYear} M · {era.chapters.length} bab
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={styles.card}>
              {era.chapters.map((c, j) => (
                <Pressable
                  key={c.id}
                  onPress={() => router.push(`/admin/chapter/${c.id}`)}
                  style={({ pressed }) => [styles.row, j > 0 && styles.rowBorder, pressed && { opacity: 0.7 }]}
                >
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.chapterTitle}>
                      {c.order}. {c.title}
                    </Text>
                    <View style={styles.meta}>
                      <Pill icon="help-circle-outline" color={colors.navy} bg={colors.navySoft}>
                        {`${c.questionCount} soal`}
                      </Pill>
                      {c.draftCount > 0 ? (
                        <Pill icon="sparkles" color={colors.goldInk} bg={colors.goldSoft}>
                          {`${c.draftCount} draf`}
                        </Pill>
                      ) : null}
                      <Text style={styles.metaText}>
                        {c.studentsCompleted} selesai · {c.studentsAttempted} mengerjakan
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.muted} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: space.xl, paddingBottom: 40, gap: space.lg },
  eraHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  eraNum: {
    ...font.extrabold,
    width: 32,
    height: 32,
    borderRadius: 16,
    textAlign: 'center',
    lineHeight: 32,
    color: colors.goldLight,
    backgroundColor: colors.navy,
    overflow: 'hidden',
  },
  eraTitle: { ...font.extrabold, fontSize: 16, color: colors.text },
  eraYears: { ...font.medium, fontSize: 12, color: colors.muted },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  chapterTitle: { ...font.bold, fontSize: 15, color: colors.text },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  metaText: { ...font.medium, fontSize: 12, color: colors.muted },
});
