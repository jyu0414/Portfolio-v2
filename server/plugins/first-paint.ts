/**
 * 最初の描画のための head（DESIGN.md §3.8）。事前生成するすべての HTML に書く。
 *
 * 1. 表示言語を <html data-locale> に置くインラインスクリプト。
 *    静的 HTML は言語が決まらないまま作られる（事前生成時には Accept-Language が無い）。
 *    ハイドレーション前の枠（ナビ・見出し）は日英の両方を持ち、CSS がこの属性で片方だけを見せる（components/Loc.vue）。
 *    判定は composables/locale.ts の client 側（navigator.language の先頭2文字）と同じ。
 * 2. 本文書体（Google Fonts）の CSS を描画を止めない読み方で読む。
 *    書体の CSS を待って最初の描画（ページの枠）を遅らせない。字形の差し替えが目立つ墨入れ
 *    （連絡ページのメールアドレス・ヒーローの氏名）は、書体の到着を待ってから始める。
 * 3. 書体が届くまで <html class="fonts-pending">（上限 1.2 秒で外す）。JS の本体を待たずに、
 *    静的 HTML にある墨入れ（連絡ページ）を書体の到着に合わせて始めるための合図。
 *    JS が動かない環境ではこのクラスが付かないので、墨入れは止まらずにそのまま進む。
 * 4. JS が動かない環境（noscript）では CMS の内容が出ないので、骨組みを出さない。
 */
export const FONT_CSS =
  'https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500;700&display=swap'

const BOOT = `(function(){var d=document.documentElement;try{d.setAttribute('data-locale',(navigator.language||'').slice(0,2)==='ja'?'ja':'en')}catch(e){}
d.classList.add('fonts-pending');var done=false;function ready(){if(done)return;done=true;d.classList.remove('fonts-pending')}
setTimeout(ready,1200);
window.__fontCss=function(){try{document.fonts.load('500 1em "Shippori Mincho"','佐々木雄司連絡yuji@sasaki.dev').then(ready,ready)}catch(e){ready()}}})()`
  .replace(/\n/g, '')

const HEAD =
  `<script>${BOOT}</script>` +
  `<link rel="preload" as="style" href="${FONT_CSS}" onload="this.onload=null;this.rel='stylesheet';window.__fontCss&&window.__fontCss()">` +
  `<noscript><link rel="stylesheet" href="${FONT_CSS}"><style>.deferred__skeleton{display:none!important}</style></noscript>`

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html) => {
    html.head.unshift(HEAD)
  })
})
