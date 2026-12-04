# sasaki.dev（Portfolio-v2）設計書

> **このドキュメントの位置づけ**
> sasaki.dev の技術構成・デザイン原則・運用ルールの正。
> 本サイトに手を入れるセッションは必ずこれを読んでから着手し、
> 方針を変える場合はまずこのドキュメントを更新すること。
> コンテンツ基盤の将来像は [portfolio-cms/docs/DESIGN.md](../../portfolio-cms/docs/DESIGN.md) を参照。

最終更新: 2026-12-04

---

## 1. サイトの目的と構成

佐々木雄司の公式ポートフォリオ。研究者・エンジニア・経営者としての
プロフィール/作品/出版/連絡先を、日英2言語で提供する。

| ルート | 内容 | 主なデータソース（モデル） |
|---|---|---|
| `/` | 紹介（縦組のヒーロー〔氏名・ステートメント・写真〕・目次・プロフィール・経歴・職歴） | profile, statement, topimage, history, career, activity |
| `/works` | 作品（プロジェクト一覧） | work（paper / history を参照） |
| `/publications` | 出版（論文・特許・講演・寄稿・メディア掲載） | paper, patent, lecture, publish, media |
| `/contact` | 連絡先（メール・SNS。§3.7） | ページ内ハードコード |

## 2. 技術構成

- **Nuxt 4**（SSR有効）+ TypeScript、**Node.js 24 LTS**（`.nvmrc` / `package.json` の `engines`）。
  2026-12 に Nuxt 3.0.0-rc.3 / Node 22 から移行（移行時の注意は §7）
- ディレクトリは Nuxt 3 互換の旧構成（ルート直下に `pages/` `components/` 等）のまま。
  Nuxt 4 は `app/` が無ければこの構成を自動判別する。`app/` へ移す場合は一括で行うこと
- **Tailwind CSS 3.4**（@nuxtjs/tailwindcss 6）。カラーパレットはデフォルトを**完全上書き**。
  エントリ CSS は `nuxt.config.ts` の `tailwindcss.cssPath` で `assets/styles/main.css` を指定
  （指定しないと module 既定の CSS が別途注入され、base/utilities が二重になる）。
  Tailwind 4 への移行は設定方式が CSS ベースに変わるため別作業
- **コンテンツ**: portfolio-cms（Firebase製ヘッドレスCMS、`composables/newt/index.ts`）
  → **Newt からの移行は完了済み**（§5・§6）。Newt CMS への依存は撤去済み
- **フォント**: Google Fonts の **Shippori Mincho**（400/500/700）。`nuxt.config.ts` の `app.head.link` で preconnect、
  CSS は `server/plugins/site-loader.ts` が HTML に直接書く（描画を止めない preload。§3.8）
  （2026-12 に Adobe Fonts の JS 後読みから変更。表示が遅く字形が途中で入れ替わっていた）。
  日本語は unicode-range で分割配信され、使う字の分だけ読み込まれる（トップで約54ファイル・約340KB）。
  @nuxt/fonts での自己ホストも試したが、ビルド時に fonts.google.com のメタデータ取得が必要で、取得できないと書体なしで
  ビルドが通ってしまうため見送った
- アイコン: FontAwesome 7（solid/brands。`plugins/fontawesome.ts` で使用アイコンのみ登録）
- SEO: nuxt-jsonld（Person schema）、ページ毎の useHead、OGP画像は `public/ogp.png`
- 計測: vue-gtag 3（`plugins/analytics.client.ts`。`createGtag` + `pageTracker.router` でページ遷移を計測）

## 3. デザイン原則（このサイトの「テイスト」の定義）

変更を加えるときは、以下を**維持したまま**細部の質を上げること。
大きなレイアウト変更・派手な装飾は原則しない。
動的な演出・3D は禁止ではないが、必ず §3.5 の規律の範囲内で行う。

### 3.1 色

トークンは `tailwind.config.js` の5色のみ。**未定義色（gray-500等）は使用不可**。

| トークン | 値 | 用途 |
|---|---|---|
| `primary` | `#0C2340` | 本文・見出し（ライト）/ 背景（ダーク）のネイビー |
| `secondary` | 背景 `#595959` / 文字 `#ADAFB8` | 補助テキスト・下線・非アクティブ |
| `accent` | `#B0463C` | 控えめな朱色。氏名に添える短い罫（ヒーローの印）・サイドバーの現在地の印・focus-visible のみ。いずれも静的。多用しない |
| `white` / `black` | `#FFFFFF` / `#000000` | 地・反転 |

ダークモードは `darkMode: 'media'`（OS追従）で **白地×ネイビー文字 ⇄ ネイビー地×白文字の反転**。
新しいUIは必ず両モードで成立させる。

### 3.2 タイポグラフィ（`assets/styles/main.css`）

- 明朝体（Shippori Mincho）を全面使用。`font-feature-settings: "palt"` + `letter-spacing: 0.03em`
- 段落は `text-indent: 2em` の字下げ + `leading-loose`（アカデミックな組版が本サイトの個性）
- リンクは細い下線（`decoration-1` + `underline-offset 0.2em`）、
  hoverで下線色が primary/white に遷移
