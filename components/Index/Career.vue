<template>
  <indent-article>
    <template v-slot:title>{{ $localize('職歴', 'Career') }}</template>
    <template v-slot:content>
      <ol class="ledger ledger--3col">
        <li v-for="item in career" :key="item._id" v-reveal class="ledger__row">
          <ledger-period
            :begin="item.beginDate"
            :end="item.endDate"
            :current="item.isCurrent"
          />
          <span class="ledger__main">
            {{ $localize(item.organization, item.organizationEnglish) }}
          </span>
          <span class="ledger__meta">
            {{ $localize(item.jobTitle, item.jobTitleEnglish) }}
          </span>
        </li>
      </ol>
    </template>
  </indent-article>
</template>

<script setup lang="ts">
const { items: _career } = await fetchCareer()
const career = computed(() => [..._career].reverse())
</script>
