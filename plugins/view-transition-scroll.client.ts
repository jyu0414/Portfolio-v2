/**
 * View Transition 中のスクロール位置合わせ。
 * Nuxt 既定の scrollBehavior は新ページの描画後（次のフレーム）に先頭へ戻すため、
 * View Transition の「新しい状態」の撮影に間に合わず、溶け込みの途中で画面が跳ぶ。
 * ページが差し替わった直後（page:finish）に同期で位置を合わせ、撮影に間に合わせる。
 * 通常の遷移は先頭へ、戻る/進む（popstate）は保存された位置へ。ハッシュ付きの遷移は Nuxt の既定に任せる。
 */
export default defineNuxtPlugin((nuxtApp) => {
  if (!document.startViewTransition) return

  let inTransition = false
  let viaHistory = false
  window.addEventListener('popstate', () => {
    viaHistory = true
  })
  nuxtApp.hook('page:view-transition:start', () => {
    inTransition = true
  })
  nuxtApp.hook('page:finish', () => {
    if (inTransition && !useRoute().hash) {
      // 戻る/進むでは vue-router が history.state に残した位置へ、それ以外は先頭へ
      const saved = viaHistory
        ? (window.history.state?.scroll as { left: number; top: number } | null)
        : null
      window.scrollTo({
        left: saved?.left ?? 0,
        top: saved?.top ?? 0,
        behavior: 'instant'
      })
    }
    inTransition = false
    viaHistory = false
  })
})
