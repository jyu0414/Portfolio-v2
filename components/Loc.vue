<template>
  <!--
    言語で変わる短い文字（ナビ・見出しなど、静的 HTML に含まれる枠の文字）。DESIGN.md §3.8。
    ハイドレーションが済むまでは日英の両方を出し、<html data-locale> に応じて CSS で片方だけを見せる
    （main.css の .i18n-ja / .i18n-en）。済んだら表示言語の文字だけにする。見た目は変わらない。
  -->
  <template v-if="hydrated">{{ locale === 'ja' ? ja : en }}</template>
  <template v-else><span class="i18n-ja">{{ ja }}</span><span class="i18n-en">{{ en }}</span></template>
</template>

<script setup lang="ts">
defineProps<{ ja: string; en: string }>()
const hydrated = useHydrated()
const locale = useLocale()
</script>
