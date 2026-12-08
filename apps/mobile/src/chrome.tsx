import { useState } from 'react'
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  CircleHelp,
  Headphones,
  LogOut,
  Moon,
  MoreVertical,
  Settings as SettingsIcon,
  Sun,
} from 'lucide-react-native'
import { api, useSession } from './session'
import { fontFamilies, radii, spacing } from './theme-tokens'
import { BrandLockup, GlassSurface, usePalette } from './ui'

export function ThemeToggle() {
  const { mode, setMode, colors } = usePalette()
  const { user } = useSession()
  const toggle = () => {
    const next = mode === 'dark' ? 'light' : 'dark'
    setMode(next)
    if (user) {
      void api.userService.updatePreferences({ theme: next }).catch(() => {})
    }
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Switch to ${mode === 'dark' ? 'light' : 'dark'} theme`}
      onPress={toggle}
      style={({ pressed }) => [
        styles.iconBtn,
        {
          backgroundColor: colors.surfaceTranslucent,
          borderColor: colors.borderSubtle,
          opacity: pressed ? 0.78 : 1,
        },
      ]}
    >
      {mode === 'dark' ? <Moon size={18} color={colors.accent} /> : <Sun size={18} color={colors.accent} />}
    </Pressable>
  )
}

export function OverflowMenu() {
  const router = useRouter()
  const { colors } = usePalette()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="More options"
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.iconBtn,
          {
            backgroundColor: colors.surfaceTranslucent,
            borderColor: colors.borderSubtle,
            opacity: pressed ? 0.78 : 1,
          },
        ]}
      >
        <MoreVertical size={18} color={colors.text} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.popoverBackdrop} onPress={() => setOpen(false)}>
          <GlassSurface variant="popover" style={styles.overflowCard}>
            <Pressable
              accessibilityRole="menuitem"
              onPress={() => { setOpen(false); router.push({ pathname: '/resource', params: { type: 'faq' } }) }}
              style={styles.menuRow}
            >
              <CircleHelp size={18} color={colors.accent} />
              <Text style={[styles.menuLabel, { color: colors.text }]}>FAQs</Text>
              <ChevronRight size={16} color={colors.mutedText} />
            </Pressable>
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <Pressable
              accessibilityRole="menuitem"
              onPress={() => { setOpen(false); router.push({ pathname: '/resource', params: { type: 'help' } }) }}
              style={styles.menuRow}
            >
              <Headphones size={18} color={colors.accent} />
              <Text style={[styles.menuLabel, { color: colors.text }]}>Help Centre</Text>
              <ChevronRight size={16} color={colors.mutedText} />
            </Pressable>
          </GlassSurface>
        </Pressable>
      </Modal>
    </>
  )
}

export function PublicHeader({ back = false }: { back?: boolean }) {
  const router = useRouter()
  const { colors } = usePalette()
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {back && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: colors.surfaceTranslucent,
                borderColor: colors.borderSubtle,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <ArrowLeft size={18} color={colors.text} />
          </Pressable>
        )}
        <BrandLockup compact={back} />
      </View>
      <View style={styles.headerRight}>
        <ThemeToggle />
        <OverflowMenu />
      </View>
    </View>
  )
}

export function WorkspaceHeader() {
  const router = useRouter()
  const { colors, mode, preference, setMode } = usePalette()
  const { user, logout } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const unread = useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: api.notificationService.getUnreadCount,
    refetchInterval: 30000,
    enabled: Boolean(user),
  })
  const initials = (user?.name || 'Z')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'Z'

  return (
    <>
      <View style={styles.header}>
        <BrandLockup />
        <View style={styles.headerRight}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            onPress={() => router.push('/notifications')}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: colors.surfaceTranslucent,
                borderColor: colors.borderSubtle,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Bell size={18} color={colors.text} />
            {(unread.data?.count ?? 0) > 0 && (
              <View style={[styles.unreadDot, { backgroundColor: colors.accent, borderColor: colors.background }]} />
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile menu"
            onPress={() => setMenuOpen(true)}
            style={({ pressed }) => [
              styles.avatarBtn,
              {
                backgroundColor: mode === 'dark' ? 'rgba(16, 228, 240, 0.18)' : 'rgba(8, 101, 203, 0.12)',
                borderColor: colors.accent,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={{ color: colors.accent, fontFamily: fontFamilies.extrabold, fontSize: 14 }}>{initials}</Text>
          </Pressable>
        </View>
      </View>

      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.popoverBackdrop} onPress={() => setMenuOpen(false)}>
          <GlassSurface variant="popover" style={styles.profileCard}>
            <View style={{ gap: 2, paddingBottom: 8 }}>
              <Text style={{ color: colors.text, fontFamily: fontFamilies.bold, fontSize: 16 }}>
                {user?.name || 'Founder'}
              </Text>
              <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.regular, fontSize: 13 }}>
                {user?.email || ''}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <Pressable
              accessibilityRole="menuitem"
              onPress={() => { setMenuOpen(false); router.push('/settings') }}
              style={styles.menuRow}
            >
              <SettingsIcon size={18} color={colors.accent} />
              <Text style={[styles.menuLabel, { color: colors.text }]}>Settings</Text>
              <ChevronRight size={16} color={colors.mutedText} />
            </Pressable>
            <Pressable
              accessibilityRole="menuitem"
              onPress={() => { setMenuOpen(false); router.push('/notifications') }}
              style={styles.menuRow}
            >
              <Bell size={18} color={colors.accent} />
              <Text style={[styles.menuLabel, { color: colors.text }]}>
                Notifications{(unread.data?.count ?? 0) > 0 ? ` (${unread.data?.count})` : ''}
              </Text>
              <ChevronRight size={16} color={colors.mutedText} />
            </Pressable>
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <View style={{ gap: 8, paddingVertical: 6 }}>
              <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.semibold, fontSize: 12 }}>
                APPEARANCE
              </Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {(['dark', 'light', 'system'] as const).map((opt) => {
                  const active = preference === opt
                  return (
                    <Pressable
                      key={opt}
                      accessibilityRole="button"
                      onPress={() => {
                        setMode(opt)
                        if (opt !== 'system') {
                          void api.userService.updatePreferences({ theme: opt }).catch(() => {})
                        }
                      }}
                      style={[
                        styles.themePill,
                        {
                          backgroundColor: active ? colors.glowColor : colors.insetSurface,
                          borderColor: active ? colors.accent : colors.borderSubtle,
                        },
                      ]}
                    >
                      <Text style={{ color: active ? colors.accent : colors.secondaryText, fontFamily: fontFamilies.bold, fontSize: 12, textTransform: 'capitalize' }}>
                        {opt}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <Pressable
              accessibilityRole="menuitem"
              onPress={() => {
                setMenuOpen(false)
                Alert.alert('Log out?', 'You will need to sign in again.', [
                  { text: 'Cancel' },
                  { text: 'Log out', style: 'destructive', onPress: () => { void logout() } },
                ])
              }}
              style={styles.menuRow}
            >
              <LogOut size={18} color={colors.error} />
              <Text style={[styles.menuLabel, { color: colors.error }]}>Log out</Text>
            </Pressable>
          </GlassSurface>
        </Pressable>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenX,
    paddingTop: 10,
    paddingBottom: 6,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: spacing.minTouch,
    height: spacing.minTouch,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: spacing.minTouch,
    height: spacing.minTouch,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1.5,
  },
  popoverBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 31, 0.45)',
    alignItems: 'flex-end',
    paddingTop: 64,
    paddingHorizontal: 18,
  },
  overflowCard: {
    width: 210,
    padding: 8,
    gap: 2,
  },
  profileCard: {
    width: 270,
    padding: 14,
    gap: 6,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: spacing.minTouch,
    paddingHorizontal: 8,
  },
  menuLabel: {
    flex: 1,
    fontFamily: fontFamilies.semibold,
    fontSize: 14,
  },
  divider: {
    height: 1,
    marginVertical: 2,
  },
  themePill: {
    flex: 1,
    minHeight: 34,
    borderRadius: radii.kpi,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
