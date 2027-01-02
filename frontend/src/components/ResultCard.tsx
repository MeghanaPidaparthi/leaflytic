import { Link } from 'react-router-dom'
import type { Result } from '../api'
import { diseaseSteps, gardenTips, PLACES, type Garden } from '../garden'
import type { Place } from '../weather'
import { Bars, pct } from './Bars'
import CompanionPlants from './CompanionPlants'
import Sources from './Sources'
import WeatherPanel from './WeatherPanel'

type Props = { result: Result; place: Place | null; onPlace: (p: Place | null) => void; garden: Garden | null }

export default function ResultCard({ result, place, onPlace, garden }: Props) {
  const [top] = result.predictions
  const todo = result.advice && diseaseSteps(result.advice, garden)
  const care = garden && !result.abstained ? gardenTips(top.crop, garden) : null
  return (
    <div className="space-y-6">
      {result.abstained ? (
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold">Not sure about this one</h2>
          <p>The best guess is only {pct(top.probability)} likely, and the app needs {pct(result.threshold)} to give an answer. A clearer photo may help:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Fill the frame with a single leaf.</li>
            <li>Use daylight and keep the leaf in focus.</li>
            <li>Check that your plant is <Link className="link" to="/method#plants">one it knows</Link>.</li>
          </ul>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold">{top.label}</h2>
          <p>{pct(top.probability)} confident.{top.healthy && ' It sees no sign of the diseases it knows, but it can miss problems it was never trained on.'}</p>
        </div>
      )}

      <div>
        <h3 className="mb-3 text-lg font-semibold">{result.abstained ? 'What it considered' : 'Top matches'}</h3>
        <Bars rows={result.predictions.map((p) => ({ label: p.label, value: p.probability }))} />
      </div>

      {result.advice && todo && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">What to do</h3>
          <p>{result.advice.summary}</p>
          <ul className="list-disc space-y-1 pl-5">{todo.steps.map((s) => <li key={s}>{s}</li>)}</ul>
          <p className="text-sm text-gray-700">
            <Sources list={todo.sources} /> These are US sources, so check timing and products locally. In India, ask your nearest Krishi Vigyan Kendra.
          </p>
        </div>
      )}

      {garden && care && care.tips.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">For your {PLACES[garden.place].toLowerCase()}</h3>
          <ul className="list-disc space-y-1 pl-5">{care.tips.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="text-sm text-gray-700"><Sources list={care.sources} /></p>
        </div>
      )}

      {result.advice?.weather && <WeatherPanel key={place?.id} note={result.advice.weather} place={place} onPlace={onPlace} garden={garden} />}
      {result.companions && <CompanionPlants crop={top.crop} data={result.companions} />}
    </div>
  )
}
