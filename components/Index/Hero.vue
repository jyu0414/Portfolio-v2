<template>
  <section
    class="hero"
    :class="{ 'hero--ja': isJa, 'hero--inked': inked, 'hero--photo': photoReady, 'hero--settled': settled }"
    :aria-label="$localize('ステートメント', 'Statement')"
  >
    <!--
      縦組の氏名（DESIGN.md §3.2「縦組」）。言語に関わらず漢字名を「訳さない印」として残す。
      EN 表示でも lang="ja" を付け、字形と読み上げを日本語として扱わせる。
    -->
    <!-- 一字ずつ墨を入れるため字を span に分ける。読み上げは aria-label に任せる（--i は現れる順） -->
    <h1 class="hero__name" lang="ja" itemprop="name" aria-label="佐々木 雄司" @animationend="onInkEnd">
      <span aria-hidden="true"><ruby><span class="hero__ch" style="--i: 0">佐</span><span class="hero__ch" style="--i: 1">々</span><span class="hero__ch" style="--i: 2">木</span><rt style="--i: 2">SASAKI</rt></ruby><span class="hero__name-gap"></span><ruby><span class="hero__ch" style="--i: 3">雄</span><span class="hero__ch" style="--i: 4">司</span><rt style="--i: 4">YUJI</rt></ruby></span>
    </h1>

    <div class="hero__photo">
      <img
        ref="photo"
        fetchpriority="high"
        @load="photoReady = true"
        @error="photoReady = true"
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

/*
 * 入場の合図。CSS アニメーションは最初の状態で一時停止しており、
 *   hero--inked : 氏名の書体が届いた（上限 1.2 秒）→ 中心線・氏名・本文・朱の罫
 *   hero--photo : 写真が読み込まれた → 写真
 * で動き出す。途中で字形が入れ替わったり、空の枠が開いたりしないようにするため。
 */
const inked = ref(false)
const photoReady = ref(false)
const photo = ref<HTMLImageElement | null>(null)

/*
 * 墨入れが済んだら字の mask を外す（hero--settled）。mask は箱の外を消すため、
 * 書体や環境によって字の一部が箱からはみ出すと、残したままでは欠けたままになる
 */
const settled = ref(false)
const onInkEnd = (e: AnimationEvent) => {
  const el = e.target as HTMLElement
  if (el.classList?.contains('hero__ch') && el.style.getPropertyValue('--i').trim() === '4') {
    settled.value = true
  }
}

onMounted(() => {
  if (photo.value?.complete) photoReady.value = true
  const font = document.fonts?.load
    ? document.fonts.load('500 1em "Shippori Mincho"', '佐々木雄司').catch(() => [])
    : Promise.resolve([])
  const cap = new Promise((resolve) => window.setTimeout(resolve, 1200))
  // 読み込み画面（§3.8）が溶け始めてから始める。紙の下で先に済ませない
  Promise.all([Promise.race([font, cap]), whenSiteRevealed()]).then(() => {
    inked.value = true
  })
})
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

/* ---------- 氏名（縦組） ----------
 * 主張しすぎない「印」として置く（2026-12 オーナー指示で控えめに）：
 * 字は小さく（太さは 500 のまま）、字間を空けて墨をわずかに薄める。ステートメントが主役になるよう、氏名は静かな軸に留める */
.hero__name {
  grid-area: name;
  margin: 0;
  writing-mode: vertical-rl;
  font-size: 2rem;
  line-height: 1;
  letter-spacing: 0.2em;
  font-weight: 500;
  /* 墨を一段薄く（primary / white の 88%）。読みやすさは保つ */
  color: color-mix(in srgb, currentColor 88%, transparent);
  /* palt は横組用。縦組の氏名は全角送り（vpal はフォールバック書体で字が重なるため使わない） */
  font-feature-settings: normal;
  white-space: nowrap;
  position: relative; /* 中心線（::before）の基準 */
}
/*
 * 一字ずつの箱。墨入れの mask は箱（mask の描画範囲）の外を消すが、インラインの箱の幅は
 * 書体の縦組メトリクス次第で、フォールバック書体や書体の差し替え中は字の左側が箱から
 * はみ出して欠ける。箱に余白を足して字の全体を覆う：
 *   左右（縦組のブロック方向）の余白はインラインでは行幅に影響しない
 *   上下（字送りの方向）の余白は同じ量の負のマージンで打ち消す
 * どちらもレイアウトは変わらない。inline-block にはしない（行幅が広がる）
 */
