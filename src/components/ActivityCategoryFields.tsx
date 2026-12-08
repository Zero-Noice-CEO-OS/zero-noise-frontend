'use client'

import { Sparkles } from 'lucide-react'
import { useActivityCategorySuggestion } from '@/hooks/useActivities'
import type { ActivityCategory } from '@/services/activity-service'
import VoiceInput from '@/components/VoiceInput'

const categories: ActivityCategory[] = ['Build', 'Sell', 'Lead', 'Learn', 'Maintain', 'Waste']
const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-[#425b76] dark:text-[#b5c9e2]'
const inputClass = 'w-full px-3.5 py-2.5 zn-app-input text-sm'

export default function ActivityCategoryFields({
  title, description, setDescription, category, setCategory, automatic,
}: {
  title: string
  description: string
  setDescription: (value: string) => void
  category: ActivityCategory | ''
  setCategory: (value: ActivityCategory | '') => void
  automatic: boolean
}) {
  const { suggestion, pending, failed } = useActivityCategorySuggestion(
    title.trim(), description.trim(), automatic
  )

  return (
    <>
      <label className="block space-y-1.5">
        <span className={labelClass}>Description (optional)</span>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={2}
          maxLength={2000}
          className={inputClass}
          placeholder="Add context about the activity"
        />
      </label>
      {automatic && (
        <VoiceInput context="activity" onTranscript={(text) => setDescription(
          [description, text].filter(Boolean).join(' ').slice(0, 2000)
        )} />
      )}
      <div className="space-y-1.5">
        <label className="block space-y-1.5">
          <span className={labelClass}>Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as ActivityCategory | '')}
            className={inputClass}
          >
            {automatic && <option value="">Automatic</option>}
            {categories.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        {automatic && (
          <div role="status" className="text-xs text-[#425b76] dark:text-[#b5c9e2]">
            {suggestion ? (
              <p className="flex items-center gap-1.5">
                <Sparkles size={13} aria-hidden="true" />
                <span><strong>Suggested category: {suggestion.category}.</strong> {suggestion.reason}</span>
              </p>
            ) : pending ? 'Finding a category…' : failed ? 'Preview unavailable. Automatic will classify the activity when you save.' : null}
          </div>
        )}
      </div>
    </>
  )
}
