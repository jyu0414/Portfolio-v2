<template>
  <!--
    Layout (DESIGN.md §3.4)
      < md : 上部ヘッダー（署名・言語切替 / 4等分ナビ）→ 本文
      ≥ md : 左に縦一列のサイドバー（署名・ナビ・言語切替、sticky）| 本文
  -->
  <div
    class="mx-4 max-w-6xl md:mx-8 md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-10 lg:gap-x-16 xl:mx-auto"
  >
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
  /* モバイルの現在地：区切り線の上に重なる 1px の下線 */
  .nav-link--active {
    box-shadow: inset 0 -1px 0 currentColor;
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
  /* 現在地の印：朱の短い横線（静的。§3.1 の accent 用途） */
  .nav-link::before {
    content: '';
    width: 1.25rem;
    height: 1px;
    background-color: #b0463c;
    opacity: 0;
    transition: opacity 150ms ease;
  }
  .nav-link--active::before {
    opacity: 1;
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
const locale = useLocale()
locale.value = useDefaultLocale().value

const changeLanguage = (language: string) => {
  locale.value = language
}
</script>
