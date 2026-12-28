import type { Metadata } from "next"
import Link from "next/link"
import { FC, ReactNode } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import * as page from "@/components/elements/page.css"
import { PageHeader } from "@/components/elements/page-header"
import { Section } from "@/components/elements/section"
import { formatDate } from "@/lib/format"
import { pageMetadata } from "@/lib/metadata"
import { paths } from "@/lib/routing"
import { OPERATOR } from "@/lib/site"

/** Update together with the text below. */
const REVISED_AT = "2026-12-28"

export const metadata: Metadata = pageMetadata({
  title: "プライバシーポリシー",
  description:
    "levart でのアクセス解析（Google アナリティクス）、広告配信（Google AdSense）、Cookie の利用と、無効にする方法について。",
  path: paths.privacy(),
})

const Ext: FC<{ href: string; children: ReactNode }> = ({ href, children }) => (
  <a href={href} rel="noopener noreferrer">
    {children}
  </a>
)

const Page = () => (
  <div className={page.container}>
    <Breadcrumbs
      items={[{ name: "プライバシーポリシー", path: paths.privacy() }]}
    />
    <PageHeader
      title="プライバシーポリシー"
      lead={`${OPERATOR.name}（以下「当社」）が運営する levart（以下「当サイト」）での、利用者の情報の扱いについて説明します。`}
    />
    <Section id="collected" title="取得する情報">
      <div className={page.stack}>
        <p>
          当サイトには会員登録や入力フォームはなく、氏名やメールアドレスなどの入力を求めることはありません。
        </p>
        <p>
          ページを表示すると、下記の外部サービスに、閲覧したページの
          URL、IPアドレス、ブラウザや端末の情報、Cookie
          などの識別子が送信されます。
        </p>
      </div>
    </Section>
    <Section id="analytics" title="アクセス解析（Google アナリティクス）">
      <div className={page.stack}>
        <p>
          利用状況を把握し、当サイトを改善するために、Google LLC の Google
          アナリティクスを使用しています。Google アナリティクスは Cookie
          を使用して、閲覧したページや利用環境などの情報を収集します。
        </p>
        <p>
          収集された情報の扱いは、
          <Ext href="https://policies.google.com/technologies/partner-sites?hl=ja">
            Google のサービスを使用するサイトやアプリから収集した情報の Google
            による使用
          </Ext>
          をご覧ください。収集を望まない場合は、
          <Ext href="https://tools.google.com/dlpage/gaoptout?hl=ja">
            Google アナリティクス オプトアウト アドオン
          </Ext>
          で無効にできます。
        </p>
      </div>
    </Section>
    <Section id="ads" title="広告配信（Google AdSense）">
      <div className={page.stack}>
        <p>
          当サイトは、第三者配信の広告サービス Google AdSense
          を使用しています。Google などの第三者配信事業者は、Cookie
          を使用して、利用者が当サイトや他のウェブサイトに過去にアクセスした際の情報に基づいて広告を配信します。
        </p>
        <p>
          Google が広告 Cookie
          を使用することにより、当サイトや他のサイトにアクセスした際の情報に基づいて、Google
          とそのパートナーが利用者に適切な広告を表示できるようになります。
        </p>
        <p>
          パーソナライズド広告は、
          <Ext href="https://adssettings.google.com">Google の広告設定</Ext>
          で無効にできます。Google 以外の第三者配信事業者の Cookie
          によるパーソナライズド広告は、
          <Ext href="https://www.aboutads.info/choices/">aboutads.info</Ext>
          （英語）で無効にできます。配信事業者は
          <Ext href="https://support.google.com/dfp_premium/answer/94149">
            Google の案内（第三者配信事業者と広告ネットワーク）
          </Ext>
          で確認できます。
        </p>
      </div>
    </Section>
    <Section id="hosting" title="サイトの配信（GitHub Pages）">
      <p>
        当サイトは GitHub, Inc. の GitHub Pages で配信しています。GitHub
        は、セキュリティのために訪問者のIPアドレスを記録します。詳しくは
        <Ext href="https://docs.github.com/ja/site-policy/privacy-policies/github-general-privacy-statement">
          GitHub のプライバシーに関する声明
        </Ext>
        をご覧ください。
      </p>
    </Section>
    <Section id="cookies" title="Cookie の無効化">
      <p>
        Cookie
        は、ブラウザの設定で拒否・削除できます。無効にしても、当サイトの記事やスポットの情報は閲覧できます。
      </p>
    </Section>
    <Section id="contact" title="お問い合わせ">
      <p>
        このポリシーについてのお問い合わせは、
        <Ext href={OPERATOR.url}>{OPERATOR.name}のサイト</Ext>
        にある「お問い合わせ」フォームからご連絡ください。運営者の情報は
        <Link href={`${paths.about()}#operator`}>運営者情報</Link>
        に掲載しています。
      </p>
    </Section>
    <Section id="changes" title="改定">
      <div className={page.stack}>
        <p>
          使用するサービスや法令の変更に応じて、このポリシーを改定することがあります。改定後の内容は、このページに掲載した時点から適用します。
        </p>
        <p className={page.note}>最終改定日: {formatDate(REVISED_AT)}</p>
      </div>
    </Section>
  </div>
)

export default Page
