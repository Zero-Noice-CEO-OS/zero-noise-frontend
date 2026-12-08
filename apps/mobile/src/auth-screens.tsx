import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native'
import { Redirect, useRouter } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import { LinearGradient } from 'expo-linear-gradient'
import {
  ArrowRight,
  BarChart2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  User as UserIcon,
  Zap,
} from 'lucide-react-native'
import { requiresOnboarding } from '@zero-noise/auth'
import { passwordRules, roles } from '@zero-noise/core'
import { OrbitalHeroVisual } from './ambient-background'
import { PublicHeader } from './chrome'
import { api, auth, useSession } from './session'
import { fontFamilies, radii } from './theme-tokens'
import { Action, Brand, Card, Copy, Feedback, Field, GlassSurface, ProgressBar, Screen, useAction, usePalette } from './ui'

const localTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

function BrandedSplash() {
  const { mode, colors } = usePalette()
  const bar = useRef(new Animated.Value(0.2)).current
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bar, { toValue: 0.92, duration: 1400, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
        Animated.timing(bar, { toValue: 0.24, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
      ]),
    ).start()
  }, [bar])
  const widthPct = bar.interpolate({ inputRange: [0, 1], outputRange: ['18%', '92%'] })
  return (
    <Screen topSafe ambient="splash" noScroll>
      <View style={styles.splashCenter}>
        <OrbitalHeroVisual mode={mode} size={210} />
        <View style={[styles.splashTrack, { backgroundColor: colors.insetSurface, borderColor: colors.borderSubtle }]}>
          <Animated.View style={{ width: widthPct, height: '100%' }}>
            <LinearGradient colors={colors.buttonGradient} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.splashFill} />
          </Animated.View>
        </View>
      </View>
    </Screen>
  )
}

const welcomeSlides = [
  { title: 'Plan with Clarity', desc: 'Set meaningful goals and daily top priorities.', Icon: Target },
  { title: 'Protect Deep Work', desc: 'Block distractions and track focused execution.', Icon: Zap },
  { title: 'Compound Growth', desc: 'Benchmark capabilities with your AI Coach.', Icon: TrendingUp },
] as const

export function Welcome() {
  const { user, loading } = useSession()
  const { mode, colors } = usePalette()
  const router = useRouter()
  const [introDone, setIntroDone] = useState(false)
  const [slideIdx, setSlideIdx] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setIntroDone(true), 1100)
    return () => clearTimeout(t)
  }, [])

  if (loading || !introDone) return <BrandedSplash />
  if (user) return <Redirect href={requiresOnboarding(user) ? '/onboarding' : '/home'} />

  const pillars = [
    { label: 'Plan', Icon: Calendar },
    { label: 'Focus', Icon: Zap },
    { label: 'Execute', Icon: BarChart2 },
    { label: 'Grow', Icon: TrendingUp },
  ] as const
  const activeSlide = welcomeSlides[slideIdx]
  const SlideIcon = activeSlide.Icon

  return (
    <Screen topSafe ambient="splash" header={<PublicHeader />}>
      <View style={styles.welcomeHero}>
        <OrbitalHeroVisual mode={mode} size={146} />
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text style={{ color: colors.text, fontFamily: fontFamilies.extrabold, fontSize: 27, textAlign: 'center' }}>
            Welcome to
          </Text>
          <Text style={{ color: colors.accent, fontFamily: fontFamilies.extrabold, fontSize: 35, letterSpacing: 0.4, textAlign: 'center' }}>
            ZERO NOISE
          </Text>
        </View>
        <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.medium, fontSize: 14.5, lineHeight: 21, textAlign: 'center', maxWidth: 330 }}>
          Your executive operating system for focus, growth, and execution.
        </Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous benefit"
          onPress={() => setSlideIdx((slideIdx + welcomeSlides.length - 1) % welcomeSlides.length)}
          style={[styles.carouselArrow, { backgroundColor: colors.surfaceTranslucent, borderColor: colors.borderSubtle }]}
        >
          <ChevronLeft size={16} color={colors.secondaryText} />
        </Pressable>
        <GlassSurface variant="card" style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
          <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: colors.glowColor, alignItems: 'center', justifyContent: 'center' }}>
            <SlideIcon size={20} color={colors.accent} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: colors.text, fontFamily: fontFamilies.bold, fontSize: 14 }}>{activeSlide.title}</Text>
            <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.regular, fontSize: 12 }}>{activeSlide.desc}</Text>
          </View>
        </GlassSurface>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next benefit"
          onPress={() => setSlideIdx((slideIdx + 1) % welcomeSlides.length)}
          style={[styles.carouselArrow, { backgroundColor: colors.surfaceTranslucent, borderColor: colors.borderSubtle }]}
        >
          <ChevronRight size={16} color={colors.secondaryText} />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
        {welcomeSlides.map((s, i) => (
          <Pressable key={s.title} onPress={() => setSlideIdx(i)} style={{ width: i === slideIdx ? 20 : 7, height: 7, borderRadius: 4, backgroundColor: i === slideIdx ? colors.accent : colors.borderSubtle }} />
        ))}
      </View>

      <GlassSurface variant="card" style={styles.pillarRow}>
        {pillars.map(({ label, Icon }, idx) => (
          <View key={label} style={[styles.pillarItem, idx > 0 && { borderLeftWidth: 1, borderLeftColor: colors.borderSubtle }]}>
            <Icon size={17} color={colors.accent} />
            <Text style={{ color: colors.text, fontFamily: fontFamilies.semibold, fontSize: 11.5 }}>{label}</Text>
          </View>
        ))}
      </GlassSurface>

      <View style={{ gap: 11 }}>
        <Action
          label="Get Started"
          icon={<ArrowRight size={18} color={mode === 'dark' ? '#04121F' : '#FFFFFF'} />}
          onPress={() => router.push('/signup')}
        />
        <Action label="Log in" secondary onPress={() => router.push('/login')} />
      </View>
    </Screen>
  )
}

