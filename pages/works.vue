<template>
  <div>
    <h1 class="section-heading">
      <loc ja="作品" en="Works" />
    </h1>
    <!-- 作品の一覧は CMS からクライアントで取る。届くまで同じ組みの骨組みを置く（DESIGN.md §3.8） -->
    <deferred-content>
      <works-list />
      <template #skeleton><skeleton-works /></template>
    </deferred-content>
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

</script>
