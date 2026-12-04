/**
 * ハイドレーションの完了を知らせ、<html data-locale> を表示言語に合わせ続ける（DESIGN.md §3.8）。
 * data-locale の初期値は server/plugins/first-paint.ts のインラインスクリプトが置く。
 */
export default defineNuxtPlugin((nuxtApp) => {
  const locale = useLocale()
  nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
    markHydrated()
    watch(
      locale,
      (value) => {
        document.documentElement.setAttribute('data-locale', value === 'ja' ? 'ja' : 'en')
      },
      { immediate: true }
    )
  })
  // CMS の内容が無いページ（連絡）や、内容の読み込みが止まった場合の上限
  window.setTimeout(markContentReady, 8000)
})