.hero__ch {
  padding: 0.15em 0.35em;
  margin: -0.15em 0;
}
.hero__name-gap {
  display: inline-block;
  block-size: 0;
  inline-size: 0.5em;
}
.hero__name rt {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  /* 氏名を小さくした分、比率を上げてルビの実寸（約 10〜15px）を保つ */
  font-size: 0.32em;
  letter-spacing: 0.32em;
  font-weight: 400;
  color: #adafb8;
  font-feature-settings: normal;
}
@media (min-width: 768px) {
  .hero__name {
    font-size: 2.625rem;
  }
}
@media (min-width: 1280px) {
  .hero__name {
    font-size: 3rem;
  }
}

/* ---------- 写真 ---------- */
.hero__photo {
  grid-area: photo;
  min-width: 0;
  overflow: hidden;
  border-radius: 0.5rem;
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

/* ---------- 入場（罫と墨）---------- */
@media (prefers-reduced-motion: no-preference) {
  /* 中心線（下書き線）: 氏名の列の中心を上から下へ引かれ、墨が入ると消える */
  .hero__name::before {
    content: '';
    position: absolute;
    top: -0.2em;
    bottom: -0.2em;
    left: 0.5em;
    width: 1px;
    background-color: currentColor;
    opacity: 0;
    transform-origin: center top;
    pointer-events: none;
    animation: hero-guide 1700ms linear both;
  }
  /* 一字ずつ、筆の進む向き（上→下）に墨が入る */
  .hero__ch {
    mask-image: linear-gradient(
      to bottom,
      #000 calc(var(--reveal) - 40%),
      transparent var(--reveal)
    );
    animation: hero-ink 900ms var(--ease-ink) calc(320ms + var(--i) * 120ms)
      backwards;
  }
  .hero__name rt {
    animation: hero-fade 700ms linear calc(620ms + var(--i) * 120ms) backwards;
  }
  /* 写真: 同じ向き（上→下）に開く */
  .hero__photo {
    animation: hero-blind 1200ms var(--ease-ink) 120ms backwards;
  }
  .hero__photo img {
    animation: hero-settle 1800ms var(--ease-ink) 120ms backwards;
  }
  /* 本文: 読む向きに現れる（横組=上→下 / 縦組=右→左） */
  .hero__en-name,
  .hero__statement {
    mask-image: linear-gradient(
      var(--wipe-dir, to bottom),
      #000 calc(var(--reveal) - 25%),
      transparent var(--reveal)
    );
    animation: hero-wipe 1300ms var(--ease-ink) 800ms backwards;
  }
  .hero__en-name {
    --wipe-dir: to right;
    animation-duration: 900ms;
    animation-delay: 600ms;
  }
  /* 朱の罫は「落款」: 動かさず、最後に置く */
  .hero__rule {
    animation: hero-fade 240ms linear 1500ms backwards;
  }

  .hero--settled .hero__ch {
    mask-image: none;
  }

  /* 書体（Shippori Mincho）の到着と写真の読み込みが済むまで開始を保留 */
  .hero:not(.hero--inked) .hero__name::before,
  .hero:not(.hero--inked) .hero__ch,
  .hero:not(.hero--inked) .hero__name rt,
  .hero:not(.hero--inked) .hero__en-name,
  .hero:not(.hero--inked) .hero__statement,
  .hero:not(.hero--inked) .hero__rule,
  .hero:not(.hero--photo) .hero__photo,
  .hero:not(.hero--photo) .hero__photo img {
    animation-play-state: paused;
  }
}
@media (prefers-reduced-motion: no-preference) and (min-width: 1280px) {
  .hero--ja .hero__statement {
    --wipe-dir: to left;
  }
}

@keyframes hero-guide {
  0% {
    opacity: 0.4;
    transform: scaleY(0);
    animation-timing-function: var(--ease-rule);
  }
  45% {
    opacity: 0.4;
    transform: scaleY(1);
  }
  70% {
    opacity: 0.4;
    transform: scaleY(1);
  }
  100% {
    opacity: 0;
    transform: scaleY(1);
  }
}
@keyframes hero-ink {
  from {
    --reveal: 0%;
    opacity: 0;
  }
}
@keyframes hero-wipe {
  from {
    --reveal: 0%;
  }
}
@keyframes hero-fade {
  from {
    opacity: 0;
  }
}
@keyframes hero-blind {
  from {
    clip-path: inset(0 0 100% 0 round 0.5rem);
  }
  to {
    clip-path: inset(0 0 0 0 round 0.5rem);
  }
}
@keyframes hero-settle {
  from {
    transform: scale(1.045);
  }
}
</style>
