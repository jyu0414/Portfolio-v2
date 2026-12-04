<template>
  <!--
    出版ページの骨組み（DESIGN.md §3.8）。最初の節（研究成果）を、本物と同じ台帳（.ledger--compact）の
    年まとめで組む：年（等幅の短い罫）｜題と補足の行。年の切れ目にだけ淡い罫（.ledger__row--continued の規則）
  -->
  <div class="sk sk-pubs">
    <indent-article>
      <template #title><loc ja="研究成果" en="Papers" /></template>
      <template #content>
        <ol class="ledger ledger--compact sk-papers">
          <li
            v-for="(row, i) in rows"
            :key="i"
            class="ledger__row"
            :class="{ 'ledger__row--continued': row.continued }"
          >
            <span class="ledger__date ledger__year">
              <span v-if="!row.continued" class="sk-line" style="width: 2.6em; --lh: 1.9em"></span>
            </span>
            <span class="ledger__main">
              <span class="sk-line" :style="{ width: row.w, '--lh': '1.75em' }"></span>
              <span class="sk-line" :style="{ width: '42%', '--lh': '1.75em' }"></span>
              <span class="sk-line sk-meta" :style="{ width: row.m, '--lh': '1.75em' }"></span>
            </span>
          </li>
        </ol>
      </template>
    </indent-article>
  </div>
</template>

<script setup lang="ts">
// 行の長さは揃えすぎない（台帳らしく見えるよう、題と補足の長さに幅を持たせる）
const rows = [
  { continued: false, w: '88%', m: '54%' },
  { continued: true, w: '72%', m: '61%' },
  { continued: true, w: '94%', m: '47%' },
  { continued: false, w: '81%', m: '58%' },
  { continued: true, w: '67%', m: '50%' },
  { continued: false, w: '90%', m: '63%' },
  { continued: true, w: '76%', m: '44%' },
  { continued: true, w: '84%', m: '56%' }
]
</script>

<style scoped>
.sk-pubs {
  min-height: 100vh;
}
.ledger__main {
  display: block;
}
/* components/Publications/Papers.vue の .papers と同じ組み（年の列の幅・行間・狭い枠での年の見出し） */
.sk-papers {
  --ledger-date: 3rem;
}
.sk-papers .ledger__row--continued {
  padding-top: 0.75rem;
}
@container (max-width: 29.99rem) {
  .sk-papers .ledger__row {
    grid-template-columns: minmax(0, 1fr);
  }
  .sk-papers .ledger__date {
    grid-row: auto;
    margin-bottom: 0.25rem;
  }
  .sk-papers .ledger__row--continued .ledger__date {
    display: none;
  }
}
.sk-meta {
  opacity: 0.7;
}
</style>
