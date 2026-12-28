# 本番データ登録手順

levart の本番データ（`data/` と `content/articles/`）を登録・更新するための手順とフォーマットです。データ構造の定義は [data-model.md](data-model.md)、編集上の判断基準は [editorial-guidelines.md](editorial-guidelines.md)、調査の進め方は [research-plan.md](research-plan.md) を参照してください。

> このドキュメントの例はフォーマットを示すためのもので、実在の場所・出典を表すものではありません。架空のデータを本番データとして登録しないでください。

## 1. 基本ルール

- 本番データの正本はリポジトリ内の JSON / MDX ファイルです。変更はブランチを作成し、プルリクエストでレビューしてから main に取り込みます。
- 登録するのは、元ページ・公式情報を実際に確認したデータだけです。未確認の情報は `reviewStatus: "unreviewed"` で登録するか、登録を保留します。
- 値が不明な項目は `null` にします。空文字や推測値で埋めません。
- キー名・列挙値は camelCase です。日付は `YYYY-MM-DD`（または ISO 8601 の日時）で記録します。
- 登録したデータがステータス上公開対象になると、該当ページ・一覧・サイトマップは自動で生成されます。ページ側の追加作業は不要です。

## 2. ID と slug

| 対象           | ID の例                  | slug                                                           |
| -------------- | ------------------------ | -------------------------------------------------------------- |
| Spot           | `spot-{英字の名前}`      | URL（`/spots/{slug}/`）に使用。ID から接頭辞を除いたものを推奨 |
| Source         | `src-{媒体}-{識別子}`    | なし                                                           |
| ReviewEvidence | `ev-{spot}-{連番}`       | なし                                                           |
| SpotFact       | `fact-{spot}-{factType}` | なし                                                           |
| Image          | `img-{spot}-{連番}`      | なし                                                           |
| Area           | `area-{英字の名前}`      | URL（`/areas/{slug}/`）に使用。全 Area で一意                  |
| Theme / Genre  | `theme-…` / `genre-…`    | URL に使用                                                     |
| Article        | `art-{英字}`             | ファイル名と一致させる                                         |
| Route          | `route-{英字}`           | URL に使用                                                     |

- ID・slug は英小文字・数字・ハイフンのみ。全データを通じて一意です。
- `fx-` で始まる ID はテスト用に予約されており、本番データでは使えません。
- 公開後に slug を変えると URL が変わります。原則として変更しません。

## 3. 登録の順序

参照先が先に存在している必要があるため、次の順序で登録します。

1. **Area**（`data/areas.json`）: Spot の所在地域が未登録なら追加します。親（`parentId`）は最も近い上位地域にします。
2. **Source**（`data/sources.json`）: 根拠にする出典を登録します。体験の投稿だけでなく、背景情報の根拠にする公式・公的資料も Source として登録します。
3. **Image**（`data/images.json` と `public/images/`）: 権利関係を確認した画像のみ登録します。
4. **Spot**（`data/spots.json`）
5. **ReviewEvidence**（`data/review-evidence.json`）
6. **SpotFact**（`data/spot-facts.json`）
7. **Article**（`content/articles/{slug}.mdx`）・**Route**（`data/routes.json`）

## 4. フォーマット

### 4.1 Source

```json
{
  "id": "src-example-post",
  "url": "https://example.com/post/123",
  "canonicalUrl": null,
  "title": "投稿・記事のタイトル",
  "platform": "媒体名",
  "sourceType": "forumPost",
  "language": "en",
  "publishedAt": "2026-01-15",
  "collectedAt": "2026-02-01",
  "checkedAt": "2026-02-01",
  "authorContext": null,
  "authorIdentifierHash": null,
  "usageRightsStatus": "unconfirmed",
  "availability": "available",
  "duplicateGroupId": null,
  "reviewStatus": "approved",
  "notes": "検索語・確認内容などの調査メモ"
}
```

- `language` は原文の言語です。投稿者の国籍・居住地を示すものとして扱いません。
- `authorContext` には、投稿者本人が明示した文脈（例: 投稿内で述べている旅行の目的）のみを書きます。
- 元ページが削除・非公開になったら `availability` を更新します。

### 4.2 Spot