- 見出し階層は h1（text-2xl）/ h2（text-secondary + bold）の2段のみ。増やさない
  （例外はトップのヒーローの氏名。h1 だが縦組の大きな字で、階層ではなく「印」として扱う）

#### 縦組（2026-12 導入、`components/Index/Hero.vue`）

- トップのヒーローは**縦組**。`writing-mode: vertical-rl`
- **漢字の氏名「佐々木 雄司」は JA/EN どちらでも縦組で残す**（訳さない印。署名と同じ扱い）。
  EN 表示でも `lang="ja"` を付ける。ルビにローマ字（SASAKI / YUJI、等幅・secondary 色）
- 氏名は**控えめな印**として置く（2026-12 オーナー指示、2段階で縮小）：2 / 2.625（md）/ 3rem（xl）、
  weight 500（太さは可とのこと）、字間 0.2em、墨は primary（ダークは white）の 88%。
  ルビは 0.32em で実寸 10px 以上を保つ。主役はステートメントで、氏名は静かな軸に留める
- ステートメントの縦組は **JA かつ xl（1280px）以上のみ**。約370字あり横幅を大きく取るため、
  それ未満の幅と EN 表示では横組に戻す（EN は「Yuji Sasaki」の見出し＋横組本文を和名の左に置く）
- 縦組の本文は全角送り（palt/vpal を使わない）。欧文略語（AI 等）は `text-orientation: upright` で正立。
  ステートメントに長い欧文を入れる場合はここを見直すこと
- 縦組で長さを指定するときは物理プロパティ（`height`）を使い、`inline-size` と併記しない。
  ビルド時の CSS 最適化が宣言を並べ替え、後勝ちが崩れる（実際に起きた）
- **Shippori Mincho で縦組の約物（、。「」）とルビが正しく出るかは、本番環境で目視確認すること**。
  縦組用の字形・寸法を持たないフォントにフォールバックすると字が重なる

### 3.3 インタラクション

- UI の状態遷移は **150ms の transition-colors / opacity** 程度に抑える
  （これを超える演出は §3.5 の階層と規律に従う）
- nav は現在ページのみ濃色、他は `#ADAFB8`（`app.vue` の scoped style）。
  md 以上は左サイドバーの縦一列で、現在地に朱の短い横線。モバイルは4等分の横並びで、現在地に 1px の下線
- `:focus-visible` は accent 2px アウトライン、`::selection` はネイビー系（ダークで反転）
- 約物は `$typeset`（`plugins/index.js`）で整える：CMS 本文の半角 `"…"` を和文は「…」、欧文は “…” に。
  欧文の段落は字下げしない。和欧間の空きは `text-autospace`（対応ブラウザのみ）

### 3.4 レイアウト

- `max-w-6xl` 中央寄せ。**md 以上は左に sticky のサイドバー（署名・ナビ・言語切替、幅 9rem）＋本文の2カラム**。
  モバイルは上部ヘッダー（署名と言語切替 / ナビ）
- 本文ブロックは `IndentArticle`（md 48px / lg 96px の左インデント。サイドバー導入に合わせて縮小）
- トップのヒーロー: モバイル〜md は「写真｜縦組の氏名」の下にステートメント、
  lg 以上は「ステートメント｜縦組の氏名｜写真」の3列
- プロフィールは見出し付きの項目を md 以上で2段組、見出しなしの項目（所属・紹介文）は全幅
- **紹介ページは情報量が多いため、目次と「たたみ」で入口を絞る**（2026-12、オーナー指示）
  - 目次（`components/Index/Toc.vue`）：プロフィール / 経歴 / 職歴。md 以上はサイドバーの「紹介」の下に入れ子で、
    読んでいる節の文字を濃くし短い目盛りを引く（accent は使わない）。md 未満はヒーローの下に横一列。
    罫は足さず余白で区切る。クリックで節へスクロール（reduced-motion では瞬時）し、見出しへフォーカスを移す。
    節は `IndentArticle` に `id` を渡し、`scroll-mt` で見出しが画面の縁に貼り付かないようにする
  - 経歴：新しい年から 10 行に達するまで（年の途中では切らない）を見せ、それより前は
    「すべて表示（N件）」の下にたたむ。開閉は `grid-template-rows` 0fr⇄1fr の補間、閉じている間は
    `visibility: hidden` で読み上げ・Tab から外す。たたんだ行は初めて開いたときに描画し、v-reveal で順に現れる
  - プロフィール：箇条書きが 8 件を超える項目は先頭 6 件＋「ほか N 件」、長い紹介文（300 字超）は約6行で
    下端を紙に溶かし「続きを読む」。内容は削らない
  - 開閉ボタンは共通の `.disclosure`（`main.css`）：十字の目盛り＋細い下線の文字。開くと縦線が消えて「−」になる。
    `aria-expanded` / `aria-controls` を必ず付ける
- 余白は広め（セクション `my-16` 程度）。詰めない

### 3.5 ダイナミック演出・3D の導入方針

