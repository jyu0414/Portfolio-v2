<template>
  <!-- 内容は CMS からクライアントで取る。届くまで同じ台帳の組みの骨組みを置く（DESIGN.md §3.8） -->
  <deferred-content>
    <publications-papers/>
    <publications-patents/>
    <publications-lectures/>
    <publications-publishes/>
    <publications-media/>
    <template #skeleton><skeleton-publications /></template>
  </deferred-content>
</template>

<script setup lang="ts">
const { $localize } = useNuxtApp()

useHead({
  title: $localize('出版 - 佐々木 雄司', 'Publications - SASAKI, Yuji'),
  htmlAttrs: {
    lang: $localize('ja', 'en'),
    prefix: 'og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# article: http://ogp.me/ns/article#'
  },
  meta: [
    ...descriptionMeta($localize('佐々木 雄司の論文・学会発表・特許・メディア掲載。教育工学とユーザインタフェースの研究成果。', 'Papers, conference presentations, patents and media coverage by Yuji Sasaki, from his research in educational technology and user interfaces.')),
    {
      name: 'author',
      content: $localize('佐々木 雄司', 'SASAKI, Yuji')
    },
    {
      name: 'keywords',
      content:
        '佐々木,雄司,Yuji,Sasaki,関西学院,慶應義塾大学,プログラマ,ソフトウェア,孫正義育英財団,Swift,プログラミング,Human-Computer Interaction,UI,User Interface,UX,教育工学,Kwansei Gakuin, Keio University, Programmer, Software, ユーザインタフェース, Masa-son Foundation, Programming, Creativity, Computational Thinking, 創造性, WWDC, Research, 研究 '
    },
    {
      property: 'og:title',
      content: $localize('出版 - 佐々木 雄司', 'Publications - SASAKI, Yuji')
    },
    {
      property: 'og:type',
      content: 'article'
    },
    {
      property: 'og:url',
      content: 'https://sasaki.dev/publications'
    }
  ]
})
</script>
