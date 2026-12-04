<template>
  <!--
    連絡（DESIGN.md §3.7）
      左：誘いの一行 → メール（大きな字＋コピー）→ ご用件 → ほかの場所
      右：名刺（和文は縦組の表、欧文は横組の裏）。md/lg 以上で右に留まり、狭い幅では末尾に置く
  -->
  <div class="contact" :class="{ 'contact--ja': isJa }">
    <h1 class="section-heading">
      <span>{{ $localize('連絡', 'Contact') }}</span>
    </h1>

    <div class="contact__body">
      <div class="contact__main">
        <section class="contact__intro">
          <!-- 和文は文節ごとに包み、折り返すときも語の途中で切れないようにする -->
          <p v-reveal class="contact__lede">
            <template v-if="isJa"
              ><span>まずは、</span><span>一通の</span><span>メールから。</span></template
            >
            <template v-else>Start with a single email.</template>
          </p>
          <p v-reveal class="contact__note">
            {{
              $localize(
                '共同研究や開発のご相談、講演・取材のご依頼など、どうぞお気軽にご連絡ください。',
                'For research collaboration, development consulting, talks or interviews, please feel free to write.'
              )
            }}
          </p>

          <div v-reveal class="contact__mail">
            <p class="contact__label">
              <font-awesome-icon :icon="['fas', 'envelope']" aria-hidden="true" />
              <span>{{ $localize('メール', 'Email') }}</span>
            </p>
            <a class="contact__address" :href="`mailto:${email}`"
              >{{ emailUser }}<wbr />@{{ emailHost }}</a
            >
            <div class="contact__actions">
              <button
                type="button"
                class="contact__copy"
                :class="{ 'contact__copy--done': copyState === 'done' }"
                data-copy
                @click="copyEmail"
              >
                <svg
                  class="contact__copy-icon"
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
                <span class="contact__copy-label">{{ copyLabel }}</span>
              </button>
            </div>
            <!-- コピーの結果は読み上げにも伝える -->
            <p class="sr-only" role="status" aria-live="polite">{{ copyStatus }}</p>
          </div>
        </section>

        <section class="contact__section" aria-labelledby="contact-topics">
          <h2 id="contact-topics" v-reveal class="contact__heading">
            {{ $localize('ご用件', 'What to write about') }}
          </h2>
          <dl class="topics">
            <div v-for="topic in topics" :key="topic.en" v-reveal class="topics__row">
              <dt>{{ $localize(topic.ja, topic.en) }}</dt>
              <dd>{{ $localize(topic.bodyJa, topic.bodyEn) }}</dd>
            </div>
          </dl>
        </section>

        <section class="contact__section" aria-labelledby="contact-elsewhere">
          <h2 id="contact-elsewhere" v-reveal class="contact__heading">
            {{ $localize('ほかの場所で', 'Elsewhere') }}
          </h2>
          <ul class="channels">
            <li v-for="item in channels" :key="item.title" v-reveal>
              <a
                class="channels__link no-underline"
                :href="item.link"
                target="_blank"
                rel="noopener noreferrer"
              >
                <font-awesome-icon
                  class="channels__icon"
                  :icon="[item.iconCategory, item.icon]"
                  fixed-width
                  aria-hidden="true"
                />
                <span class="channels__name">{{ item.title }}</span>
                <span class="channels__handle">{{ item.handle }}</span>
                <span class="channels__arrow" aria-hidden="true">↗</span>
                <span class="sr-only">{{
                  $localize('（新しいタブで開く）', '(opens in a new tab)')
                }}</span>
              </a>
            </li>
          </ul>
        </section>
      </div>

      <!--
        名刺。和文は縦組の表（漢字の氏名は訳さない印＝ヒーローと同じ扱い）、
        欧文は横組の裏。所属は CMS の profile「所属」から。朱の罫は落款として一本だけ。
      -->
      <aside class="contact__aside" :aria-label="$localize('名刺', 'Business card')">
        <div v-reveal class="card" :class="isJa ? 'card--ja' : 'card--en'">
          <div v-if="isJa" class="card__face" lang="ja">
            <ul v-if="affiliations.length" class="card__affil">
              <li v-for="line in affiliations" :key="line">{{ line }}</li>
            </ul>
            <p class="card__name">
              <span>佐々木</span><span>雄司</span>
              <span class="card__rule" aria-hidden="true"></span>
            </p>
          </div>
          <div v-else class="card__face">
            <p class="card__name">
              Yuji Sasaki
              <span class="card__name-ja" lang="ja">佐々木 雄司</span>
            </p>
            <span class="card__rule" aria-hidden="true"></span>
            <ul v-if="affiliations.length" class="card__affil">
              <li v-for="line in affiliations" :key="line">{{ line }}</li>
            </ul>
          </div>
          <p class="card__mail">{{ email }}</p>
        </div>
      </aside>
    </div>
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
    {
      name: 'description',
      content:
        '佐々木雄司への連絡はEmail(yuji@sasaki.dev)やTwitter(@pochidev001)から可能です．佐々木 雄司（ささき ゆうじ、1999年8月9日-）は，Bridge UI株式会社 社長，慶應義塾大学 政策メディア研究科 修士課程，エンジニア，研究者．専門はHuman-Computer Interaction，ユーザインタフェース，ソフトウェア開発，教育工学．WWDC17 Scholarship，STAT-DASHグランプリ優勝(総務大臣賞)，U22プログラミングコンテスト 商務情報政策局長賞などを受賞．2018年より孫正義育英財団 財団生．現在の研究は，新たな表計算インタフェース，脈波によるストレス測定を用いたUX評価手法，アイコンタクトを用いた家電操作，コンピュータを用いた創造性育成など．人間とコンピュータとのやりとりの最適化を通じて「思い通りに動くコンピュータ」を作り，人間の可能性を拡大することを目指している．また，プログラミングや人工知能に関する講座や，プログラミングや研究の指導も行っている．Yuji Sasaki can be contacted via Email (yuji@sasaki.dev) and Twitter (@pochidev001). Yuji Sasaki (9 August 1999-) is the president of Bridge UI Corporation, a masters degree student at the Graduate School of Media and Governance, Keio University, an engineer and researcher. He specialises in Human-Computer Interaction, User Interface, Software Development and Educational Engineering, and has won the WWDC17 Scholarship, the STAT-DASH Grand Prix Championship (Minister of Internal Affairs and Communications Award), the U22 Programming Contest Commerce and Information Policy Bureau Director-General Award, etc. Scholar, Masa-Son Foundation since 2018. His current research includes a new spreadsheet interface, a UX evaluation method using pulse wave stress measurement, home appliance operation using eye contact, and computer-based creativity development. His aim is to create "computers that work the way you want" through optimising the interaction between humans and computers, and to expand human potential. It also offers courses on programming and artificial intelligence, as well as guidance on programming and research.'
    },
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

