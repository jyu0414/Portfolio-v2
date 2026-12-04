<template>
  <!--
    紹介ページの目次（DESIGN.md §3.4）。
      sidebar : md 以上、サイドバーの「紹介」の下に入れ子で置く。読んでいる節の文字を濃くし、短い目盛りを引く
      inline  : md 未満、ヒーローの下に置く横一列の目次（罫は引かず余白で区切る）
    クリックで節の見出しへスクロールし（reduced-motion では瞬時）、見出しへフォーカスを移す。
  -->
  <nav
    class="page-toc"
    :class="`page-toc--${variant}`"
    :aria-label="hydrated ? $localize('このページの目次', 'On this page') : undefined"
  >
    <!-- 骨組み（静的 HTML）にも入るので、言語で変わる文字は <loc>、属性はハイドレーション後に付ける（§3.8） -->
    <span v-if="variant === 'inline'" class="page-toc__label" aria-hidden="true"
      ><loc ja="目次" en="Contents"
    /></span>
    <ol class="page-toc__list">
      <li v-for="(s, i) in sections" :key="s.id" class="page-toc__item">
        <a
          class="page-toc__link no-underline"
          :class="{ 'page-toc__link--current': variant === 'sidebar' && current === s.id }"
          :href="`#${s.id}`"
          :aria-current="variant === 'sidebar' && current === s.id ? 'location' : undefined"
          @click="go($event, s.id)"
        >
          <span v-if="variant === 'inline'" class="page-toc__num" aria-hidden="true">{{ i + 1 }}</span>
          <loc :ja="s.ja" :en="s.en" />
        </a>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
interface Props {
  variant?: 'sidebar' | 'inline'
}
const props = withDefaults(defineProps<Props>(), { variant: 'inline' })
const hydrated = useHydrated()

// 各節の id は pages/index.vue で付ける
const sections = [
  { id: 'profile', ja: 'プロフィール', en: 'Profile' },
  { id: 'biography', ja: '経歴', en: 'Biography' },
  { id: 'career', ja: '職歴', en: 'Career' }
]

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

function go(event: MouseEvent, id: string) {
  const target = document.getElementById(id)
  if (!target) return
  event.preventDefault()
  target.scrollIntoView({
    behavior: reducedMotion() ? 'auto' : 'smooth',
    block: 'start'
  })
  // キーボード操作の続きが節の頭から始まるよう、見出しへフォーカスを移す
  const heading = target.querySelector<HTMLElement>('h1') ?? target
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  heading.focus({ preventScroll: true })
  current.value = id
}

// 現在地（サイドバーのみ）：画面の上から 30% の線を越えた最後の節。末尾まで来たら最後の節
const current = ref<string | null>(null)
let frame = 0
function measure() {
  frame = 0
  const line = window.innerHeight * 0.3
  const atEnd =
    window.scrollY + window.innerHeight >=
    document.documentElement.scrollHeight - 2
  let found: string | null = null
  for (const s of sections) {
    const el = document.getElementById(s.id)
    if (el && el.getBoundingClientRect().top <= line) found = s.id
  }
  if (atEnd && found) found = sections[sections.length - 1].id
  current.value = found
}
function schedule() {
  if (!frame) frame = window.requestAnimationFrame(measure)
}

onMounted(() => {
  if (props.variant !== 'sidebar') return
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  schedule()
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  if (frame) window.cancelAnimationFrame(frame)
})
</script>

<style scoped>
.page-toc {
  --toc-sub: color-mix(in srgb, currentColor 64%, transparent);
  font-size: 0.8125rem;
  line-height: 1.6;
}
.page-toc__list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.page-toc__item {
  margin: 0;
}
.page-toc__link {
  color: var(--toc-sub);
  text-decoration: none;
  transition: color var(--dur-micro) ease;
}
.page-toc__link:hover,
.page-toc__link--current {
  color: inherit;
}

/* ---------- inline（md 未満） ---------- */
.page-toc--inline {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 1.25rem;
  row-gap: 0.25rem;
  margin-block: 2.5rem 0;
}
.page-toc--inline .page-toc__label {
  color: var(--toc-sub);
  letter-spacing: 0.12em;
}
.page-toc--inline .page-toc__list {
  display: flex;
  flex-wrap: wrap;
  column-gap: 1.25rem;
  row-gap: 0.25rem;
}
.page-toc--inline .page-toc__link {
  color: inherit;
  /* 指で押しやすい高さを確保する */
  display: inline-flex;
  align-items: baseline;
  gap: 0.375rem;
  padding-block: 0.375rem;
}
.page-toc__num {
  color: var(--toc-sub);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}

/* ---------- sidebar（md 以上） ---------- */
.page-toc--sidebar {
  display: none;
}
@media (min-width: 768px) {
  .page-toc--sidebar {
    display: block;
    /* 「紹介」の文字の頭（目盛り 1.25rem + 間 0.75rem）にそろえる */
    margin-top: -0.375rem;
    padding-left: 2rem;
    position: relative;
  }
  .page-toc--sidebar .page-toc__item + .page-toc__item {
    margin-top: 0.375rem;
  }
  .page-toc--sidebar .page-toc__link {
    position: relative;
    display: block;
  }
  /* 読んでいる節：文字の左に短い目盛りが引かれる（「紹介」の朱の印の下にそろう） */
  .page-toc--sidebar .page-toc__link::before {
    content: '';
    position: absolute;
    left: -1.375rem;
    top: 50%;
    width: 0.875rem;
    height: 1px;
    background-color: currentColor;
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 320ms var(--ease-ink);
  }
  .page-toc--sidebar .page-toc__link--current::before {
    transform: scaleX(1);
  }
}
@media (prefers-reduced-motion: reduce) {
  .page-toc--sidebar .page-toc__link::before {
    transition: none;
  }
}
</style>
