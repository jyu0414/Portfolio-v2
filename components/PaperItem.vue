<template>
  <!--
    論文1件（台帳 .ledger の本文列に入る）。題名 / 著者 — 掲載先 · 査読あり。
    査読の有無はアイコンの列ではなく補足の末尾に文字で添え、題名の書き出しを揃える。
  -->
  <div class="paper ledger__main">
    <span class="paper__title">
      <underlined-link
        :link="paper.link"
        :label="$localize(paper.title, paper.titleEnglish)"
      />
    </span>
    <p class="paper__meta">
      {{ paper.authors.map((a) => a.data).join(', ') }}
      <span aria-hidden="true"> — </span>
      {{ paper.book ? paper.book : paper.conference }}
      <template v-if="isReviewed(paper.category)">
        <span aria-hidden="true"> · </span>
        <span class="paper__reviewed">{{ $localize('査読あり', 'Peer-reviewed') }}</span>
      </template>
      <button
        v-if="paper.bibtex || paper.cite"
        type="button"
        class="paper__action"
        :aria-label="$localize('引用を表示', 'Show citation')"
        :title="$localize('引用', 'Cite')"
        @click="emit('show', paper.cite, paper.bibtex)"
      >
        <font-awesome-icon icon="quote-right" aria-hidden="true" />
      </button>
    </p>
  </div>
</template>

<script setup lang="ts">
import type { Paper } from '~~/@types/newt'

interface Props {
  paper: Paper
}

defineProps<Props>()
const emit = defineEmits<{
  (e: 'show', text: string, bibtex: string): void
}>()

const isReviewed = (category: string) => {
  return [
    'paper-reviewed',
    'conference-reviewed',
    'domestic-conference-reviewed'
  ].includes(category)
}
</script>

<style scoped>
.paper__title {
  display: block;
  line-height: 1.7;
  text-wrap: pretty;
}
.paper__meta {
  margin: 0.25rem 0 0;
  text-indent: 0;
  font-size: 0.875rem;
  line-height: 1.75;
  color: var(--ledger-sub, color-mix(in srgb, currentColor 64%, transparent));
  overflow-wrap: anywhere;
}
.paper__reviewed {
  white-space: nowrap;
}
/* 押しやすさのため、見た目より大きい当たり判定（約32px）を取る */
.paper__action {
  display: inline-grid;
  place-items: center;
  min-width: 2rem;
  min-height: 2rem;
  margin-block: -0.5rem;
  margin-left: 0.25rem;
  vertical-align: baseline;
  border-radius: 9999px;
  font-size: 0.8125rem;
  color: inherit;
  transition: color 150ms ease, background-color 150ms ease;
}
.paper__action:hover {
  color: #0c2340;
  background-color: color-mix(in srgb, currentColor 8%, transparent);
}
@media (prefers-color-scheme: dark) {
  .paper__action:hover {
    color: #ffffff;
  }
}
</style>
