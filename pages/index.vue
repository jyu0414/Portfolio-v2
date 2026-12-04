<template>
  <!--
    内容は CMS からクライアントで取る。届くまで同じ組みの骨組み（ヒーロー・目次・プロフィールの頭）を置く（DESIGN.md §3.8）。
    ヒーローと下の段は一度に差し替える（先に届いた側が後の側を押し下げて動かないように）
  -->
  <deferred-content>
    <div itemscope itemtype="http://schema.org/Person">
      <index-hero />
      <!-- 目次：md 未満はここに横一列で。md 以上はサイドバー（app.vue）に入れ子で出す -->
      <index-toc variant="inline" class="md:hidden" />
      <index-profile id="profile" />
    </div>
    <index-biography id="biography" />
    <index-career id="career" />
    <!-- 活動（activity）欄は非表示（2026-07 オーナー指示）。データ取得ごと止めるため描画自体を外す -->
    <template #skeleton><skeleton-top /></template>
  </deferred-content>
</template>

<script setup lang="ts">
const { $localize } = useNuxtApp()
useHead({
  title: $localize('佐々木 雄司', 'SASAKI, Yuji'),
  htmlAttrs: {
    lang: $localize('ja', 'en'),
    prefix: 'og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# website: http://ogp.me/ns/website#'
  },
  meta: [
    ...descriptionMeta($localize(SITE_DESCRIPTION.ja, SITE_DESCRIPTION.en)),
    {
      name: 'author',
      content: $localize('佐々木 雄司', 'SASAKI, Yuji')
    },
    {
      name: 'keywords',
      content:
        '佐々木,雄司,Yuji,Sasaki,関西学院,慶應義塾大学,プログラマ,ソフトウェア,孫正義育英財団,Swift,プログラミング,Human-Computer Interaction,UI,User Interface,UX,教育工学,Kwansei Gakuin, Keio University, Programmer, Software, ユーザインタフェース, Masa-son Foundation, Programming, Creativity, Computational Thinking, 創造性, WWDC'
    },
    {
      property: 'og:title',
      content: $localize('佐々木 雄司', 'SASAKI, Yuji')
    },
    {
      property: 'og:type',
      content: 'website'
    },
    {
      property: 'og:url',
      content: 'https://sasaki.dev/'
    }
  ]
})

useJsonld({
  '@context': 'https://schema.org',
  '@type': 'Person',
  familyName: 'Sasaki',
  givenName: 'Yuji',
  gender: 'male',
  affiliation: 'Hiroshima University',
  alumniOf: ['Kwansei Gakuin', 'Keio University'],
  award: 'WWDC17 Scholarship Winner',
  birthDate: '1999/08/09',
  birthPlace: 'Hyogo, Japan',
  callSign: 'JQ3CLP',
  email: 'yuji@sasaki.dev',
  honorificPrefix: 'Mr.',
  jobTitle: 'President and CTO',
  worksFor: 'Bridge UI, Inc.'
})
</script>