知的で線ベースのテイストを**動きと立体に拡張する**ための規律。
「装飾を足す」のではなく「既存の線が動く・線が立体になる」と捉えること。
この様式から外れる演出（グロー、パーティクル、写実的マテリアル等）は
どれほど流行っていても採用しない。

#### コンセプト: 「動く製図」

研究者の製図・組版がこのサイトの個性。動的要素もその延長で、
**罫線・ワイヤーフレーム・測地線**といった数学的/製図的モチーフを
単色の細い線（1px相当）で描く。線は「引かれるもの」（一度だけの描画）に限る。
**うねる線・這う線（流線、波打つ罫線など）は使わない**（2026-12 オーナー指示で撤去。
「蛇のよう」に見え、製図の端正さを損ねた）。動き続けてよいのは、画面の奥の「霧と光」（下記）だけ。
色は §3.1 のトークンのみ: 線はライトで primary、ダークで white。
accent は静的な用途（氏名・focus）に予約済みのため、
**3D・アニメーションでは使わない**。例外は「描かない・脈動させない」範囲での
位置の移動（ナビの現在地の印がページ遷移で滑る）と、最後に置く（ヒーローの朱の罫＝落款）のみ。

#### 実装済みのモーション「罫と墨」（2026-12）

- **罫（線）は引かれる**：軸方向に伸びる。見出しの引出線（`.section-heading`）は
  scroll-driven animations（`animation-timeline: view()`）でスクロールに合わせて引かれる。
  md 以上ではサイドバー右の 1px が読み進めた分だけ伸びる（`scroll(root)`）。非対応環境では引かれた状態で静止
- **墨（文字・写真）は置かれる**：読む向きのマスクワイプ（`@property --reveal`）。移動・拡大はしない
  （例外：ヒーロー写真の 4.5% の落ち着き）。台帳の行は罫線ごと左→右、その他は上→下
- **ヒーロー**：下書き線 → 写真が上から開く → 氏名を一字ずつ上→下に（120ms 間隔）→ ルビ → 本文 → 朱の罫。
  書体（Shippori Mincho）と写真の読み込みを待ってから開始（書体は上限1.2秒）。
  氏名の一字ずつの mask は箱の外を消すため、字の箱に余白（左右 0.35em・上下 0.15em、上下は負のマージンで相殺）を
  足して字のはみ出しを覆い、墨入れが済んだら mask を外す（`hero--settled`）。書体の差し替え中や
  縦組メトリクスの違う環境で字の一部が欠けないようにするため（2026-12、「左側が消える」報告への対処）
- **ページ遷移**：View Transitions（`experimental.viewTransition`）。新ページを溶かし込み、現在地の印は
  `linear()` のばねで移動。`plugins/view-transition-scroll.client.ts` でスクロール位置を撮影前に合わせる
- **リンク**：hover で本文色の下線が左から引き直される（`box-decoration-break: clone` で折り返しにも対応）
- トークンは `main.css` の `:root`（`--ease-ink` / `--ease-rule` / `--spring-soft` / `--dur-*`）。
  scroll-driven は shorthand の `animation` を使わず longhand で書く（shorthand が `animation-timeline` を消す）
- reduced-motion ではすべて最初から表示、遷移なし

#### 画面全体の景「霧と光」（2026-12、`components/Atmosphere.vue` + `composables/atmosphere/`）

オーナーの方針：**静かで落ち着いていて、技術的には凝っている**こと。派手に動かすのではなく、
画面全体を一枚の静かな景として使う。

- **場面**：格子（連子）の天窓から、霧の立つ空間へ平行光が差している。光の筋＝罫が光になったもの。
  ライトは「紙」（光の筋だけが紙の白で、筋の外は霧の濃さに応じた淡い墨の陰になる。白より明るくはできないので、
  陰の側を持ち上げて筋を見せる。当初は霧の陰だけを墨にしていたが、濃淡が 6 階調ほどしかなく、実機で動きが見えなかった）、ダークは「墨」（紺の中で光の筋が霧を照らす）。
  色は primary と white の2色だけ（accent は使わない）
- **描画**：WebGL2 のフラグメントシェーダで体積霧をレイマーチ（three.js なし）。
  密度は 32³ の乱数 3D テクスチャから作る FBM（3オクターブ）、散乱は Henyey-Greenstein（g=0.42）、
  光の筋は格子を光の向きへ投影して解析的に求め（影用の二次レイなし）、霧自身の陰りは光の向きへ1点だけ密度を見て近似
- **動き（薄い幕のゆらぎ）**：2〜3秒見ていれば動いていると分かり、しかし速くも忙しくもない速さ（周期 8〜20 秒）。
  当初は「気づくかどうか」の速さ（ノイズ一目盛りに約60秒、光の筋は固定）にしたが、実機で止まって見えたため改めた。
  それでも実機で動いて見えないとの指摘があり、振れ幅と流速をさらに約 1.7 倍にした（2秒見れば分かる程度）。
  ① 光の筋が横へたわむ（周期 10 秒＋6.5 秒、位相を高さと奥行きでずらして上から下へ波が渡る。振れ幅は桟の間隔の約4割）
  ② 桟の開きが一本ごとにゆっくり変わる（約14秒）③ 霧は正弦でたわませた FBM が流れる（襞。一目盛り約12秒）
  ④ 光全体の明るさが ±18% で息をする（16秒）。時刻は実時間で進め、遅い端末でも動きの速さは変えない。
  スクロールでカメラが奥へ進み（1画面で 0.55）、霧と光の束が奥行きの視差で流れる。
  マウスには ±0.22 のカメラ移動で遅れて付いていく（タッチでは無効）。どちらも強く減衰させ、急な動きは出さない
