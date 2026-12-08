import type {
  Area,
  Article,
  AspectTag,
  Genre,
  Image,
  ReviewEvidence,
  Route,
  Source,
  Spot,
  SpotFact,
  Theme,
} from "./schema"

export type Dataset = {
  areas: Area[]
  genres: Genre[]
  themes: Theme[]
  aspectTags: AspectTag[]
  spots: Spot[]
  spotFacts: SpotFact[]
  sources: Source[]
  reviewEvidence: ReviewEvidence[]
  images: Image[]
  routes: Route[]
  articles: Article[]
}

export const emptyDataset = (): Dataset => ({
  areas: [],
  genres: [],
  themes: [],
  aspectTags: [],
  spots: [],
  spotFacts: [],
  sources: [],
  reviewEvidence: [],
  images: [],
  routes: [],
  articles: [],
})

export const indexById = <T extends { id: string }>(items: T[]) =>
  new Map(items.map((item) => [item.id, item]))
