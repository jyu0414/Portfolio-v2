<template>
  <!--
    連絡（DESIGN.md §3.7）：言葉は見出し・メールアドレス・SNS の名前だけ。面白さは組みと動きで出す。
      上：縦組の見出し（右上）と、一字ずつ墨が入るメールアドレス＋寸法線
      下：番号を振った SNS の索引（md 以上では画面の下端に据える）
  -->
  <div
    class="contact"
    :class="{ 'contact--flat': flat }"
  >
    <!--
      このページは CMS を使わないので、静的 HTML に全部入る（骨組みなし。DESIGN.md §3.8）。
      表示言語は静的 HTML の時点で決まらないため、言語で変わる文字は <loc>、属性はハイドレーション後に付け、
      言語で変わる組み（見出しの字間）は <html data-locale> で切り替える
    -->
    <h1 v-if="flat" class="section-heading contact__heading">
      <span><loc ja="連絡" en="Contact" /></span>
    </h1>
    <h1 v-else class="contact__title"><loc ja="連絡" en="Contact" /></h1>

    <div class="contact__mail">
      <div class="contact__plate">
        <span class="contact__seal" aria-hidden="true"></span>
        <!-- 一字ずつ墨を入れるため字を span に分ける。読み上げは aria-label に任せる -->
        <a class="contact__address no-underline" :href="`mailto:${email}`" :aria-label="email">
          <span :key="inkRun" aria-hidden="true"
            ><span
              v-for="(ch, i) in email"
              :key="i"
              class="contact__ch"
              :style="{ '--i': i }"
              >{{ ch }}</span
            ></span
          >
        </a>
        <!-- 寸法線：アドレスの幅に引かれる罫。右端にコピー -->
        <div class="contact__measure">
          <span class="contact__line" aria-hidden="true"
            ><span :key="inkRun" class="contact__line-ink"></span
          ></span>
          <button
            type="button"
            class="contact__copy"
            :class="{ 'contact__copy--done': copyState === 'done' }"
            :aria-label="hydrated ? copyLabel : undefined"
            :title="hydrated ? copyLabel : undefined"
            data-copy
            @click="copyEmail"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1"
              aria-hidden="true"
            >
              <path
                v-if="copyState === 'done'"
                d="M2.5 8.5l3.5 3.5 7.5-8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <template v-else>
                <rect x="5.5" y="5.5" width="8" height="8" />
                <path d="M10.5 5.5v-3h-8v8h3" />
              </template>
            </svg>
          </button>
        </div>
      </div>
      <!-- コピーの結果は読み上げに伝える -->
      <p class="sr-only" role="status" aria-live="polite">{{ copyStatus }}</p>
    </div>

    <ul class="channels" :aria-label="hydrated ? $localize('SNS', 'Social') : undefined">
      <li
        v-for="(item, index) in channels"
        :key="item.title"
        v-reveal
        class="channels__item"
      >
        <a
          class="channels__link no-underline"
          :href="item.link"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="channels__index" aria-hidden="true">{{
            String(index + 1).padStart(2, '0')
          }}</span>
          <span class="channels__name">{{ item.title }}</span>
          <span class="channels__arrow" aria-hidden="true">↗</span>
          <span class="sr-only"
            ><loc ja="（新しいタブで開く）" en="(opens in a new tab)"
          /></span>
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
const { $localize } = useNuxtApp()

useHead({
  title: $localize('連絡 - 佐々木 雄司', 'Contact - SASAKI, Yuji'),
  htmlAttrs: {
    lang: $localize('ja', 'en'),
    prefix:
      'og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# article: http://ogp.me/ns/article#'
  },
  meta: [
    ...descriptionMeta($localize('佐々木 雄司への連絡先。メール（yuji@sasaki.dev）と各種SNS。', 'Contact Yuji Sasaki by email (yuji@sasaki.dev) or on social media.')),
    {
      name: 'author',
      content: $localize('佐々木 雄司', 'SASAKI, Yuji')
    },
    {
      name: 'keywords',
      content:
        '佐々木,雄司,Yuji,Sasaki,関西学院,慶應義塾大学,プログラマ,ソフトウェア,孫正義育英財団,Swift,プログラミング,Human-Computer Interaction,UI,User Interface,UX,教育工学,Kwansei Gakuin, Keio University, Programmer, Software, ユーザインタフェース, Masa-son Foundation, Programming, Creativity, Computational Thinking, 創造性, WWDC, Twitter, Qiita, GitHub, Email, Facebook'
    },
    {
      property: 'og:title',
      content: $localize('連絡 - 佐々木 雄司', 'Contact - SASAKI, Yuji')
    },
    {
      property: 'og:type',
      content: 'article'
    },
    {
      property: 'og:url',
      content: 'https://sasaki.dev/contact'
    }
  ]
})