export function Login() {
  const { user, login } = useSession()
  const { mode, colors } = usePalette()
  const router = useRouter()
  const action = useAction()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  if (user) return <Redirect href={requiresOnboarding(user) ? '/onboarding' : '/home'} />

  return (
    <Screen topSafe ambient="auth" header={<PublicHeader back />}>
      <View style={{ alignItems: 'center', marginTop: 4 }}>
        <Brand />
      </View>
      <View style={{ gap: 4 }}>
        <Text style={{ color: colors.text, fontFamily: fontFamilies.extrabold, fontSize: 28 }}>Welcome back</Text>
        <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.medium, fontSize: 15 }}>
          Sign in to your workspace.
        </Text>
      </View>

      <GlassSurface variant="card" style={{ padding: 18, gap: 14 }}>
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          placeholder="founder@company.com"
          leftIcon={<Mail size={18} color={colors.mutedText} />}
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          autoComplete="current-password"
          placeholder="Enter your password"
          leftIcon={<Lock size={18} color={colors.mutedText} />}
          rightAction={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              onPress={() => setShowPassword(!showPassword)}
              hitSlop={10}
            >
              {showPassword ? <EyeOff size={18} color={colors.mutedText} /> : <Eye size={18} color={colors.mutedText} />}
            </Pressable>
          }
        />
        <Pressable accessibilityRole="button" onPress={() => router.push('/forgot-password')} style={{ alignSelf: 'flex-end', paddingVertical: 4 }}>
          <Text style={{ color: colors.accent, fontFamily: fontFamilies.semibold, fontSize: 13 }}>Forgot password?</Text>
        </Pressable>
        <Feedback error={action.error} />
        <Action
          label={action.busy ? 'Signing in…' : 'Sign in'}
          icon={!action.busy ? <ArrowRight size={18} color={mode === 'dark' ? '#04121F' : '#FFFFFF'} /> : undefined}
          disabled={action.busy || !email.trim() || !password}
          onPress={() => void action.run(() => login(email, password))}
        />
      </GlassSurface>

      <View style={styles.authFooter}>
        <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.medium, fontSize: 14 }}>
          Don&apos;t have an account?
        </Text>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/signup')}>
          <Text style={{ color: colors.accent, fontFamily: fontFamilies.bold, fontSize: 14 }}>Create an account</Text>
        </Pressable>
      </View>
    </Screen>
  )
}

