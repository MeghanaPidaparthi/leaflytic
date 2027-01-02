import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import classMap from '../../../data/class_map.csv?raw'
import { Bars, pct } from '../components/Bars'
import metrics from '../metrics.json'

const { E1, E2, E3, E4, final } = metrics
const EXPERIMENTS = [
  { id: 'E1', what: 'Lab photos only', m: E1 },
  { id: 'E2', what: 'Lab photos, heavy augmentation', m: E2 },
  { id: 'E3', what: 'Field photos only', m: E3 },
  { id: 'E4', what: 'Lab photos first, then field photos', m: E4 },
]
const best = EXPERIMENTS.find((e) => e.id === final.model)!

const crops = new Map<string, string[]>()
for (const line of classMap.trim().split('\n').slice(1)) {
  const [, crop, condition] = line.split(',')
  crops.set(crop, [...(crops.get(crop) ?? []), condition])
}

export default function Method() {
  const { hash } = useLocation()
  useEffect(() => { if (hash) document.querySelector(hash)?.scrollIntoView() }, [hash])

  return (
    <div className="mx-auto max-w-4xl space-y-14 px-6 py-12">
      <section>
        <h1 className="text-4xl font-semibold text-green-700 md:text-5xl">How often is it right?</h1>
        <p className="mb-8 mt-3 max-w-2xl text-lg text-gray-700">
          A model trained on lab photos scores {pct(E1.lab_test.accuracy)} on more lab photos. On {E1.field_test.n} photos
          taken in the field, the same model scores {pct(E1.field_test.accuracy)}.
        </p>
        <Bars rows={[
          { label: 'Lab photos, trained on lab photos', value: E1.lab_test.accuracy },
          { label: 'Field photos, same model', value: E1.field_test.accuracy },
          { label: `Field photos, the model this app uses (${best.id})`, value: best.m.field_test.accuracy },
          { label: 'Field photos, counting only the ones it chooses to answer', value: final.field_test_accuracy_when_answering },
        ]} />
      </section>

      <section>
        <h2 className="mb-3 text-3xl font-semibold">Knowing when not to answer</h2>
        <p className="max-w-2xl">
          On the field test photos, the confidence score differs from the real accuracy by {pct(final.field_test_ece_after)} on average.
          Below {pct(final.threshold)} the app gives no diagnosis. On the test photos it answered {pct(final.field_test_coverage)} of
          the time, and was right on {pct(final.field_test_accuracy_when_answering)} of those answers.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-3xl font-semibold">All experiments</h2>
        <p className="mb-4 max-w-2xl">The final model was picked on separate validation photos. The field test photos were only used for scoring.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left tabular-nums">
            <thead><tr className="border-b border-gray-400">
              {['', 'Trained on', 'Lab accuracy', 'Field accuracy', '95% range', 'Field macro F1'].map((h) => <th key={h} className="py-2 pr-4 font-semibold">{h}</th>)}
            </tr></thead>
            <tbody>
              {EXPERIMENTS.map(({ id, what, m }) => (
                <tr key={id} className={`border-b border-gray-300 ${id === final.model ? 'font-semibold' : ''}`}>
                  <td className="py-2 pr-4">{id}</td><td className="py-2 pr-4">{what}</td>
                  <td className="py-2 pr-4">{pct(m.lab_test.accuracy)}</td><td className="py-2 pr-4">{pct(m.field_test.accuracy)}</td>
                  <td className="whitespace-nowrap py-2 pr-4">{m.field_test.accuracy_95ci.map(pct).join(' to ')}</td>
                  <td className="py-2 pr-4">{pct(m.field_test.macro_f1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-3xl font-semibold">How the weather check works</h2>
        <p className="max-w-2xl">
          The weather never changes the diagnosis. It uses a three-day forecast and a simple rule. For most diseases, a day counts as
          good for spreading if rain is likely (at least a 50% chance and 1 mm) or the air averages 90% humidity, and the temperature
          passes through the range the disease likes. The temperatures come from the sources listed with each result. The rain cut-off is our own choice.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-3xl font-semibold">How tips fit your garden</h2>
        <p className="max-w-2xl">
          Your answers change the tips, never the diagnosis. Balconies, terraces and home gardens get small-garden steps, and farms get
          the field advice. Pots get cleaning and watering tips instead of crop rotation. Answers stay on your device, and only your town goes
          to the weather service.
        </p>
      </section>

      <section id="plants">
        <h2 className="mb-3 text-3xl font-semibold">Plants and diseases it knows</h2>
        <p className="mb-6 max-w-2xl">
          It cannot recognise anything outside this list. For corn, potato and squash it only learned diseases, so it will never call one of those leaves healthy.
        </p>
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[...crops].sort().map(([crop, conditions]) => (
            <div key={crop}><dt className="font-semibold">{crop}</dt><dd className="text-gray-700">{conditions.join(', ')}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  )
}