- **軽さ**：レイマーチは CSS ピクセルの 0.5 倍（幅 960px 上限）・40 ステップ・30fps。
  ステップ位置をフレームごとにずらし、前フレームと混ぜて（時間蓄積）ざらつきを消す。
  画面解像度（DPR 上限 1.5）への拡大時にディザを掛けて階調の縞を防ぐ。
  重さは**フレーム間隔の中央値**（45フレームの窓）で判断し、起動後 2 秒と段階変更後 1.5 秒は計測しない
  （シェーダのコンパイルや書体の読み込みによる引っかかりで誤判定しないため）。中央値が 40ms を超えたら段階を下げる
  （0.5/40 → 0.4/32 → 0.3/24 → 0.22/16。上げ直さない）。止めるのは、最下段で中央値 250ms 超が 4 秒続いたときだけ。タブが隠れたら停止（`visibilitychange` のほか `pageshow` / `focus` でも再開）
- **蓄積バッファ**：RGBA16F に描けるかをフレームバッファの完成で確かめ、だめなら RGBA8。
  **8bit では混合率が小さいと丸めで更新が止まり、絵が固まる**（ゆっくりした変化ほど起きる）。
  8bit のときは混合率を 0.3 に上げ、書き込む値に ±0.5 階調の乱数を足して丸めを散らす
- **コンテキスト喪失**：`webglcontextlost` で土台の静止画に戻し、`webglcontextrestored` でエンジンを作り直す
- **フォールバック**：土台は CSS のグラデーション（WebGL2 が無い・初期化に失敗・コンテキスト喪失時はこれが残る）。
  `prefers-reduced-motion: reduce` では固定時刻の一枚を 40 サンプル蓄積して描き、そこで止める（乱数の種は固定で、毎回同じ構図）
- **検証・切り分け**：`?atmosphere-debug` で左下に状態を表示する（WebGL2 の可否、reduced-motion、状態
  〔running / paused-hidden / stopped-slow / reduced-motion-static / fixed-time-static / context-lost / no-webgl-fallback〕、
  直近の状態変化の理由、画質段階、バッファ形式、フレーム間隔の中央値と fps、直近1秒に出した枚数、経過秒と描いた枚数、
  読み戻した 1 画素の値）。表示の下の小片は描くたびに色が変わる。シェーダの時刻は 37 秒から始まる（最初の構図を選ぶため）ので、
  経過は elapsed を見る。
  `?atmosphere-debug=8bit` は 8bit の経路を強制。`?atmosphere-time=6` はその時刻（秒）の一枚を静止画で描く。
  事前生成したページではハイドレーション中に URL のクエリが外れるため、`location` ではなく `useRoute().query` の変化を見て読む
  （マウント時に `location.search` を読むと取れない。実際にそれで効いていなかった）
- **可読性**：濃淡の幅を抑えて担保する（ライトは墨 12% まで、ダークは最も明るい筋でも白文字と 9:1 以上）。
  本文の背後を通るので、**濃淡の幅・光の筋の鋭さを上げるときは必ず両モードで本文を重ねて確認する**
- 画面に固定（`position: fixed; z-index: -1`、高さ `100lvh`）で、レイアウトには関与しない

#### 演出の4階層

| 階層 | 内容 | 制約 |
|---|---|---|
| Tier 0: マイクロ | 既存の 150ms transition-colors/opacity（§3.3） | 現状維持。変更しない |
| Tier 1: 線の描画 | SVG `stroke-dasharray` による線の伸長。signature の一筆書き、下線・罫線の描画、スクロール連動の控えめな reveal（opacity + 数px の translate） | 600ms以上のゆったりした ease-out。**初回表示時に1度だけ**。依存ライブラリ追加なし |
| Tier 2: 景 | 画面の奥の「霧と光」（上記）。WebGL2 のレイマーチ | サイト全体で1つ。濃淡は淡く、動きは気づくかどうかの速さ。**線を這わせる生成線画（流線・波打つ罫線）は廃止** |
| Tier 3: 3D | WebGL（three.js）による線ベースの立体。ワイヤーフレーム地形、等高線群、回転する幾何など | **1ページに高々1箇所**（Tier 2 の面的な線群とは排他）、本文の余白領域のみ。マウス/スクロールへの応答は緩やかな視差程度 |

#### 有機的な線の様式（旧 Tier 2。**2026-12 廃止**・経緯として残す）

> 流線（`GenerativeField`）と波打つ罫線（`WavyRule`）は撤去済み。以下は当時の規律で、新規には適用しない。

