import { useState, type FormEvent } from 'react'
import { PLACES, SOILS, SUNS, type Garden, type Saved } from '../garden'
import TownPicker from './TownPicker'

function Choices<K extends string>({ legend, name, options, value, onChange }:
  { legend: string; name: string; options: Record<K, string>; value?: K; onChange: (k: K) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(options) as K[]).map((k) => (
          <label key={k} className="cursor-pointer rounded-md border border-gray-400 px-3 py-2 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-green-700 has-[:checked]:border-green-700 has-[:checked]:bg-green-700 has-[:checked]:text-white">
            <input type="radio" name={name} required checked={value === k} onChange={() => onChange(k)} className="sr-only" />
            {options[k]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default function MyGarden({ saved, onSave }: { saved: Saved; onSave: (s: Saved) => void }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Partial<Garden>>({})
  const [town, setTown] = useState(saved.town)
  const { garden } = saved

  function start() {
    setDraft(garden ?? {})
    setTown(saved.town)
    setOpen(true)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    onSave({ garden: { ...draft, soil: draft.place === 'farm' ? 'ground' : draft.soil } as Garden, town })
    setOpen(false)
  }

  if (!open) return (
    <section aria-label="My garden" className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg bg-white px-6 py-4">
      {garden
        ? <p><strong className="font-semibold">My garden:</strong> {[PLACES[garden.place], garden.place !== 'farm' && SOILS[garden.soil].toLowerCase(), `${SUNS[garden.sun].toLowerCase()} of sun`, saved.town?.name].filter(Boolean).join(', ')}</p>
        : <p>Where do your plants grow? Answer three quick questions to get tips that fit.</p>}
      <span className="flex gap-4">
        <button type="button" className="link" onClick={start}>{garden ? 'Change' : 'Set up my garden'}</button>
        {garden && <button type="button" className="link" onClick={() => onSave({ garden: null, town: null })}>Clear</button>}
      </span>
    </section>
  )

  return (
    <form aria-label="My garden" onSubmit={submit} className="mb-6 space-y-6 rounded-lg bg-white p-6">
      <h2 className="text-2xl font-semibold">My garden</h2>
      <Choices legend="Where do you grow?" name="place" options={PLACES} value={draft.place} onChange={(place) => setDraft({ ...draft, place })} />
      {draft.place !== 'farm' && <Choices legend="What do they grow in?" name="soil" options={SOILS} value={draft.soil} onChange={(soil) => setDraft({ ...draft, soil })} />}
      <Choices legend="How much direct sun in a day?" name="sun" options={SUNS} value={draft.sun} onChange={(sun) => setDraft({ ...draft, sun })} />
      <div className="max-w-xl">
        <p className="mb-2 font-semibold">Town, for the weather (optional)</p>
        <TownPicker town={town} onTown={setTown} button="Find town" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button className="btn">Save my garden</button>
        <button type="button" className="link" onClick={() => setOpen(false)}>Cancel</button>
      </div>
      <p className="text-sm text-gray-700">Saved only on this device, with no account. The weather service gets your town so it can send a forecast.</p>
    </form>
  )
}
