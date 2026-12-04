<template>
  <!--
    CMS の内容が届くまで、同じ場所に骨組み（スケルトン）を置く。DESIGN.md §3.8。
      pending  : 骨組み（#skeleton）が流れの中にある。静的 HTML に含まれ、ハイドレーション後も同じ DOM のまま残る
      settling : 内容（既定のスロット。クライアントで取得）の非同期 setup がすべて済んだ（Suspense の resolve）。
                 骨組みは流れから外れて内容の上に重なり、内容は見えないまま書体の到着を待つ（上限 0.8 秒）。
                 内容の字の書体（日本語は使う字の分だけ分割配信）が後から届いて行が組み変わるのを、見えない間に済ませる
      ready    : 骨組みが 360ms で溶け、内容が見える。内容の入場（ヒーローの墨入れ・v-reveal）はここから始まる
      failed   : 取得に失敗した、または 15 秒たっても届かない。骨組みを外して静かな一文を出す（その後に届けば内容に替わる）
  -->
  <div ref="root" class="deferred" :class="{ 'deferred--settling': state === 'settling' }">
    <client-only>
      <Suspense @resolve="onResolve">
        <slot />
      </Suspense>
    </client-only>
    <Transition name="deferred-skeleton">
      <div
        v-if="state === 'pending' || state === 'settling'"
        class="deferred__skeleton"
        aria-hidden="true"
      >
        <div class="deferred__skeleton-body"><slot name="skeleton" /></div>
      </div>
    </Transition>
    <p v-if="state === 'failed'" class="deferred__note">
      {{ $localize('読み込めませんでした。時間をおいて開き直してください。', 'Could not load this section. Please try again later.') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { DEFERRED_REVEALED } from '~/composables/firstPaint'

const TIMEOUT_MS = 15000
const FONT_CAP_MS = 800
const state = ref<'pending' | 'settling' | 'ready' | 'failed'>('pending')
const root = ref<HTMLElement | null>(null)

// 内容が見えるようになったか（ヒーロー・v-reveal はこれを待って入場を始める）
const revealed = computed(() => state.value === 'ready')
provide(DEFERRED_REVEALED, revealed)

let errored = false
function reveal() {
  if (errored) {
    state.value = 'failed'
    markContentReady()
    return
  }
  state.value = 'ready'
  markContentReady()
  root.value?.dispatchEvent(new CustomEvent('deferred:reveal'))
}

function onResolve() {
  if (state.value === 'ready' || state.value === 'settling') return
  state.value = 'settling'
  const cap = new Promise((resolve) => window.setTimeout(resolve, FONT_CAP_MS))
  // 内容の字が書体の読み込みを始めるまで 2 フレーム待ってから、読み込み中の書体を待つ
  const fonts = new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  ).then(() => document.fonts?.ready)
  Promise.race([fonts, cap]).then(reveal, reveal)
}

onErrorCaptured((err) => {
  console.warn('[deferred-content] failed to load', err)
  errored = true
  // 失敗した部分は描かれないまま Suspense が解決することがあるので、settling からも一文に替える
  if (state.value === 'pending' || state.value === 'settling') state.value = 'failed'
  markContentReady()
  return false
})

let timer = 0
onMounted(() => {
  timer = window.setTimeout(() => {
    if (state.value === 'pending') {
      state.value = 'failed'
      markContentReady()
    }
  }, TIMEOUT_MS)
})
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<style scoped>
/* 骨組みを流れから外したときに、余白の相殺（margin collapse）が変わって位置がずれないよう、器を独立させる */
.deferred {
  position: relative;
  display: flow-root;
}
.deferred__skeleton,
.deferred__skeleton-body {
  display: flow-root;
}
/*
 * JS が途中で止まった場合の安全弁：20 秒で骨組みを消す（JS が動いていれば 15 秒で一文に替わっている）。
 * 外側に付けると Transition の退場がこの animation の終わりまで待ってしまうので、内側に付ける
 */
.deferred__skeleton-body {
  animation: deferred-give-up 400ms linear 20s forwards;
}
@keyframes deferred-give-up {
  to {
    opacity: 0;
    visibility: hidden;
  }
}
.deferred__note {
  margin: 3rem 0;
  text-indent: 0;
  font-size: 0.875rem;
  color: color-mix(in srgb, currentColor 64%, transparent);
}
/* settling：骨組みは内容の上に重なり、内容は見えないまま（書体の差し替えによる組み変わりを見せない） */
.deferred--settling > .deferred__skeleton,
.deferred-skeleton-leave-active {
  position: absolute;
  inset: 0 0 auto 0;
  pointer-events: none;
}
.deferred--settling > :not(.deferred__skeleton) {
  visibility: hidden;
}
/* 骨組みは内容の上で溶ける */
.deferred-skeleton-leave-active {
  transition: opacity 360ms linear;
}
.deferred-skeleton-leave-to {
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .deferred-skeleton-leave-active {
    transition: none;
  }
}
</style>
