<template>
  <!-- 連絡（DESIGN.md §3.7）：メールアドレスと SNS の名前だけ。説明の文は置かない -->
  <div class="contact">
    <h1 class="section-heading">
      <span>{{ $localize('連絡', 'Contact') }}</span>
    </h1>

    <div class="contact__body">
      <div v-reveal class="contact__mail">
        <a class="contact__address" :href="`mailto:${email}`"
          >{{ emailUser }}<wbr />@{{ emailHost }}</a
        >
        <button
          type="button"
          class="contact__copy"
          :class="{ 'contact__copy--done': copyState === 'done' }"
          :aria-label="copyLabel"
          :title="copyLabel"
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
        <!-- コピーの結果は読み上げに伝える -->
        <p class="sr-only" role="status" aria-live="polite">{{ copyStatus }}</p>
      </div>

      <ul class="channels" :aria-label="$localize('SNS', 'Social')">
        <li v-for="item in channels" :key="item.title" v-reveal>
          <a
            class="channels__link no-underline"
            :href="item.link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{{ item.title }}</span>
            <span class="channels__arrow" aria-hidden="true">↗</span>
            <span class="sr-only">{{
              $localize('（新しいタブで開く）', '(opens in a new tab)')
            }}</span>
          </a>
        </li>
      </ul>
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

const emailUser = 'yuji'
const emailHost = 'sasaki.dev'
const email = `${emailUser}@${emailHost}`

const channels = [
  { title: 'X (Twitter)', link: 'https://twitter.com/pochidev001' },
  { title: 'Facebook', link: 'https://www.facebook.com/ys8921' },
  { title: 'GitHub', link: 'https://github.com/jyu0414/' },
  { title: 'Qiita', link: 'https://qiita.com/jyu0414' },
  { title: 'LinkedIn', link: 'https://www.linkedin.com/in/yujisasaki/' }
]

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
  window.clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => {
    copyState.value = 'idle'
  }, 2600)
}

onBeforeUnmount(() => window.clearTimeout(copyTimer))
</script>

<style scoped>
/* 罫は足さない：行は余白で区切り、線は hover で引かれる一本だけ */
.contact {
  --sub: color-mix(in srgb, currentColor 64%, transparent);
}
.contact__body {
  container-type: inline-size;
  margin-top: 3rem;
}

/* ---------- メール ---------- */
.contact__mail {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 0.75rem;
}
/* 下線は main.css の本文リンク（hover で墨の線が引き直される）をそのまま使う */
.contact__address {
  font-size: clamp(1.625rem, 8.4cqi, 2.75rem);
  line-height: 1.35;
  letter-spacing: 0.02em;
  font-feature-settings: normal;
  overflow-wrap: anywhere;
}
.contact__copy {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 2.75rem; /* タッチの的 */
  height: 2.75rem;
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
/* コピー済み：チェックの線が一度だけ引かれる */
.contact__copy--done path {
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

/* ---------- SNS：名前と ↗ だけ ---------- */
.channels {
  list-style: none;
  margin: 3.5rem 0 0;
  padding: 0;
}
.channels li {
  margin: 0;
}
.channels__link {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 0.625rem;
  padding-block: 0.625rem;
  line-height: 1.6;
  letter-spacing: 0.04em;
}
.channels__arrow {
  color: var(--sub);
  font-size: 0.8125rem;
  transition: color var(--dur-micro) ease;
}
/* hover / focus：名前の下に墨の罫が左から一本引かれる（§3.5） */
.channels__link::after {
  content: '';
  position: absolute;
  inset-inline: 0;
  bottom: 0.375rem;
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

@media (prefers-reduced-motion: reduce) {
  .channels__link::after {
    transition: none;
  }
  .contact__copy--done path {
    animation: none;
  }
}
</style>
