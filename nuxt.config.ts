// https://nuxt.com/docs/api/nuxt-config
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, descriptionMeta, imageMeta } from './composables/siteMeta'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxtjs/tailwindcss', 'nuxt-jsonld'],
  // composables/newt/index.ts（fetch* 群）はサブディレクトリにあるため、明示的に自動インポート対象にする
  imports: {
    dirs: ['composables/**']
  },
  ssr: true,
  // 本文は <client-only> の中にあり、/ からリンクを辿れないため、各ページを明示して事前生成する。
  // 生成しないと直接開いたときに 404.html（SPA の殻）が 404 で返り、読み込み画面も無い殻になる
  nitro: {
    prerender: {
      routes: ['/', '/works', '/publications', '/contact']
    }
  },
  // ページ遷移に View Transitions を使う（DESIGN.md §3.5）。reduced-motion では Nuxt が自動で無効にする
  experimental: {
    viewTransition: true
  },
  runtimeConfig: {
    public: {
      // portfolio-cms (Firebase) の Firestore プロジェクトID。公開readのため秘密ではないが、
      // ハードコードせず NUXT_PUBLIC_FIREBASE_PROJECT_ID で上書き可能にする（docs/DESIGN.md §5/§6）
      firebaseProjectId: 'yuji-portfolio-cms'
    }
  },
  // Tailwind のエントリ CSS（@tailwind ディレクティブを含む）。module に場所を教えないと
  // module 既定の CSS が別途注入され、base/utilities が二重になる
  tailwindcss: {
    cssPath: '~/assets/styles/main.css'
  },
  css: ['@fortawesome/fontawesome-svg-core/styles.css', '~/assets/styles/hero.css', '~/assets/styles/works.css'],
  app: {
    head: {
      htmlAttrs: {
        prefix: 'og: https://ogp.me/ns#'
      },
      // 既定値（各ページは composables/pageMeta.ts の usePageMeta で title・説明・og:title・og:url・canonical を上書きする）
      title: SITE_NAME,
      meta: [
        {
          key: 'theme-color-light',
          name: 'theme-color',
          content: '#ffffff',
          media: '(prefers-color-scheme: light)'
        },
        {
          key: 'theme-color-dark',
          name: 'theme-color',
          content: '#0C2340',
          media: '(prefers-color-scheme: dark)'
        },
        // OGP（DESIGN.md §2「SEO」）。値は composables/siteMeta.ts にまとめてある
        { key: 'og:type', property: 'og:type', content: 'website' },
        { key: 'og:site_name', property: 'og:site_name', content: SITE_NAME },
        { key: 'og:title', property: 'og:title', content: SITE_NAME },
        { key: 'og:url', property: 'og:url', content: SITE_URL + '/' },
        { key: 'og:locale', property: 'og:locale', content: 'ja_JP' },
        { key: 'og:locale:alternate', property: 'og:locale:alternate', content: 'en_US' },
        ...imageMeta(),
        { key: 'twitter:card', name: 'twitter:card', content: 'summary_large_image' },
        { key: 'twitter:site', name: 'twitter:site', content: '@pochidev001' },
        { key: 'twitter:creator', name: 'twitter:creator', content: '@pochidev001' },
        ...descriptionMeta(SITE_DESCRIPTION.ja),
        { key: 'author', name: 'author', content: '佐々木 雄司' },
        {
          key: 'keywords',
          name: 'keywords',
          content:
            '佐々木,雄司,Yuji,Sasaki,教育工学,創造性,ユーザインタフェース,Bridge UI,広島大学,Hiroshima University,関西学院,慶應義塾大学,Human-Computer Interaction,UI,User Interface,UX,Educational Technology,Creativity'
        }
      ],
      link: [
        // 本文書体 Shippori Mincho（Google Fonts）。以前は Adobe Fonts を JS で後読みしており、
        // 表示が遅く字形も途中で入れ替わっていた。接続を先に張っておく。
        // 日本語は unicode-range で細かく分割されており、ページで使う字の分だけ読み込まれる。
        // 書体の CSS そのものは server/plugins/site-loader.ts が描画を止めない形で HTML に書く
        // （読み込み画面が本文を覆っている間に届けばよく、最初の描画を待たせない。DESIGN.md §3.8）
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'icon',
          type: 'image/svg+xml',
          href: '/favicon.svg'
        },
        {
          rel: 'icon alternate',
          type: 'image/png',
          href: '/favicon.png'
        },
        {
          rel: 'apple-touch-icon',
          href: '/apple-touch-icon-180x180.png',
          sizes: '180x180'
        },
        {
          rel: 'mask-icon',
          href: '/safari-pinned-tab.svg'
        },
        {
          rel: 'manifest',
          href: '/manifest.json'
        }
      ]
    }
  }
})
