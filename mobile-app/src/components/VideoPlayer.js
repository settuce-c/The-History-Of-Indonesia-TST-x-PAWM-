import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Kawung } from './Ornament';
import { colors, font, space } from '../lib/theme';
import { API_URL } from '../lib/api';

/** Ambil ID video dari tautan youtube.com/watch?v=, youtu.be/, atau /embed/. */
export function youtubeId(url = '') {
  const m = /(?:v=|youtu\.be\/|embed\/)([\w-]+)/.exec(url);
  return m ? m[1] : null;
}

// YouTube menolak pemutar tanpa referrer (Error 152/153). Karena itu iframe dimuat dari halaman HTML
// dengan baseUrl = alamat situs aplikasi, sehingga YouTube menerima Referer yang jelas.
const EMBED_ORIGIN = (/^https?:\/\/[^/]+/.exec(API_URL) || ['https://kiwi.stei.site'])[0];

function embedHtml(id) {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>html,body{margin:0;padding:0;height:100%;background:#000;overflow:hidden}
iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0}</style>
</head><body>
<iframe src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</body></html>`;
}

/** Halaman pembungkus & iframe tetap di WebView; tautan lain (logo YouTube, dsb.) dibuka di luar aplikasi. */
function handleNavigation(req) {
  if (req.isTopFrame === false) return true;
  if (req.url === 'about:blank' || req.url.startsWith(EMBED_ORIGIN)) return true;
  Linking.openURL(req.url);
  return false;
}

export function VideoPlayer({ url }) {
  const id = youtubeId(url);
  const isPlaceholder = !id || id.startsWith('TODO');

  if (isPlaceholder) {
    return (
      <View style={[styles.frame, styles.placeholder]}>
        <Kawung size={260} color={colors.goldInk} opacity={0.25} strokeWidth={0.8} style={{ alignSelf: 'center' }} />
        <View style={styles.playCircle}>
          <Ionicons name="videocam-off-outline" size={26} color={colors.goldInkDark} />
        </View>
        <Text style={styles.placeholderText}>Video belum tersedia</Text>
        <Text style={styles.placeholderSub}>Admin akan menambahkan tautan YouTube untuk bab ini.</Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 8 }}>
      <View style={styles.frame}>
        <WebView
          source={{ html: embedHtml(id), baseUrl: EMBED_ORIGIN }}
          originWhitelist={['*']}
          onShouldStartLoadWithRequest={handleNavigation}
          style={{ flex: 1, backgroundColor: '#000' }}
          allowsInlineMediaPlayback
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled
        />
      </View>
      <Pressable
        onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${id}`)}
        style={styles.ytLink}
        hitSlop={8}
        accessibilityRole="link"
      >
        <Ionicons name="logo-youtube" size={16} color={colors.navy} />
        <Text style={styles.ytText}>Buka di YouTube</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, borderRadius: 22, overflow: 'hidden', backgroundColor: '#000' },
  placeholder: { backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center', padding: space.lg },
  playCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { ...font.extrabold, color: colors.goldInkDark, fontSize: 15, marginTop: space.sm },
  placeholderSub: { ...font.medium, color: colors.goldInk, fontSize: 12, textAlign: 'center', marginTop: 2 },
  ytLink: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end' },
  ytText: { ...font.bold, fontSize: 13, color: colors.navy },
});
