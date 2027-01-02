import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { WeatherNote } from '../api'
import type { Garden } from '../garden'
import { getForecast, suitsDisease, type Day, type Place } from '../weather'
import TownPicker from './TownPicker'

type Props = { note: WeatherNote; place: Place | null; onPlace: (p: Place | null) => void; garden: Garden | null }

const dayName = (date: string, i: number) => i === 0 ? 'Today' : new Date(`${date}T00:00`).toLocaleDateString('en', { weekday: 'long' })

export default function WeatherPanel({ note, place, onPlace, garden }: Props) {
  const [days, setDays] = useState<Day[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!place) return
    let current = true // ignore a forecast for a town that was since changed
    getForecast(place).then((d) => { if (current) setDays(d) }, (e: Error) => { if (current) setError(e.message) })
    return () => { current = false }
  }, [place])

  const good = days?.filter((d) => suitsDisease(d, note)).length ?? 0
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">Will the weather make it worse?</h3>
      <p>{note.note}</p>

      {garden?.place === 'balcony' && note.likes === 'wet' && <p>If your balcony has a roof, rain may not reach the leaves. Damp air still can.</p>}

      <TownPicker town={place} onTown={onPlace} button="Show forecast" />
      {error && <p className="text-red-700">{error}</p>}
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
