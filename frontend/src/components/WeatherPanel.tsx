import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { WeatherNote } from '../api'
import { findPlaces, getForecast, suitsDisease, type Day, type Place } from '../weather'

type Props = { note: WeatherNote; place: Place | null; onPlace: (p: Place | null) => void }

const fullName = (p: Place) => [p.name, p.admin1, p.country].filter(Boolean).join(', ')
const dayName = (date: string, i: number) => i === 0 ? 'Today' : new Date(`${date}T00:00`).toLocaleDateString('en', { weekday: 'long' })

export default function WeatherPanel({ note, place, onPlace }: Props) {
  const [town, setTown] = useState('')
  const [matches, setMatches] = useState<Place[]>([])
  const [days, setDays] = useState<Day[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!place) return
    let current = true // ignore a forecast for a town that was since changed
    getForecast(place).then((d) => { if (current) setDays(d) }, (e: Error) => { if (current) setError(e.message) })
    return () => { current = false }
  }, [place])

  async function search(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setMatches([])
    setBusy(true)
    try {
      const found = await findPlaces(town.trim())
      if (!found.length) setError('No town found with that name. Check the spelling.')
      else if (found.length === 1) onPlace(found[0])
      else setMatches(found)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function changeTown() {
    setDays(null)
    setError(null)
    setMatches([])
    onPlace(null)
  }

  const good = days?.filter((d) => suitsDisease(d, note)).length ?? 0
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">Will the weather make it worse?</h3>
      <p>{note.note}</p>

      {!place && (
        <form onSubmit={search} className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-40">
            <span className="mb-1 block text-sm text-gray-700">Your town or city</span>
            <input value={town} onChange={(e) => setTown(e.target.value)} required minLength={2} autoComplete="address-level2"
              className="w-full rounded-md border border-gray-400 bg-white px-3 py-2" />
          </label>
          <button className="btn" disabled={busy}>{busy ? 'Searching…' : 'Show forecast'}</button>
        </form>
      )}

      {!place && matches.length > 0 && (
        <div>
          <p className="mb-2">Which one?</p>
          <ul className="space-y-2">{matches.map((m) => (
            <li key={m.id}><button type="button" className="link text-left" onClick={() => onPlace(m)}>{fullName(m)}</button></li>
          ))}</ul>
        </div>
      )}

      {error && <p className="text-red-700">{error}</p>}

      {place && (
        <p className="flex flex-wrap gap-x-3 text-gray-700">{fullName(place)} <button type="button" className="link" onClick={changeTown}>Change town</button></p>
      )}
      {place && !days && !error && <p className="text-gray-700">Loading the forecast…</p>}
      {place && days && (
        <>
          <p className="font-semibold">{good === 0 ? `None of the next ${days.length} days suit this disease.`
            : `${good} of the next ${days.length} days ${good === 1 ? 'suits' : 'suit'} this disease.`}</p>
          <ul className="divide-y divide-gray-300 border-y border-gray-300">{days.map((d, i) => (
            <li key={d.date} className="flex flex-wrap justify-between gap-x-4 py-2">
              <span><strong className="font-semibold">{dayName(d.date, i)}</strong> {Math.round(d.min)} to {Math.round(d.max)}°C, {Math.round(d.rainChance)}% chance of rain, {Math.round(d.humidity)}% humidity</span>
              <span className={suitsDisease(d, note) ? 'font-semibold text-red-700' : 'text-gray-700'}>{suitsDisease(d, note) ? 'Can spread' : 'Lower risk'}</span>
            </li>
          ))}</ul>
          <p className="text-sm text-gray-700">
            A <Link className="link" to="/method">simple rule</Link>, not a prediction. <a className="link" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather data by Open-Meteo.com</a>.
          </p>
        </>
      )}
    </div>
  )
}
