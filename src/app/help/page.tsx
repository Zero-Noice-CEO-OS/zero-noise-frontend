'use client'

import PageShell from '@/components/PageShell'
import { useState } from 'react'
import { ArrowRight, ChevronDown, HelpCircle, Lock, CreditCard } from 'lucide-react'
import KnowledgeSearch from '@/components/public-site/KnowledgeSearch'
import { ActionLink } from '@/components/home/HomeAction'

const categories = [
  { id: 'account', label: 'Account & Security', icon: Lock, desc: 'Manage password, profile parameters, and sessions.' },
  { id: 'billing', label: 'Billing & Pricing', icon: CreditCard, desc: 'Manage payment logs, invoices, and active plans.' },
  { id: 'coach', label: 'AI Coach Insights', icon: HelpCircle, desc: 'Understand Co-pilot advice streams and calendar logs.' }
]

const articles = {
  'account': [
    { q: 'How do I reset my password?', a: 'Go to the login screen and click "Forgot password?". Enter your email address to receive a secure link.' },
    { q: 'Is multi-factor authentication supported?', a: 'MFA is currently on our product roadmap and will be deployed in a future release.' }
  ],
  'billing': [
    { q: 'When is billing activated?', a: 'Standard tier is 100% free forever. Upgrade to Premium is optional and can be managed in settings.' },
    { q: 'What is the refund policy?', a: 'We offer a full 14-day refund window on Premium tier upgrades if you are not satisfied.' }
  ],
  'coach': [
    { q: 'How frequently does the AI Coach refresh?', a: 'The Advisor processes metrics at check-in and immediately following logged deep work sessions.' }
  ]
}

type Category = keyof typeof articles

export default function HelpPage() {
  const [search, setSearch] = useState('')
  const [activeCat, setActiveCat] = useState<Category>('account')
  const query = search.trim().toLowerCase()
  const visibleCategories = query ? categories : categories.filter(({ id }) => id === activeCat)
  const results = visibleCategories.flatMap((category) => articles[category.id as Category]
    .filter(({ q, a }) => `${category.label} ${q} ${a}`.toLowerCase().includes(query)))

  return (
    <PageShell title="Help Center" description="Search popular articles or reach our customer success team."
      breadcrumbs={[{ label: 'Resources', href: '/documentation' }, { label: 'Help Center' }]}>
      <div className="zn-support-content space-y-8 pb-16">
        <KnowledgeSearch label="Search help articles" value={search} onChange={setSearch} placeholder="Search help articles..." />

        <div className="zn-knowledge-grid">
          {categories.map(({ id, icon: Icon, label, desc }) => (
            <button key={id} type="button" aria-pressed={id === activeCat}
              className="zn-site-card zn-site-card--interactive zn-knowledge-card text-left"
              onClick={() => { setActiveCat(id as Category); setSearch('') }}>
              <span className="zn-knowledge-icon"><Icon size={22} aria-hidden="true" /></span>
              <h3>{label}</h3>
              <p>{desc}</p>
            </button>
          ))}
        </div>

        <section className="space-y-3" aria-labelledby="popular-questions">
          <h2 id="popular-questions">
            {query ? 'Search results' : `Popular Q&A (${categories.find(({ id }) => id === activeCat)?.label})`}
          </h2>
          {results.map(({ q, a }) => (
            <details key={q} className="zn-site-card zn-site-card--quiet zn-help-question">
              <summary>{q}<ChevronDown size={17} aria-hidden="true" /></summary>
              <div className="zn-help-answer"><p>{a}</p></div>
            </details>
          ))}
          {!results.length && <p role="status">No help articles match your search.</p>}
        </section>

        <div className="zn-site-card zn-support-callout">
          <div className="space-y-1">
            <h2>Still need help?</h2>
            <p>Our founder response agents are active and responding.</p>
          </div>
          <ActionLink href="/contact" icon={<ArrowRight size={16} />}>Create Support Ticket</ActionLink>
        </div>
      </div>
    </PageShell>
  )
}
