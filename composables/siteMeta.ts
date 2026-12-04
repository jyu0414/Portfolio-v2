/**
 * サイトの説明文（meta description / og:description / twitter:description）。
 * 紹介文（CMS の「紹介」）の冒頭と同じ肩書き・研究内容に揃える。経歴が変わったらここを直す。
 * 日本語は 120 字前後に収める（検索結果で切れにくい長さ）。
 */
export const SITE_DESCRIPTION = {
  ja: '佐々木 雄司は、教育工学を専門とする研究者・経営コンサルタント。ユーザインタフェース研究のアプローチで、AI時代における創造性の育て方と評価の方法を研究している。Bridge UI株式会社 代表取締役社長 兼 CTO、広島大学大学院 博士課程後期在学。',
  en: 'Yuji Sasaki is a researcher in educational technology and a management consultant. Taking a user-interface research approach, he studies how creativity can be cultivated and assessed in the age of AI. President and CTO of Bridge UI Inc.; doctoral student at Hiroshima University.'
} as const

/** 正規の URL の起点（og:url・canonical・og:image は絶対 URL で書く） */
export const SITE_URL = 'https://sasaki.dev'

/** og:site_name。和名を先に、欧文名を添える（縦組のヒーローと同じく和名が「印」） */
export const SITE_NAME = '佐々木 雄司 — Yuji Sasaki'

/**
 * OGP 画像（1200×630）。元の HTML は scripts/ogp/ にあり、`node scripts/ogp/render.mjs` で作り直せる。
 * トップ用（ogp.png）と、右上に縦組の見出しを置いたページ別の3枚。画像の文字を変えたら alt も揃えること
 */
type OgImage = { path: string; width: number; height: number; alt: string }
const ogImage = (file: string, label?: string): OgImage => ({
  path: `/${file}`,
  width: 1200,
  height: 630,
  alt: `${label ? `${label} — ` : ''}佐々木 雄司（SASAKI YUJI）研究者・経営コンサルタント／教育工学 — sasaki.dev`
})
export const OG_IMAGE = ogImage('ogp.png')
export const OG_IMAGES = {
  works: ogImage('ogp-works.png', '作品'),
  publications: ogImage('ogp-publications.png', '出版'),
  contact: ogImage('ogp-contact.png', '連絡')
} as const

/** description / og:description / twitter:description を同じ文で出す */
export const descriptionMeta = (content: string) => [
  { key: 'description', name: 'description', content },
  { key: 'og:description', property: 'og:description', content },
  { key: 'twitter:description', name: 'twitter:description', content }
]

/** og:image 一式（twitter:image も同じ画像を指す） */
export const imageMeta = (image: OgImage = OG_IMAGE) => {
  const url = SITE_URL + image.path
  return [
    { key: 'og:image', property: 'og:image', content: url },
    { key: 'og:image:type', property: 'og:image:type', content: 'image/png' },
    { key: 'og:image:width', property: 'og:image:width', content: String(image.width) },
    { key: 'og:image:height', property: 'og:image:height', content: String(image.height) },
    { key: 'og:image:alt', property: 'og:image:alt', content: image.alt },
    { key: 'twitter:image', name: 'twitter:image', content: url },
    { key: 'twitter:image:alt', name: 'twitter:image:alt', content: image.alt }
  ]
}