```json
{
  "id": "spot-example",
  "slug": "example",
  "name": "表示名",
  "alternateNames": [],
  "summary": "一覧やメタディスクリプションに使う1〜2文の要約。",
  "overview": "スポットの基本的な概要。\n\n空行で段落を区切る。",
  "editorialPerspective": "日本の読者にとっての新しい見方（編集部の解釈）。",
  "background": {
    "body": "歴史・文化・自然・地域などの背景。",
    "sourceIds": ["src-example-official"]
  },
  "spotType": "facility",
  "genreIds": ["genre-nature-scenery"],
  "themeIds": [],
  "areaId": "area-example",
  "address": null,
  "location": {
    "latitude": 35.0,
    "longitude": 135.0,
    "sourceUrl": "https://www.wikidata.org/wiki/Q0",
    "checkedAt": "2026-02-01"
  },
  "officialUrl": null,
  "coverImageId": null,
  "publicationStatus": "draft",
  "createdAt": "2026-02-01",
  "updatedAt": "2026-02-01"
}
```

- `overview` は公開時に必須です。`editorialPerspective`・`background` は書ける内容がない場合 `null` にします（ページにはセクション自体が表示されません）。
- レビューの内容を `overview` などに転記せず、ReviewEvidence として登録します。
- `location` は地図サービスなどで位置を確認した緯度・経度（WGS84）です。取得元を `sourceUrl`、確認日を `checkedAt` に記録します。広がりのある場所は代表的な地点とし、名称や住所の一致する地点を確認できない場合は推測せず `null` にします。周辺スポットの計算や位置関係図には、座標のある Spot だけが使われます。

### 4.3 ReviewEvidence

```json
{
  "id": "ev-example-1",
  "sourceId": "src-example-post",
  "spotId": "spot-example",
  "firsthandStatus": "firsthand",
  "experienceType": "visit",
  "experienceContext": "投稿内で明示された季節・同行者など",
  "aspectTagIds": ["quietness"],
  "sentiment": "mixed",
  "evidenceSummary": "原文の意味を変えない短い要約。",
  "expectationGap": null,
  "caveats": "不便・注意点など",
  "effortReward": null,
  "spotMatchConfidence": "high",
  "reviewStatus": "approved",
  "checkedAt": "2026-02-01"
}
```

- 判断できない一次体験性は `unclear` にします。`firsthand` に寄せません。
- `aspectTagIds` は `data/aspect-tags.json` の ID です。根拠のないタグは付けません。

### 4.4 SpotFact

```json
{
  "id": "fact-example-openinghours",
  "spotId": "spot-example",
  "factType": "openingHours",
  "value": "9:00〜17:00（入場は16:30まで）",
  "sourceUrl": "https://example.com/official",
  "checkedAt": "2026-02-01",
  "validFrom": null,
  "validUntil": null,
  "needsRecheck": false,
  "reviewStatus": "approved",
  "notes": null
}
```

- 確認元は公式サイト・自治体・運営者などの一次情報を優先します。口コミを確認元にしません。
- 期間が決まっている情報は `validFrom`・`validUntil` を設定します。期限を過ぎると表示されなくなります。
- `validUntil` がない情報は、`checkedAt` から180日を過ぎると「要再確認」と表示されます。変更が想定される場合や公式情報との不整合を見つけた場合は、180日未満でも `needsRecheck: true` にします。
- 1つの Spot につき factType ごとに最新の1件だけを保持します（`other` を除く）。更新時は既存のレコードを書き換えます。

### 4.5 Image

```json
{
  "id": "img-example-1",
  "file": { "storage": "local", "path": "/images/example-1.jpg" },
  "alt": "画像の内容を説明する代替テキスト",
  "width": 1600,
  "height": 1067,
  "spotIds": ["spot-example"],
  "articleIds": [],
  "sourceUrl": "https://example.com/photo",
  "creator": "撮影者名",
  "creditText": "写真: 撮影者名",
  "license": "CC BY 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
  "usageTerms": null,
  "rightsStatus": "cleared",
  "reviewStatus": "approved",
  "checkedAt": "2026-02-01"
}
```

- 画像ファイルは `public/images/` に置き、`file.path` は `/images/` から始めます。外部 URL は使えません。
- ローカルに置いたこと自体は利用許諾を意味しません。利用許諾・ライセンスを確認してから `rightsStatus: "cleared"` にします。
- `width`・`height` は画像ファイルの実寸（ピクセル）です。手で調べる必要はありません。`null` のまま登録し、次のコマンドで画像ファイルから読み取って書き込みます（PNG・JPEG・GIF・WebP に対応。JPEG は EXIF の回転情報を反映した表示上の縦横を記録します）。

