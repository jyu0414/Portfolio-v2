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
    {
      name: 'description',
      content: 
        '佐々木雄司はAI体験教材の「AIEdu（kombu.）」，写真を眺めて次の旅先に出会う「Photrip」，次世代の貸借記録アプリ「Credy」，コンピュテーショナルシンキング育成教材「Kasgai」などを開発している．総務省に提案したサービス「Kids Stat」は総務大臣賞を受賞し現在総務省統計局によって運用されている．佐々木 雄司（ささき ゆうじ、1999年8月9日-）は，Bridge UI株式会社 社長，慶應義塾大学 政策メディア研究科 修士課程，エンジニア，研究者．専門はHuman-Computer Interaction，ユーザインタフェース，ソフトウェア開発，教育工学．WWDC17 Scholarship，STAT-DASHグランプリ優勝(総務大臣賞)，U22プログラミングコンテスト 商務情報政策局長賞などを受賞．2018年より孫正義育英財団 財団生．現在の研究は，新たな表計算インタフェース，脈波によるストレス測定を用いたUX評価手法，アイコンタクトを用いた家電操作，コンピュータを用いた創造性育成など．人間とコンピュータとのやりとりの最適化を通じて「思い通りに動くコンピュータ」を作り，人間の可能性を拡大することを目指している．また，プログラミングや人工知能に関する講座や，プログラミングや研究の指導も行っている．Yuji Sasaki has developed AIEdu (kombu.), an AI experience teaching material; Photrip, an application for viewing photos and finding your next travel destination; Credy, a next-generation loan recording application; and Kasgai, a teaching material for fostering computational thinking. Kids Stat, a service proposed to the Ministry of Internal Affairs and Communications, won the Minister of Internal Affairs and Communications Award and is currently operated by the Statistics Bureau of the Ministry of Internal Affairs and Communications. Yuji Sasaki (9 August 1999-) is the president of Bridge UI Corporation, a masters degree student at the Graduate School of Media and Governance, Keio University, an engineer and researcher. He specialises in Human-Computer Interaction, User Interface, Software Development and Educational Engineering, and has won the WWDC17 Scholarship, the STAT-DASH Grand Prix Championship (Minister of Internal Affairs and Communications Award), the U22 Programming Contest Commerce and Information Policy Bureau Director-General Award, etc. Scholar, Masa-Son Foundation since 2018. His current research includes a new spreadsheet interface, a UX evaluation method using pulse wave stress measurement, home appliance operation using eye contact, and computer-based creativity development. His aim is to create "computers that work the way you want" through optimising the interaction between humans and computers, and to expand human potential. It also offers courses on programming and artificial intelligence, as well as guidance on programming and research.'
    },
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
