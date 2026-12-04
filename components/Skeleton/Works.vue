<template>
  <!--
    作品ページの骨組み（DESIGN.md §3.8）。.work の組み（assets/styles/works.css）にそのまま乗せる：
    4:3 の画像の枠（淡い面）｜番号と期間・題・副題・説明の行（罫）。2 件分で画面を埋める
  -->
  <div class="sk sk-works">
    <article v-for="n in 2" :key="n" class="work">
      <figure class="work__media">
        <div class="sk-fill sk-sheen sk-media" :style="{ '--sk-d': `${(n - 1) * 0.9}s` }"></div>
      </figure>
      <div class="work__body">
        <p class="work__meta"><span class="sk-line" :style="{ width: '6.5em', '--sk-d': `${(n - 1) * 0.9 + 0.3}s` }"></span></p>
        <h2 class="work__title"><span class="sk-line" :style="{ width: '55%', '--lh': '1.35em', '--sk-d': `${(n - 1) * 0.9 + 0.45}s` }"></span></h2>
        <p class="work__subtitle"><span class="sk-line" :style="{ width: '80%', '--lh': '1.7em', '--sk-d': `${(n - 1) * 0.9 + 0.6}s` }"></span></p>
        <div class="work__desc">
          <span class="sk-lines" :style="{ '--n': 6, '--sk-d': `${(n - 1) * 0.9 + 0.8}s` }"></span>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.sk-works {
  min-height: 100vh;
}
.sk-media {
  aspect-ratio: 4 / 3;
  border-radius: 0.5rem;
}
</style>
