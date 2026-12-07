'use client'

import { FormEvent, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useAuth } from '@/context/AuthContext'
import { ROLES } from '@/components/auth/roles'
import { User } from '@/services/auth-service'
import { userService } from '@/services/user-service'
import '@/components/auth/auth.css'

const STEPS = ['Your profile', 'Priority skills', 'Your first goal', 'Your daily workflow']
const CONTROL = 'zn-auth-input w-full px-4 text-sm'
const SECONDARY = 'min-h-11 rounded-xl px-3 text-sm font-semibold text-[#6C3BFF] dark:text-[#00DDF1] hover:underline disabled:opacity-50'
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
    else if (user.onboardingCompletedAt !== null) router.replace('/dashboard')
  }, [isLoading, user, router])

  if (isLoading || !user || user.onboardingCompletedAt !== null) return null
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
  const roles = Array.from(new Set([...ROLES.map(({ name }) => name), user.role]))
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
    <main className="zn-auth grid min-h-screen place-items-center px-5 py-10 text-[#111735] dark:text-[#F8FAFF]">
      <section className="zn-auth-card w-full max-w-xl rounded-[26px] p-6 sm:p-9" aria-labelledby="onboarding-heading">
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#47516D] dark:text-[#B9C4DE]">Step {step + 1} of {STEPS.length}</p>
            <button type="button" className={SECONDARY} disabled={save.isPending} onClick={() => save.mutate(true)}>
              Skip onboarding
            </button>
          </div>
          <progress className="h-2 w-full accent-[#6C3BFF] dark:accent-[#00DDF1]" aria-label="Onboarding progress" value={step + 1} max={STEPS.length} />
        </div>

        <h1 id="onboarding-heading" tabIndex={-1} ref={heading} className="zn-auth-heading mb-5 font-bold outline-none">
          {STEPS[step]}
        </h1>

        <form onSubmit={advance} className="space-y-6">
          <fieldset disabled={save.isPending} className="space-y-4">
            {step === 0 && (
              <>
                <label className="block space-y-2 text-sm font-semibold">
                  <span>Role</span>
                  <select className={CONTROL} value={role} onChange={(event) => setRole(event.target.value)} required>
                    {roles.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </label>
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
                <legend className="mb-3 text-sm text-[#47516D] dark:text-[#B9C4DE]">Choose the capabilities you want to focus on first.</legend>
                {options.isPending && <p role="status">Loading skills…</p>}
                {options.isError && (
                  <p role="alert" className="text-sm">
                    Skills couldn’t load. <button type="button" className={SECONDARY} onClick={() => options.refetch()}>Try again</button>
                  </p>
                )}
                <div className="grid gap-2 sm:grid-cols-2">
                  {options.data?.skills.map((skill) => (
                    <label key={skill} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[#6C3BFF]/20 px-3 py-2 text-sm dark:border-white/15">
                      <input type="checkbox" className="h-4 w-4 accent-[#6C3BFF]" checked={skills.includes(skill)} onChange={(event) => {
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
                <span id="goal-help" className="block text-sm text-[#47516D] dark:text-[#B9C4DE]">Your first goal starts with a 30-day deadline. You can edit it from Goals.</span>
              </label>
            )}
            {step === 3 && (
              <ol className="space-y-3">
                {WORKFLOW.map(([title, description]) => (
                  <li key={title} className="rounded-xl border border-[#6C3BFF]/20 p-4 dark:border-white/15">
                    <h2 className="text-sm font-semibold">{title}</h2>
                    <p className="mt-1 text-sm text-[#47516D] dark:text-[#B9C4DE]">{description}</p>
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
            <button type="submit" disabled={save.isPending || (step === 1 && !skills.length)} className="zn-auth-btn-primary flex-1 px-4 text-sm font-semibold disabled:opacity-50">
              {save.isPending ? 'Saving…' : step === STEPS.length - 1 ? 'Go to dashboard' : 'Continue'}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}
