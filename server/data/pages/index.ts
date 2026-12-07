// server/data/pages/index.ts
// Mock content store. In M4 this is replaced by a Payload query; the API shape stays the same.
import type { Page } from '#shared/types/site'
import about from './about.json'
import contact from './contact.json'
import home from './home.json'
import payeCalculator from './paye-calculator.json'
import privacy from './privacy.json'
import products from './products.json'
import services from './services.json'
import startAProject from './start-a-project.json'
import taxDeadlines from './tax-deadlines.json'
import terms from './terms.json'

export const pages: Record<string, Page> = Object.fromEntries(
  (
    [home, about, services, products, contact, startAProject, payeCalculator, taxDeadlines, privacy, terms] as Page[]
  ).map((p) => [p.slug, p]),
)
