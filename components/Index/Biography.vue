<template>
  <indent-article>
    <template v-slot:title>{{ $localize('経歴', 'Biography') }}</template>
    <template v-slot:content>
      <!--
        年ごとにまとめた台帳。同じ年が続く行は年を伏せ（幅のある画面のみ）、
        罫線を点線にして「年のまとまり」を見せる。狭い画面では各行に年月を出す。
      -->
      <ol class="ledger ledger--compact">
        <li
          v-for="row in rows"
          :key="row.item._id"
          v-reveal
          class="ledger__row"
          :class="{ 'ledger__row--continued': row.sameYear }"
        >
          <time class="ledger__date" :datetime="row.date.iso">
            <span
              class="ledger__year"
              :class="{ 'ledger__year--repeat': row.sameYear }"
              >{{ row.date.yearNumber }}</span
            ><span>.{{ row.date.monthNumber }}</span>
          </time>
          <span class="ledger__main">
            <a
              v-if="row.item.link"
              :href="row.item.link"
              target="_blank"
              rel="noopener noreferrer"
              >{{ $localize(row.item.title, row.item.titleEnglish) }}</a
            >
            <template v-else>{{
              $localize(row.item.title, row.item.titleEnglish)
            }}</template>
          </span>
        </li>
      </ol>
    </template>
  </indent-article>
</template>

<script setup lang="ts">
const { $localizedDate } = useNuxtApp()
const { items: _history } = await fetchHistory()
const rows = computed(() => {
  const list = [..._history].reverse()
  return list.map((item, index) => {
    const date = $localizedDate(item.date)
    const prev = index > 0 ? $localizedDate(list[index - 1].date) : null
    return { item, date, sameYear: prev?.yearNumber === date.yearNumber }
  })
})
</script>
