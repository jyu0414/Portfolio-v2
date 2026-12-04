import { OG_IMAGE, SITE_URL, descriptionMeta, imageMeta } from './siteMeta'

type Localized = { ja: string; en: string }

/**
 * ページごとの head（title・description・OGP・canonical）。
 *
 * 静的 HTML は言語が決まらないまま事前生成される（DESIGN.md §3.8）。SNS のクローラーや検索エンジンが読むのは
 * その静的 HTML の head だけなので、サーバー（事前生成）では既定の日本語で書き、クライアントでは表示言語に合わせる。
 * head はハイドレーションの比較対象ではないため、サーバーとクライアントで値が違っても食い違いにはならない。
 */
export const usePageMeta = (page: {
  path: string
  title: Localized
  description: Localized
  image?: Parameters<typeof imageMeta>[0]
}) => {
  const { $localize } = useNuxtApp()
  const pick = (text: Localized) => (import.meta.server ? text.ja : $localize(text.ja, text.en))
  const url = SITE_URL + page.path
  const title = pick(page.title)

  useHead({
    title,
    htmlAttrs: { lang: import.meta.server ? 'ja' : $localize('ja', 'en') },
    meta: [
      ...descriptionMeta(pick(page.description)),
      { key: 'og:title', property: 'og:title', content: title },
      { key: 'og:url', property: 'og:url', content: url },
      ...imageMeta(page.image ?? OG_IMAGE),
      { key: 'author', name: 'author', content: pick({ ja: '佐々木 雄司', en: 'Yuji Sasaki' }) }
    ],
    link: [{ key: 'canonical', rel: 'canonical', href: url }]
  })
}