export function Signup() {
  const { user, login } = useSession()
  const { mode, colors } = usePalette()
  const router = useRouter()
  const action = useAction()
  const [details, setDetails] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState<string>(roles[0])
  const [timezone, setTimezone] = useState(localTimezone)

  if (user) return <Redirect href={requiresOnboarding(user) ? '/onboarding' : '/home'} />
  const rules = passwordRules(password)
  const ruleCount = Object.values(rules).filter(Boolean).length
  const totalRules = Object.values(rules).length
  const valid = ruleCount === totalRules

  const ruleItems = [
    { key: 'length', label: '8–64 characters', met: rules.hasMinLength },
    { key: 'case', label: 'Uppercase and lowercase letters', met: rules.hasUppercase && rules.hasLowercase },
    { key: 'number', label: 'At least one number', met: rules.hasNumber },
    { key: 'special', label: 'At least one special character', met: rules.hasSpecialChar },
  ]

  return (
    <Screen topSafe ambient="auth" header={<PublicHeader back />}>
      <View style={{ gap: 4 }}>
        <Text style={{ color: colors.text, fontFamily: fontFamilies.extrabold, fontSize: 27 }}>Create your account</Text>
        <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.medium, fontSize: 14 }}>
          {details ? 'Step 2 of 2 · Role and time zone' : 'Step 1 of 2 · Account information'}
        </Text>
      </View>

      <ProgressBar value={details ? 100 : 50} />

      <GlassSurface variant="card" style={{ padding: 18, gap: 14 }}>
        {details ? (
          <>
            <Text style={{ color: colors.text, fontFamily: fontFamilies.bold, fontSize: 16 }}>Select your role</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {roles.map((r) => {
                const selected = role === r
                return (
                  <Pressable
                    key={r}
                    accessibilityRole="button"
                    onPress={() => setRole(r)}
                    style={[
                      styles.selectTile,
                      {
                        backgroundColor: selected ? colors.glowColor : colors.insetSurface,
                        borderColor: selected ? colors.accent : colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text style={{ color: selected ? colors.accent : colors.text, fontFamily: fontFamilies.semibold, fontSize: 13 }}>
                      {r}
                    </Text>
                    {selected && <Check size={14} color={colors.accent} />}
                  </Pressable>
                )
              })}
            </View>
            <Field label="Time zone" value={timezone} onChangeText={setTimezone} autoCapitalize="none" />
            <Feedback error={action.error} loading={action.busy} />
            <Action
              label="Create account"
              icon={<ArrowRight size={18} color={mode === 'dark' ? '#04121F' : '#FFFFFF'} />}
              disabled={!timezone.trim() || action.busy}
              onPress={() => void action.run(async () => {
                await auth.signup({ name: name.trim(), email: email.trim(), password, role, timezone: timezone.trim() })
                await login(email, password)
              })}
            />
            <Action label="Back to account information" secondary disabled={action.busy} onPress={() => setDetails(false)} />
          </>
        ) : (
          <>
            <Field
              label="Full name"
              value={name}
              onChangeText={setName}
              autoComplete="name"
              placeholder="Your full name"
              leftIcon={<UserIcon size={18} color={colors.mutedText} />}
            />
            <Field
              label="Email address"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              placeholder="founder@company.com"
              leftIcon={<Mail size={18} color={colors.mutedText} />}
            />
            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoComplete="new-password"
              placeholder="Create a strong password"
              leftIcon={<Lock size={18} color={colors.mutedText} />}
              rightAction={
                <Pressable accessibilityRole="button" onPress={() => setShowPassword(!showPassword)} hitSlop={10}>
                  {showPassword ? <EyeOff size={18} color={colors.mutedText} /> : <Eye size={18} color={colors.mutedText} />}
                </Pressable>
              }
            />
            <ProgressBar value={ruleCount} max={totalRules} tone={valid ? 'success' : 'accent'} />
            <View style={{ gap: 6 }}>
              {ruleItems.map((item) => (
                <View key={item.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={15} color={item.met ? colors.success : colors.mutedText} />
                  <Text style={{ color: item.met ? colors.text : colors.mutedText, fontFamily: fontFamilies.medium, fontSize: 13 }}>
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
            <Action
              label="Continue"
              icon={<ArrowRight size={18} color={mode === 'dark' ? '#04121F' : '#FFFFFF'} />}
              disabled={!name.trim() || !email.trim() || !valid}
              onPress={() => setDetails(true)}
            />
          </>
        )}
      </GlassSurface>

      <View style={styles.authFooter}>
        <Text style={{ color: colors.secondaryText, fontFamily: fontFamilies.medium, fontSize: 14 }}>
          Already have an account?
        </Text>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/login')}>
          <Text style={{ color: colors.accent, fontFamily: fontFamilies.bold, fontSize: 14 }}>Sign in</Text>
        </Pressable>
      </View>
    </Screen>
  )
}

export function ForgotPassword() {
  const router = useRouter()
  const { colors } = usePalette()
  const [stage, setStage] = useState<'email' | 'verify' | 'password' | 'done'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const action = useAction()
  const title = { email: 'Forgot password', verify: 'Verify your email', password: 'Set a new password', done: 'Password reset' }[stage]
  async function sendCode() { await auth.forgotPassword(email.trim()); setStage('verify') }

  return (
    <Screen topSafe ambient="auth" header={<PublicHeader back />}>
      <View style={{ alignItems: 'center', gap: 10, marginTop: 8 }}>
        <View style={[styles.iconBadge, { backgroundColor: colors.glowColor, borderColor: colors.accent }]}>
          {stage === 'done' ? <CheckCircle2 size={26} color={colors.success} /> : stage === 'verify' ? <ShieldCheck size={26} color={colors.accent} /> : stage === 'password' ? <Lock size={26} color={colors.accent} /> : <Mail size={26} color={colors.accent} />}
        </View>
        <Text style={{ color: colors.text, fontFamily: fontFamilies.extrabold, fontSize: 26, textAlign: 'center' }}>{title}</Text>
      </View>

      <GlassSurface variant="card" style={{ padding: 18, gap: 14 }}>
        {stage === 'email' && (
          <>
            <Copy muted>Enter the email address linked to your ZERO NOISE account and we will send a six-digit verification code.</Copy>
            <Field
              label="Email address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon={<Mail size={18} color={colors.mutedText} />}
            />
            <Action label="Send code" disabled={action.busy || !email.trim()} onPress={() => void action.run(sendCode)} />
          </>
        )}
        {stage === 'verify' && (
          <>
            <Copy>Enter the six-digit code sent to {email}.</Copy>
            <Field
              label="Verification code"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              autoComplete="one-time-code"
              leftIcon={<ShieldCheck size={18} color={colors.mutedText} />}
            />
            <Action
              label="Verify code"
              disabled={action.busy || !/^\d{6}$/.test(code)}
              onPress={() => void action.run(async () => {
                if (!(await auth.verifyOtp(email.trim(), code)).verified) throw new Error('That code is invalid or expired.')
                setStage('password')
              })}
            />
            <Action label="Resend code" secondary disabled={action.busy} onPress={() => void action.run(sendCode)} />
          </>
        )}
        {stage === 'password' && (
          <>
            <Field label="New password" value={password} onChangeText={setPassword} secureTextEntry leftIcon={<Lock size={18} color={colors.mutedText} />} />
            <Field label="Confirm password" value={confirmation} onChangeText={setConfirmation} secureTextEntry leftIcon={<Lock size={18} color={colors.mutedText} />} />
            <Copy muted>Use 8–64 characters, uppercase and lowercase letters, a number and a special character.</Copy>
            <Action
              label="Reset password"
              disabled={action.busy || !Object.values(passwordRules(password, confirmation)).every(Boolean)}
              onPress={() => void action.run(async () => {
                await auth.resetPassword({ email: email.trim(), code, password })
                setStage('done')
              })}
            />
          </>
        )}
        {stage === 'done' && (
          <>
            <Copy>Your password has been updated. You can now sign in with your new credentials.</Copy>
            <Action label="Back to sign in" onPress={() => router.replace('/login')} />
          </>
        )}
        <Feedback error={action.error} loading={action.busy} />
      </GlassSurface>
    </Screen>
  )
}

export function Onboarding() {
  const { user, loading, setUser } = useSession()
  const { colors } = usePalette()
  const [step, setStep] = useState(0)
  const [role, setRole] = useState(user?.role || roles[0])
  const [timezone, setTimezone] = useState(user?.timezone || localTimezone())
  const [skills, setSkills] = useState<string[]>([])
  const [goalTitle, setGoalTitle] = useState('')
  const action = useAction()
  const options = useQuery({ queryKey: ['onboarding-options'], queryFn: api.userService.getOnboardingOptions, enabled: Boolean(user && requiresOnboarding(user)) })

  if (loading) return <BrandedSplash />
  if (!user) return <Redirect href="/login" />
  if (!requiresOnboarding(user)) return <Redirect href="/home" />

  const finish = (skipped: boolean) => void action.run(async () => {
    setUser(await api.userService.completeOnboarding({ skipped, role, timezone: timezone.trim(), skills, goalTitle: goalTitle.trim() || undefined }))
  })

  const titles = ['Welcome to your workspace', 'Your role & timezone', 'Choose skills to track', 'Set an initial goal']
  return (
    <Screen topSafe ambient="auth" header={<PublicHeader />}>
      <View style={{ gap: 6 }}>
        <Text style={{ color: colors.accent, fontFamily: fontFamilies.mono, fontSize: 12 }}>STEP {step + 1} OF 4</Text>
        <Text style={{ color: colors.text, fontFamily: fontFamilies.extrabold, fontSize: 26 }}>{titles[step]}</Text>
      </View>
      <ProgressBar value={(step + 1) * 25} />

      <GlassSurface variant="card" style={{ padding: 18, gap: 14 }}>
        {step === 0 && (
          <View style={{ alignItems: 'center', gap: 12, paddingVertical: 8 }}>
            <View style={[styles.iconBadge, { backgroundColor: colors.glowColor, borderColor: colors.accent }]}>
              <Sparkles size={26} color={colors.accent} />
            </View>
            <Copy style={{ textAlign: 'center' }}>
              Set up your workspace for daily planning, focused execution, capability tracking, and executive reviews.
            </Copy>
          </View>
        )}
        {step === 1 && (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {roles.map((r) => {
                const selected = role === r
                return (
                  <Pressable
                    key={r}
                    accessibilityRole="button"
                    onPress={() => setRole(r)}
                    style={[
                      styles.selectTile,
                      { backgroundColor: selected ? colors.glowColor : colors.insetSurface, borderColor: selected ? colors.accent : colors.borderSubtle },
                    ]}
                  >
                    <Text style={{ color: selected ? colors.accent : colors.text, fontFamily: fontFamilies.semibold, fontSize: 13 }}>{r}</Text>
                    {selected && <Check size={14} color={colors.accent} />}
                  </Pressable>
                )
              })}
            </View>
            <Field label="Time zone" value={timezone} onChangeText={setTimezone} />
          </>
        )}
        {step === 2 && (
          <>
            <Feedback error={options.error} loading={options.isPending} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {options.data?.skills.map((skill) => {
                const selected = skills.includes(skill)
                return (
                  <Pressable
                    key={skill}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setSkills((prev) => prev.includes(skill) ? prev.filter((n) => n !== skill) : [...prev, skill])}
                    style={[
                      styles.selectTile,
                      { backgroundColor: selected ? colors.glowColor : colors.insetSurface, borderColor: selected ? colors.accent : colors.borderSubtle },
                    ]}
                  >
                    <Text style={{ color: selected ? colors.accent : colors.text, fontFamily: fontFamilies.semibold, fontSize: 13 }}>{skill}</Text>
                    {selected && <Check size={14} color={colors.accent} />}
                  </Pressable>
                )
              })}
            </View>
          </>
        )}
        {step === 3 && (
          <Field label="Initial goal title (optional)" value={goalTitle} maxLength={160} onChangeText={setGoalTitle} placeholder="e.g. Ship Q4 product launch" />
        )}
        <Feedback error={action.error} loading={action.busy} />
        <Action label={step === 3 ? 'Finish setup' : 'Continue'} disabled={action.busy || !timezone.trim()} onPress={() => step === 3 ? finish(false) : setStep(step + 1)} />
        {step > 0 && <Action label="Back" secondary disabled={action.busy} onPress={() => setStep(step - 1)} />}
        <Action label="Skip setup" secondary disabled={action.busy} onPress={() => finish(true)} />
      </GlassSurface>
    </Screen>
  )
}

const styles = StyleSheet.create({
  splashCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, paddingBottom: 40 },
  splashTrack: { width: 170, height: 6, borderRadius: 999, borderWidth: 1, overflow: 'hidden', marginTop: 6 },
  splashFill: { height: '100%', borderRadius: 999 },
  welcomeHero: { alignItems: 'center', gap: 12, paddingTop: 4 },
  pillarRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 4 },
  pillarItem: { flex: 1, alignItems: 'center', gap: 5 },
  authFooter: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingTop: 4 },
  iconBadge: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  carouselArrow: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  selectTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.kpi,
    borderWidth: 1,
    minHeight: 44,
  },
})
