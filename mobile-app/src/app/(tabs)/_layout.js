import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSession } from '../../lib/session';
import { colors, font } from '../../lib/theme';

const icon =
  (name) =>
  ({ color, focused }) => <Ionicons name={focused ? name : `${name}-outline`} size={24} color={color} />;

export default function TabLayout() {
  const { onboarding, user } = useSession();
  const isAdmin = user?.role === 'admin';
  // Akun yang baru didaftarkan wajib melewati onboarding dulu (hanya siswa; admin tidak mendaftar).
  if (onboarding && !isAdmin) return <Redirect href="/onboarding" />;
  // Tab yang tidak berlaku untuk peran ini disembunyikan (href: null).
  const studentOnly = isAdmin ? { href: null } : {};
  const adminOnly = isAdmin ? {} : { href: null };
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.muted2,
        tabBarLabelStyle: { ...font.bold, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, borderTopWidth: 1, paddingTop: 6 },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: isAdmin ? 'Dasbor' : 'Beranda', tabBarIcon: icon(isAdmin ? 'grid' : 'home') }} />
      {/* Siswa */}
      <Tabs.Screen name="explore" options={{ title: 'Jelajah', tabBarIcon: icon('compass'), ...studentOnly }} />
      <Tabs.Screen name="progress" options={{ title: 'Progres', tabBarIcon: icon('stats-chart'), ...studentOnly }} />
      {/* Admin */}
      <Tabs.Screen name="materi" options={{ title: 'Materi', tabBarIcon: icon('library'), ...adminOnly }} />
      <Tabs.Screen name="siswa" options={{ title: 'Siswa', tabBarIcon: icon('people'), ...adminOnly }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: icon('person') }} />
    </Tabs>
  );
}
