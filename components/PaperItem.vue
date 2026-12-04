<template>
  <!--
    論文1件。印（査読あり）| 題名 / 著者・掲載先・年 の2列グリッドにして、
    印の有無で題名の書き出し位置がずれないようにする。
  -->
  <div class="paper">
    <span class="paper__mark">
      <font-awesome-icon
        v-if="isReviewed(paper.category)"
        icon="circle-check"
        :title="$localize('査読あり', 'Peer-reviewed')"
      />
    </span>
    <span class="paper__title">
      <underlined-link
        :link="paper.link"
        :label="$localize(paper.title, paper.titleEnglish)"
      />
    </span>
    <p class="paper__meta">
      {{ paper.authors.map((a) => a.data).join(', ') }}
      <span aria-hidden="true"> — </span>
      {{ paper.book ? paper.book : paper.conference }},
      <span class="paper__year">{{ paper.year }}</span>
      <span class="paper__actions">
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
        <a
          v-if="paper.link"
          :href="paper.link"
          target="_blank"
          rel="noopener noreferrer"
          class="paper__action"
          :aria-label="$localize('論文リンクを開く', 'Open paper link')"
          :title="$localize('論文を開く', 'Open paper')"
        >
          <font-awesome-icon icon="link" aria-hidden="true" />
        </a>
      </span>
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
.paper {
  display: grid;
  grid-template-columns: 1rem minmax(0, 1fr);
  column-gap: 0.75rem;
  align-items: baseline;
}
.paper__mark {
  font-size: 0.875rem;
  color: color-mix(in srgb, currentColor 80%, transparent);
}
.paper__title {
  min-width: 0;
  line-height: 1.7;
  overflow-wrap: anywhere;
  text-wrap: pretty;
}
.paper__meta {
  grid-column: 2;
  margin: 0.25rem 0 0;
  text-indent: 0;
  font-size: 0.875rem;
  line-height: 1.75;
  color: color-mix(in srgb, currentColor 64%, transparent);
  overflow-wrap: anywhere;
}
.paper__year {
  font-variant-numeric: tabular-nums;
}
.paper__actions {
  display: inline-flex;
  gap: 0.25rem;
  margin-left: 0.5rem;
  vertical-align: baseline;
}
/* 押しやすさのため、見た目より大きい当たり判定（約32px）を取る */
.paper__action {
  display: inline-grid;
  place-items: center;
  min-width: 2rem;
  min-height: 2rem;
  margin-block: -0.5rem;
  border-radius: 9999px;
  text-decoration: none;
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
