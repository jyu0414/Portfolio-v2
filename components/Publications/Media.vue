<template>
  <div>
    <indent-article>
      <template v-slot:title>
        {{ $localize('メディア掲載', 'Media Coverage') }}
      </template>
      <template v-slot:content>
        <ol class="ledger ledger--3col">
          <li v-for="item in media" :key="item._id" v-reveal class="ledger__row">
            <time class="ledger__date" :datetime="$localizedDate(item.date).iso">
              {{ $localizedDate(item.date).numeric }}
            </time>
            <span class="ledger__main">
              <underlined-link :link="item.link" :label="item.title" />
            </span>
            <span class="ledger__meta">
              {{ item.media }}
            </span>
          </li>
        </ol>
      </template>
    </indent-article>
  </div>
</template>

<script setup lang="ts">
const { items: media } = await fetchMedia()
</script>
