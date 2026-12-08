# levart データモデル仕様

## 1. 設計方針

データの中心は Spot ではなく、**Spot と Source をつなぐ ReviewEvidence** に置く。レビューや記事を単なる評価点として保存せず、「どの出典の、どの体験文脈から、どの Spot に関する、どのような根拠を抽出したか」を追跡できるようにする。

- 出典（Source）と、出典から抽出した根拠（ReviewEvidence）を分離する。
- Spot の基本情報と、体験価値の評価を分離する。
- 事実・投稿者の主張・編集部の解釈を分離する。
- 取得日時と確認日時を保持し、情報の鮮度を判断できるようにする。
- 最初から過度に正規化・複雑化せず、既存スタックに適合させる。

## 2. エンティティ

### 2.1 Spot

紹介対象となる場所・施設・地域・体験。

| 属性 | 意味 |
|---|---|
| id | 一意なID |
| slug | URL用識別子 |
| name | 表示名 |
| alternate_names | 別名・表記揺れ |
| summary | 簡潔な概要 |
| description | 編集部による説明 |
| spot_type | 施設、自然地形、地域、体験など |
| genres | 自然、歴史、食、建築など |
| address | 住所 |
| latitude / longitude | 座標 |
| area_id | 所属地域 |
| official_url | 公式URL |
| status | draft / reviewing / published / archived |
| created_at / updated_at | 作成・更新日時 |

料金・営業時間・アクセス等を詳細に管理する場合は、値だけでなく確認元URL・確認日・適用期間も保持する。情報が変動するため、Spot の固定属性に無期限で埋め込まない設計を検討する。

### 2.2 Source

レビュー、投稿、記事、動画などの出典ドキュメント単位。

| 属性 | 意味 |
|---|---|
| id | 一意なID |
| url | 出典URL |
| canonical_url | 正規化URL |
| title | タイトル |
| platform | Reddit、Tripadvisor、媒体名など |
| source_type | review / forum_post / article / video / official / other |
| language | 原文の言語 |
| published_at | 公開日時（不明なら null） |
| collected_at | 取得・発見日時 |
| checked_at | 最終確認日時 |
| author_context | 投稿者が明示した文脈。推測で補完しない |
| author_identifier_hash | 必要性・規約・プライバシーを確認した場合のみ利用 |
| usage_rights_status | 利用条件の確認状態 |
| duplicate_group_id | 重複・転載候補をまとめる識別子 |
| editorial_status | unreviewed / checked / rejected |
| notes | 調査メモ |

原文全文を標準保存しない。原文保存が必要な場合は、利用規約・著作権・個人情報・保存期間を確認する。

### 2.3 ReviewEvidence

Source から抽出した、Spot に関する具体的な体験・評価の根拠。1つの Source から複数の Evidence が生まれる場合がある。

| 属性 | 意味 |
|---|---|
| id | 一意なID |
| source_id | Source への参照 |
| spot_id | Spot への参照 |
| firsthand_status | firsthand / secondhand / unclear |
| experience_type | visit / stay / dining / transit / event / other |
| experience_context | 季節、同行者、訪問目的など。明示情報のみ |
| aspect_tags | 体験価値タグ。複数可 |
| sentiment | positive / mixed / negative / neutral / unclear |
| evidence_summary | 根拠の要約。原文の長い転載は避ける |
| expectation_gap | 期待と実際の差に関する内容 |
| caveats | 不便・注意点・否定的な体験 |
| effort_reward | アクセスや準備の負担と満足感の関係 |
| spot_match_confidence | high / medium / low |
| editorial_status | unreviewed / checked / accepted / rejected |
| checked_at | 根拠を確認した日時 |

Evidence は「投稿者がそう述べている」という記録であり、内容が客観的事実であることを保証しない。

### 2.4 Area

地域階層を管理する。都道府県、市区町村、広域エリア等を表現できるようにする。

| 属性 | 意味 |
|---|---|
| id | 一意なID |
| name | 地域名 |
| slug | URL用識別子 |
| area_type | prefecture / municipality / region / other |
| parent_id | 親 Area |
| description | 地域紹介 |

### 2.5 Theme

Spot のジャンルではなく、体験価値・発見の切り口を管理する。

| 属性 | 意味 |
|---|---|
| id | 一意なID |
| name | テーマ名 |
| slug | URL用識別子 |
| description | テーマの説明 |

### 2.6 Article

編集部が制作する記事。記事と Spot、Source の関係を持てるようにする。

最低限の属性:
- id / slug / title / description / body
- status / published_at / updated_at
- author / editor（必要に応じて）
- SEO title / meta description（必要に応じて）

Article と Spot は多対多を想定する。記事内でどの役割で紹介しているか（主役、関連、周辺等）を関連テーブルに持たせてもよい。

### 2.7 Route

複数 Spot を順序付きで結ぶルート。Spot と Route の中間に順序、移動手段、所要時間、区間メモを持たせる。

## 3. 関連

- Area 1 — N Spot
- Area N — 1 Area（親子階層）
- Spot N — N Theme
- Source 1 — N ReviewEvidence
- Spot 1 — N ReviewEvidence
- Article N — N Spot
- Article N — N Source（必要に応じて）
- Route N — N Spot（順序属性付き）

## 4. 体験価値タグ

初期候補:
- `quietness` — 静けさ、混雑の少なさ
- `immersion` — 非日常感、没入感、異世界感
- `serendipity` — 偶然の発見、寄り道の楽しさ
- `walkability` — 歩いて巡る楽しさ、回遊性
- `nature_connection` — 自然との一体感、自然との近さ
- `history_myth` — 歴史、伝承、神話、物語との接点
- `local_life` — 地域の日常、暮らしとの接点
- `hospitality` — 人の対応、もてなし
- `stay_quality` — 宿泊・滞在の質
- `effort_reward` — 到達の手間と体験価値の釣り合い
- `commercialization_gap` — 商業化・観光地化に対する期待とのギャップ
- `digital_detox` — デジタルから離れられる環境

タグは複数付与可能。ただし、Evidence に根拠がないタグを付けない。タグの意味と付与基準は運用しながら改訂し、既存データへの影響を確認する。

## 5. 件数・集計の定義

最低でも以下を混同しない。
- **Source count** — 登録された出典数
- **Author count** — 識別可能な場合の投稿者数。識別できない場合は算出しない
- **Evidence count** — 抽出した根拠の数

同一投稿の転載、クロスポスト、同一体験の再掲を独立した複数レビューとして数えない。重複の疑いがある場合は duplicate_group_id 等で関連付け、集計からの扱いを明示する。

## 6. 集計・スコアリングの制約

- 少数サンプルでは平均点、割合、ランキングを表示しない。
- 言語・プラットフォーム・投稿者属性の偏りを確認する。
- ネガティブな根拠を除外してポジティブな傾向だけを作らない。
- 集計を表示する場合、対象期間、Source 数、Evidence 数、重複処理、抽出方法を説明する。
- 根拠が不透明な単一スコアを初期実装しない。

## 7. 実装上の注意

この文書は概念モデルであり、特定ORMのスキーマを規定しない。実装時は既存DB・ORM・命名規則・マイグレーション運用を確認する。nullable の扱い、削除ポリシー、ユニーク制約、インデックス、履歴管理は実装前に決める。
