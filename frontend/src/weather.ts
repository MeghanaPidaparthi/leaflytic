import type { WeatherNote } from './api'

export type Place = { id: number; name: string; admin1?: string; country?: string; latitude: number; longitude: number }
export type Day = { date: string; min: number; max: number; rainChance: number; rainMm: number; humidity: number }

export const fullName = (p: Place) => [p.name, p.admin1, p.country].filter(Boolean).join(', ')

async function getJson(url: string) {
  let res: Response
  try {
    res = await fetch(url)
  } catch {
    throw new Error('Could not reach the weather service. Check your connection and try again.')
  }
  if (!res.ok) throw new Error('The weather service is not available right now. Try again later.')
  return res.json()
}

export async function findPlaces(name: string): Promise<Place[]> {
  const q = new URLSearchParams({ name, count: '5', language: 'en' })
  return (await getJson(`https://geocoding-api.open-meteo.com/v1/search?${q}`)).results ?? []
}

export async function getForecast({ latitude, longitude }: Place): Promise<Day[]> {
  const q = new URLSearchParams({
    latitude: String(latitude), longitude: String(longitude), timezone: 'auto', forecast_days: '3',
    daily: 'temperature_2m_min,temperature_2m_max,precipitation_probability_max,precipitation_sum',
    hourly: 'relative_humidity_2m',
  })
  const { daily, hourly } = await getJson(`https://api.open-meteo.com/v1/forecast?${q}`)
  return daily.time.map((date: string, i: number) => {
    const humidity: number[] = hourly.relative_humidity_2m.filter((_: number, h: number) => hourly.time[h].startsWith(date))
    return {
      date, min: daily.temperature_2m_min[i], max: daily.temperature_2m_max[i],
      rainChance: daily.precipitation_probability_max[i] ?? 0, rainMm: daily.precipitation_sum[i] ?? 0,
      humidity: humidity.reduce((a, b) => a + b, 0) / (humidity.length || 1),
    }
  })
}

/** Does this day suit the disease? The rain and humidity cut-offs are a simple rule of ours, explained on the Method page. */
export function suitsDisease(day: Day, { likes, temp_c }: WeatherNote): boolean {
  const rainy = day.rainChance >= 50 && day.rainMm >= 1
  if (likes === 'dry') return !rainy && day.max >= 20
  if (temp_c && (day.max < temp_c[0] || day.min > temp_c[1])) return false
  return likes === 'humid' ? day.humidity >= 85 : rainy || day.humidity >= 90
}
