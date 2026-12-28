import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { Section } from "@/components/elements/section"
import { GenreLinks } from "@/components/sections/lists/lists"
import { SpotGroups } from "@/components/sections/spot/spot-groups"
import { getPublicDataset } from "@/lib/data/production"
import { genresWithContent } from "@/lib/data/public-dataset"
import { listSpotCards } from "@/lib/data/spot-view"
import { buildGenreView } from "@/lib/data/views"
import { firstSpotImage, genreMetadataText, pageMetadata } from "@/lib/metadata"
import { paths, staticSlugParams } from "@/lib/routing"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = async () =>
  staticSlugParams(genresWithContent(getPublicDataset()).map((g) => g.slug))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const pub = getPublicDataset()
  const view = buildGenreView(pub, (await params).slug)
  if (!view) return { robots: { index: false } }
  return pageMetadata({
    ...genreMetadataText(pub, view.genre, view.spots),
    path: paths.genre(view.genre.slug),
    image: firstSpotImage(pub, view.spots),
  })
}

const Page = async ({ params }: Props) => {
  const pub = getPublicDataset()
  const view = buildGenreView(pub, (await params).slug)
  if (!view) notFound()
  const { genre, spots } = view
  const others = genresWithContent(pub).filter((g) => g.id !== genre.id)
  return (
    <div className={page.container}>
      <Breadcrumbs
        items={[
          { name: "スポット", path: paths.spots() },
          { name: genre.name, path: paths.genre(genre.slug) },
        ]}
      />
      <PageHeader
        title={`${genre.name}のスポット`}
        lead={
          genre.description ??
          `「${genre.name}」に分類したスポット${spots.length}件を、都道府県別に掲載しています。掲載の有無や順序は、人気や評価の高さを示すものではありません。`
        }
      />
      <SpotGroups items={listSpotCards(pub, spots)} />
      {others.length > 0 && (
        <Section id="other-genres" title="ほかのジャンルから探す">
          <GenreLinks genres={others} label="ほかのジャンル" />
        </Section>
      )}
    </div>
  )
}

export default Page