動き続ける線が「上品」であるかは様式ではなくパラメータで決まる。
以下を守れば有機的な動きは許容され、外れれば派手な装飾になる。

**モチーフ候補**（いずれもノイズ場 = simplex noise を時間発展させて生成）

1. **流線**: ノイズ場に沿って伸びる細い流線の群れ。墨流し・風の跡のイメージ。
   ヒーローや余白の面的な演出向き
2. **呼吸する等高線**: 時間変化するノイズの等値線（marching squares）。
   地形図がごくゆっくり変形し続ける。topimage 周りや背景向き
3. **波打つ罫線**: セクション区切りの水平線が水面のように微かにうねる。
   小品として複数ページで使える基本要素
4. **筆速のある signature**: Tier 1 の一筆書きに、ストローク毎の緩急
   （画の始まり・終わりで減速）を与えて手書きの質を出す

**動きの規律（数値の目安）**

- **速度**: 「一目見ただけでは動いていると気づかない」呼吸のテンポが基準。
  ノイズの時間スケールは 1 サイクル 20 秒以上。急加速・急停止はしない
- **振幅**: 罫線のうねりは ±2〜4px。形は変わっても**要素の位置と占有領域は
  不変**（レイアウトに影響させない = CLS ゼロの原則と同根）
- **密度と主張**: 線は 1px 相当を維持。本数で密度を出す場合は透明度を下げ、
  線 1 本 1 本の主張を弱める。背景的な線群は secondary 系の低コントラスト、
  primary/white の濃い線は焦点となる少数のみ
- **ランダム性**: seed を固定できる実装にする。reduced-motion の静止フレームが
  「たまたま止まった絵」ではなく構図として成立するように、静止時の形を選べること
- **カーソル応答**（任意）: 引き寄せ・反発は強い減衰のバネで、追従は 500ms 以上
  遅らせる。カーソルを「操作」ではなく「水面に落ちた葉」程度の外乱として扱う。
  タッチ環境では自律的な動きのみ

#### 上品さを担保する規律（全 Tier 共通）

- **本文の可読性が常に優先**。段落テキストの背後で動くものは置かない
  （Tier 2 の低コントラストな線群を見出し・余白の背景に敷くのは可。
  その場合もテキスト直下の領域では線を減衰・フェードさせる）
- 動きは遅く・小さく。イージングは ease-out 系、往復・バウンスの目立つ動きは
  不可。動き続けてよいのは Tier 2 の「呼吸」と Tier 3 の緩慢な自律回転のみ
- `prefers-reduced-motion: reduce` で**すべての演出を静止画に**フォールバック
  （Tier 1 は引き終わった状態、Tier 2 は seed 固定の静止フレーム、
  Tier 3 は静止フレームまたは静的 SVG）
- ライト/ダーク両モードで成立させる（線色はトークン参照）
- WebGL 非対応・初期化失敗時は静的 SVG に graceful degradation。
  レイアウトは canvas の有無で変えない（CLS を出さない）

#### 技術方針

**旧 Tier 2（生成線画）— 廃止。現行の Tier 2 は上記「霧と光」（WebGL2 直書き）**

- 描画は **Canvas 2D** で足りる（細線数百本は 60fps 可）。WebGL は使わない
- simplex noise は自前実装（50行程度）。**ノイズライブラリを追加しない**
- 実装は `useGenerativeLines()` 系 composable + `<client-only>` コンポーネント。
  props で seed / 線色トークン / 密度 / 時間スケールを受け、様式パラメータを
  コードに散らさない
- 呼吸のテンポなら 30fps に間引いても知覚されない。rAF 内で描画間隔を制御し
  CPU 負荷を抑える。IntersectionObserver で画面外・タブ非アクティブ時は停止
- canvas はサイズ固定・`devicePixelRatio` 上限 2。resize は debounce して再構築

**Tier 3（3D）— three.js**

- three.js を直接使う。TresJS 等のラッパーは Nuxt 3.0.0-rc.3（§7）との
  互換リスクがあるため採用しない
- `LineSegments` / `EdgesGeometry` / `Line2` 中心。ライティング・PBR は使わない
  （線の様式なら描画負荷も自然と低く抑えられる）
- 実装は `<client-only>` + dynamic import でルートチャンクから分離し、
  LCP を悪化させない。rAF 停止・dpr クランプは Tier 2 と同じ
- Tier 2 の面的な線群と同一ページに併置しない（動く焦点は1つ）

#### 段階導入

1. **Phase A（依存追加なし・Tier 1）**: signature の stroke 描画アニメ
   （筆速の緩急込み）、セクション罫線・下線の伸長、スクロール reveal。
   ここで動きのトーンを確立する
2. **Phase B（依存追加なし・Tier 2）**（導入後、2026-12 に撤去して「霧と光」へ置換）: 波打つ罫線を小品として導入し、
   トップページに流線または呼吸する等高線を1箇所。
   様式パラメータ（速度・振幅・密度）の基準値をここで確定する
