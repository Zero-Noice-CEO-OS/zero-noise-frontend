'use client'

import { FormEvent, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import { ROLES } from '@/components/auth/roles'
import WorkspaceThemeSwitch from '@/components/WorkspaceThemeSwitch'
import ZeroNoiseLogo from '@/components/ZeroNoiseLogo'
import { ArrowRight, Check, User as UserIcon } from 'lucide-react'
import { User } from '@/services/auth-service'
import { userService } from '@/services/user-service'
import '@/components/app-shell.css'

const STEPS = ['Your profile', 'Priority skills', 'Your first goal', 'Your daily workflow']
const CONTROL = 'zn-app-input w-full px-4 text-sm'
const SECONDARY = 'zn-app-btn-secondary min-h-10 px-3 text-sm font-semibold'
const WORKFLOW = [
  ['Morning check-in', 'Review your goals and decide what matters most today.'],
  ['Deep work', 'Set aside focused time and link your session to a goal.'],
  ['Evening review', 'Reflect on your progress and decide what to carry into tomorrow.'],
]

export default function OnboardingPage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (isLoading) return
    if (!user) router.replace('/login')
    else if (user.onboardingCompletedAt) router.replace('/dashboard')
  }, [isLoading, user, router])

  if (isLoading || !user || Boolean(user.onboardingCompletedAt)) return null
  return <OnboardingForm key={user.id} user={user} />
}

function OnboardingForm({ user }: { user: User }) {
  const { setUser } = useAuth()
  const [step, setStep] = useState(0)
  const [role, setRole] = useState(user.role)
  const [timezone, setTimezone] = useState(user.timezone)
  const [skills, setSkills] = useState<string[]>([])
  const [goalTitle, setGoalTitle] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const [timezones] = useState(() =>
    Array.from(new Set(['UTC', user.timezone, ...(Intl.supportedValuesOf?.('timeZone') ?? [])])).sort()
  )
  const roles = ROLES.some(({ name }) => name === user.role) ? ROLES : [...ROLES, { name: user.role, icon: UserIcon }]
  const options = useQuery({
    queryKey: ['onboarding-options'],
    queryFn: userService.getOnboardingOptions,
  })
  const save = useMutation({
    mutationFn: (skipped: boolean) => userService.completeOnboarding({
      role,
      timezone,
      skills,
      goalTitle: goalTitle.trim() || undefined,
      skipped,
    }),
    onSuccess: setUser,
  })

  useEffect(() => {
    heading.current?.focus()
  }, [step])

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step === 1 && !skills.length) return
    if (step === STEPS.length - 1) save.mutate(false)
    else setStep(step + 1)
  }

  const errorMessage = isAxiosError(save.error) ? save.error.response?.data?.message : undefined

  return (
    <main className="zn-app zn-setup">
      <header className="zn-setup-header">
        <ZeroNoiseLogo priority className="zn-workspace-logo" />
        <WorkspaceThemeSwitch />
      </header>
      <section className="zn-app-card zn-setup-inner" aria-labelledby="onboarding-heading">
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#425b76] dark:text-[#b5c9e2]">Step {step + 1} of {STEPS.length}</p>
            <button type="button" className={SECONDARY} disabled={save.isPending} onClick={() => save.mutate(true)}>
              Skip onboarding
            </button>
          </div>
          <progress className="w-full" aria-label="Onboarding progress" value={step + 1} max={STEPS.length} />
          <ol className="zn-setup-steps" aria-label="Setup steps">
            {STEPS.map((name, index) => <li key={name} aria-current={index === step ? 'step' : undefined}>{name}</li>)}
          </ol>
        </div>

        <h1 id="onboarding-heading" tabIndex={-1} ref={heading} className="zn-app-heading mb-5 text-3xl sm:text-4xl font-bold">
          {STEPS[step]}
        </h1>

        <form onSubmit={advance} className="space-y-6">
          <fieldset disabled={save.isPending} className="space-y-4">
            {step === 0 && (
              <>
                <fieldset className="space-y-2">
                  <legend className="text-sm font-semibold">Role</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                    {roles.map(({ name, icon: Icon }) => (
                      <label key={name} className="zn-setup-role">
                        <input type="radio" name="onboarding-role" className="sr-only" checked={role === name}
                          onChange={() => setRole(name)} required />
                        <Icon size={18} aria-hidden="true" />
                        <span>{name}</span>
                        {role === name && <Check size={13} className="absolute right-2 top-2" aria-hidden="true" />}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="block space-y-2 text-sm font-semibold">
                  <span>Timezone</span>
                  <select className={CONTROL} value={timezone} onChange={(event) => setTimezone(event.target.value)} required>
                    {timezones.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </label>
              </>
            )}
            {step === 1 && (
              <>
                <legend className="mb-3 text-sm text-[#425b76] dark:text-[#b5c9e2]">Choose the capabilities you want to focus on first.</legend>
                {options.isPending && <p role="status">Loading skills…</p>}
                {options.isError && (
                  <p role="alert" className="text-sm">
                    Skills couldn’t load. <button type="button" className={SECONDARY} onClick={() => options.refetch()}>Try again</button>
                  </p>
                )}
                <div className="grid gap-2 sm:grid-cols-2">
                  {options.data?.skills.map((skill) => (
                    <label key={skill} className="zn-setup-option flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2 text-sm">
                      <input type="checkbox" className="h-4 w-4 accent-[#2563d9]" checked={skills.includes(skill)} onChange={(event) => {
                        setSkills(event.target.checked ? [...skills, skill] : skills.filter((name) => name !== skill))
                      }} />
                      {skill}
                    </label>
                  ))}
                </div>
              </>
            )}
            {step === 2 && (
              <label className="block space-y-2">
                <span className="text-sm font-semibold">Goal title (optional)</span>
                <input className={CONTROL} value={goalTitle} onChange={(event) => setGoalTitle(event.target.value)} maxLength={160} placeholder="Publish the first product demo" aria-describedby="goal-help" />
                <span id="goal-help" className="block text-sm text-[#425b76] dark:text-[#b5c9e2]">Your first goal starts with a 30-day deadline. You can edit it from Goals.</span>
              </label>
            )}
            {step === 3 && (
              <ol className="space-y-3">
                {WORKFLOW.map(([title, description]) => (
                  <li key={title} className="zn-app-card p-4">
                    <h2 className="text-sm font-semibold">{title}</h2>
                    <p className="mt-1 text-sm text-[#425b76] dark:text-[#b5c9e2]">{description}</p>
                  </li>
                ))}
              </ol>
            )}
          </fieldset>

          {save.isError && (
            <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
              {Array.isArray(errorMessage) ? errorMessage.join(' ') : errorMessage || 'Couldn’t save your setup. Try again.'}
            </p>
          )}
          <div className="flex items-center gap-3">
            {step > 0 && <button type="button" className={SECONDARY} disabled={save.isPending} onClick={() => setStep(step - 1)}>Back</button>}
            <button type="submit" aria-busy={save.isPending} disabled={save.isPending || (step === 1 && !skills.length)} className="zn-app-btn-primary flex min-h-11 flex-1 items-center justify-center gap-2 px-4 text-sm font-semibold">
              {save.isPending ? 'Saving…' : step === STEPS.length - 1 ? 'Go to dashboard' : 'Continue'}
              {!save.isPending && <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}
