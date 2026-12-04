/**
 * 読み込み画面（DESIGN.md §3.8）を、事前生成するすべての HTML（各ページ・200.html・404.html）に直接書き込む。
 *
 * 本文は app.vue の <client-only> の中にあり、静的 HTML には外側の景と著作権表示しか入らない。
 * JS とデータが揃うまでのあいだ、それだけが見えていたのを、紙（または墨）の一枚で覆う。
 *   - Vue の外（#__nuxt の前）に置くので、ハイドレーションの対象にならない
 *   - 見た目は head に直接書いた CSS だけで成り立つ（外部 CSS や JS を待たずに最初の描画から出る）
 *   - 外すのは plugins/site-loader.client.ts。JS が動かなくても CSS の安全弁で 18 秒後に消える
 *
 * あわせて本文書体（Google Fonts の CSS）を描画を止めない読み方に変える。読み込み画面が本文を覆っているので、
 * 書体の CSS を待って最初の描画を遅らせる理由がない。書体の到着は client 側で待ってから画面を開ける。
 */
export const FONT_CSS =
  'https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500;700&display=swap'

// 色は §3.1 のトークンのみ（primary #0C2340 / white、罫は secondary #ADAFB8 の淡色）。朱は使わない
const STYLE = /* css */ `
#site-loader{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.75rem;background:#fff;color:#0c2340;transition:opacity 560ms cubic-bezier(.4,0,.2,1);animation:sl-safety 480ms linear 18s forwards}
#site-loader.site-loader--leaving{opacity:0;pointer-events:none}
.sl-mark{width:7rem;aspect-ratio:1908.91/1035.14;background:currentColor;-webkit-mask:url(/signature.svg) center/contain no-repeat;mask:url(/signature.svg) center/contain no-repeat;opacity:0;animation:sl-in 700ms linear 300ms forwards}
.sl-rule{position:relative;width:7rem;height:1px;background:rgb(173 175 184/.4);opacity:0;animation:sl-in 700ms linear 300ms forwards}
.sl-rule i{position:absolute;inset:0;background:currentColor;transform:scaleX(0);transform-origin:left center}
.sl-creep{animation:sl-creep 10s cubic-bezier(.3,.55,.45,1) 300ms forwards}
.sl-bar{transform:scaleX(var(--sl-p,0))!important;transition:transform 420ms cubic-bezier(.65,0,.35,1)}
#site-loader:not(.site-loader--leaving)~#__nuxt *{animation-play-state:paused!important}
@keyframes sl-in{to{opacity:.88}}
@keyframes sl-creep{to{transform:scaleX(.85)}}
@keyframes sl-safety{to{opacity:0;visibility:hidden}}
@media (prefers-color-scheme:dark){#site-loader{background:#0c2340;color:#fff}.sl-rule{background:rgb(255 255 255/.18)}}
@media (prefers-reduced-motion:reduce){#site-loader{transition:none}.sl-mark,.sl-rule{animation:none;opacity:.88}.sl-rule i{display:none}}
`
  .replace(/\n/g, '')

const MARKUP =
  '<div id="site-loader" aria-hidden="true"><div class="sl-mark"></div><div class="sl-rule"><i class="sl-creep"></i><i class="sl-bar"></i></div></div>'

const FONT_LINKS =
  `<link rel="preload" as="style" href="${FONT_CSS}" data-site-font onload="this.onload=null;this.rel='stylesheet'">` +
  `<noscript><link rel="stylesheet" href="${FONT_CSS}"><style>#site-loader{display:none}</style></noscript>`

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html) => {
    html.head.push(`<style id="site-loader-style">${STYLE}</style>`, FONT_LINKS)
    html.bodyPrepend.unshift(MARKUP)
  })
})
