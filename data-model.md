# levart データモデル仕様

## 1. 設計方針

データの中心は Spot ではなく、**Spot と Source をつなぐ ReviewEvidence** に置く。レビューや記事を単なる評価点として保存せず、「どの出典の、どの体験文脈から、どの Spot に関する、どのような根拠を抽出したか」を追跡できるようにする。

- 出典（Source）と、出典から抽出した根拠（ReviewEvidence）を分離する。
- Spot の基本情報と、体験価値の評価を分離する。
- Spot の基本情報と、営業時間・料金などの変動情報（SpotFact）を分離する。
- 事実・投稿者の主張・編集部の解釈を分離する。
- 取得日時と確認日時を保持し、情報の鮮度を判断できるようにする。
- 最初から過度に正規化・複雑化せず、既存スタックに適合させる。

## 2. 保存形式と命名規則

- リポジトリ内の JSON ファイルを正本とする。エンティティごとにファイルを分け、関連は ID 参照で表す。
- 記事（Article）は MDX ファイルとし、メタデータを Frontmatter（YAML）に記述する。本文と構造化データを混在させない。
- JSON のキー名、Frontmatter のキー名、TypeScript のプロパティ名、列挙値はすべて **camelCase** に統一する。
- ID は文字列で、全エンティティを通じて一意とする。ID はエンティティ種別の接頭辞を付けた英小文字・数字・ハイフンで構成する（例: `spot-xxx`、`src-xxx`）。
- 日付は ISO 8601 形式の文字列（`YYYY-MM-DD` または日時）とする。
- 値が不明・未設定の項目は `null` とし、空文字や推測値で埋めない。
- 配列で表している多対多の関連（`genreIds`、`themeIds`、`spotRefs` など）は、DB 移行時に中間テーブルへ変換できる形にしておく。

```
data/
  areas.json            Area（マスター）
  genres.json           Genre（マスター）
  themes.json           Theme（マスター）
  aspect-tags.json      AspectTag（体験価値タグのマスター）
  spots.json            Spot
  spot-facts.json       SpotFact（変動情報）
  sources.json          Source
  review-evidence.json  ReviewEvidence
  images.json           Image
  routes.json           Route
content/articles/*.mdx  Article（Frontmatter + 本文）
public/images/          権利確認済みの画像ファイル
fixtures/               テスト専用の架空データ（本番では読み込まない）
```

データはビルド時（`pnpm build`）と `pnpm validate:data` でスキーマ・参照整合性・業務ルールを検証し、エラーがあればビルドを失敗させる。

### 2.1 本番データとテストデータ

- 検証済みの本番データがない段階では、`data/` のコンテンツ系ファイルは空配列から開始する。
- テスト用データは `fixtures/` に分離し、ID は `fx-` で始め、名称に「【架空】」を付ける。
- `data/` に `fx-` で始まる ID が含まれる場合はバリデーションエラーとする。アプリケーションコードは `fixtures/` を参照しない。
- 本番データが空でもビルドは成功し、ページは空状態を表示する。架空の Spot やレビューで内容を補わない。

## 3. ステータス

公開状態と、編集・検証状態を別の属性として管理する。

### 3.1 publicationStatus（公開状態）

対象: Spot / Article / Route

| 値          | 意味               |
| ----------- | ------------------ |
| `draft`     | 下書き             |
| `inReview`  | 公開前の編集確認中 |
| `published` | 公開               |
| `archived`  | 公開終了           |

### 3.2 reviewStatus（編集・検証状態）

対象: Source / ReviewEvidence / SpotFact / Image

| 値           | 意味                                                           |
| ------------ | -------------------------------------------------------------- |
| `unreviewed` | 未確認                                                         |
| `approved`   | 編集部が確認し、公開コンテンツの根拠・素材として利用を承認した |
| `rejected`   | 確認の結果、利用しない                                         |

旧仕様の Source `checked`、ReviewEvidence `checked` / `accepted` は `approved` に統合した。

### 3.3 公開条件

公開条件はアプリケーション内の一箇所（`lib/data/visibility.ts`）に集約し、ページごとに異なる判定を実装しない。

