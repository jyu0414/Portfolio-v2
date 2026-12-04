/**
 * サイトの説明文（meta description / og:description / twitter:description）。
 * 紹介文（CMS の「紹介」）の冒頭と同じ肩書き・研究内容に揃える。経歴が変わったらここを直す。
 * 日本語は 120 字前後に収める（検索結果で切れにくい長さ）。
 */
export const SITE_DESCRIPTION = {
  ja: '佐々木 雄司は、教育工学を専門とする研究者・経営コンサルタント。ユーザインタフェース研究のアプローチで、AI時代における創造性の育て方と評価の方法を研究している。Bridge UI株式会社 代表取締役社長 兼 CTO、広島大学大学院 博士課程後期在学。',
  en: 'Yuji Sasaki is a researcher in educational technology and a management consultant. Taking a user-interface research approach, he studies how creativity can be cultivated and assessed in the age of AI. President and CTO of Bridge UI Inc.; doctoral student at Hiroshima University.'
} as const

/** description / og:description / twitter:description を同じ文で出す */
export const descriptionMeta = (content: string) => [
  { key: 'description', name: 'description', content },
  { key: 'og:description', property: 'og:description', content },
  { key: 'twitter:description', name: 'twitter:description', content }
]
