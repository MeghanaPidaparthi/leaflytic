export type Prediction = { class_id: string; label: string; crop: string; condition: string; healthy: boolean; probability: number }
export type Source = { title: string; url: string }
export type WeatherNote = { likes: 'wet' | 'humid' | 'dry'; temp_c: [number, number] | null; note: string }
export type Advice = { summary: string; steps: string[]; farm: string[]; ground?: string; clean_pots?: boolean; weather?: WeatherNote; sources: Source[] }
export type Companions = { good: { plant: string; why: string }[]; avoid: { plant: string; why: string }[]; myth?: string; sources: Source[] }
export type Result = { abstained: boolean; threshold: number; predictions: Prediction[]; advice: Advice | null; companions: Companions | null }

const BASE = import.meta.env.VITE_API_URL ?? ''
const MAX_SIDE = 1280

/** Phone photos are often over the API's 5 MB limit. The model only needs a small image, so shrink it first. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return file // not readable here; let the API explain what is wrong
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), 'image/jpeg', 0.92))
}

export async function predict(file: File): Promise<Result> {
  const body = new FormData()
  const ready = file.size > 1_000_000 ? await shrink(file) : file
  body.append('file', ready, 'leaf.jpg')
  let res: Response
  try {
    res = await fetch(`${BASE}/predict`, { method: 'POST', body })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  const json = await res.json().catch(() => null)
  if (!res.ok || !json) throw new Error(json?.error ?? 'The server had a problem. Try again in a minute.')
  return json
}