3. **Phase C（three.js 追加・Tier 3）**: ヒーロー1箇所に線ベース3D
   （候補: 等高線地形、ワイヤーフレーム幾何）。Phase B の生成線画と
   置き換えるか棲み分けるかを判断してから
4. **Phase D**: works での作品ごとのインタラクティブ展示、ページ遷移演出。
   Phase B/C の運用で問題が出ないことを確認してから検討

各 Phase とも §8 の観点に加え reduced-motion / WebGL 無効環境 /
低スペックモバイル（連続アニメーションの CPU 負荷・発熱）での確認を必須とする。

### 3.6 一覧（台帳 ledger）・作品

- 経歴・職歴・出版などの一覧は `<table>` を使わず `.ledger`（`assets/styles/main.css`）で組む。
  段組みは画面幅ではなく**置かれた枠の幅**（container queries）で決める：
  狭い＝縦積み / 30rem〜＝日付｜本文 / 50rem〜＝日付｜本文｜補足（`.ledger--3col`）
- 日付は言語に依らず `2024.07` の等幅数字（`$localizedDate().numeric`）。期間は `LedgerPeriod.vue`
- 補足・日付の色は `#ADAFB8`（白地で約2:1）ではなく、本文色を 64% に薄めた色（約4.6:1）
- 罫は最小限（2026-12）：見出しの引出線が区切りを担うので一覧の上下に罫を引かず、行は余白で区切る。
  年でまとめる一覧（経歴・論文、`.ledger__row--continued` を含むもの）だけ年の切れ目に淡い罫（本文色 10%）を1本。
  台帳内のリンクは常時の下線を引かず、外部リンクに小さな ↗ を添え、hover / focus で線を引く。題名（`<cite>`）は斜体にしない
- 論文は `.ledger--compact` の年まとめで組む（狭い枠では年を各年の頭の小見出しに）。査読の有無はアイコン列ではなく補足末尾の「査読あり」
- 作品ページは 画像｜本文 の2段（lg〜）、画像は 4:3 の枠。CMS の width/height を img に渡して CLS を防ぐ
- ホバーは「淡い背景 / 下線 / 色の濃化」まで。拡大・シャドウ・バウンス等は使わない

### 3.7 連絡ページ（2026-12、`pages/contact.vue`）

**言葉は見出し・メールアドレス・SNS の名前だけ。面白さは組みと動きで出す。**
オーナーの指示は二つ：説明文や名刺を足した版は「ごちゃごちゃうるさい。無駄な文字は入れなくて良い」、
字だけに削った版は「簡素すぎて面白くない」。文・ラベル・アカウント名を足さずに、構図・罫・墨入れで密度を作ること。

- **構図**：md 以上では画面の高さいっぱいを一枚として使う。右上に縦組の見出し（ヒーローの氏名と同じ寸法）、
  中段左にメールアドレス、下端に SNS の索引（下端はサイドバーの言語切替と揃う）。間の余白は「霧と光」に明け渡す。
  md 未満は 見出し（右上）→ メール → SNS の順に積む
- **メールアドレス**：大きな明朝の mailto リンク（字の大きさは列の幅＝`cqi`、上限 3.75rem）。
  入場では一字ずつ左→右に墨が入り、続いてアドレスの幅に**寸法線**（両端に目盛りのある罫）が墨で引かれて淡い罫に落ち着き、
  最後に朱の短い罫（落款）が置かれる。書体の到着を待って開始（上限 1.2 秒）
- **hover / focus**：寸法線の上を墨の線が左から引き直す。**コピー**（寸法線の右端、アイコンのみ・`aria-label` 付き）を押すと
  アドレスにもう一度墨が入り、チェックの線が引かれる。結果は `role="status"`（aria-live）で読み上げにも伝える。2.6 秒で戻る
- **SNS**：等幅の番号（01–05）｜名｜↗。lg 以上は5列の索引（各列の上に罫）、それ未満は行の台帳。
  v-reveal で罫ごと左→右に順に現れ、hover / focus で罫の上を墨の線が引き直す
- reduced-motion ではすべて最初から表示。朱は落款の一本だけ
- 見出しを他のページと同じ横組＋引出線にした版を `/contact?flat` で確認できる（比較用。採用しないなら消してよい）
- 連絡先はページ内の定数。**増減はオーナーの確認を取ってから**

### 3.8 読み込み画面（2026-12、`server/plugins/site-loader.ts` + `plugins/site-loader.client.ts`）

本文は `<client-only>`（§4）の中で、データも実行時に CMS から取るため、静的 HTML には景と著作権表示しか入らない。
以前は初回表示で「著作権表示だけ」→「署名とナビだけ」→本文、と途中の姿が数秒ずつ見えていた
（オーナー指摘「開いた最初にタイトルと著作権表示だけ出るのが気になる」）。これを紙（ダークは墨）の一枚で覆う。

- **静的 HTML に直接書く**：Nitro の `render:html` で、全ページ（各ページ・200.html・404.html）の `#__nuxt` の前に置き、
  見た目は head に書いた CSS だけで成り立たせる。外部 CSS・JS・書体を待たず最初の描画から出る。
  Vue の外なのでハイドレーションの対象にならない。色はライト/ダークとも inline の `prefers-color-scheme` で決まり、違う色が一瞬出ることはない
