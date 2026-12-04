<template>
  <!-- 期間（2019.12 – 2024.06 / 2024.07 – 現在）。ledger の日付列に置く -->
  <span class="ledger__date">
    <time :datetime="from.iso">{{ from.numeric }}</time>
    <span class="ledger__dash" aria-hidden="true"> – </span>
    <span class="sr-only">{{ $localize('から', 'to') }}</span>
    <span v-if="current">{{ $localize('現在', 'Present') }}</span>
    <time v-else-if="to" :datetime="to.iso">{{ to.numeric }}</time>
  </span>
</template>

<script setup lang="ts">
interface Props {
  begin: string
  end?: string
  current?: boolean
}
const props = withDefaults(defineProps<Props>(), { end: '', current: false })
const { $localizedDate } = useNuxtApp()
const from = computed(() => $localizedDate(props.begin))
const to = computed(() => (props.end ? $localizedDate(props.end) : null))
</script>