| 対象                          | 公開・利用の条件                                                                                                |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Spot                          | `publicationStatus` が `published`                                                                              |
| Source                        | `reviewStatus` が `approved`（公開コンテンツの根拠として利用できる）                                            |
| ReviewEvidence                | `reviewStatus` が `approved`、参照先 Source が利用可能、参照先 Spot が公開                                      |
| Image                         | `reviewStatus` が `approved`、`rightsStatus` が `cleared`、ライセンスとクレジットが記録されている、ローカル配置 |
| Article                       | `publicationStatus` が `published`                                                                              |
| Route                         | `publicationStatus` が `published`、かつ全ての立ち寄り Spot が公開                                              |
| SpotFact                      | 4.4 の判定で「有効」の場合のみ、現在の情報として表示する                                                        |
| Area / Theme / Genre のページ | 公開中の Spot または Article が関連する場合のみ生成する                                                         |

`unreviewed`・`rejected`・`draft`・`inReview`・`archived` のデータは公開しない。

## 4. エンティティ

### 4.1 Area

地域階層を管理する。親子関係を持つ入れ子構造で、深さは固定しない（例: 日本 → 東京都 → 台東区 → 浅草）。

| 属性        | 意味                                                                        |
| ----------- | --------------------------------------------------------------------------- |
| id          | 一意なID                                                                    |
| slug        | URL用識別子（`/areas/{slug}/`）。全 Area で一意                             |
| name        | 地域名                                                                      |
| areaType    | `country` / `prefecture` / `municipality` / `locality` / `region` / `other` |
| parentId    | 親 Area の ID。最上位は `null`                                              |
| description | 地域紹介。未記述は `null`                                                   |
| sortOrder   | 表示順                                                                      |

- 都道府県も Area の一種として扱い、都道府県専用のページ種別は設けない。
- `locality` は市区町村より細かい地区・町（例: 浅草）、`region` は複数の都道府県・市町村にまたがる広域（例: 瀬戸内）を表す。
- 親子関係の循環は禁止する。
- Spot は原則として最も具体的な該当 Area を参照する。地域ページでは、配下の子孫 Area に属する Spot も集計対象に含める。

### 4.2 Genre

Spot の場所・対象のジャンル。固定の列挙値ではなくマスターデータとして管理し、追加・変更できる。

| 属性                           | 意味                                           |
| ------------------------------ | ---------------------------------------------- |
| id / slug / name / description | 識別子・名称・説明                             |
| sortOrder                      | 表示順                                         |
| isActive                       | 有効状態。無効化したジャンルを新たに参照しない |

初期マスター: 自然・景観 / 歴史・文化・民俗 / 食・酒・地域産品 / 建築・アート・デザイン / 温泉・宿泊・滞在 / 体験・アクティビティ / 街・地域・交通

### 4.3 Spot

紹介対象となる場所・施設・地域・体験。

| 属性                  | 意味                                                               |
| --------------------- | ------------------------------------------------------------------ |
| id                    | 一意なID                                                           |
| slug                  | URL用識別子                                                        |
| name                  | 表示名                                                             |
| alternateNames        | 別名・表記揺れ                                                     |
| summary               | 一覧・メタディスクリプション用の1〜2文の要約                       |
| overview              | スポットの基本的な概要（編集部の記述）。公開時は必須               |
| editorialPerspective  | 日本の読者にとっての新しい見方・再発見のポイント（編集部の解釈）   |
| background            | 歴史・文化・自然・地域などの背景情報。`{ body, sourceIds }`        |
| spotType              | `facility` / `naturalFeature` / `area` / `experience` / `other`    |
| genreIds              | Genre への参照（複数可）                                           |
| themeIds              | Theme への参照（複数可）                                           |
| areaId                | 所属 Area（最も具体的なもの）                                      |
| address               | 住所                                                               |
| location              | `{ latitude, longitude, sourceUrl?, checkedAt? }`。未確認は `null` |
| officialUrl           | 公式URL                                                            |
| coverImageId          | 代表画像（Image への参照）                                         |
| publicationStatus     | 公開状態                                                           |
| createdAt / updatedAt | 作成・更新日時                                                     |

#### Spot の編集情報