- **姿**：画面中央に署名（`/signature.svg` を CSS mask で墨色に）と、その下に幅 7rem・1px の罫。罫は淡い下地の上に墨が左から引かれて進捗を示す
  （CSS だけでゆっくり 85% まで進む線と、JS の段階〔マウント 40%／データ 75%／書体が揃って引き切る〕の長いほうが見える）。
  印と罫は 300ms 遅れて淡く現れる（速い読み込みでは何も出ずに本文へ）。朱は使わない。文字は置かない（書体の差し替えが起きるため）
- **外す条件**：アプリのマウント ＋ ページの非同期 setup（CMS データ。`page:finish`、エラー時も進める）＋ 書体（CSS の到着と使う字の読み込み、上限 1.2 秒）。
  揃ったら罫を引き切り、紙を 560ms で溶かす。安全弁は JS で 15 秒（slow 4G では作品ページのデータ取得だけで約 9 秒かかるため）、JS が動かない場合も CSS の animation で 18 秒後に消える。`<noscript>` では出さない
- **入場への受け渡し**：紙が溶け始めた時点で `whenSiteRevealed()`（`composables/siteLoader.ts`）が解決する。ヒーローの下書き線と墨入れ、
  連絡ページの墨入れ、v-reveal はこれを待って始まる。紙の下にある間は `#__nuxt` 内の CSS アニメーションを一時停止する（署名の一筆書きなど）。
  紙の下で演出が済んでしまう・二重に動く・跳ぶことがない。紙は固定配置で、外してもレイアウトは動かない
- **霧と光の起動を遅らせる**：WebGL のシェーダのコンパイルは主スレッドを止めるため、紙が開いてから 2.4 秒後（墨入れが済む頃）に起動する。
  それまでは CSS の土台が見えている
- **書体の CSS は描画を止めない読み方**（`preload` → onload で stylesheet）。紙が本文を覆っているので、書体の CSS を待って最初の描画を遅らせる理由がない
- **reduced-motion**：罫を出さず、印は最初から静止。揃った時点で紙を即座に外す（溶かさない）
- `/works` `/publications` `/contact` も `nitro.prerender.routes` で事前生成する。本文が `<client-only>` でリンクを辿れず、
  以前は直接開くと 404.html（SPA の殻）が 404 で返り、読み込み画面の無い殻だった
- 検証：slow 4G（RTT 150ms・1.6Mbps）＋ CPU 4 倍の Playwright で、390/1440 × ライト/ダークの時系列を撮って確かめた

## 4. 多言語（JA/EN）

- ライブラリ不使用の自前実装。`useLocale()`（useState）+ `$localize(ja, en)`
- 初期値は accept-language（SSR）/ navigator.language（client）の先頭2文字
- **`app.vue` の `<client-only>` は意図的**: サーバとクライアントで locale 判定が
  ズレた場合の hydration mismatch を避けるため header/main を client 描画にしている。
  SEO とのトレードオフは既知（§7）。外すなら locale 同期の設計から見直すこと
- 日付表示は `$localizedDate`（ja: 2022年6月 / en: Jun 2022）

## 5. コンテンツ取得

- 現状: `composables/newt/index.ts` が `@bridgeuidev/cms-client`（npm 公開版）で
  12 モデルを取得。
  API トークンは不要（Firestore の公開 read）。接続先 `projectId` は
  `runtimeConfig.public.firebaseProjectId`（既定 `yuji-portfolio-cms`、
  `NUXT_PUBLIC_FIREBASE_PROJECT_ID` で上書き可）。`spaceUid: 'yuji'` /
  `appUid: 'profile'` は Newt から流用。クライアントは遅延生成の singleton
  （`useRuntimeConfig()` を request context 内で呼ぶため）
- 一覧の並びは CMS 側の order 指定 + 表示直前の `[...items].reverse()`（新しい順）。
  **computed 内で元配列を破壊する `reverse()` は禁止**（過去に修正済みのバグ）
- ファイル名・ディレクトリ名（`composables/newt/`, `@types/newt.d.ts`）は
  互換のため据え置き。データ形状も Newt(depth=0) 互換で不変

## 6. portfolio-cms への移行方針（**完了済み**）

Newt 終了（2026年10月）前に実施済み。実装は
[portfolio-cms](../../portfolio-cms/README.md) と連動。接続手順の正は
[docs/website-integration.md](../../portfolio-cms/docs/website-integration.md)。

以下を実施済み:

1. クライアント SDK `@bridgeuidev/cms-client` を npm からインストール
   （newt-client-js と同一の表面・zero dependencies。当初は
   `file:../portfolio-cms/packages/client` 参照だったが npm 公開に伴い切替済みで、
   ローカルに portfolio-cms リポジトリが無くてもビルド可能）。
   `newt-client-js` は `npm uninstall` 済み
2. `composables/newt/index.ts` の `createClient` 呼び出しと import を差し替え
   （各 `fetch*` 関数のシグネチャ・返り値は不変。コンポーネント側の変更なし）