const hydrated = useHydrated()
/* 見出しを他のページと同じ横組＋引出線にする版（/contact?flat で確認できる） */
const route = useRoute()
const flat = computed(() => 'flat' in route.query)

const email = 'yuji@sasaki.dev'

const channels = [
  { title: 'X (Twitter)', link: 'https://twitter.com/pochidev001' },
  { title: 'Facebook', link: 'https://www.facebook.com/ys8921' },
  { title: 'GitHub', link: 'https://github.com/jyu0414/' },
  { title: 'Qiita', link: 'https://qiita.com/jyu0414' },
  { title: 'LinkedIn', link: 'https://www.linkedin.com/in/yujisasaki/' }
]

/*
 * 入場は静的 HTML の時点から CSS で始まる。書体（Shippori Mincho）が届くまでは <html class="fonts-pending">
 * （server/plugins/first-paint.ts。上限 1.2 秒）で止めておき、字形が途中で入れ替わらないようにする。
 * ハイドレーションでは DOM がそのまま引き継がれるので、墨入れは途中から始め直さない。
 * inkRun を進めると字と墨の罫の span が作り直され、墨入れがもう一度走る（コピーしたとき）。
 */
const inkRun = ref(0)

/* ---------- メールアドレスのコピー ---------- */
const copyState = ref<'idle' | 'done' | 'failed'>('idle')
let copyTimer: number | undefined

const copyLabel = computed(() => {
  if (copyState.value === 'done') return $localize('コピーしました', 'Copied')
  if (copyState.value === 'failed')
    return $localize('コピーできませんでした', 'Could not copy')
  return $localize('メールアドレスをコピー', 'Copy email address')
})
/* 読み上げ用。待機中は空にしておき、結果が出たときだけ伝える */
const copyStatus = computed(() => {
  if (copyState.value === 'done')
    return $localize(
      `メールアドレス ${email} をコピーしました`,
      `Email address ${email} copied to clipboard`
    )
  if (copyState.value === 'failed')
    return $localize(
      'コピーできませんでした。アドレスを選択してコピーしてください',
      'Could not copy. Please select the address and copy it manually'
    )
  return ''
})

async function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      /* 権限がない・非セキュアな文脈では下の方法へ */
    }
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  area.remove()
  return ok
}

async function copyEmail(event: MouseEvent) {
  const button = event.currentTarget as HTMLElement | null
  const ok = await writeClipboard(email)
  button?.focus({ preventScroll: true })
  copyState.value = ok ? 'done' : 'failed'
  if (ok) inkRun.value++
  window.clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => {
    copyState.value = 'idle'
  }, 2600)
}

onBeforeUnmount(() => window.clearTimeout(copyTimer))
</script>

<style scoped>
/*
 * Layout
 *   既定  : 見出し（縦組・右上）/ メール / SNS（行の台帳）
 *   ≥ md  : 画面の高さいっぱいを一枚として使う。上段に メール｜見出し、下端に SNS
 *   ≥ lg  : SNS は5列の索引
 * 言葉は足さない。罫（寸法線・索引の罫）は引かれ、墨（字）は置かれる（§3.5）。
 */
.contact {
  --sub: color-mix(in srgb, currentColor 64%, transparent);
  --mono: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas:
    '. title'
    'mail mail'
    'list list';
  row-gap: 3.5rem;
}

