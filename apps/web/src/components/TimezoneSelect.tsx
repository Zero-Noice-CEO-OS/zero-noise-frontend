'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'

interface TimezoneSelectProps {
  id: string
  value: string
  onChange: (timezone: string) => void
  disabled?: boolean
}

function normalize(text: string) {
  return text.trim().toLowerCase().replace(/_/g, ' ')
}

export default function TimezoneSelect({ id, value, onChange, disabled }: TimezoneSelectProps) {
  const [zones, setZones] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const list = useRef<HTMLUListElement>(null)
  const listId = id + '-options'

  useEffect(() => {
    setZones([Intl.DateTimeFormat().resolvedOptions().timeZone, ...(Intl.supportedValuesOf?.('timeZone') ?? []), 'Asia/Kolkata'])
  }, [])

  const search = normalize(filter)
  const matches = Array.from(new Set([value, 'UTC', ...zones])).filter((zone) => zone && normalize(zone).includes(search))
  const activeZone = open ? matches[activeIndex] : undefined

  useEffect(() => {
    const viewport = list.current
    const option = viewport?.children[activeIndex] as HTMLElement | undefined
    if (!viewport || !option) return
    if (option.offsetTop < viewport.scrollTop) viewport.scrollTop = option.offsetTop
    const end = option.offsetTop + option.offsetHeight
    if (end > viewport.scrollTop + viewport.clientHeight) viewport.scrollTop = end - viewport.clientHeight
  }, [activeIndex, activeZone, filter])

  function startSearch() {
    if (open) return
    setFilter('')
    setActiveIndex(0)
    setOpen(true)
  }

  function select(zone: string) {
    onChange(zone)
    setOpen(false)
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        startSearch()
        return
      }
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((index) => Math.max(0, Math.min(matches.length - 1, index + step)))
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      if (activeZone) select(activeZone)
    }
  }

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={open ? listId : undefined}
        aria-expanded={open}
        aria-activedescendant={activeZone ? listId + '-' + activeIndex : undefined}
        autoComplete="off"
        value={open ? filter : value}
        placeholder="Search timezones"
        onFocus={startSearch}
        onClick={startSearch}
        onBlur={() => setOpen(false)}
        onChange={(event) => {
          setFilter(event.target.value)
          setActiveIndex(0)
          setOpen(true)
        }}
        onKeyDown={handleKey}
        disabled={disabled}
        className="zn-app-input w-full py-3 pl-4 pr-10 text-sm"
      />
      <ChevronDown aria-hidden="true" size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-textSecondary" />
      {open && (
        <div className="absolute inset-x-0 top-full z-20 mt-1 rounded-xl border border-border bg-surface shadow-modal">
          <ul ref={list} id={listId} role="listbox" aria-label="Timezones" className="relative max-h-[min(16rem,45dvh)] overflow-y-auto overscroll-contain p-1">
            {matches.map((zone, index) => (
              <li
                key={zone}
                id={listId + '-' + index}
                role="option"
                aria-selected={zone === value}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(zone)}
                className={'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm ' + (index === activeIndex ? 'bg-primary/10 text-primary' : 'hover:bg-primary/10')}
              >
                <span className="break-words">{zone}</span>
                {zone === value && <Check aria-hidden="true" size={15} className="shrink-0" />}
              </li>
            ))}
          </ul>
          {!matches.length && <p role="status" className="px-3 py-2 text-sm text-textSecondary">No matching timezones.</p>}
        </div>
      )}
    </div>
  )
}
