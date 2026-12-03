import type { PropsWithChildren } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export const C = {
  maroon: '#5b0f24', dark: '#3f0918', gold: '#d9a441', goldSoft: '#f7ead0', ivory: '#fffaf1', paper: '#ffffff',
  ink: '#2b1218', muted: '#6f5560', line: '#eadfd0', green: '#1f6b4f', error: '#9b1c2c', errorBg: '#fbe3e5',
}

type TextProps = PropsWithChildren<{ style?: StyleProp<TextStyle> }>

export function Screen({ title, children, onRefresh, refreshing = false, error }: PropsWithChildren<{
  title: string
  onRefresh?: () => void
  refreshing?: boolean
  error?: string | null
}>) {
  const { top } = useSafeAreaInsets()
  return (
    <View style={{ flex: 1, backgroundColor: C.ivory }}>
      <View style={[s.demo, { paddingTop: top + 6 }]}>
        <Text style={s.demoText}>Demo: a fictional shop, made-up data</Text>
      </View>
      <ScrollView
        contentContainerStyle={s.content}
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.maroon} /> : undefined}
      >
        <Text accessibilityRole="header" style={s.title}>{title}</Text>
        {error ? <View style={s.error} accessibilityRole="alert"><Text style={{ color: C.error }}>{error}</Text></View> : null}
        {children}
      </ScrollView>
    </View>
  )
}

export const Panel = ({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) => (
  <View style={[s.panel, style]}>{children}</View>
)
export const Body = ({ children, style }: TextProps) => <Text style={[s.body, style]}>{children}</Text>
export const Muted = ({ children, style }: TextProps) => <Text style={[s.muted, style]}>{children}</Text>
export const Heading = ({ children, style }: TextProps) => <Text accessibilityRole="header" style={[s.heading, style]}>{children}</Text>

export function Button({ label, onPress, disabled, quiet }: { label: string; onPress: () => void; disabled?: boolean; quiet?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.button, quiet && s.quiet, (disabled || pressed) && { opacity: 0.6 }]}
    >
      <Text style={[s.buttonText, quiet && { color: C.maroon }]}>{label}</Text>
    </Pressable>
  )
}

const s = StyleSheet.create({
  demo: { backgroundColor: C.dark, paddingBottom: 6, alignItems: 'center' },
  demoText: { color: C.goldSoft, fontSize: 13 },
  content: { padding: 18, paddingBottom: 40, gap: 14, width: '100%', maxWidth: 620, alignSelf: 'center' },
  title: { fontSize: 30, fontWeight: '700', color: C.ink },
  heading: { fontSize: 19, fontWeight: '700', color: C.ink },
  panel: { backgroundColor: C.paper, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 16, gap: 6 },
  body: { fontSize: 16, lineHeight: 23, color: C.ink },
  muted: { fontSize: 14, lineHeight: 20, color: C.muted },
  error: { backgroundColor: C.errorBg, borderRadius: 12, padding: 12 },
  button: {
    backgroundColor: C.maroon, borderWidth: 2, borderColor: C.maroon, borderRadius: 999,
    paddingVertical: 13, paddingHorizontal: 22, alignItems: 'center',
  },
  quiet: { backgroundColor: 'transparent' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
})
