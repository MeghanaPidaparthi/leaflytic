import { useEffect, useRef, useState, type DragEvent } from 'react'
import { predict, type Result } from '../api'
import MyGarden from '../components/MyGarden'
import ResultCard from '../components/ResultCard'
import { loadSaved, save, type Saved } from '../garden'

const SAMPLES = [1, 2, 3].map((n) => `/samples/${n}.jpg`)

export default function CheckLeaf() {
  const [preview, setPreview] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [saved, setSaved] = useState(loadSaved)
  const latest = useRef(0)

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  function update(next: Saved) {
    setSaved(next)
    save(next)
  }

  async function check(file: File) {
    const id = ++latest.current // ignore answers for a photo that was since replaced
    setPreview(URL.createObjectURL(file))
    setResult(null)
    setError(null)
    setBusy(true)
    try {
      const r = await predict(file)
      if (id === latest.current) setResult(r)
    } catch (e) {
      if (id === latest.current) setError((e as Error).message)
    } finally {
      if (id === latest.current) setBusy(false)
    }
  }

  async function checkSample(url: string) {
    try {
      const blob = await (await fetch(url)).blob()
      await check(new File([blob], 'sample.jpg', { type: blob.type }))
    } catch {
      setError('Could not load the sample photo.')
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) check(file)
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-4xl font-semibold text-green-700 md:text-5xl">What’s wrong with this leaf?</h1>
      <p className="mb-8 mt-3 max-w-2xl text-lg text-gray-700">Use one leaf, in daylight and in focus, filling most of the photo.</p>

      <MyGarden saved={saved} onSave={update} />

      <div className="grid items-start gap-6 md:grid-cols-2">
        <section aria-label="Photo" className="min-w-0">
          <label onDrop={onDrop} onDragOver={(e) => { e.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)}
            className={`flex min-h-64 cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed bg-white p-4 transition focus-within:border-green-700 hover:border-green-700 md:min-h-96 ${dragging ? 'border-green-700' : 'border-gray-300'}`}>
            <input type="file" accept="image/jpeg,image/png" className="sr-only"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) check(f); e.target.value = '' }} />
            {preview
              ? <img src={preview} alt="The leaf you uploaded" className="max-h-96 max-w-full rounded" />
              : <span className="text-gray-700">Drop a JPG or PNG here</span>}
            <span className="btn">{preview ? 'Choose another photo' : 'Choose a photo'}</span>
          </label>
          <div className="mt-4 flex items-center gap-3 text-gray-700">
            <span>Or try a sample</span>
            {SAMPLES.map((s, i) => (
              <button key={s} type="button" onClick={() => checkSample(s)} aria-label={`Try sample photo ${i + 1}`}
                className="h-14 w-14 overflow-hidden rounded-md">
                <img src={s} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </section>
        <section aria-live="polite" aria-label="Result" className="min-w-0 rounded-lg bg-white p-6 md:min-h-96">
          {busy ? <p className="text-gray-700">Checking the photo…</p>
            : error ? <p className="text-red-700">{error}</p>
            : result ? <ResultCard result={result} garden={saved.garden} place={saved.town} onPlace={(town) => update({ ...saved, town })} />
            : <p className="text-gray-700">Your result will show up here.</p>}
        </section>
      </div>
    </div>
  )
}