3. `@types/newt.d.ts` の `Content` import 元を `@bridgeuidev/cms-client` に変更
   （不要になった `NewtConfig` 型・`require` boilerplate は除去）
4. Newt のトークン・エンドポイントはコードから完全に除去済み

データ形状（`_id` / `_sys` / refList / ImageAsset の `src`）は互換のため、
テンプレート側の変更は不要。画像 URL のドメインは Firebase Storage
（`firebasestorage.googleapis.com` / バケット `yuji-portfolio-cms.firebasestorage.app`）。

本番接続値: `projectId: yuji-portfolio-cms` / `spaceUid: yuji` / `appUid: profile`
（管理UI https://yuji-portfolio-cms.web.app）。2026-07-10 に全4ページで実データ
表示・JA/EN 切替・画像表示・`npm run build`（Node 22）を検証済み。

## 7. 既知の制約・技術的負債（触る前に読むこと）

| 項目 | 状態 | 方針 |
|---|---|---|
| Nuxt 4 移行（2026-12 完了） | Nuxt 4 + Node 24 でビルド・全ページ表示・JA/EN・計測を確認済み | 移行で踏んだ点: ① `composables/newt/` 等のサブディレクトリは自動インポートされない → `imports.dirs` で指定 ② `.d.ts` からの import は `import type` 必須（バンドラが解決しようとして失敗） ③ head の `hid` は廃止 → `key` ④ SSR のリクエストヘッダーは `useRequestHeaders()` ⑤ `defineNuxtConfig` は import 不要 |
| データ取得 | 各コンポーネントの setup で `await fetch*()` を直接呼ぶ | 本文は `<client-only>` 内なのでクライアントでのみ実行され、実害はない。SSR 化（§4・§9）する際は `useAsyncData` に置き換えること |
| `<client-only>` ラッパー | 本文がSSRされずSEO的に不利（metaはSSRされる） | 意図的（§4）。外す場合は locale 設計とセット |
| meta description | 全ページに日英連結の長文を重複記述 | 実害は小さい。整理するなら検索結果表示を確認しながら |
| `.output` コミット運用（2026-12 廃止） | かつてビルド成果物をリポジトリにコミットしてデプロイしていた | Cloudflare Pages が自前でビルドするため廃止し、`.gitignore` に追加。**コミットされた古い `.output/public/index.html` が `nuxt generate` の出力 `dist/index.html` を上書きし、存在しない旧 JS を読みに行って真っ白になった**（2026-12 に発生）。今後も `.output` / `dist` はコミットしない（[過去の経緯](https://github.com/jyu0414/Portfolio-v2/pull/1)） |
| Twitter 表記 | X への改名未対応（`twitter:creator` / `twitter:site` は 2026-12 に @pochidev001 へ更新済み） | 対応する場合はアイコン・URL・useHead をまとめて |

## 8. 検証手順

- `npm run dev`（要ネットワーク: Newt CMS へ実データ取得）
- 確認観点: ライト/ダーク両モード、JA/EN切替、nav アクティブ表示、
  モバイル幅、コンソールエラーなし
- 動的演出・3D を含む変更（§3.5）ではさらに: `prefers-reduced-motion: reduce`
  での静止フォールバック、WebGL 無効時の degradation、CLS が出ないこと、
  Lighthouse Performance 90 以上の維持
- `npm run build` が通ること（Node 24）
- **デプロイは Cloudflare Pages**（`nuxt generate` 相当の静的出力）。Pages のビルド環境は
  **Build system version v3**。Node のバージョンはリポジトリの `.node-version`（24）で決める。
  ダッシュボードに環境変数 **`NODE_VERSION` を置かないこと**（ファイルより優先され、
  かつて残っていた `v16.13.1` が原因でビルドが落ち続けた）。Build command は **`npm run generate`**
  （`nuxt generate` 直書きは不可。ビルド環境に nuxt がグローバルに無い）、
  出力ディレクトリは **`dist`** にすること（Framework preset「Nuxt.js」の既定値のまま）。
  Pages 上では Nitro が `CF_PAGES` を検出して `cloudflare-pages-static` で `dist/` に出力し、
  `.output/public` は作られない。環境変数は Production / Preview で**別々に**保存され、
  入力後に Save しないと反映されない（デプロイ詳細の「Build settings」で実際に使われた値を確認できる）
  古い Node（〜18 前半）で動くと Nuxt 4 の CLI が `node:util` の `parseArgs` 不在で落ちる（2026-12 に発生）
- 検証の実例: [PR #1](https://github.com/jyu0414/Portfolio-v2/pull/1)（2026-07 デザイン細部磨き込み）

## 9. 今後のロードマップ

1. **CMS移行**（§6。Newt終了前・最優先）
2. デザイン細部の継続的磨き込み（§3 の原則内で）
3. ダイナミック演出の段階導入（§3.5 Phase A → B → C → D）
4. ~~Nuxt 安定版へのアップグレード~~（2026-12 Nuxt 4 へ移行済み）。次は Tailwind 4 への移行
5. `<client-only>` 解消と本文SSR化の検討（4とセット）