const locale = useLocale()
const isJa = computed(() => locale.value === 'ja')

const emailUser = 'yuji'
const emailHost = 'sasaki.dev'
const email = `${emailUser}@${emailHost}`

/*
 * 名刺に載せる所属。CMS の profile（priority 0「所属」）の箇条書きをそのまま使う。
 * 取得できなければ氏名だけの名刺になる。
 */
const profile = await fetchProfile().catch(() => ({ items: [] as any[] }))
const affiliationItem = profile.items.find(
  (item) => !item.isTitleNeeded && item.title === '所属'
)
const affiliations = computed(() => {
  const html: string =
    $localize(affiliationItem?.content, affiliationItem?.contentEnglish) ?? ''
  return [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)]
    .map((m) =>
      m[1]
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .trim()
    )
    .filter(Boolean)
})

/*
 * ご用件。CMS の profile（経験・専門分野・紹介）と出版（講演・寄稿・メディア）に
 * 実際にある活動だけを挙げる。提供していないものを足さないこと。
 */
const topics = [
  {
    ja: '研究',
    en: 'Research',
    bodyJa: 'ユーザインタフェース、UX、教育工学、創造性の育成に関する共同研究',
    bodyEn:
      'Joint research on user interfaces, UX, educational technology and creativity development'
  },
  {
    ja: '開発・設計',
    en: 'Development',
    bodyJa:
      'アプリケーションの設計・開発、UX 評価手法やシステム設計のご相談（Bridge UI 株式会社）',
    bodyEn:
      'Application design and development; consulting on UX evaluation methods and system design (Bridge UI, Inc.)'
  },
  {
    ja: '講演・指導',
    en: 'Talks',
    bodyJa: 'プログラミング・人工知能に関する講演や講座、プログラミング・研究の指導',
    bodyEn:
      'Lectures and courses on programming and AI; mentoring in programming and research'
  },
  {
    ja: '取材・寄稿',
    en: 'Media',
    bodyJa: '取材、寄稿のご依頼',
    bodyEn: 'Interviews and contributed articles'
  }
]

