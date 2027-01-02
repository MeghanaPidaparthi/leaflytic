import { useState } from 'react'
import { findPlaces, fullName, type Place } from '../weather'

type Props = { town: Place | null; onTown: (p: Place | null) => void; button: string }

/** Not a <form>, so it can also sit inside the My garden form. */
export default function TownPicker({ town, onTown, button }: Props) {
  const [name, setName] = useState('')
  const [matches, setMatches] = useState<Place[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function search() {
    if (name.trim().length < 2) return setError('Type at least two letters.')
    setError(null)
    setMatches([])
    setBusy(true)
    try {
      const found = await findPlaces(name.trim())
      if (!found.length) setError('No town found with that name. Check the spelling.')
      else if (found.length === 1) onTown(found[0])
      else setMatches(found)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function pick(p: Place | null) {
    setMatches([])
    setError(null)
    onTown(p)
  }

  if (town) return (
    <p className="flex flex-wrap gap-x-3 text-gray-700">{fullName(town)} <button type="button" className="link" onClick={() => pick(null)}>Change town</button></p>
  )
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 basis-40">
          <span className="mb-1 block text-sm text-gray-700">Your town or city</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="address-level2"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!busy) search() } }}
            className="w-full rounded-md border border-gray-400 bg-white px-3 py-2" />
        </label>
        <button type="button" className="btn" disabled={busy} onClick={search}>{busy ? 'Searching…' : button}</button>
      </div>
      {matches.length > 0 && (
        <div>
          <p className="mb-2">Which one?</p>
          <ul className="space-y-2">{matches.map((m) => (
            <li key={m.id}><button type="button" className="link text-left" onClick={() => pick(m)}>{fullName(m)}</button></li>
          ))}</ul>
        </div>
      )}
      {error && <p className="text-red-700">{error}</p>}
    </div>
  )
}