`overview`・`editorialPerspective`・`background` は編集部による記述であり、旅行者のレビュー（ReviewEvidence）や確認済みの事実（SpotFact）とは別に管理・表示する。

| 項目                   | 情報の区分（編集ガイドライン 2章）     | 書き方                                                           |
| ---------------------- | -------------------------------------- | ---------------------------------------------------------------- |
| `overview`             | 確認済み事実を中心とした編集部の説明   | 場所が何であるかを簡潔に。レビュー由来の評価を書かない           |
| `editorialPerspective` | 編集部の解釈                           | 「〜という見方もできる」のように解釈であることが伝わる表現にする |
| `background`           | 確認済み事実（出典つき）と編集部の解釈 | 根拠とした資料を `sourceIds` で Source に紐付ける                |

- 本文はプレーンテキストで、空行で段落を区切る。マークアップは解釈しない。
- `background.sourceIds` には、公式・公的資料や記事などの Source を指定する。`approved` の Source のみ表示される。
- 体験の記述は ReviewEvidence、実用情報は SpotFact、詳しい読み物は Article として管理し、これらの項目に転記しない。
- `location` は地図ライブラリに依存しない緯度・経度（WGS84）として保持する。`sourceUrl`・`checkedAt` に取得元と確認日を記録する。取得元が OpenStreetMap の場合は「© OpenStreetMap contributors」の表示が必要（ODbL）。

### 4.4 SpotFact（変動情報）

営業時間、料金、休業日、アクセス方法など、変わりうる実用情報。Spot の基本情報と区別して管理する。

| 属性                   | 意味                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| id                     | 一意なID                                                                                         |
| spotId                 | Spot への参照                                                                                    |
| factType               | `openingHours` / `closedDays` / `fee` / `access` / `reservation` / `seasonalOperation` / `other` |
| value                  | 情報の内容（表示用テキスト）                                                                     |
| sourceUrl              | 確認元URL（公式サイト・自治体・運営者等を優先）                                                  |
| checkedAt              | 最終確認日。未確認は `null`                                                                      |
| validFrom / validUntil | 適用開始日・終了日。不明は `null`                                                                |
| needsRecheck           | 変更が想定される、または公式情報との不整合が確認された場合に `true`                              |
| reviewStatus           | 編集・検証状態                                                                                   |
| notes                  | 調査メモ                                                                                         |

- 初期段階では Spot × factType ごとに最新の1件のみを保持する（`other` を除き重複不可）。履歴管理は必要になった段階で別テーブルとして追加する。
- 口コミを SpotFact の確認元にしない。

表示判定（`lib/data/spot-fact.ts`）:

| 状態           | 条件                                                                                                   | 表示                                           |
| -------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `unverified`   | `reviewStatus` が `approved` でない、または `checkedAt` が `null`                                      | 未確認として扱い、値を確定情報として表示しない |
| `notYetValid`  | `validFrom` が未来                                                                                     | 現在の情報として表示しない                     |
| `expired`      | `validUntil` が過去                                                                                    | 現在の情報として表示しない                     |
| `needsRecheck` | `needsRecheck` が `true`、または `validUntil` が未設定で `checkedAt` から一定日数（初期値180日）を経過 | 「要再確認」と明示し、断定的に表示しない       |
| `current`      | 上記以外                                                                                               | 確認日とともに表示する                         |

再確認までの日数は定数 `FACT_RECHECK_AFTER_DAYS`（`lib/data/policy.ts`）として一元管理する。

### 4.5 Source

レビュー、投稿、記事、動画などの出典ドキュメント単位。

