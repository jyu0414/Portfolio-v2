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

usePageMeta({
  path: '/publications',
  image: OG_IMAGES.publications,
  title: { ja: '出版 — 佐々木 雄司', en: 'Publications — Yuji Sasaki' },
  description: {
    ja: '佐々木 雄司の論文・学会発表・特許・メディア掲載。教育工学とユーザインタフェースの研究成果。',
    en: 'Papers, conference presentations, patents and media coverage by Yuji Sasaki, from his research in educational technology and user interfaces.'
  }
})
useHead({
  meta: [
    {
      key: 'keywords',
      name: 'keywords',
      content:
        '佐々木,雄司,Yuji,Sasaki,関西学院,慶應義塾大学,プログラマ,ソフトウェア,孫正義育英財団,Swift,プログラミング,Human-Computer Interaction,UI,User Interface,UX,教育工学,Kwansei Gakuin, Keio University, Programmer, Software, ユーザインタフェース, Masa-son Foundation, Programming, Creativity, Computational Thinking, 創造性, WWDC, Research, 研究 '
    }
  ]
})
</script>
