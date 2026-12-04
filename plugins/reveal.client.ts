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
      // 静的 HTML から引き継いだ要素（ハイドレーション中）は、すでに見えているので隠し直さない（§3.8）
      if (nuxtApp.isHydrating) return
      const still =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !('IntersectionObserver' in window)
      if (still) el.classList.add(VISIBLE, DONE)
      else {
        // 骨組みの下で内容が見えないまま待っている間（§3.8）は監視を始めず、見えるようになってから始める
        const waiting = el.closest('.deferred--settling')
        if (waiting) {
          waiting.addEventListener('deferred:reveal', () => el.isConnected && getObserver().observe(el), { once: true })
        } else getObserver().observe(el)
      }
    },
    unmounted(el: HTMLElement) {
      observer?.unobserve(el)
    }
  })
})
