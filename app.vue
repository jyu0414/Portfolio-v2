<template>
  <!--
    Layout (DESIGN.md §3.4)
      < md : 上部ヘッダー（署名・言語切替 / 4等分ナビ）→ 本文
      ≥ md : 左に縦一列のサイドバー（署名・ナビ・言語切替、sticky）| 本文
  -->
  <div
    class="mx-4 max-w-6xl md:mx-8 md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-10 lg:gap-x-16 xl:mx-auto"
  >
    <!-- 画面全体の奥に敷く「霧と光」（DESIGN.md §3.5）。固定配置でレイアウトには関与しない -->
    <atmosphere />
    <client-only>
      <header class="site-header">
        <nuxt-link
          class="site-header__sig block transition-opacity duration-150 hover:opacity-70"
          to="/"
          :aria-label="$localize('トップへ', 'Home')"
        >
          <signature class="w-24 dark:fill-white md:w-28" />
        </nuxt-link>

        <nav class="site-nav" :aria-label="$localize('サイト', 'Site')">
          <nuxt-link
            class="nav-link"
            to="/"
            exact-active-class="nav-link--active"
            >{{ $localize('紹介', 'About') }}</nuxt-link
          >
          <!-- 紹介ページの目次（md 以上のみ表示。components/Index/Toc.vue） -->
          <index-toc v-if="route.path === '/'" variant="sidebar" />
          <nuxt-link
            class="nav-link"
            to="/works"
            active-class="nav-link--active"
            >{{ $localize('作品', 'Works') }}</nuxt-link
          >
          <nuxt-link
            class="nav-link"
            to="/publications"
            active-class="nav-link--active"
            >{{ $localize('出版', 'Publications') }}</nuxt-link
          >
          <nuxt-link
            class="nav-link"
            to="/contact"
            active-class="nav-link--active"
            >{{ $localize('連絡', 'Contact') }}</nuxt-link
          >
        </nav>

        <div class="site-header__lang text-sm">
          <button
            class="transition-colors duration-150"
            :class="{ 'text-secondary': locale !== 'ja' }"
            :aria-pressed="locale === 'ja'"
            @click="changeLanguage('ja')"
          >
            JA
          </button>
          /
          <button
            class="transition-colors duration-150"
            :class="{ 'text-secondary': locale === 'ja' }"
            :aria-pressed="locale === 'en'"
            @click="changeLanguage('en')"
          >
            EN
          </button>
        </div>
      </header>
      <main class="min-w-0 pt-10 md:pt-12">
        <NuxtPage />
      </main>
    </client-only>
    <footer class="my-12 text-center text-sm text-secondary md:col-start-2 md:text-left">
      Copyright &copy; Yuji Sasaki 2019-{{ new Date().getFullYear() }}, All
      Rights Reserved.
    </footer>
  </div>
</template>

<style scoped>
/* ---------- ヘッダー / サイドバー ---------- */
.site-header {
  position: relative;
  padding-top: 1.5rem;
}
.site-header__lang {
  position: absolute;
  top: 1.75rem;
  right: 0;
}
.site-nav {
  display: flex;
  margin-top: 1.5rem;
  border-bottom: 1px solid rgba(173, 175, 184, 0.5);
}
.nav-link {
  flex: 1 1 0;
  padding-bottom: 0.75rem;
  text-align: center;
  color: #adafb8;
  text-decoration: none;
  transition: color 150ms ease;
}
@media (max-width: 767px) {
  /* モバイルの現在地：区切り線の上に重なる 1px の下線。ページ遷移時は項目間を滑る */
  .nav-link {
    position: relative;
  }
  .nav-link--active::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    bottom: -1px;
    height: 1px;
    background-color: currentColor;
    view-transition-name: nav-mark;
  }
}

@media (min-width: 768px) {
  .site-header {
    position: sticky;
    top: 0;
    align-self: start;
    display: flex;
    flex-direction: column;
    height: 100vh;
    height: 100dvh;
    padding-block: 3rem 2.5rem;
  }
  .site-header__lang {
    position: static;
    margin-top: auto;
  }
  .site-nav {
    flex-direction: column;
    gap: 1rem;
    margin-top: 3.5rem;
    border-bottom: 0;
  }
  .nav-link {
    flex: none;
    padding-bottom: 0;
    text-align: left;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  /*
   * 現在地の印：朱の短い横線（§3.1 の accent 用途）。
   * 非アクティブの項目は hover / focus で secondary の短い目盛りが伸びる。
   * ページ遷移時は view-transition-name により旧位置から新位置へ移る。
   */
  .nav-link::before {
    content: '';
    flex: none;
    width: 1.25rem;
    height: 1px;
    background-color: #adafb8;
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 320ms var(--ease-ink);
  }
  .nav-link:hover::before,
  .nav-link:focus-visible::before {
    transform: scaleX(0.4);
  }
  .nav-link--active::before,
  .nav-link--active:hover::before {
    background-color: #b0463c;
    transform: none;
    transition: none;
    view-transition-name: nav-mark;
  }

  /* 余白の罫：読み進めた分だけ、サイドバーと本文の間に 1px の線が上から引かれる */
  @supports (animation-timeline: scroll()) {
    .site-header::after {
      content: '';
      position: absolute;
      top: 0;
      bottom: 0;
      right: -1.25rem;
      width: 1px;
      background-color: var(--line-faint);
      transform: scaleY(0);
      transform-origin: center top;
      animation-name: rule-draw-y;
      animation-timing-function: linear;
      animation-fill-mode: both;
      animation-timeline: scroll(root block);
    }
  }
}
@media (min-width: 1024px) {
  .site-header::after {
    right: -2rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .nav-link::before {
    transition: none;
  }
  .site-header::after {
    display: none;
  }
}

.nav-link:hover {
  color: #0c2340;
}
.nav-link--active {
  color: #0c2340;
}
@media (prefers-color-scheme: dark) {
  .nav-link:hover,
  .nav-link--active {
    color: #ffffff;
  }
}
</style>

<script setup lang="ts">
const route = useRoute()
const locale = useLocale()
locale.value = useDefaultLocale().value

const changeLanguage = (language: string) => {
  locale.value = language
}
</script>
