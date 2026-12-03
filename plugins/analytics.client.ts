import { createGtag } from 'vue-gtag'

// Google Analytics（vue-gtag v3）。v2 の app.use(VueGtag, options, router) から
// createGtag({ tagId, pageTracker: { router } }) に API が変わった。
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()

  nuxtApp.vueApp.use(
    createGtag({
      tagId: 'G-SVC7S03876',
      appName: 'std9', // サイトの名称
      pageTracker: {
        router,
        useScreenview: true // v2 の pageTrackerScreenviewEnabled 相当
      }
    })
  )
})
