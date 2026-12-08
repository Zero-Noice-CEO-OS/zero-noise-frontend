'use client'

import { ActionLink } from './HomeAction'
import { ArrowUpRight, ChevronRight, CheckCircle2, Activity, Target, Cpu, Sparkles } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { SceneSlot } from './HomeEnvironment'

export default function HomeHero() {
  const { user } = useAuth()

  return (
    <section className="zn-hero zn-theater">
      <div className="zn-shell zn-hero-layout">
        <SceneSlot name="hero" className="zn-hero-scene" />
        <div className="zn-hero-copy">
          <p className="zn-kicker"><Sparkles size={14} /> Founder CEO Operating System</p>
          <h1 className="zn-heading">
            Think <span>Smarter.</span><br />
            Execute <span>Better.</span>
          </h1>
          <p className="zn-hero-description">
            Your daily AI-powered operating system for focused founders. Turn daily actions into structured audits, benchmark core leadership skills, protect deep work, and let an AI coach sharpen tomorrow&apos;s execution.
          </p>
          <div className="zn-cta-row">
            {user ? (
              <ActionLink href="/dashboard" icon={<ChevronRight size={17} />}>
                Enter Cockpit
              </ActionLink>
            ) : (
              <>
                <ActionLink href="/signup" icon={<ChevronRight size={17} />}>
                  Initialize OS — Free
                </ActionLink>
                <ActionLink href="/login" variant="secondary" icon={<ArrowUpRight size={16} />}>
                  Enter Cockpit
                </ActionLink>
              </>
            )}
          </div>
          <ul className="zn-hero-promises">
            <li><CheckCircle2 size={15} /> No Setup Hassle</li>
            <li><CheckCircle2 size={15} /> Founder Focused</li>
            <li><CheckCircle2 size={15} /> All-in-One Workspace</li>
          </ul>
        </div>
        <div className="zn-hero-instrument" data-zn-surface="hero">
          <div className="zn-instrument-heading">
            <span>AI CEO OS</span>
            <span>Neural Execution Core</span>
          </div>
          <div className="zn-instrument-readouts">
            <div>
              <span><Activity size={15} /> Structured Audit</span>
              <strong>High-Impact Focus</strong>
              <div className="zn-signal-meter" aria-hidden="true"><i style={{ width: '84%' }} /></div>
            </div>
            <div>
              <span><Target size={15} /> Goal Alignment</span>
              <strong>92% <small>On Track</small></strong>
            </div>
            <div>
              <span>Strategic Index</span>
              <strong>7.2 <small>/ 10 (Preview)</small></strong>
            </div>
            <div>
              <span><Cpu size={15} /> AI Coach Insight</span>
              <p>&ldquo;Protect a 90-min deep work block before noon.&rdquo;</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