```bash
pnpm images:size --write
```

- 引数なしの `pnpm images:size` は確認だけを行い、未設定・不一致・読み取れないファイルがあれば終了コード 1 で終わります。
- 記録した値が実寸と異なる場合、`pnpm validate:data` もエラーにします。画像を差し替えたときは `--write` で更新してください。
- 対応形式以外（AVIF など）は自動で読み取れないため、実寸を手で記入します。
- `alt` は「何が写っているか」を具体的に書きます。

### 4.6 Article

`content/articles/{slug}.mdx` に作成します。Frontmatter の項目は [data-model.md](data-model.md) 4.10 を参照してください。

- `commercialDisclosure` は必ず記述します。商業的関係がないことを確認した場合は `none`、未確認の下書きは `null` です。`null` のままでは公開できません。
- 本文の見出しは `##` から始めます。

## 5. 公開する

1. 次のコマンドで現在の状態と要対応の項目を確認します。データは変更しません。

```bash
pnpm data:status
```

- 状態ごとの件数（実用情報は表示上の状態：current・needsRecheck・unverified・notYetValid・expired）
- 再確認が必要・期限切れの実用情報
- 出典が未承認のため表示されない体験の記述
- Spot の不足項目（概要、承認済みの体験の記述、表示できるカバー画像）
- 参照されている未確認の出典、商業的関係が未記入の記事

2. `pnpm dev` で表示を確認します。開発サーバーはプレビュー表示になり、公開・承認前のデータも表示します（下記「開発環境のプレビュー表示」）。
3. 「編集ガイドライン」の公開前チェックリストを確認します。
4. Source・ReviewEvidence・SpotFact・Image の `reviewStatus` を `approved` にします（確認日 `checkedAt` も記録）。
5. Spot・Article・Route の `publicationStatus` を `published` にします。
6. 次のコマンドで検証します。

```bash
pnpm validate:data
```

```bash
pnpm build
```

- `validate:data` はスキーマ、参照整合性、公開条件に関わるルールを検査します。エラーがあるとビルドも失敗します。警告は公開されない参照などを知らせるもので、内容を確認してください。
- `build` は検証のあと静的書き出しを行い、内部リンク・画像の参照切れを検査します。

7. プルリクエストを作成し、レビュー後に main へマージすると GitHub Pages に公開されます。

### 開発環境のプレビュー表示

`pnpm dev`（`NODE_ENV=development`）では、公開・承認の前の内容も画面で確認できます。`pnpm build` で書き出す本番のサイトとテストには影響しません。

- `draft`・`inReview` の Spot・Article・Route を表示します。`archived` は表示しません。
- `unreviewed` の Source・ReviewEvidence・SpotFact を承認済みとして扱います。`rejected` は表示しません。
- 確認日がない実用情報（本番では非表示の `unverified`）も表示します。
- 画像は権利確認が必要なため、プレビューでも本番と同じ条件で扱います。
- 本番では表示されない内容には「未公開」「未承認」「未確認」「未確認の出典」の印が付き、画面上部に案内が出ます。
- データはキャッシュしないため、JSON を編集したら再読み込みで反映されます。
- 印の横のボタンでデータを書き換えられます。「公開する」は Spot・Route・Article の `publicationStatus` を `published` にします（Article は `publishedAt` が空なら当日を入れます）。「確認済みにする」は Source・ReviewEvidence・SpotFact の `reviewStatus` を `approved`、`checkedAt` を当日にします。検証に通らない変更は元に戻し、理由を表示します。元ページの確認は済ませてから押してください。

## 6. 公開されない主な理由

| 症状                      | 確認すること                                                                        |
| ------------------------- | ----------------------------------------------------------------------------------- |
| Spot ページが生成されない | `publicationStatus` が `published` か                                               |
| 体験の記述が表示されない  | Evidence と参照先 Source の `reviewStatus` が `approved` か                         |
| 画像が表示されない        | `rightsStatus: cleared`・`reviewStatus: approved`・`license`・`creditText` があるか |
| 実用情報が表示されない    | `approved` か、`checkedAt` があるか、期間外ではないか                               |
| 地域・特集ページがない    | 公開中の Spot・Article がその地域（配下を含む）・特集に関連しているか               |
| 背景の資料が表示されない  | `background.sourceIds` の Source が `approved` か                                   |
