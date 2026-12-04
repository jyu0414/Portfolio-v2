<template>
  <div>
    <indent-article>
      <template v-slot:title>
        {{ $localize('特許', 'Patent') }}
      </template>
      <template v-slot:content>
        <ol class="ledger ledger--3col">
          <li v-for="item in patents" :key="item._id" v-reveal class="ledger__row">
            <span class="ledger__date ledger__date--wrap">
              {{ item.number }}
            </span>
            <span class="ledger__main">
              <underlined-link :link="item.link" :label="item.title" />
            </span>
            <span class="ledger__meta">
              {{ item.author.map((a) => a.data).join(', ') }}
            </span>
          </li>
        </ol>
      </template>
    </indent-article>
  </div>
</template>

<script setup lang="ts">
const { items: patents } = await fetchPatents()
</script>
