<template>
  <section
    class="hero"
    :class="{ 'hero--ja': isJa }"
    :aria-label="$localize('ステートメント', 'Statement')"
  >
    <!--
      縦組の氏名（DESIGN.md §3.2「縦組」）。言語に関わらず漢字名を「訳さない印」として残す。
      EN 表示でも lang="ja" を付け、字形と読み上げを日本語として扱わせる。
    -->
    <h1 class="hero__name" lang="ja" itemprop="name">
      <ruby>佐々木<rt>SASAKI</rt></ruby><span class="hero__name-gap" aria-hidden="true"></span><ruby>雄司<rt>YUJI</rt></ruby>
    </h1>

    <div class="hero__photo">
      <img
        :src="topImage.profileimage.src"
        itemprop="image"
        :alt="$localize('佐々木 雄司の写真', 'Portrait of Yuji Sasaki')"
        width="667"
        height="1000"
      />
    </div>

    <div class="hero__text">
      <p v-if="!isJa" class="hero__en-name" itemprop="alternateName">
        Yuji Sasaki
      </p>
      <span class="hero__rule" aria-hidden="true"></span>
      <div
        class="hero__statement"
        v-html="$typeset($localize(statement.message, statement.messageEnglish))"
      ></div>
    </div>
  </section>
</template>

<script setup lang="ts">
const [statement, topImage] = await Promise.all([
  fetchStatement(),
  fetchTopImage()
])
const locale = useLocale()
const isJa = computed(() => locale.value === 'ja')
</script>

<style scoped>
/*
 * Layout
 *   < lg : 写真 | 縦組の氏名  /  ステートメント（横組・全幅）
 *   ≥ lg : ステートメント | 縦組の氏名 | 写真
 *   ≥ xl かつ JA : ステートメントも縦組（右から左へ流れ、氏名に寄り添う）
 * ステートメントの縦組は約370字で横幅を大きく取るため、本文幅が確保できる xl 以上に限る。
 */
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas:
    'photo name'
    'text text';
  column-gap: 1.25rem;
  row-gap: 2.5rem;
  align-items: start;
}
@media (min-width: 768px) {
  .hero {
    /* 氏名を写真に寄せ、余りは右の空き列に逃がす */
    grid-template-columns: minmax(0, 18rem) auto minmax(0, 1fr);
    grid-template-areas:
      'photo name .'
      'text text text';
    column-gap: 2.5rem;
  }
}
@media (min-width: 1024px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) auto 13rem;
    grid-template-areas: 'text name photo';
    column-gap: 3rem;
  }
}
@media (min-width: 1280px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) auto 15rem;
    column-gap: 3.5rem;
  }
}

/* ---------- 氏名（縦組） ---------- */
.hero__name {
  grid-area: name;
  margin: 0;
  writing-mode: vertical-rl;
  font-size: 3.25rem;
  line-height: 1;
  letter-spacing: 0.14em;
  font-weight: 500;
  /* palt は横組用。縦組の氏名は全角送り（vpal はフォールバック書体で字が重なるため使わない） */
  font-feature-settings: normal;
  white-space: nowrap;
  animation: hero-in 900ms cubic-bezier(0.16, 1, 0.3, 1) 200ms both;
}
.hero__name-gap {
  display: inline-block;
  block-size: 0;
  inline-size: 0.5em;
}
.hero__name rt {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  font-size: 0.2em;
  letter-spacing: 0.32em;
  font-weight: 400;
  color: #adafb8;
  font-feature-settings: normal;
}
@media (min-width: 768px) {
  .hero__name {
    font-size: 4.25rem;
  }
}
@media (min-width: 1280px) {
  .hero__name {
    font-size: 5rem;
  }
}

/* ---------- 写真 ---------- */
.hero__photo {
  grid-area: photo;
  min-width: 0;
}
.hero__photo img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 0.5rem;
}

/* ---------- ステートメント ---------- */
.hero__text {
  grid-area: text;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  animation: hero-in 900ms cubic-bezier(0.16, 1, 0.3, 1) 450ms both;
}
@media (min-width: 1024px) {
  .hero__text {
    align-self: end;
    max-width: 34rem;
    justify-self: end;
  }
}
.hero__en-name {
  margin: 0;
  text-indent: 0;
  font-size: 1.875rem;
  line-height: 1.2;
  letter-spacing: 0.02em;
}
@media (min-width: 768px) {
  .hero__en-name {
    font-size: 2.25rem;
  }
}
/* 論理プロパティで指定し、縦組では自動的に縦線になる */
.hero__rule {
  display: block;
  inline-size: 3rem;
  block-size: 1px;
  background-color: #b0463c;
}
.hero__statement :deep(p) {
  margin: 0;
}
.hero__statement :deep(p + p) {
  margin-block-start: 1em;
}

/* xl 以上の JA：ステートメントも縦組 */
@media (min-width: 1280px) {
  .hero--ja .hero__text {
    writing-mode: vertical-rl;
    flex-direction: column;
    align-self: start;
    max-width: 100%;
    /* 縦組の行長（物理的な高さ）。inline-size と併記しないこと：
       CSS 最適化で宣言が並べ替えられ、後勝ちが崩れる */
    height: 34rem;
    gap: 2.5rem;
    overflow-x: auto;
  }
  .hero--ja .hero__statement {
    letter-spacing: 0.08em;
    line-height: 2;
    /* 縦組は全角送りが基本。欧文略語（AI 等）は正立させる */
    font-feature-settings: normal;
    text-orientation: upright;
  }
  .hero--ja .hero__statement :deep(p + p) {
    margin-block-start: 0;
  }
}

@keyframes hero-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hero__name,
  .hero__text {
    animation: none;
  }
}
</style>