const channels = [
  {
    title: 'X (Twitter)',
    link: 'https://twitter.com/pochidev001',
    handle: '@pochidev001',
    iconCategory: 'fab',
    icon: 'x-twitter'
  },
  {
    title: 'Facebook',
    link: 'https://www.facebook.com/ys8921',
    handle: 'ys8921',
    iconCategory: 'fab',
    icon: 'facebook'
  },
  {
    title: 'GitHub',
    link: 'https://github.com/jyu0414/',
    handle: 'jyu0414',
    iconCategory: 'fab',
    icon: 'github'
  },
  {
    title: 'Qiita',
    link: 'https://qiita.com/jyu0414',
    handle: 'jyu0414',
    iconCategory: 'fas',
    icon: 'q'
  },
  {
    title: 'LinkedIn',
    link: 'https://www.linkedin.com/in/yujisasaki/',
    handle: 'yujisasaki',
    iconCategory: 'fab',
    icon: 'linkedin'
  }
]

/* ---------- メールアドレスのコピー ---------- */
const copyState = ref<'idle' | 'done' | 'failed'>('idle')
let copyTimer: number | undefined

const copyLabel = computed(() => {
  if (copyState.value === 'done') return $localize('コピーしました', 'Copied')
  if (copyState.value === 'failed')
    return $localize('コピーできませんでした', 'Could not copy')
  return $localize('アドレスをコピー', 'Copy address')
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
 *   既定        : 一列。名刺は末尾（置いていく名刺）
 *   ≥ md（JA）  : 本文 | 名刺（縦長・縦組）。名刺はスクロール中も右に留まる
 *   ≥ lg（EN）  : 本文 | 名刺（横長・横組）
 * 本文の列の中は画面幅ではなく列の幅（container queries）で組む。
 * 罫は足さない：行は余白で区切り、線は hover で引かれる一本と名刺の縁だけ。
 */
.contact {
  --sub: color-mix(in srgb, currentColor 64%, transparent);
  --mono: ui-monospace, 'SFMono-Regular', Menlo, monospace;
}
.contact__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  row-gap: 4.5rem;
  margin-top: 2.5rem;
}
.contact__main {
  container-type: inline-size;
  min-width: 0;
}
.contact p {
  text-indent: 0;
}

/* ---------- 誘いの一行とメール ---------- */
.contact__lede {
  margin: 0;
  font-size: clamp(1.25rem, 6.5cqi, 2.125rem);
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: 0.06em;
  line-break: strict;
  text-wrap: balance;
}
.contact__lede span {
  display: inline-block;
}
.contact:not(.contact--ja) .contact__lede {
  font-size: clamp(1.5rem, 7.4cqi, 2.125rem);
  letter-spacing: 0.01em;
  line-height: 1.3;
}
.contact__note {
  margin: 1.25rem 0 0;
  max-width: 32rem;
  color: var(--sub);
  line-height: 2;
  line-break: strict;
}
.contact__mail {
  margin-top: 3.5rem;
}
.contact__label {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  margin: 0;
  color: var(--sub);
  font-size: 0.8125rem;
  letter-spacing: 0.12em;
  line-height: 1.6;
}
.contact__label svg {
  font-size: 0.75rem;
}
/* 下線は main.css の本文リンク（hover で墨の線が引き直される）をそのまま使う */
.contact__address {
  display: inline-block;
  margin-top: 0.5rem;
  font-size: clamp(1.625rem, 9.4cqi, 2.75rem);
  line-height: 1.35;
  letter-spacing: 0.02em;
  font-feature-settings: normal;
  overflow-wrap: anywhere;
}
.contact__actions {
  margin-top: 1rem;
}
.contact__copy {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  min-height: 2.75rem; /* タッチの的 */
  font-size: 0.875rem;
  line-height: 1.6;
  color: inherit;
  cursor: pointer;
}
.contact__copy-icon {
  flex: none;
  width: 1rem;
  height: 1rem;
}
.contact__copy-label {
  text-decoration-line: underline;
  text-decoration-color: #adafb8;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.3em;
  transition: text-decoration-color var(--dur-micro) ease;
}
.contact__copy:hover .contact__copy-label {
  text-decoration-color: currentColor;
}
/* コピー済み：下線を外し、チェックの線が一度だけ引かれる */
.contact__copy--done .contact__copy-label,
.contact__copy--done:hover .contact__copy-label {
  text-decoration-color: transparent;
}
.contact__copy--done .contact__copy-icon path {
  stroke-dasharray: 17;
  animation: contact-check 420ms var(--ease-rule) both;
}
@keyframes contact-check {
  from {
    stroke-dashoffset: 17;
  }
  to {
    stroke-dashoffset: 0;
  }
}

/* ---------- 節 ---------- */
.contact__section {
  margin-top: 4.5rem;
}
.contact__heading {
  margin: 0 0 0.75rem;
  color: var(--sub);
  font-size: 0.8125rem;
  font-weight: 400;
  letter-spacing: 0.12em;
  line-height: 1.6;
}

/* ご用件：見出し語 | 説明。狭い列では縦に積む */
.topics {
  margin: 0;
}
.topics__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  row-gap: 0.125rem;
  padding-block: 0.625rem;
  line-height: 1.8;
}
.topics dt {
  font-weight: 500;
  letter-spacing: 0.06em;
}
.topics dd {
  margin: 0;
  color: var(--sub);
  font-size: 0.9375rem;
  line-break: strict;
}
@container (min-width: 26rem) {
  .topics__row {
    grid-template-columns: 7.5rem minmax(0, 1fr);
    column-gap: 1.5rem;
    align-items: baseline;
  }
}

