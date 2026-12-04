<template>
  <indent-article>
    <template v-slot:title>{{ $localize('経歴', 'Biography') }}</template>
    <template v-slot:content>
      <!--
        年ごとにまとめた台帳。同じ年が続く行は年を伏せ（幅のある画面のみ）、
        年の切れ目にだけ淡い罫を引く（main.css の .ledger）。狭い画面では各行に年月を出す。
        行数が多いため、新しい年から MIN_VISIBLE 行に達するまで（年の切れ目で）を見せ、
        それより前は「すべて表示」の下にたたむ。たたんだ行は初めて開いたときに描画し、
        開くと同時に v-reveal の墨のワイプで順に現れる。
      -->
      <ol class="ledger ledger--compact">
        <biography-row v-for="row in recent" :key="row.item._id" :row="row" />
      </ol>

      <template v-if="older.length">
        <div class="ledger ledger--compact bio-toggle">
          <div class="ledger__row">
            <span class="ledger__date">{{ olderRange }}</span>
            <span class="ledger__main">
              <button
                ref="toggleButton"
                type="button"
                class="disclosure"
                :aria-expanded="open"
                aria-controls="biography-older"
                @click="toggle"
              >
                <span class="disclosure__icon" aria-hidden="true"></span>
                <span class="disclosure__label">{{
                  open
                    ? $localize('折りたたむ', 'Show less')
                    : $localize('すべて表示', 'Show all')
                }}</span>
                <span v-if="!open" class="disclosure__count">{{
                  $localize(`（${rows.length}件）`, `(${rows.length})`)
                }}</span>
              </button>
            </span>
          </div>
        </div>

        <div
          id="biography-older"
          class="bio-more"
          :class="{ 'bio-more--open': open }"
        >
          <div class="bio-more__clip">
            <ol v-if="rendered" class="ledger ledger--compact">
              <biography-row v-for="row in older" :key="row.item._id" :row="row" />
            </ol>
          </div>
        </div>
      </template>
    </template>
  </indent-article>
</template>

<script setup lang="ts">
import { defineComponent, h, type PropType, resolveDirective, withDirectives } from 'vue'

/** 最初に見せる行数の下限。年の途中では切らない */
const MIN_VISIBLE = 10
/** たたむ行がこれ以下なら、たたまずに全部見せる */
const MIN_FOLDED = 4

const { $localizedDate, $localize } = useNuxtApp()
const { items: _history } = await fetchHistory()

type Row = {
  item: (typeof _history)[number]
  date: ReturnType<typeof $localizedDate>
  sameYear: boolean
}

const rows = computed<Row[]>(() => {
  const list = [..._history].reverse()
  return list.map((item, index) => {
    const date = $localizedDate(item.date)
    const prev = index > 0 ? $localizedDate(list[index - 1].date) : null
    return { item, date, sameYear: prev?.yearNumber === date.yearNumber }
  })
})

const cut = computed(() => {
  const list = rows.value
  let i = Math.min(MIN_VISIBLE, list.length)
  while (i < list.length && list[i].sameYear) i++
  return list.length - i < MIN_FOLDED ? list.length : i
})
const recent = computed(() => rows.value.slice(0, cut.value))
const older = computed(() => rows.value.slice(cut.value))
const olderRange = computed(() => {
  const list = older.value
  if (!list.length) return ''
  const from = list[list.length - 1].date.yearNumber
  const to = list[0].date.yearNumber
  return from === to ? to : `${to} – ${from}`
})

// 開閉。初めて開くときに行を描画し、0fr の状態を一度確定させてから開く（高さの遷移を出すため）
const open = ref(false)
const rendered = ref(false)
const toggleButton = ref<HTMLButtonElement | null>(null)
async function toggle() {
  if (open.value) {
    // 開いた一覧の奥まで読み進めてから閉じると画面が末尾へ飛ぶので、ボタンを画面内に戻す
    const top = toggleButton.value?.getBoundingClientRect().top ?? 0
    if (top < 0) {
      window.scrollTo({ top: window.scrollY + top - window.innerHeight * 0.25, behavior: 'instant' })
    }
    open.value = false
    return
  }
  if (!rendered.value) {
    rendered.value = true
    await nextTick()
    document.getElementById('biography-older')?.getBoundingClientRect()
  }
  open.value = true
}

// 1行分。recent / older の両方で使う
const reveal = resolveDirective('reveal')
const BiographyRow = defineComponent({
  props: { row: { type: Object as PropType<Row>, required: true } },
  setup(props) {
    return () => {
      const { item, date, sameYear } = props.row
      const title = $localize(item.title, item.titleEnglish)
      const li = h(
        'li',
        { class: ['ledger__row', { 'ledger__row--continued': sameYear }] },
        [
          h('time', { class: 'ledger__date', datetime: date.iso }, [
            h(
              'span',
              { class: ['ledger__year', { 'ledger__year--repeat': sameYear }] },
              date.yearNumber
            ),
            h('span', `.${date.monthNumber}`)
          ]),
          h(
            'span',
            { class: 'ledger__main' },
            item.link
              ? h('a', { href: item.link, target: '_blank', rel: 'noopener noreferrer' }, title)
              : title
          )
        ]
      )
      return reveal ? withDirectives(li, [[reveal]]) : li
    }
  }
})
</script>

<style scoped>
/* 開閉ボタンの行：罫は引かず、日付列に畳んだ範囲（2022 – 1999）を添える */
.bio-toggle .ledger__row {
  padding-block: 0.5rem;
  align-items: center;
}

/*
 * たたんだ一覧。grid-template-rows 0fr ⇄ 1fr で高さを補間する（墨が入る ease）。
 * 閉じている間は visibility: hidden で読み上げ・Tab 移動の対象から外す
 * （閉じるときは高さの遷移が終わってから隠す）。
 */
.bio-more {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition:
    grid-template-rows var(--dur-rule) var(--ease-ink),
    visibility 0s linear var(--dur-rule);
}
.bio-more--open {
  grid-template-rows: 1fr;
  visibility: visible;
  transition:
    grid-template-rows var(--dur-rule) var(--ease-ink),
    visibility 0s;
}
.bio-more__clip {
  min-height: 0;
  overflow: hidden;
  /* フォーカスの輪郭（outline-offset 2px）が左右で切れないよう、はみ出しを少し許す */
  padding-inline: 4px;
  margin-inline: -4px;
}
@media (prefers-reduced-motion: reduce) {
  .bio-more,
  .bio-more--open {
    transition: none;
  }
}
</style>