/* ---------- 見出し（縦組。ヒーローの氏名と同じ寸法・同じ位置） ---------- */
.contact__title {
  grid-area: title;
  margin: 0;
  writing-mode: vertical-rl;
  font-size: 2rem;
  line-height: 1;
  letter-spacing: 0.2em;
  font-weight: 500;
  color: color-mix(in srgb, currentColor 88%, transparent);
  font-feature-settings: normal;
  white-space: nowrap;
}
:root[data-locale='en'] .contact__title {
  letter-spacing: 0.06em;
}
/*
 * 見出しの長さを書体に依らず決めておく（§3.8）。見出しは静的 HTML から出るので、本文書体が届く前は代わりの書体で組まれる。
 * 縦の長さが書体で変わると、書体の差し替えでメールと SNS が押し下げられる（狭い画面で起きた）。
 * JA は 2 字 ×（1em ＋ 字間 0.2em）、EN は Shippori Mincho で測った長さ。md 以上は格子の高さに伸びるので要らない
 */
@media (max-width: 767px) {
  .contact__title {
    height: 2.4em;
  }
  :root[data-locale='en'] .contact__title {
    height: 4.12em;
  }
}

/* ---------- メール ---------- */
.contact__mail {
  grid-area: mail;
  container-type: inline-size;
  min-width: 0;
}
.contact__plate {
  display: inline-flex;
  flex-direction: column;
  max-width: 100%;
}
/* 朱の罫（落款）：動かさず、最後に置く */
.contact__seal {
  width: 3rem;
  height: 1px;
  margin-bottom: 1.75rem;
  background-color: #b0463c;
}
.contact__address {
  display: block;
  font-size: clamp(1.5rem, 11.2cqi, 3.75rem);
  line-height: 1.3;
  letter-spacing: 0.02em;
  font-feature-settings: normal;
  white-space: nowrap;
}
/* 余白はマスクが字の張り出し（j・y の下など）を切らないため。同じ量の負のマージンで打ち消す */
.contact__ch {
  --reveal: 140%;
  display: inline-block;
  padding: 0.12em 0.06em 0.2em;
  margin: -0.12em -0.06em -0.2em;
}

/* 寸法線：アドレスの幅に引く罫と両端の目盛り。hover / focus とコピーで墨の線が引き直される */
.contact__measure {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-top: 0.75rem;
}
.contact__line {
  position: relative;
  flex: 1 1 0;
  height: 1px;
  background-color: var(--line-faint);
  transform-origin: left center;
}
.contact__line::before,
.contact__line::after {
  content: '';
  position: absolute;
  top: -3px;
  width: 1px;
  height: 7px;
  background-color: var(--sub);
}
.contact__line::before {
  left: 0;
}
.contact__line::after {
  right: 0;
}
.contact__line-ink {
  position: absolute;
  inset: 0;
  background-color: var(--line-ink);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 520ms var(--ease-ink);
}
.contact__plate:has(.contact__address:hover) .contact__line-ink,
.contact__plate:has(.contact__address:focus-visible) .contact__line-ink {
  transform: none;
}
.contact__copy {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 2.75rem; /* タッチの的 */
  height: 2.75rem;
  margin: -1rem -0.875rem -1rem 0;
  color: var(--sub);
  cursor: pointer;
  transition: color var(--dur-micro) ease;
}
.contact__copy:hover,
.contact__copy:focus-visible,
.contact__copy--done {
  color: inherit;
}
.contact__copy svg {
  width: 1rem;
  height: 1rem;
}

/* ---------- SNS：番号｜名｜↗ ---------- */
.channels {
  grid-area: list;
  list-style: none;
  margin: 0;
  padding: 0;
}
.channels__item {
  margin: 0;
  --wipe-dir: to right; /* 罫ごと左→右に現れる（台帳の行と同じ） */
}
.channels__link {
  position: relative;
  display: grid;
  grid-template-columns: 2.75rem minmax(0, 1fr) auto;
  grid-template-areas: 'index name arrow';
  align-items: baseline;
  padding-block: 1rem;
  border-top: 1px solid var(--line-faint);
  line-height: 1.6;
}
.channels__index {
  grid-area: index;
  color: var(--sub);
  font-family: var(--mono);
  font-size: 0.6875rem;
  letter-spacing: 0.08em;
  font-feature-settings: normal;
}
.channels__name {
  grid-area: name;
  letter-spacing: 0.04em;
}
.channels__arrow {
  grid-area: arrow;
  color: var(--sub);
  font-size: 0.8125rem;
  transition: color var(--dur-micro) ease;
}
/* hover / focus：行の罫の上を、墨の線が左から引き直す */
.channels__link::before {
  content: '';
  position: absolute;
  inset-inline: 0;
  top: -1px;
  height: 1px;
  background-color: var(--line-ink);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 520ms var(--ease-ink);
}
.channels__link:hover::before,
.channels__link:focus-visible::before {
  transform: none;
}
.channels__link:hover .channels__arrow,
.channels__link:focus-visible .channels__arrow {
  color: inherit;
}