| 属性                 | 意味                                                                          |
| -------------------- | ----------------------------------------------------------------------------- |
| id                   | 一意なID                                                                      |
| url                  | 出典URL                                                                       |
| canonicalUrl         | 正規化URL                                                                     |
| title                | タイトル                                                                      |
| platform             | Reddit、Tripadvisor、媒体名など                                               |
| sourceType           | `review` / `forumPost` / `article` / `video` / `official` / `other`           |
| language             | 原文の言語（BCP 47。例: `en`、`ja`）。投稿者の属性を示すものではない          |
| publishedAt          | 公開日時（不明なら `null`）                                                   |
| collectedAt          | 取得・発見日時                                                                |
| checkedAt            | 最終確認日時                                                                  |
| authorContext        | 投稿者が明示した文脈。推測で補完しない                                        |
| authorIdentifierHash | 必要性・規約・プライバシーを確認した場合のみ利用                              |
| usageRightsStatus    | 利用条件の確認状態: `unconfirmed` / `permitted` / `restricted` / `prohibited` |
| availability         | 出典の公開状態: `available` / `removed` / `private` / `unknown`               |
| duplicateGroupId     | 重複・転載候補をまとめる識別子                                                |
| reviewStatus         | 編集・検証状態                                                                |
| notes                | 調査メモ                                                                      |

原文全文を標準保存しない。原文保存が必要な場合は、利用規約・著作権・個人情報・保存期間を確認する。

### 4.6 ReviewEvidence

Source から抽出した、Spot に関する具体的な体験・評価の根拠。1つの Source から複数の Evidence が生まれる場合がある。

| 属性                | 意味                                                        |
| ------------------- | ----------------------------------------------------------- |
| id                  | 一意なID                                                    |
| sourceId            | Source への参照                                             |
| spotId              | Spot への参照                                               |
| firsthandStatus     | `firsthand` / `secondhand` / `unclear`                      |
| experienceType      | `visit` / `stay` / `dining` / `transit` / `event` / `other` |
| experienceContext   | 季節、同行者、訪問目的など。明示情報のみ                    |
| aspectTagIds        | 体験価値タグ（AspectTag への参照）。複数可                  |
| sentiment           | `positive` / `mixed` / `negative` / `neutral` / `unclear`   |
| evidenceSummary     | 根拠の要約。原文の長い転載は避ける                          |
| expectationGap      | 期待と実際の差に関する内容                                  |
| caveats             | 不便・注意点・否定的な体験                                  |
| effortReward        | アクセスや準備の負担と満足感の関係                          |
| spotMatchConfidence | `high` / `medium` / `low`                                   |
| reviewStatus        | 編集・検証状態                                              |
| checkedAt           | 根拠を確認した日時。`approved` の場合は必須                 |

Evidence は「投稿者がそう述べている」という記録であり、内容が客観的事実であることを保証しない。

### 4.7 AspectTag（体験価値タグ）

レビューや体験の内容から抽出する体験価値。ReviewEvidence に付与する。Theme とは別の概念であり、相互に代用しない。仕様に定義したタグを初期マスターとし、追加できる構造にする。

| 属性                 | 意味                      |
| -------------------- | ------------------------- |
| id                   | タグID（例: `quietness`） |
| name / description   | 名称・付与基準            |
| sortOrder / isActive | 表示順・有効状態          |

### 4.8 Theme

編集部が設定する特集・編集上の切り口。Spot・Article・Route に関連付ける。体験価値タグ（AspectTag）とは別に管理し、レビューの内容から自動的に付与しない。

| 属性                           | 意味               |
| ------------------------------ | ------------------ |
| id / slug / name / description | 識別子・名称・説明 |
| sortOrder / isActive           | 表示順・有効状態   |

Theme マスターは空で開始する。追加例:「日本の原風景を訪ねる」「建築から地域を知る」「知られざる温泉地を巡る」（いずれも初期データとしては登録しない）。

### 4.9 Image

画像を独立したデータとして管理する。

| 属性                 | 意味                                                                          |
| -------------------- | ----------------------------------------------------------------------------- |
| id                   | 画像ID                                                                        |
| file                 | 画像の格納先。初期は `{ storage: "local", path: "/images/..." }` のみ         |
| alt                  | 代替テキスト                                                                  |
| width / height       | 画像の幅・高さ（ピクセル）。表示時の領域確保に使用。両方指定するか両方 `null` |
| spotIds / articleIds | 関連する Spot / Article                                                       |
| sourceUrl            | 取得元・出典URL                                                               |
| creator              | 撮影者・著作者                                                                |
| creditText           | クレジット表記                                                                |
| license              | ライセンス・利用許諾の種別（例: `CC BY 4.0`、個別許諾）                       |
| licenseUrl           | ライセンス・許諾内容のURL                                                     |
| usageTerms           | 利用条件                                                                      |
| rightsStatus         | 権利確認状態: `unconfirmed` / `cleared` / `denied`                            |
| reviewStatus         | 編集・検証状態                                                                |
| checkedAt            | 確認日                                                                        |

