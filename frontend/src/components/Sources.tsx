import type { Source } from '../api'

export default function Sources({ list }: { list: Source[] }) {
  return (
    <>{list.length > 1 ? 'Sources' : 'Source'}: {list.map((s, i) => (
      <span key={s.url}>{i > 0 && '; '}<a className="link" href={s.url} target="_blank" rel="noreferrer">{s.title}</a></span>
    ))}.</>
  )
}
