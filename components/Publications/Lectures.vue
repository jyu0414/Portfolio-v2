<template>
  <div>
    <indent-article>
      <template v-slot:title>
        {{ $localize('講演', 'Lectures') }}
      </template>
      <template v-slot:content>
        <ol class="ledger ledger--3col">
          <li v-for="item in lectures" :key="item._id" v-reveal class="ledger__row">
            <time class="ledger__date" :datetime="$localizedDate(item.date).iso">
              {{ $localizedDate(item.date).numeric }}
            </time>
            <span class="ledger__main">
              {{ item.title }}
            </span>
            <span class="ledger__meta">
              {{ item.place }}
            </span>
          </li>
        </ol>
      </template>
    </indent-article>
  </div>
</template>

<script setup lang="ts">
const { items: lectures } = await fetchLectures()
</script>
