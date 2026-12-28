import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { Section } from "@/components/elements/section"
import { pageMetadata } from "@/lib/metadata"
import * as spot from "@/components/sections/spot/spot.css"
import { paths } from "@/lib/routing"
import { OPERATOR } from "@/lib/site"

export const metadata: Metadata = pageMetadata({
  title: "levartについて・編集方針・運営者情報",
  description:
    "国内旅行メディア levart の考え方と、出典の確認、体験談の扱い、実用情報の更新、画像と広告の表示についての編集方針、運営者情報。",
  path: paths.about(),
})

const Page = () => (
  <div className={page.container}>
    <Breadcrumbs items={[{ name: "levartについて", path: paths.about() }]} />
    <PageHeader
      title="levartについて"
      lead="levart は、海外メディアや旅行者の体験、地域の歴史・文化・自然など複数の視点から、日本の場所や旅の価値を捉え直す国内旅行メディアです。名前は「travel」を逆から読んだもので、旅の見方を反転させるという意味を込めています。"
    />
    <Section id="pillars" title="大切にしていること">
      <ul>
        <li>Discover — 世界や地域の視点から、新しい魅力を発見する。</li>
        <li>Reframe — 当たり前だと思っていた日本の価値を捉え直す。</li>
        <li>Explore — 発見を、実際の旅や体験につなげる。</li>
      </ul>
    </Section>
    <Section id="policy" title="情報の確認と区別">
      <div className={page.stack}>
        <p>
          確認できた事実、投稿者や執筆者が述べている体験、編集部の解釈を区別して掲載しています。編集部の解釈は、スポットのページで「編集部の視点」として分けて示しています。
        </p>
        <p>
          営業時間・料金・アクセスなどの実用情報は、公式サイトや自治体などの情報で確認し、確認日を記載しています。確認から時間がたった情報には「要再確認」と表示します。変更される場合があるため、訪問前に公式情報をご確認ください。
        </p>
      </div>
    </Section>
    <Section id="reviews" title="体験談・レビューの扱い">
      <div className={page.stack}>
        <p>
          体験談は原文の意味を変えないように要約し、出典を示しています。投稿の言語から、投稿者の国籍や居住地を推測することはしません。
        </p>
        <p>
          少数の体験談から、人気の順位や一般的な傾向を示すことはありません。掲載の有無や順序も、評価の高さを表すものではありません。
        </p>
        <p>
          参考にした出典は<Link href={paths.reviews()}>参考にしたレビュー</Link>
          、掲載データの件数は
          <Link href={paths.stats()}>掲載データの統計</Link>で確認できます。
        </p>
      </div>
    </Section>
    <Section id="images-ads" title="画像・位置情報・広告">
      <div className={page.stack}>
        <p>
          画像は権利関係を確認したものだけを使用し、撮影者とライセンスを記載しています。
        </p>
        <p>
          スポットの緯度・経度は、
          <a href="https://www.wikidata.org/" rel="noopener noreferrer">
            Wikidata
          </a>
          （CC0）、
          <a
            href="https://www.openstreetmap.org/copyright"
            rel="noopener noreferrer"
          >
            © OpenStreetMap contributors
          </a>
          （ODbL）、
          <a href="https://maps.gsi.go.jp/" rel="noopener noreferrer">
            国土地理院
          </a>
          の情報をもとにしています。集落や渓谷など広がりのある場所は、代表的な地点を示しています。
        </p>
        <p>
          記事に広告・提供・アフィリエイトなどの商業的な関係がある場合は、その記事に明記します。商業的な関係によって、評価や掲載の判断を変えることはありません。
        </p>
      </div>
    </Section>
    <Section id="operator" title="運営者情報">
      <div className={page.stack}>
        <dl className={spot.factList}>
          <dt className={spot.detailTerm}>運営者</dt>
          <dd className={spot.factValue}>
            <a href={OPERATOR.url} rel="noopener noreferrer">
              {OPERATOR.name}（{OPERATOR.nameEn}）
            </a>
          </dd>
          <dt className={spot.detailTerm}>代表者</dt>
          <dd className={spot.factValue}>{OPERATOR.representative}</dd>
          <dt className={spot.detailTerm}>所在地</dt>
          <dd className={spot.factValue}>{OPERATOR.address}</dd>
          <dt className={spot.detailTerm}>お問い合わせ</dt>
          <dd className={spot.factValue}>
            <a href={OPERATOR.url} rel="noopener noreferrer">
              {OPERATOR.name}のサイト
            </a>
            にある「お問い合わせ」フォームからご連絡ください。掲載内容の訂正や情報提供も受け付けています。
          </dd>
        </dl>
        <p>
          アクセス解析や広告での情報の扱いは
          <Link href={paths.privacy()}>プライバシーポリシー</Link>
          をご覧ください。
        </p>
      </div>
    </Section>
  </div>
)

export default Page
