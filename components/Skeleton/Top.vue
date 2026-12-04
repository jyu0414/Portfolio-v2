<template>
  <!--
    紹介ページの骨組み（DESIGN.md §3.8）。ヒーローは .hero の組み（assets/styles/hero.css）にそのまま乗せ、
    氏名・写真・ステートメントの位置と寸法を内容と揃える。行数は今のステートメント（2段落）に合わせてある。
    文章を大きく書き換えたら .sk-st1 / .sk-st2 の行数（--n）を測り直すこと（下の段は画面の外なので、ずれても見た目には動かない）
  -->
  <div class="sk sk-top">
    <section class="hero hero--draft">
      <!-- 氏名：字の箱だけを淡い面で示す（字は透明。寸法は本物と同じ字・ルビで取る） -->
      <div class="hero__name sk-name" lang="ja">
        <span
          ><ruby
            ><span class="hero__ch sk-breathe" style="--sk-d: 0s">佐</span><span class="hero__ch sk-breathe" style="--sk-d: 0.12s">々</span
            ><span class="hero__ch sk-breathe" style="--sk-d: 0.24s">木</span><rt>SASAKI</rt></ruby
          ><span class="hero__name-gap"></span
          ><ruby
            ><span class="hero__ch sk-breathe" style="--sk-d: 0.4s">雄</span><span class="hero__ch sk-breathe" style="--sk-d: 0.52s">司</span><rt>YUJI</rt></ruby
          ></span
        >
      </div>
      <div class="hero__photo">
        <div class="sk-fill sk-sheen sk-photo" style="--sk-d: 0.3s"></div>
      </div>
      <div class="hero__text">
        <p class="hero__en-name sk-en-name"><span class="sk-fill sk-text" style="--sk-d: 0.5s">Yuji Sasaki</span></p>
        <span class="hero__rule sk-rule-gap"></span>
        <div class="hero__statement">
          <span class="sk-lines sk-st1" style="--sk-d: 0.7s"></span>
          <span class="sk-lines sk-st2" style="--sk-d: 1s"></span>
        </div>
      </div>
    </section>
    <index-toc variant="inline" class="md:hidden" />
    <indent-article>
      <template #title><loc ja="プロフィール" en="Profile" /></template>
      <template #content>
        <div class="sk-profile">
          <span class="sk-lines" style="--n: 4; --sk-d: 1.4s"></span>
          <span class="sk-lines" style="--n: 3; --indent: 0; --sk-d: 1.65s"></span>
          <span class="sk-lines" style="--n: 5; --sk-d: 1.9s"></span>
        </div>
      </template>
    </indent-article>
  </div>
</template>

<style scoped>
.sk-top {
  /* 下の段の内容が届くまで、フッターを画面の外に置いておく（差し替えでフッターが動いて見えないように） */
  min-height: 100vh;
}
.sk-name .hero__ch {
  /* 字は透明に。color を透明にすると currentColor から作る面も消えるので text-fill で消す */
  -webkit-text-fill-color: transparent;
  background-color: var(--sk-fill);
  background-clip: content-box;
}
.sk-name rt {
  -webkit-text-fill-color: transparent;
}
.sk-photo {
  aspect-ratio: 667 / 1000;
  border-radius: 0.5rem;
}
.sk-en-name {
  display: none;
}
:root[data-locale='en'] .sk-en-name {
  display: block;
}
.sk-en-name .sk-text {
  border-radius: 2px;
}
.sk-rule-gap {
  visibility: hidden;
}
.hero__statement {
  display: flex;
  flex-direction: column;
  gap: 1em;
}
/* ステートメントの行数（今の文章を各幅で測った値。JA / EN） */
.sk-st1 { --n: 8; }
.sk-st2 { --n: 9; }
:root[data-locale='en'] .sk-st1 { --n: 10; }
:root[data-locale='en'] .sk-st2 { --n: 14; }
@media (min-width: 768px) {
  .sk-st1 { --n: 5; }
  .sk-st2 { --n: 7; }
  :root[data-locale='en'] .sk-st1 { --n: 7; }
  :root[data-locale='en'] .sk-st2 { --n: 10; }
}
@media (min-width: 1024px) {
  .sk-st1 { --n: 7; }
  .sk-st2 { --n: 9; }
  :root[data-locale='en'] .sk-st1 { --n: 9; }
  :root[data-locale='en'] .sk-st2 { --n: 13; }
}
@media (min-width: 1280px) {
  :root[data-locale='en'] .sk-st1 { --n: 7; }
  :root[data-locale='en'] .sk-st2 { --n: 9; }
  /* JA は縦組：行は右から左へ並ぶ列になる。段落の間は空けない */
  :root:not([data-locale='en']) .hero__statement {
    gap: 0;
  }
  :root:not([data-locale='en']) .sk-st1 { --n: 5; }
  :root:not([data-locale='en']) .sk-st2 { --n: 7; }
  :root:not([data-locale='en']) .hero__statement .sk-lines {
    height: 34rem; /* 縦組の行長（hero.css の .hero__text と同じ） */
    width: calc(var(--n) * var(--lh));
    background-image: repeating-linear-gradient(
      to left,
      transparent 0 calc(var(--lh) * 0.26),
      var(--sk-rule) calc(var(--lh) * 0.26) calc(var(--lh) * 0.26 + 1px),
      transparent calc(var(--lh) * 0.26 + 1px) var(--lh)
    );
    -webkit-mask:
      linear-gradient(#000 0 0) 100% var(--indent) / var(--lh) calc(100% - var(--indent)) no-repeat,
      linear-gradient(#000 0 0) var(--lh) 0 / calc(100% - 2 * var(--lh)) 100% no-repeat,
      linear-gradient(#000 0 0) 0 0 / var(--lh) var(--last) no-repeat;
    mask:
      linear-gradient(#000 0 0) 100% var(--indent) / var(--lh) calc(100% - var(--indent)) no-repeat,
      linear-gradient(#000 0 0) var(--lh) 0 / calc(100% - 2 * var(--lh)) 100% no-repeat,
      linear-gradient(#000 0 0) 0 0 / var(--lh) var(--last) no-repeat;
  }
}
.sk-profile {
  display: grid;
  gap: 1.5rem;
  margin-top: 1rem;
}
</style>