/* ほかの場所：印 | 名 | アカウント | ↗。行全体がリンク */
.channels {
  list-style: none;
  margin: 0;
  padding: 0;
}
.channels li {
  margin: 0;
}
.channels__link {
  position: relative;
  display: grid;
  grid-template-columns: 1.25rem minmax(0, 1fr) auto;
  grid-template-areas:
    'icon name arrow'
    '. handle arrow';
  column-gap: 1rem;
  align-items: center;
  padding-block: 0.75rem;
  line-height: 1.6;
}
.channels__icon {
  grid-area: icon;
  font-size: 1rem;
}
.channels__name {
  grid-area: name;
  letter-spacing: 0.04em;
}
.channels__handle {
  grid-area: handle;
  min-width: 0;
  color: var(--sub);
  font-family: var(--mono);
  font-size: 0.8125rem;
  letter-spacing: 0.02em;
  font-feature-settings: normal;
  overflow-wrap: anywhere;
}
.channels__arrow {
  grid-area: arrow;
  color: var(--sub);
  font-size: 0.875rem;
  transition: color var(--dur-micro) ease;
}
/* hover / focus：行の下に墨の罫が左から一本引かれる（罫は引かれる。§3.5） */
.channels__link::after {
  content: '';
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 1px;
  background-color: var(--line-ink);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 420ms var(--ease-ink);
}
.channels__link:hover::after,
.channels__link:focus-visible::after {
  transform: none;
}
.channels__link:hover .channels__arrow,
.channels__link:focus-visible .channels__arrow {
  color: inherit;
}
@container (min-width: 26rem) {
  .channels__link {
    grid-template-columns: 1.25rem 7.5rem minmax(0, 1fr) auto;
    grid-template-areas: 'icon name handle arrow';
    padding-block: 0.875rem;
  }
}

