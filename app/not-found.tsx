import type { Metadata } from "next"
import Link from "next/link"
import * as page from "@/components/elements/page.css"
import { paths } from "@/lib/routing"

export const metadata: Metadata = {
  title: "ページが見つかりません",
  robots: { index: false },
}

const NotFound = () => (
  <div className={`${page.container} ${page.pagePad}`}>
    <h1>ページが見つかりません</h1>
    <p className={page.note}>
      お探しのページは、移動または公開を終了した可能性があります。
    </p>
    <p>
      <Link href={paths.home()}>トップページへ</Link>
    </p>
  </div>
)

export default NotFound