- `width`・`height` は画像ファイルの実寸（ピクセル）を記録する。表示時はこの縦横比で領域を確保し、読み込み時のレイアウトのずれ（CLS）を防ぐ。未設定の場合は 3:2 の領域を確保して表示する。値は `pnpm images:size --write` で画像ファイルから記入できる。
- `alt` には画像の内容を説明する代替テキストを記述する（`approved` では必須）。クレジットや「画像」などの語だけにしない。
- 初期実装では `public/images/` 配下に配置した画像のみを許可する。外部URLからの画像表示・ホットリンクは行わない。
- ローカルに配置したこと自体は利用許諾を意味しない。権利関係が確認できない画像（`rightsStatus` が `cleared` 以外）は公開しない。
- `file` は格納方式（`storage`）で区別する構造とし、将来の画像ストレージ変更時に種別を追加できるようにする。

### 4.10 Article

編集部が制作する記事。`content/articles/{slug}.mdx` に、Frontmatter と Markdown 本文で記述する。本文中の独自コンポーネントは必要最小限とする。

Frontmatter の属性:

| 属性                           | 意味                                                        |
| ------------------------------ | ----------------------------------------------------------- |
| id                             | 一意なID                                                    |
| slug                           | URL用識別子。ファイル名と一致させる                         |
| title / description            | タイトル・概要（メタディスクリプションにも使用）            |
| seoTitle                       | 検索結果用タイトル（任意）                                  |
| publicationStatus              | 公開状態                                                    |
| publishedAt / updatedAt        | 公開日・更新日                                              |
| author / editor                | 執筆者・編集者（任意）                                      |
| spotRefs                       | `[{ spotId, role }]`。role は `main` / `related` / `nearby` |
| themeIds / areaIds / sourceIds | Theme / Area / Source への参照                              |
| coverImageId                   | 代表画像                                                    |
| commercialDisclosure           | 商業的関係（下記）                                          |
| commercialPartner              | 広告主・提供元・アフィリエイト先など（任意）                |

`commercialDisclosure`:

| 値              | 意味                         |
| --------------- | ---------------------------- |
| `null`          | 未設定（確認していない）     |
| `none`          | 確認済みで、商業的関係はない |
| `advertisement` | 広告                         |
| `sponsored`     | 提供・タイアップ             |
| `affiliate`     | アフィリエイトリンクを含む   |

未設定（`null`）と「該当なし」（`none`）を区別する。`published` の記事は `null` を許容しない。`commercialDisclosure` は Frontmatter に必ず記述する（書き忘れは読み込みエラー）。

記事ファイルの例:

```mdx
---
id: art-example
slug: art-example
title: 記事タイトル
description: 記事の概要（メタディスクリプションにも使用）
publicationStatus: draft
publishedAt: null
updatedAt: null
spotRefs:
  - spotId: spot-example
    role: main
themeIds: []
areaIds: []
sourceIds: []
coverImageId: null
commercialDisclosure: null
---

## 見出し

本文は Markdown で記述する。
```

- 本文の見出しは `##` から始める（`#` はタイトル用のため使用不可。バリデーションでエラーになる）。
- 本文で使える独自コンポーネントは現在なし。必要になった場合のみ `lib/mdx.tsx` に追加する。
- Spot への言及は通常のリンク（`/spots/{slug}/`）で記述する。リンク切れはビルド後の検査で検出される。

### 4.11 Route

複数 Spot を順序付きで結ぶルート。

| 属性                            | 意味                                                                |
| ------------------------------- | ------------------------------------------------------------------- |
| id / slug / title / description | 識別子・名称・説明                                                  |
| areaIds / themeIds              | Area / Theme への参照                                               |
| publicationStatus               | 公開状態                                                            |
| stops                           | `[{ spotId, order, transportToNext, durationMinutesToNext, note }]` |

## 5. 関連