/* ---------- 名刺 ---------- */
.contact__aside {
  min-width: 0;
}
.card {
  position: relative;
  display: flex;
  box-sizing: border-box;
  padding: 1.75rem 1.75rem 3.25rem;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  border-radius: 2px;
  background-color: rgb(255 255 255 / 0.66);
}
@media (prefers-color-scheme: dark) {
  .card {
    background-color: rgb(255 255 255 / 0.045);
  }
}
.card__affil {
  list-style: none;
  margin: 0;
  padding: 0;
  color: var(--sub);
  font-size: 0.75rem;
  line-height: 1.7;
}
.card__affil li {
  margin: 0;
}
.card__name {
  margin: 0;
  font-weight: 500;
  white-space: nowrap;
}
.card__rule {
  display: block;
  flex: none;
  width: 1.5rem;
  height: 1px;
  background-color: #b0463c;
}
.card__mail {
  position: absolute;
  left: 1.75rem;
  bottom: 1.5rem;
  margin: 0;
  color: var(--sub);
  font-family: var(--mono);
  font-size: 0.6875rem;
  letter-spacing: 0.06em;
  line-height: 1;
  font-feature-settings: normal;
}

/* 表（和文）：縦長 55:91、縦組。右に所属、中央に氏名、氏名の下に朱の罫 */
.card--ja {
  width: 13.5rem;
  aspect-ratio: 55 / 91;
  justify-content: center;
}
.card--ja .card__face {
  /* 縦組では column が「右→左」に並ぶ：所属 → 氏名 */
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
  writing-mode: vertical-rl;
  /* 縦組は全角送り（§3.2） */
  font-feature-settings: normal;
}
.card--ja .card__affil {
  font-size: 0.6875rem;
  letter-spacing: 0.06em;
  line-height: 1.8;
}
.card--ja .card__name {
  display: flex;
  align-items: center;
  gap: 0.4em;
  padding-inline-start: 2.25rem;
  font-size: 2rem;
  line-height: 1;
  letter-spacing: 0.16em;
}
/* 朱の罫（落款）：氏名の下に短く置く。縦組の中でも横の線 */
.card--ja .card__rule {
  margin-top: 0.5rem;
}

/* 裏（欧文）：横長 91:55、横組 */
.card--en {
  width: min(100%, 21rem);
  aspect-ratio: 91 / 55;
  align-items: flex-start;
}
.card--en {
  flex-direction: column;
  padding-bottom: 1.5rem;
}
.card--en .card__mail {
  position: static;
  margin-top: auto;
  padding-top: 1.25rem;
}
.card--en .card__face {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  min-width: 0;
}
.card--en .card__name {
  display: flex;
  align-items: baseline;
  gap: 0.875rem;
  font-size: 1.625rem;
  line-height: 1.2;
  letter-spacing: 0.02em;
}
.card__name-ja {
  color: var(--sub);
  font-size: 0.75rem;
  font-weight: 400;
  letter-spacing: 0.16em;
}
.card--en .card__affil {
  line-height: 1.6;
}
.card--en .card__affil li + li {
  margin-top: 0.25rem;
}

/* ---------- 2列 ---------- */
@media (min-width: 768px) {
  .contact--ja .contact__body {
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 3rem;
  }
  .contact--ja .card {
    position: sticky;
    top: 3rem;
  }
}
@media (min-width: 1024px) {
  .contact__body {
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 3.5rem;
    margin-top: 3.5rem;
  }
  .contact--ja .contact__body {
    column-gap: 4.5rem;
  }
  .card {
    position: sticky;
    top: 3rem;
  }
  .card--en {
    width: 21rem;
  }
}
@media (min-width: 1280px) {
  .contact--ja .contact__body {
    column-gap: 6rem;
  }
  .card--ja {
    width: 15rem;
  }
  .card--ja .card__name {
    font-size: 2.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .channels__link::after {
    transition: none;
  }
  .contact__copy--done .contact__copy-icon path {
    animation: none;
  }
}
</style>
