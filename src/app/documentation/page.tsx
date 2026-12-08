'use client'

import PageShell from '@/components/PageShell'
import { useState } from 'react'
import { BookOpen, ChevronRight, ChevronDown, Terminal } from 'lucide-react'
import KnowledgeSearch from '@/components/public-site/KnowledgeSearch'

const categories = [
  { id: 'getting-started', label: 'Getting Started', desc: 'Core setup, user profiles, and onboarding walkthroughs.' },
  { id: 'daily-workflow', label: 'Daily Workflow', desc: 'How to score activities, reflections, and metrics.' },
  { id: 'ai-coach', label: 'AI Coach', desc: 'Understanding advisor prompts, feedback logs, and advice.' },
  { id: 'deep-work', label: 'Deep Work', desc: 'Circular timers, tracking focus streaks, and logs.' },
  { id: 'capability-engine', label: 'Capability Engine', desc: 'Benchmark radar metrics, strategic levels, and speed indexes.' }
]

const articles = {
  'getting-started': [
    { title: 'Connecting your founder calendar', desc: 'Learn how to sync Multi-device Google Calendar slots directly to deep work cockpit.' },
    { title: 'Configuring custom focus goals', desc: 'Establish strategic boundaries and audit intervals.' },
    { title: 'Keyboard shortcuts guide', desc: 'Command layout controls to toggle focus states instantly.' }
  ],
  'daily-workflow': [
    { title: 'Daily Check-in routine', desc: 'Score your energy levels, focus parameters, and list top daily priorities.' },
    { title: 'Auditing activities by impact', desc: 'Differentiate Build vs Administrative maintain logs.' }
  ],
  'ai-coach': [
    { title: 'How does Co-pilot track cognitive limits?', desc: 'Analyzing check-in reflection history to recommend calendar shifts.' }
  ],
  'deep-work': [
    { title: 'Focus streak calculations', desc: 'Understanding continuous building streaks.' }
  ],
  'capability-engine': [
    { title: 'Radar chart scoring guide', desc: 'How strategy, quality, speed, scale, and focus are quantified.' }
  ]
}

type Category = keyof typeof articles

export default function DocumentationPage() {
  const [activeCat, setActiveCat] = useState<Category>('getting-started')
  const [search, setSearch] = useState('')
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const query = search.trim().toLowerCase()
  const activeCategory = categories.find(({ id }) => id === activeCat)
  const visibleCategories = query ? categories : [activeCategory!]
  const results = visibleCategories.flatMap((category) => articles[category.id as Category]
    .filter((article) => `${category.label} ${article.title} ${article.desc}`.toLowerCase().includes(query)))

  return (
    <PageShell title="Zero Noise Documentation" description="Integrate, setup, and optimize your executive co-pilot workspace."
      breadcrumbs={[{ label: 'Resources', href: '/documentation' }, { label: 'Documentation' }]}>
      <div className="zn-docs-layout pb-16">
        <div className="zn-docs-search">
          <KnowledgeSearch label="Search documentation" value={search} onChange={setSearch}
            placeholder="Search documentation (e.g. keyboard shortcuts, daily check-in)..." />
        </div>

        <aside className="zn-docs-sidebar zn-site-card" aria-label="Documentation categories">
          <button type="button" className="zn-docs-disclosure" aria-controls="documentation-categories"
            aria-expanded={categoriesOpen} onClick={() => setCategoriesOpen(!categoriesOpen)}>
            Categories <ChevronDown size={16} aria-hidden="true" />
          </button>
          <div id="documentation-categories" className="zn-docs-categories" data-open={categoriesOpen}>
            <p className="zn-docs-caption">Categories</p>
            {categories.map((category) => (
              <button key={category.id} type="button" aria-pressed={activeCat === category.id}
                onClick={() => { setActiveCat(category.id as Category); setSearch(''); setCategoriesOpen(false) }}>
                {category.label}<ChevronRight size={15} aria-hidden="true" />
              </button>
            ))}
            <section className="zn-docs-developer">
              <h2>API Docs</h2>
              <p>Developer interfaces &amp; webhooks.</p>
              <span>Coming Soon</span>
            </section>
          </div>
        </aside>

        <div className="zn-docs-content space-y-7">
          <section className="space-y-4" aria-labelledby="documentation-articles">
            <h2 id="documentation-articles">{query ? 'Search results' : `${activeCategory?.label} articles`}</h2>
            <div className="zn-knowledge-grid">
              {results.map((article) => (
                <article key={article.title} className="zn-site-card zn-site-card--quiet zn-knowledge-card">
                  <span className="zn-knowledge-icon"><BookOpen size={20} aria-hidden="true" /></span>
                  <span className="zn-knowledge-label">Article</span>
                  <h3>{article.title}</h3>
                  <p>{article.desc}</p>
                </article>
              ))}
            </div>
            {!results.length && <p role="status">No articles match your search.</p>}
          </section>
          <section className="zn-site-card zn-knowledge-card">
            <h2 className="flex items-center gap-2"><Terminal size={20} aria-hidden="true" /> Zero Noise Architecture</h2>
            <p>Zero Noise is built on a modular client-server framework. The client NextJS layer relies on react-query to store state buffers. The backend is configured as a NestJS RESTful API, employing JWT verification to guard personal user sessions.</p>
          </section>
        </div>
      </div>
    </PageShell>
  )
}
