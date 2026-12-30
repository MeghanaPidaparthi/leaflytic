export const pct = (x: number) => `${Math.round(x * 100)}%`

export function Bars({ rows }: { rows: { label: string; value: number }[] }) {
  return (
    <ol className="space-y-3">
      {rows.map(({ label, value }) => (
        <li key={label}>
          <div className="mb-1 flex justify-between gap-4">
            <span>{label}</span><span className="font-semibold tabular-nums">{pct(value)}</span>
          </div>
          <div className="h-2 rounded-full bg-gray-200">
            <div className="h-2 rounded-full bg-green-700" style={{ width: pct(value) }} />
          </div>
        </li>
      ))}
    </ol>
  )
}
