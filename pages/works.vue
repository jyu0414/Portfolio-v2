<template>
  <div>
    <h1 class="section-heading">
      {{ $localize('作品', 'Works') }}
    </h1>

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
useHead({
  title: $localize( '作品 - 佐々木 雄司', 'Works - SASAKI, Yuji'),
  htmlAttrs: {
    lang: $localize('ja', 'en')
  },
  meta: [
    ...descriptionMeta($localize('佐々木 雄司の作品。創造性やコンピュテーショナルシンキングを育てる教材、統計ポータル「キッズすたっと」の原案、iOSアプリなど。', 'Works by Yuji Sasaki: learning materials that foster creativity and computational thinking, the original proposal for the Kids Stat statistics portal, iOS apps and more.')),
    {
      name: 'author',
      content: $localize('佐々木 雄司', 'SASAKI, Yuji')
    },
    {
      name: 'keywords',
      content:
        '佐々木,雄司,Yuji,Sasaki,関西学院,慶應義塾大学,プログラマ,ソフトウェア,孫正義育英財団,Swift,プログラミング,Human-Computer Interaction,UI,User Interface,UX,教育工学,Kwansei Gakuin, Keio University, Programmer, Software, ユーザインタフェース, Masa-son Foundation, Programming, Creativity, Computational Thinking, 創造性, WWDC, kombu, kasgai, kids stat,キッズすたっと, e-stat junior, KabeCom, LuuX, Credy'
    },
    {
      property: 'og:title',
      content: $localize('作品 - 佐々木 雄司', 'Works - SASAKI, Yuji'),
      prefix: 'og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# article: http://ogp.me/ns/article#'
    },
    {
      property: 'og:type',
      content: 'article'
    },
    {
      property: 'og:url',
      content: 'https://sasaki.dev/works'
    }
  ]
})

const { items: _works } = await fetchWorks()


const works = computed(() => {
  return [..._works].reverse()
})
</script>

<style scoped>
/*
 * 作品（DESIGN.md §3.6）
 *   < lg : 画像 → 本文 を縦に積む
 *   ≥ lg : 画像 | 本文 の2段。画像は 4:3 の枠に収めて作品間の大きさをそろえる
 * 作品の間は 1px の罫線で区切る（製図の「枠」）。
 */
.work {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.75rem;
  padding-block: 3rem;
  border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent);
}
/* 1件目は見出しの引出線が上の罫を兼ねる */
.work:first-of-type {
  border-top: none;
  padding-top: 2rem;
}
@media (min-width: 1024px) {
  .work {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    column-gap: 3.5rem;
    align-items: start;
    padding-block: 4.5rem;
  }
  .work__media {
    position: sticky;
    top: 3rem;
  }
}
.work__media {
  margin: 0;
}
.work__media img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: contain;
  border-radius: 0.5rem;
}
.work__meta {
  display: flex;
  align-items: baseline;
  gap: 1rem;
  margin: 0;
  text-indent: 0;
  font-size: 0.8125rem;
  letter-spacing: 0.06em;
  font-variant-numeric: tabular-nums;
  color: color-mix(in srgb, currentColor 64%, transparent);
}
.work__index {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  font-size: 0.75rem;
  color: #b0463c;
}
.work__title {
  margin: 0.5rem 0 0;
  color: inherit;
  font-weight: 500;
  font-size: 1.75rem;
  line-height: 1.35;
  letter-spacing: 0.04em;
  text-wrap: balance;
}
.work__subtitle {
  margin: 0.375rem 0 0;
  text-indent: 0;
  line-height: 1.7;
  color: color-mix(in srgb, currentColor 64%, transparent);
  text-wrap: pretty;
}
.work__desc {
  margin-top: 1.25rem;
}
.work__desc :deep(p) {
  margin: 0;
  text-wrap: pretty;
}
.work__desc :deep(p + p) {
  margin-top: 0.75em;
}
.work__refs {
  display: grid;
  gap: 0.625rem;
  margin: 1.75rem 0 0;
  padding: 1.25rem 0 0;
  list-style: none;
  border-top: 1px dotted color-mix(in srgb, currentColor 22%, transparent);
  font-size: 0.9375rem;
}
.work__ref {
  display: grid;
  grid-template-columns: 1.25rem minmax(0, 1fr);
  column-gap: 0.5rem;
  align-items: baseline;
  margin: 0;
  line-height: 1.7;
  overflow-wrap: anywhere;
}
.work__ref-icon {
  width: 0.875rem;
  color: color-mix(in srgb, currentColor 55%, transparent);
  transform: translateY(0.05em);
}
</style>
