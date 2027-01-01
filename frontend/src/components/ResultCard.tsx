import { Link } from 'react-router-dom'
import type { Result } from '../api'
import type { Place } from '../weather'
import { Bars, pct } from './Bars'
import CompanionPlants from './CompanionPlants'
import Sources from './Sources'
import WeatherPanel from './WeatherPanel'

type Props = { result: Result; place: Place | null; onPlace: (p: Place | null) => void }

export default function ResultCard({ result, place, onPlace }: Props) {
  const [top] = result.predictions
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

      {result.advice && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">What to do</h3>
          <p>{result.advice.summary}</p>
          <ul className="list-disc space-y-1 pl-5">{result.advice.steps.map((s) => <li key={s}>{s}</li>)}</ul>
          <p className="text-sm text-gray-700">
            <Sources list={result.advice.sources} /> This is US guidance, so check timing and approved products with your local agriculture office.
          </p>
        </div>
      )}

      {result.advice?.weather && <WeatherPanel note={result.advice.weather} place={place} onPlace={onPlace} />}
      {result.companions && <CompanionPlants crop={top.crop} data={result.companions} />}
    </div>
  )
}
