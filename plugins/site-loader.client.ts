/**
 * 読み込み画面（server/plugins/site-loader.ts が HTML に書いた #site-loader）を外す。DESIGN.md §3.8。
 *
 * 外す条件（すべて揃ったら）:
 *   1. アプリがマウントされた                           … 罫 40%
 *   2. ページの非同期 setup（CMS のデータ取得）が済んだ   … 罫 75%（page:finish。エラーでも進める）
 *   3. 本文書体の CSS が届き、使う字の書体が読み込まれた  … 罫を引き切る（2 から上限 1.2 秒）
 * 安全弁: 読み込み開始から 15 秒で必ず外す（CSS 側にも 18 秒の安全弁がある）。
 * slow 4G では CMS の取得（spaceUid → モデル → 内容の順に直列）だけで 9 秒ほどかかるページがあり、
 * 10 秒では本文の無い殻を見せてしまうため長めに取る。
 *
 * 外し方: 罫を引き切ってから紙を溶かす（560ms）。溶け始めに whenSiteRevealed() を解決し、
 * ヒーローの下書き線・墨入れがそこから始まる。reduced-motion では罫を見せず、揃った時点で即座に外す。
 */
const SAFETY_MS = 15000
const FONT_CAP_MS = 1200
const MARK_DELAY_MS = 300 // 印と罫が現れ始める時刻（CSS の animation-delay と揃える）

export default defineNuxtPlugin((nuxtApp) => {
  const el = document.getElementById('site-loader')
  if (!el) {
    markSiteRevealed()
    return
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let progress = 0
  const advance = (p: number) => {
    if (p <= progress) return
    progress = p
    el.style.setProperty('--sl-p', String(p))
  }
  advance(0.2)

  let done = false
  const finish = () => {
    if (done) return
    done = true
    window.clearTimeout(safety)
    advance(1)
    // 印がまだ出ていない（速い読み込み）なら罫を引き切るのを待たない
    const shown = performance.now() > MARK_DELAY_MS + 150
    const lift = () => {
      if (reduce) {
        el.remove()
        markSiteRevealed()
        return
      }
      el.classList.add('site-loader--leaving')
      markSiteRevealed()
      const remove = () => el.remove()
      el.addEventListener('transitionend', remove, { once: true })
      window.setTimeout(remove, 800)
    }
    if (shown && !reduce) window.setTimeout(lift, 380)
    else lift()
  }
  const safety = window.setTimeout(finish, Math.max(0, SAFETY_MS - performance.now()))

  const mounted = new Promise<void>((resolve) => nuxtApp.hooks.hookOnce('app:mounted', () => resolve()))
  const pageReady = new Promise<void>((resolve) => {
    nuxtApp.hooks.hookOnce('page:finish', () => resolve())
    // データ取得に失敗してもエラー表示を隠し続けない
    nuxtApp.hooks.hookOnce('vue:error', () => resolve())
    nuxtApp.hooks.hookOnce('app:error', () => resolve())
  })

  const fontCss = () =>
    new Promise<void>((resolve) => {
      const link = document.querySelector<HTMLLinkElement>('link[data-site-font]')
      if (!link || (link.rel === 'stylesheet' && link.sheet)) return resolve()
      link.addEventListener('load', () => resolve(), { once: true })
      link.addEventListener('error', () => resolve(), { once: true })
    })
  const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  const fonts = async () => {
    await fontCss()
    // 描画された字が書体の読み込みを始めるまで 2 フレーム待ってから、読み込み中の書体を待つ
    await frame()
    await frame()
    await document.fonts?.ready
  }

  mounted.then(() => advance(0.4))
  Promise.all([mounted, pageReady])
    .then(() => {
      advance(0.75)
      const cap = new Promise<void>((resolve) => window.setTimeout(resolve, FONT_CAP_MS))
      return Promise.race([fonts().catch(() => {}), cap])
    })
    .then(finish, finish)
})
