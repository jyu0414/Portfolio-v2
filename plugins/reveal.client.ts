/**
 * v-reveal: 「墨のワイプ」で一度だけ現れる（DESIGN.md §3.5 Tier 1）。
 *
 * 見た目は assets/styles/main.css の .reveal-item 系が持つ。ここは合図だけを出す:
 *   .reveal-item            … 隠れた状態（mounted で付与）
 *   .reveal-item--visible   … ビューポートに入った。CSS の transition が走る
 *   .reveal-item--done      … 完了。マスクを外す
 * 同じフレームで入ってきた要素には --reveal-i（0..MAX_STAGGER）を振り、順に現れる。
 * すでに上へスクロールし終えた位置にある要素（スクロール復元時）は演出なしで出す。
 * prefers-reduced-motion: reduce では監視せず、最初から表示する。
 */
const VISIBLE = 'reveal-item--visible'
const DONE = 'reveal-item--done'
const INK_MS = 700 // main.css の --dur-ink と揃える
const STAGGER_MS = 60 // main.css の --stagger と揃える
const MAX_STAGGER = 6

let observer: IntersectionObserver | null = null

function show(el: HTMLElement, order: number) {
  el.style.setProperty('--reveal-i', String(order))
  el.classList.add(VISIBLE)
  window.setTimeout(
    () => el.classList.add(DONE),
    INK_MS + order * STAGGER_MS + 100
  )
}

function getObserver() {
  if (observer) return observer
  observer = new IntersectionObserver(
    (entries) => {
      let order = 0
      for (const entry of entries) {
        const el = entry.target as HTMLElement
        const passed = entry.boundingClientRect.bottom < 0
        if (!entry.isIntersecting && !passed) continue
        observer!.unobserve(el)
        if (passed) el.classList.add(VISIBLE, DONE)
        else show(el, Math.min(order++, MAX_STAGGER))
      }
    },
    { rootMargin: '0px 0px -8% 0px' }
  )
  return observer
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', {
    mounted(el: HTMLElement) {
      el.classList.add('reveal-item')
      const still =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !('IntersectionObserver' in window)
      if (still) el.classList.add(VISIBLE, DONE)
      // 読み込み画面（§3.8）の下で済ませないよう、紙が溶け始めてから監視する
      else
        whenSiteRevealed().then(() => {
          if (el.isConnected) getObserver().observe(el)
        })
    },
    unmounted(el: HTMLElement) {
      observer?.unobserve(el)
    }
  })
})
