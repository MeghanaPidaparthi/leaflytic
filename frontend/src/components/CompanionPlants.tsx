import type { Companions } from '../api'
import Sources from './Sources'

function Plants({ title, items }: { title: string; items: Companions['good'] }) {
  if (!items.length) return null
  return (
    <div>
      <h4 className="font-semibold">{title}</h4>
      <ul className="list-disc space-y-1 pl-5">{items.map((p) => <li key={p.plant}><strong className="font-semibold">{p.plant}.</strong> {p.why}</li>)}</ul>
    </div>
  )
}

export default function CompanionPlants({ crop, data }: { crop: string; data: Companions }) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">What to grow near {crop.toLowerCase()}</h3>
      <Plants title="Good neighbours" items={data.good} />
      <Plants title="Keep apart" items={data.avoid} />
      {data.myth && <p>{data.myth}</p>}
      <p className="text-sm text-gray-700">
        {data.good.length > 0 && 'Good neighbours will not cure a leaf disease. '}<Sources list={data.sources} />
      </p>
    </div>
  )
}
