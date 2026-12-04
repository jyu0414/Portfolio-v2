<template>
  <div>
    <indent-article>
      <template v-slot:title>
        {{ $localize('出版', 'Publications') }}
      </template>
      <template v-slot:content>
        <ol class="ledger ledger--3col">
          <li v-for="item in publishes" :key="item._id" v-reveal class="ledger__row">
            <time class="ledger__date" :datetime="$localizedDate(item.date).iso">
              {{ $localizedDate(item.date).numeric }}
            </time>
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
const { items: publishes } = await fetchPublishes()
</script>
