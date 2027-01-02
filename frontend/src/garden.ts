import type { Advice, Source } from './api'
import type { Place as Town } from './weather'

export type Garden = {
  place: 'balcony' | 'terrace' | 'yard' | 'farm'
  soil: 'pots' | 'ground'
  sun: 'full' | 'some' | 'low'
}

export const PLACES = { balcony: 'Balcony', terrace: 'Terrace or rooftop', yard: 'Home garden', farm: 'Farm' }
export const SOILS = { pots: 'Pots or grow bags', ground: 'In the ground' }
export const SUNS = { full: '6 hours or more', some: '3 to 6 hours', low: 'Less than 3 hours' }

const PENN: Source = { title: 'Container vegetable gardening (Penn State Extension)', url: 'https://extension.psu.edu/container-vegetable-gardening-four-keys-to-success' }
const CLEAN: Source = { title: 'Clean and disinfect tools and containers (University of Minnesota Extension)', url: 'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/how-to-clean-and-disinfect-gardening-tools-and-containers' }
const ROOF: Source = { title: 'Roof gardens (Tamil Nadu Agricultural University)', url: 'https://agritech.tnau.ac.in/horticulture/horti_Landscaping_roofgarden.html' }

/** Steps for this disease in this garden. Without saved answers, show the home tips for both pots and soil. */
export function diseaseSteps(advice: Advice, garden: Garden | null): { steps: string[]; sources: Source[] } {
  if (garden?.place === 'farm') return { steps: advice.farm, sources: advice.sources }
  const steps = [...advice.steps]
  const sources = [...advice.sources]
  if (advice.ground && garden?.soil !== 'pots') steps.push(garden ? advice.ground : `In the ground: ${lower(advice.ground)}`)
  if (advice.clean_pots && garden?.soil !== 'ground') {
    const tip = 'Before you plant again, use fresh potting mix. Wash the pot with soap, then rinse it with one part bleach in nine parts water.'
    steps.push(garden ? tip : `In pots: ${lower(tip)}`)
    sources.push(CLEAN, PENN)
  }
  return { steps, sources }
}

const lower = (s: string) => s[0].toLowerCase() + s.slice(1)

/** General care that depends on the garden, not on the disease. */
export function gardenTips(crop: string, garden: Garden): { tips: string[]; sources: Source[] } {
  const tips: string[] = []
  const sources = new Set<Source>()
  const add = (tip: string, source: Source) => { tips.push(tip); sources.add(source) }
  if (garden.place === 'farm') return { tips, sources: [] }

  const pots = garden.soil === 'pots'
  if ((crop === 'Tomato' || crop === 'Bell pepper') && garden.sun !== 'full')
    add(`${crop} needs at least 6 hours of sun a day, and yours gets less.${pots ? ' Move the pot to your sunniest spot.' : ''}`, PENN)
  if (pots) {
    if (crop === 'Corn' || crop === 'Squash') add(`${crop} is hard to grow in pots. It does better in the ground.`, PENN)
    if (crop === 'Tomato') add('Give each tomato plant its own pot, at least 50 cm wide.', PENN)
    add('Make sure the pot has holes at the bottom. Water until it drains out, and never leave the soil soggy.', PENN)
    add('In hot months, pots usually need water at least once a day.', PENN)
  }
  if (garden.place === 'terrace') add('Terraces trap heat and reflect light, and some plants suffer from it. Watch for scorched leaves on hot days.', ROOF)
  return { tips, sources: [...sources] }
}

const KEY = 'leaflytic-garden'
export type Saved = { garden: Garden | null; town: Town | null }

/** Answers live only in this browser. Anything unreadable or out of date is ignored. */
export function loadSaved(): Saved {
  try {
    const { garden, town } = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return {
      garden: garden && garden.place in PLACES && garden.soil in SOILS && garden.sun in SUNS ? garden : null,
      town: town && Number.isFinite(town.latitude) && Number.isFinite(town.longitude) && typeof town.name === 'string' ? town : null,
    }
  } catch {
    return { garden: null, town: null }
  }
}

export function save(saved: Saved) {
  try {
    if (saved.garden || saved.town) localStorage.setItem(KEY, JSON.stringify(saved))
    else localStorage.removeItem(KEY)
  } catch { /* storage is blocked; the answers still work until the page is closed */ }
}
