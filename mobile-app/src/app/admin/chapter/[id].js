import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Api, errorMessage } from '../../../lib/api';
import { useFetch } from '../../../lib/useFetch';
import { timeAgo } from '../../../lib/format';
import { Avatar } from '../../../components/Avatar';
import { Button, ErrorView, IconButton, Loading, Pill } from '../../../components/ui';
import { colors, font, radius, space } from '../../../lib/theme';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const TABS = [
  ['soal', 'Soal & kunci'],
  ['hasil', 'Hasil siswa'],
  ['info', 'Info materi'],
];

/**
 * Admin › Detail bab: soal lengkap dengan kunci jawaban & pembahasan, generator soal Gemini
 * (hasilnya draf), setujui/hapus soal, hasil kuis siswa, dan info materi.
 */
export default function AdminChapterScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('soal');
  const results = useFetch(() => Api.adminChapterResults(id), [id]);
  const questions = useFetch(() => Api.adminQuestions(id), [id]);

  if (results.loading) return <Loading />;
  if (results.error && !results.data) return <ErrorView error={results.error} onRetry={results.reload} />;

  const { chapter, era, stats } = results.data;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="light" />
      <View style={[styles.hero, { paddingTop: insets.top + space.md }]}>
        <IconButton icon="arrow-back" label="Kembali" dark onPress={() => router.back()} />
        <Text style={styles.kicker}>
          {era.title.toUpperCase()} · BAB {chapter.order}
        </Text>
        <Text style={styles.heroTitle}>{chapter.title}</Text>
        <Text style={styles.heroSub}>
          {questions.data ? `${questions.data.data.filter((q) => q.status === 'approved').length} soal aktif · ` : ''}
          {stats.completed} dari {stats.totalStudents} siswa menuntaskan
        </Text>
        <View style={styles.segment}>
          {TABS.map(([key, label]) => (
            <Pressable key={key} onPress={() => setTab(key)} style={[styles.segBtn, tab === key && styles.segBtnOn]}>
              <Text style={[styles.segText, tab === key && { color: colors.navy }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {tab === 'soal' && <QuestionsTab chapterId={id} questions={questions} onChanged={results.refresh} insets={insets} />}
      {tab === 'hasil' && <ResultsTab data={results.data} refresh={results.refresh} refreshing={results.refreshing} insets={insets} />}
      {tab === 'info' && <InfoTab chapter={chapter} era={era} insets={insets} />}
    </View>
  );
}

// ---------------- Soal & kunci jawaban ----------------

function QuestionsTab({ chapterId, questions, onChanged, insets }) {
  const [count, setCount] = useState(3);
  const [generating, setGenerating] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const { data, error, loading, refreshing, refresh, reload } = questions;

  async function generate() {
    setGenerating(true);
    try {
      const res = await Api.adminGenerateQuiz(chapterId, count);
      const rejected = res.rejected?.length || 0;
      Alert.alert(
        'Soal AI dibuat',
        `${res.created.length} soal baru tersimpan sebagai draf${rejected ? `, ${rejected} ditolak validasi` : ''}. Periksa kunci jawabannya lalu tekan "Setujui".`
      );
      await refresh();
      onChanged?.();
    } catch (e) {
      Alert.alert('Gagal membuat soal', errorMessage(e));
    } finally {
      setGenerating(false);
    }
  }

  async function approve(q) {
    setBusyId(q.id);
    try {
      await Api.adminApproveQuestion(q.id);
      await refresh();
      onChanged?.();
    } catch (e) {
      Alert.alert('Gagal menyetujui', errorMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  function remove(q) {
    Alert.alert('Hapus soal?', `"${q.question}"\n\nSoal akan dihapus permanen dari kuis.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          setBusyId(q.id);
          try {
            await Api.adminDeleteQuestion(q.id);
            await refresh();
            onChanged?.();
          } catch (e) {
            Alert.alert('Gagal menghapus', errorMessage(e));
          } finally {
            setBusyId(null);
          }
        },
      },
    ]);
  }

  // Draf di atas supaya mudah diperiksa, lalu soal aktif sesuai urutan.
  const list = data ? [...data.data].sort((a, b) => (a.status === b.status ? a.order - b.order : a.status === 'draft' ? -1 : 1)) : [];

  return (
    <ScrollView
      contentContainerStyle={[styles.body, { paddingBottom: 40 + insets.bottom }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.navy} />}
    >
      <View style={styles.aiBox}>
        <View style={styles.aiHead}>
          <Ionicons name="sparkles" size={20} color={colors.goldInk} />
          <Text style={styles.aiTitle}>Buat soal dengan AI (Gemini)</Text>
        </View>
        <Text style={styles.aiText}>
          Gemini membuat soal pilihan ganda dari ringkasan bab ini. Hasilnya disimpan sebagai draf dan baru muncul di kuis siswa setelah kamu setujui.
        </Text>
        <View style={styles.countRow}>
          <Text style={styles.countLabel}>Jumlah soal</Text>
          {[1, 3, 5].map((n) => (
            <Pressable key={n} onPress={() => setCount(n)} style={[styles.countChip, count === n && styles.countChipOn]} disabled={generating}>
              <Text style={[styles.countText, count === n && { color: '#FFFFFF' }]}>{n}</Text>
            </Pressable>
          ))}
        </View>
        <Button title={generating ? 'Gemini sedang membuat soal...' : `Buat ${count} soal`} icon="sparkles" variant="gold" onPress={generate} loading={generating} />
      </View>

      {loading ? (
        <ActivityIndicator color={colors.navy} style={{ marginTop: space.xl }} />
      ) : error && !data ? (
        <ErrorView error={error} onRetry={reload} />
      ) : list.length === 0 ? (
        <Text style={styles.empty}>Bab ini belum punya soal. Buat dengan AI di atas.</Text>
      ) : (
        list.map((q, i) => (
          <View key={q.id} style={[styles.qCard, q.status === 'draft' && styles.qCardDraft]}>
            <View style={styles.qHead}>
              <Text style={styles.qNum}>Soal {i + 1}</Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Pill icon={q.source === 'ai' ? 'sparkles' : 'create-outline'} color={colors.navy} bg={colors.navySoft}>
                  {q.source === 'ai' ? 'AI' : 'Manual'}
                </Pill>
                <Pill color={q.status === 'draft' ? colors.goldInk : colors.successInk} bg={q.status === 'draft' ? colors.goldSoft : colors.successSoft}>
                  {q.status === 'draft' ? 'Draf' : 'Aktif'}
                </Pill>
              </View>
            </View>
            <Text style={styles.qText}>{q.question}</Text>
            <View style={{ gap: 6 }}>
              {q.options.map((opt, oi) => {
                const correct = oi === q.answerIndex;
                return (
                  <View key={oi} style={[styles.opt, correct && styles.optCorrect]}>
                    <Text style={[styles.optKey, correct && { color: '#FFFFFF', backgroundColor: colors.success }]}>{LETTERS[oi]}</Text>
                    <Text style={[styles.optText, correct && { color: colors.successInk, ...font.bold }]}>{opt}</Text>
                    {correct ? <Ionicons name="checkmark-circle" size={18} color={colors.success} /> : null}
                  </View>
                );
              })}
            </View>
            {q.explanation ? (
              <View style={styles.explain}>
                <Text style={styles.explainTitle}>Pembahasan</Text>
                <Text style={styles.explainText}>{q.explanation}</Text>
              </View>
            ) : null}
            <View style={styles.actions}>
              {q.status === 'draft' ? (
                <Button title="Setujui" icon="checkmark" onPress={() => approve(q)} loading={busyId === q.id} style={{ flex: 1, minHeight: 42 }} />
              ) : null}
              <Button title="Hapus" icon="trash-outline" variant="danger" onPress={() => remove(q)} disabled={busyId === q.id} style={{ flex: q.status === 'draft' ? 0 : 1, minHeight: 42, paddingHorizontal: 18 }} />
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

// ---------------- Hasil siswa ----------------

function statusText(r) {
  if (r.completed) return { label: 'Selesai', color: colors.successInk, bg: colors.successSoft };
  if (r.skipped) return { label: 'Dilewati', color: colors.navy, bg: colors.navySoft };
  if (r.passed) return { label: 'Lulus, video belum', color: colors.goldInk, bg: colors.goldSoft };
  if (r.bestScore !== null) return { label: 'Belum lulus', color: colors.dangerInk, bg: colors.dangerSoft };
  return { label: 'Baru menonton', color: colors.muted, bg: colors.sand };
}

function ResultsTab({ data, refresh, refreshing, insets }) {
  const router = useRouter();
  const { stats, students } = data;
  return (
    <ScrollView
      contentContainerStyle={[styles.body, { paddingBottom: 40 + insets.bottom }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.navy} />}
    >
      <View style={styles.statRow}>
        <Stat value={stats.started} label="Memulai" />
        <Stat value={stats.passed} label="Lulus kuis" />
        <Stat value={stats.completed} label="Selesai" />
        <Stat value={stats.averageBestScore ?? '–'} label="Rata-rata" />
      </View>

      {students.length === 0 ? (
        <Text style={styles.empty}>Belum ada siswa yang mempelajari bab ini.</Text>
      ) : (
        <View style={styles.listCard}>
          {students.map((r, i) => {
            const st = statusText(r);
            return (
              <Pressable
                key={r.student.id}
                onPress={() => router.push(`/admin/student/${r.student.id}`)}
                style={({ pressed }) => [styles.row, i > 0 && styles.rowBorder, pressed && { opacity: 0.7 }]}
              >
                <Avatar user={r.student} size={38} />
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {r.student.name}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <Pill color={st.color} bg={st.bg}>
                      {st.label}
                    </Pill>
                    <Text style={styles.rowSub}>
                      {r.attempts} percobaan{r.lastAttemptAt ? ` · ${timeAgo(r.lastAttemptAt)}` : ''}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.score, { color: r.passed ? colors.successInk : colors.text }]}>{r.bestScore ?? '–'}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

function Stat({ value, label }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ---------------- Info materi ----------------

function InfoTab({ chapter, era, insets }) {
  const paragraphs = String(chapter.summary || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 40 + insets.bottom }]}>
      <View style={styles.listCard}>
        <InfoRow icon="time-outline" label="Era" value={era.title} />
        <InfoRow icon="logo-youtube" label="Video" value={chapter.videoUrl} onPress={() => Linking.openURL(chapter.videoUrl).catch(() => {})} />
        {chapter.wikiTitle ? <InfoRow icon="globe-outline" label="Artikel Wikipedia" value={chapter.wikiTitle} /> : null}
      </View>
      {chapter.topicTags?.length ? (
        <View style={styles.tags}>
          {chapter.topicTags.map((t) => (
            <Pill key={t} color={colors.goldInk} bg={colors.goldSoft}>
              {t}
            </Pill>
          ))}
        </View>
      ) : null}
      <Text style={styles.sectionTitle}>Ringkasan materi</Text>
      {paragraphs.map((p, i) => (
        <Text key={i} style={styles.paragraph}>
          {p}
        </Text>
      ))}
      <Text style={styles.note}>Ubah materi, video, atau urutan bab lewat endpoint admin di Swagger (/api/docs).</Text>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value, onPress }) {
  const content = (
    <>
      <Ionicons name={icon} size={18} color={colors.navy} />
      <View style={{ flex: 1 }}>
        <Text style={styles.rowSub}>{label}</Text>
        <Text style={[styles.rowTitle, onPress && { color: colors.navy, textDecorationLine: 'underline' }]} numberOfLines={2}>
          {value}
        </Text>
      </View>
    </>
  );
  return onPress ? (
    <Pressable onPress={onPress} style={styles.row}>
      {content}
    </Pressable>
  ) : (
    <View style={styles.row}>{content}</View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.navy, paddingHorizontal: space.xl, paddingBottom: space.lg, gap: 6 },
  kicker: { ...font.bold, fontSize: 11, letterSpacing: 0.6, color: colors.goldLight, marginTop: space.md },
  heroTitle: { ...font.extrabold, fontSize: 22, color: '#FFFFFF' },
  heroSub: { ...font.medium, fontSize: 13, color: colors.onNavy },
  segment: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: radius.md, padding: 4, marginTop: space.md },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: radius.sm, alignItems: 'center' },
  segBtnOn: { backgroundColor: colors.card },
  segText: { ...font.bold, fontSize: 12, color: colors.onNavy },
  body: { padding: space.xl, gap: space.md },
  aiBox: { backgroundColor: colors.goldSoft, borderRadius: radius.lg, padding: space.lg, gap: 10 },
  aiHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  aiTitle: { ...font.extrabold, fontSize: 15, color: colors.goldInkDark },
  aiText: { ...font.regular, fontSize: 13, lineHeight: 19, color: colors.goldInkDark },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  countLabel: { ...font.semibold, fontSize: 13, color: colors.goldInkDark, marginRight: 4 },
  countChip: { minWidth: 40, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.card, alignItems: 'center' },
  countChipOn: { backgroundColor: colors.navy },
  countText: { ...font.bold, fontSize: 14, color: colors.text },
  qCard: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: space.lg, gap: 10 },
  qCardDraft: { borderColor: colors.gold, borderWidth: 1.5 },
  qHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  qNum: { ...font.bold, fontSize: 12, color: colors.muted },
  qText: { ...font.extrabold, fontSize: 15, lineHeight: 22, color: colors.text },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: radius.md, backgroundColor: colors.bg },
  optCorrect: { backgroundColor: colors.successSoft },
  optKey: {
    ...font.bold,
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 12,
    color: colors.muted,
    backgroundColor: colors.sand,
    overflow: 'hidden',
  },
  optText: { flex: 1, ...font.medium, fontSize: 14, color: colors.body },
  explain: { backgroundColor: colors.navySoft, borderRadius: radius.md, padding: 12, gap: 4 },
  explainTitle: { ...font.bold, fontSize: 12, color: colors.navy },
  explainText: { ...font.regular, fontSize: 13, lineHeight: 19, color: colors.body },
  actions: { flexDirection: 'row', gap: 10 },
  statRow: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingVertical: 12, alignItems: 'center', gap: 2 },
  statValue: { ...font.extrabold, fontSize: 20, color: colors.text },
  statLabel: { ...font.medium, fontSize: 11, color: colors.muted },
  listCard: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  rowTitle: { ...font.bold, fontSize: 14, color: colors.text },
  rowSub: { ...font.regular, fontSize: 12, color: colors.muted },
  score: { ...font.extrabold, fontSize: 20 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  sectionTitle: { ...font.extrabold, fontSize: 16, color: colors.text, marginTop: space.sm },
  paragraph: { ...font.regular, fontSize: 14, lineHeight: 22, color: colors.body },
  note: { ...font.regular, fontSize: 12, color: colors.muted, marginTop: space.md },
  empty: { ...font.medium, fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: space.xl },
});
