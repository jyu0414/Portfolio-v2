/**
 * v-reveal のサーバー側（plugins/reveal.client.ts の対）。静的 HTML に入るページ（連絡）でも使えるよう、
 * サーバーでは何もしない指令として登録する。静的 HTML の要素は最初から見えたまま（DESIGN.md §3.8）。
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', { getSSRProps: () => ({}) })
})
