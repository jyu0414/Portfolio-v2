<template>
  <indent-article>
    <template v-slot:title>{{ $localize('プロフィール', 'Profile') }}</template>
    <template v-slot:content>
      <!--
        見出しのない項目（所属・紹介文）は全幅、見出し付きの項目（学歴・資格など）は
        md 以上で2段組にして一覧性を上げる。並びは CMS の priority 順のまま。
        長いものはたたんで要点を先に見せる（内容は削らない）:
          - 箇条書きが LIST_LIMIT 件を超える項目 … 先頭 LIST_SHOWN 件＋「ほか N 件」
          - 長い紹介文（PROSE_LIMIT 字超）       … 数行で薄れさせ「続きを読む」
      -->
      <div class="profile-grid">
        <section
          v-for="item in items"
          :key="item.id"
          class="profile-item"
          :class="{
            'profile-item--full': item.full,
            'profile-item--folded': item.hiddenCount > 0 && !expanded[item.id]
          }"
        >
          <h2 v-if="item.title">{{ item.title }}</h2>
          <div
            :id="`profile-${item.id}`"
            :class="{
              'profile-prose': item.prose,
              'profile-prose--clamped': item.prose && !expanded[item.id]
            }"
            @focusin="item.prose && (expanded[item.id] = true)"
            v-html="item.html"
          ></div>
          <button
            v-if="item.prose || item.hiddenCount > 0"
            type="button"
            class="disclosure"
            :aria-expanded="!!expanded[item.id]"
            :aria-controls="`profile-${item.id}`"
            @click="expanded[item.id] = !expanded[item.id]"
          >
            <span class="disclosure__icon" aria-hidden="true"></span>
            <span class="disclosure__label">{{ disclosureLabel(item) }}</span>
          </button>
        </section>
      </div>
    </template>
  </indent-article>
</template>

<script setup lang="ts">
/** 箇条書きがこの件数を超えたらたたむ */
const LIST_LIMIT = 8
/** たたんだときに見せる件数（CSS の nth-child と揃える） */
const LIST_SHOWN = 6
/** 見出しのない段落がこの字数を超えたら数行で切る */
const PROSE_LIMIT = 300

const { $localize, $typeset } = useNuxtApp()
const { items: profileContents } = await fetchProfile()

const items = computed(() =>
  profileContents.map((item) => {
    const html: string = $typeset($localize(item.content, item.contentEnglish)) ?? ''
    const text = html.replace(/<[^>]*>/g, '').trim()
    const liCount = (html.match(/<li[\s>]/g) ?? []).length
    const prose = !item.isTitleNeeded && liCount === 0 && text.length > PROSE_LIMIT
    return {
      id: item._id,
      full: !item.isTitleNeeded,
      title: item.isTitleNeeded ? $localize(item.title, item.titleEnglish) : '',
      html,
      prose,
      hiddenCount: !prose && liCount > LIST_LIMIT ? liCount - LIST_SHOWN : 0
    }
  })
)

const expanded = reactive<Record<string, boolean>>({})

function disclosureLabel(item: { id: string; prose: boolean; hiddenCount: number }) {
  if (expanded[item.id]) return $localize('閉じる', 'Show less')
  if (item.prose) return $localize('続きを読む', 'Read more')
  return $localize(`ほか${item.hiddenCount}件`, `${item.hiddenCount} more`)
}
</script>

<style scoped>
.profile-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem 3rem;
}
@media (min-width: 768px) {
  .profile-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.profile-item {
  min-width: 0;
  /* CMS 側に改行不可スペースで連結された長い語があり、狭い画面ではみ出すため */
  overflow-wrap: anywhere;
}
.profile-item--full {
  grid-column: 1 / -1;
}
/* CMS の HTML 末尾にある空段落（<p><br></p>）で余白が不揃いになるのを防ぐ */
.profile-item :deep(p:empty),
.profile-item :deep(p:has(> br:only-child)) {
  display: none;
}

/* 長い箇条書き：先頭 LIST_SHOWN 件だけを見せる */
.profile-item--folded :deep(ul > li:nth-child(n + 7)),
.profile-item--folded :deep(ol > li:nth-child(n + 7)) {
  display: none;
}

/*
 * 長い紹介文：約6行で切り、下端を紙に溶かす。
 * 開くときは height: auto へ補間する（interpolate-size 対応ブラウザのみ。非対応は瞬時）。
 */
.profile-prose {
  interpolate-size: allow-keywords;
  overflow: hidden;
  transition: height var(--dur-rule) var(--ease-ink);
}
.profile-prose--clamped {
  height: 13.5rem;
  mask-image: linear-gradient(to bottom, #000 55%, transparent);
}
@media (prefers-reduced-motion: reduce) {
  .profile-prose {
    transition: none;
  }
}
</style>