- Area 1 — N Spot
- Area N — 1 Area（親子階層）
- Spot N — N Genre
- Spot N — N Theme
- Spot 1 — N SpotFact
- Source 1 — N ReviewEvidence
- Spot 1 — N ReviewEvidence
- ReviewEvidence N — N AspectTag
- Article N — N Spot（役割属性付き）
- Article N — N Theme / Area / Source
- Image N — N Spot / Article
- Route N — N Spot（順序属性付き）
- Route N — N Theme / Area

## 6. 体験価値タグ（初期マスター）

- `quietness` — 静けさ、混雑の少なさ
- `immersion` — 非日常感、没入感、異世界感
- `serendipity` — 偶然の発見、寄り道の楽しさ
- `walkability` — 歩いて巡る楽しさ、回遊性
- `natureConnection` — 自然との一体感、自然との近さ
- `historyMyth` — 歴史、伝承、神話、物語との接点
- `localLife` — 地域の日常、暮らしとの接点
- `hospitality` — 人の対応、もてなし
- `stayQuality` — 宿泊・滞在の質
- `effortReward` — 到達の手間と体験価値の釣り合い
- `commercializationGap` — 商業化・観光地化に対する期待とのギャップ
- `digitalDetox` — デジタルから離れられる環境

タグは複数付与可能。ただし、Evidence に根拠がないタグを付けない。タグの意味と付与基準は運用しながら改訂し、既存データへの影響を確認する。

## 7. 件数・集計の定義

最低でも以下を混同しない。

- **Source count** — 登録された出典数
- **Author count** — 識別可能な場合の投稿者数。識別できない場合は算出しない
- **Evidence count** — 抽出した根拠の数

同一投稿の転載、クロスポスト、同一体験の再掲を独立した複数レビューとして数えない。重複の疑いがある場合は `duplicateGroupId` 等で関連付け、集計からの扱いを明示する。

## 8. 集計・スコアリングの制約

- 少数サンプルでは平均点、割合、ランキングを表示しない。
- 言語・プラットフォーム・投稿者属性の偏りを確認する。
- ネガティブな根拠を除外してポジティブな傾向だけを作らない。
- 集計を表示する場合、対象期間、Source 数、Evidence 数、重複処理、抽出方法を説明する。
- 根拠が不透明な単一スコアを初期実装しない。

## 9. バリデーション

スキーマ（型・必須項目・列挙値）に加え、以下を検証する。エラーはビルドを失敗させ、警告は表示のみとする。

エラー:

- ID の重複、slug の重複（エンティティ種別ごと）
- 存在しない ID への参照
- Area の親子関係の循環
- 無効化された Genre / Theme / AspectTag への新たな参照（公開中データ）
- `approved` の ReviewEvidence / Source / SpotFact に `checkedAt` がない
- `approved` の SpotFact に `sourceUrl` がない
- `cleared` の Image に `license` または `creditText` がない
- Image の `file.path` が `/images/` 配下でない
- Image の `width` と `height` の一方だけが指定されている
- Image の `width`・`height` が画像ファイルの実寸と異なる（`pnpm validate:data` で読み取れる形式の場合）
- `approved` の Image の `alt` が空
- 公開する Spot に `overview` がない
- Spot の `background.sourceIds` が存在しない Source を参照している
- 同一 Spot に同じ factType の SpotFact が複数ある（`other` を除く）
- `published` の Article の `commercialDisclosure` が `null`
- Article の slug とファイル名の不一致
- Article 本文での h1（`#`）の使用
- Route の stops の order の重複
- 本番データ（`data/`）に `fx-` で始まる ID がある

警告:

- `firsthand` の Evidence の参照先 Source が `approved` でない
- 公開中の Spot・Article から、非公開の Spot や利用できない Source を参照している
- 権利確認済み（`cleared`）の Image に `width`・`height` がない
- 公開する Spot の背景の出典が `approved` でない

## 10. 将来の拡張

以下は初期実装の対象外とするが、追加を妨げない構造にする。

- 調査ログ（research-plan.md の調査ログ項目）のエンティティ化
- CMS・編集レビュー画面
- データの変更履歴管理（SpotFact の履歴を含む）
- 外部画像ストレージ
