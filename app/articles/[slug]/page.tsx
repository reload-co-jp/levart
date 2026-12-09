import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { JsonLd } from "@/components/elements/json-ld"
import { ArticleDetail } from "@/components/sections/article/article-detail"
import { renderMdx } from "@/lib/mdx"
import { getPublicDataset } from "@/lib/data/production"
import { buildArticleView } from "@/lib/data/views"
import { paths, staticSlugParams } from "@/lib/routing"
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/structured-data"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = async () =>
  staticSlugParams(getPublicDataset().articles.map((a) => a.slug))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const view = buildArticleView(getPublicDataset(), (await params).slug)
  if (!view) return { robots: { index: false } }
  const { article, coverImage } = view
  return {
    title: article.seoTitle ?? article.title,
    description: article.description,
    alternates: { canonical: paths.article(article.slug) },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      url: paths.article(article.slug),
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.updatedAt ?? undefined,
      images: coverImage
        ? [{ url: coverImage.file.path, alt: coverImage.alt }]
        : undefined,
    },
  }
}

const Page = async ({ params }: Props) => {
  const view = buildArticleView(getPublicDataset(), (await params).slug)
  if (!view) notFound()
  return (
    <>
      <JsonLd data={articleJsonLd(view)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "記事", path: paths.articles() },
          { name: view.article.title, path: paths.article(view.article.slug) },
        ])}
      />
      <ArticleDetail view={view} body={await renderMdx(view.article.body)} />
    </>
  )
}

export default Page
