<template>
  <indent-article>
    <template v-slot:title>{{ $localize('プロフィール', 'Profile') }}</template>
    <template v-slot:content>
      <!--
        見出しのない項目（所属・紹介文）は全幅、見出し付きの項目（学歴・資格など）は
        md 以上で2段組にして一覧性を上げる。並びは CMS の priority 順のまま。
      -->
      <div class="profile-grid">
        <section
          v-for="item in profileContents"
          :key="item._id"
          class="profile-item"
          :class="{ 'profile-item--full': !item.isTitleNeeded }"
        >
          <h2 v-if="item.isTitleNeeded">
            {{ $localize(item.title, item.titleEnglish) }}
          </h2>
          <div v-html="$typeset($localize(item.content, item.contentEnglish))"></div>
        </section>
      </div>
    </template>
  </indent-article>
</template>

<script setup lang="ts">
const { items: profileContents } = await fetchProfile()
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
</style>
