<template>
  <!-- 作品の一覧（CMS）。組みは assets/styles/works.css（骨組み components/Skeleton/Works.vue と共有） -->
  <div>
    <article
      v-for="(item, index) in works"
      :key="item._id"
      v-reveal
      class="work"
    >
      <figure class="work__media">
        <img
          :src="item.image[0].src"
          :alt="$localize(item.title, item.titleEnglish)"
          :width="item.image[0].width || undefined"
          :height="item.image[0].height || undefined"
          loading="lazy"
          decoding="async"
        />
      </figure>

      <div class="work__body">
        <p class="work__meta">
          <span class="work__index" aria-hidden="true">{{
            String(index + 1).padStart(2, '0')
          }}</span>
          <span class="work__period">
            {{ item.beginYear }}
            <template v-if="item.isCurrent || item.endYear !== item.beginYear">
              <span aria-hidden="true"> – </span>
              <span class="sr-only">{{ $localize('から', 'to') }}</span>
              {{ item.isCurrent ? $localize('現在', 'Present') : item.endYear }}
            </template>
          </span>
        </p>
        <h2 class="work__title">
          {{ $localize(item.title, item.titleEnglish) }}
        </h2>
        <p class="work__subtitle">
          {{ $localize(item.subTitle, item.subTitleEnglish) }}
        </p>
        <div
          class="work__desc"
          v-html="$typeset($localize(item.description, item.descriptionEnglish))"
        ></div>

        <ul
          v-if="item.link.length || item.paper.length || item.award.length"
          class="work__refs"
        >
          <li v-for="link in item.link" :key="link._id" class="work__ref">
            <font-awesome-icon icon="link" class="work__ref-icon" aria-hidden="true" />
            <span
              ><a :href="link.url" target="_blank" rel="noopener noreferrer">{{
                $localize(link.title, link.titleEnglish)
              }}</a></span
            >
          </li>
          <li v-for="study in item.paper" :key="study._id" class="work__ref">
            <font-awesome-icon
              icon="graduation-cap"
              class="work__ref-icon"
              :title="$localize('論文', 'Paper')"
            />
            <span>
              <underlined-link
                :link="study.link"
                :label="$localize(study.title, study.titleEnglish)"
              />
            </span>
          </li>
          <li v-for="award in item.award" :key="award._id" class="work__ref">
            <font-awesome-icon
              icon="crown"
              class="work__ref-icon"
              :title="$localize('受賞', 'Award')"
            />
            <span>{{ $localize(award.title, award.titleEnglish) }}</span>
          </li>
        </ul>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
const { $localize } = useNuxtApp()
const { items: _works } = await fetchWorks()

const works = computed(() => {
  return [..._works].reverse()
})
</script>
