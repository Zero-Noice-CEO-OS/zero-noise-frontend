'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Search } from 'lucide-react'
import Modal from './Modal'
import { workspaceRoutes, workspaceTools } from './workspace-navigation'

const destinations = [...workspaceRoutes, ...workspaceTools]

export default function WorkspaceSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const inputId = useId()
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  function show() {
    setQuery('')
    setOpen(true)
  }

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        show()
      }
    }
    document.addEventListener('keydown', handleShortcut)
    return () => document.removeEventListener('keydown', handleShortcut)
  }, [])

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const matches = destinations.filter(({ label, keywords }) => {
    const text = (label + ' ' + keywords).toLowerCase()
    return words.every((word) => text.includes(word))
  })

  return (
    <>
      <button type="button" className="zn-workspace-search" onClick={show}
        aria-label="Search workspace" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">
        <Search size={17} aria-hidden="true" /><span>Search workspace</span><kbd aria-hidden="true">Ctrl K</kbd>
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Search workspace">
        <label htmlFor={inputId} className="sr-only">Search destinations</label>
        <input ref={input} id={inputId} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder="Search pages and tools…" className="zn-app-input w-full px-4 py-3 text-sm" />
        {matches.length ? <ul className="zn-search-destinations">
          {matches.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)}>
                <Icon size={17} aria-hidden="true" /><span>{label}</span><ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul> : <p className="pt-4 text-sm" role="status">No destinations match your search.</p>}
      </Modal>
    </>
  )
}