/* ---------- 画面いっぱいの構図 ---------- */
@media (min-width: 768px) {
  .contact {
    /* main の上余白（3rem）とサイドバーの下余白（2.5rem）を除いた高さ。SNS の下端が言語切替と揃う */
    min-height: max(32rem, calc(100svh - 5.5rem));
    grid-template-rows: minmax(0, 1fr) auto;
    grid-template-areas:
      'mail title'
      'list list';
    column-gap: 2.5rem;
    row-gap: 4rem;
  }
  .contact__mail {
    align-self: center;
  }
}
@media (min-width: 1024px) {
  .channels {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    column-gap: 1.75rem;
  }
  .channels__link {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'index arrow'
      'name name';
    row-gap: 1.75rem;
    padding-block: 0.875rem 0.25rem;
  }
}

/* 見出しを他のページと同じ横組＋引出線にする版 */
.contact--flat {
  grid-template-areas:
    'title title'
    'mail mail'
    'list list';
}
.contact__heading {
  grid-area: title;
  margin-bottom: 0;
}
@media (min-width: 768px) {
  .contact--flat {
    grid-template-rows: auto minmax(0, 1fr) auto;
    grid-template-areas:
      'title title'
      'mail mail'
      'list list';
  }
}

/* ---------- 入場とコピー（罫と墨） ---------- */
@media (prefers-reduced-motion: no-preference) {
  /* 一字ずつ、書く向き（左→右）に墨が入る。コピーするともう一度入る */
  .contact__ch {
    mask-image: linear-gradient(
      to right,
      #000 calc(var(--reveal) - 40%),
      transparent var(--reveal)
    );
    animation: contact-ink 800ms var(--ease-ink) calc(150ms + var(--i) * 45ms)
      backwards;
  }
  .contact__title {
    mask-image: linear-gradient(
      to bottom,
      #000 calc(var(--reveal) - 30%),
      transparent var(--reveal)
    );
    --reveal: 140%;
    animation: contact-ink 1000ms var(--ease-ink) 100ms backwards;
  }
  /* 寸法線：墨で引かれ、引き終わると淡い罫に落ち着く */
  .contact__line {
    animation: rule-draw-x var(--dur-rule) var(--ease-rule) 500ms backwards;
  }
  .contact__line-ink {
    animation: contact-line var(--dur-sheet) linear 500ms backwards;
  }
  .contact__copy {
    animation: contact-fade 400ms linear 1300ms backwards;
  }
  .contact__seal {
    animation: contact-fade 240ms linear 1600ms backwards;
  }
  /* チェックの線が一度だけ引かれる */
  .contact__copy--done path {
    stroke-dasharray: 17;
    animation: contact-check 420ms var(--ease-rule) both;
  }
  /* 書体が届くまで開始を保留 */
  :root.fonts-pending .contact__ch,
  :root.fonts-pending .contact__title,
  :root.fonts-pending .contact__line,
  :root.fonts-pending .contact__line-ink,
  :root.fonts-pending .contact__copy,
  :root.fonts-pending .contact__seal {
    animation-play-state: paused;
  }
}
@keyframes contact-ink {
  from {
    --reveal: 0%;
    opacity: 0;
  }
}
@keyframes contact-line {
  0% {
    transform: scaleX(0);
    opacity: 1;
    animation-timing-function: var(--ease-rule);
  }
  70% {
    transform: scaleX(1);
    opacity: 1;
  }
  100% {
    transform: scaleX(1);
    opacity: 0;
  }
}
@keyframes contact-fade {
  from {
    opacity: 0;
  }
}
@keyframes contact-check {
  from {
    stroke-dashoffset: 17;
  }
  to {
    stroke-dashoffset: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .contact__line-ink,
  .channels__link::before {
    transition: none;
  }
}
</style>
