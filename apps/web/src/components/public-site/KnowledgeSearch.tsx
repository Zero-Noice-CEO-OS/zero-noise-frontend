import { Search } from 'lucide-react'

export default function KnowledgeSearch({ label, value, onChange, placeholder }: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  return (
    <label className="zn-knowledge-search">
      <span className="sr-only">{label}</span>
      <Search size={19} aria-hidden="true" />
      <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  )
}
