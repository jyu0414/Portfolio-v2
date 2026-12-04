<template>
  <div class="atmosphere" :class="{ 'atmosphere--live': live }" aria-hidden="true">
    <canvas ref="canvas" class="atmosphere__canvas" />
  </div>
</template>

<script setup lang="ts">
/*
 * Atmosphere —「霧と光」(DESIGN.md §3.5)。
 * 画面全体の奥に敷く静かな景。格子の天窓から霧へ差す光を WebGL2 でレイマーチする。
 * 本体は composables/atmosphere/（engine.ts / shaders.ts）。ここは土台の静止画と切替だけを持つ:
 *   - 土台は CSS のグラデーション（WebGL2 が使えない環境ではこれがそのまま残る）
 *   - 最初の一枚が描けたらキャンバスをゆっくり重ねる
 *   - prefers-reduced-motion: reduce では動かさず、決まった一枚だけを描く
 * 画面に固定し、流れの外に置くのでレイアウトには影響しない。
 */
import { createAtmosphere, type Atmosphere } from '~/composables/atmosphere/engine'

const canvas = ref<HTMLCanvasElement | null>(null)
const live = ref(false)

let atmosphere: Atmosphere | null = null
let darkQuery: MediaQueryList | null = null
let motionQuery: MediaQueryList | null = null

const onDark = () => atmosphere?.setDark(!!darkQuery?.matches)
const onMotion = () => atmosphere?.setStill(!!motionQuery?.matches)

onMounted(() => {
  if (!canvas.value) return
  darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  // 検証用：?atmosphere-time=6 で、その時刻（秒）の一枚を静止画として描く
  const probe = new URLSearchParams(window.location.search).get('atmosphere-time')
  atmosphere = createAtmosphere(canvas.value, {
    dark: darkQuery.matches,
    still: motionQuery.matches || probe !== null,
    stillTime: probe !== null ? Number(probe) || 0 : 0,
    onFirstFrame: () => {
      live.value = true
    },
    onLost: () => {
      live.value = false
    }
  })
  darkQuery.addEventListener('change', onDark)
  motionQuery.addEventListener('change', onMotion)
})

onBeforeUnmount(() => {
  darkQuery?.removeEventListener('change', onDark)
  motionQuery?.removeEventListener('change', onMotion)
  atmosphere?.destroy()
  atmosphere = null
})
</script>

<style scoped>
.atmosphere {
  position: fixed;
  z-index: -1;
  top: 0;
  left: 0;
  width: 100%;
  /* モバイルのアドレスバーの出入りで寸法が変わらないよう、大きいほうの高さに合わせる */
  height: 100vh;
  height: 100lvh;
  pointer-events: none;
  contain: strict;
  /* 土台の静止画：右上から差す光と、左下に溜まる淡い霧 */
  background-color: #ffffff;
  background-image: linear-gradient(
      118deg,
      transparent 38%,
      rgb(255 255 255 / 0.9) 47%,
      transparent 56%
    ),
    radial-gradient(120% 90% at 0% 100%, rgb(12 35 64 / 0.07), transparent 70%),
    radial-gradient(90% 70% at 100% 60%, rgb(12 35 64 / 0.04), transparent 70%);
}
.atmosphere__canvas {
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 1800ms linear;
}
.atmosphere--live .atmosphere__canvas {
  opacity: 1;
}
@media (prefers-color-scheme: dark) {
  .atmosphere {
    background-color: #0c2340;
    background-image: linear-gradient(
        118deg,
        transparent 34%,
        rgb(205 220 240 / 0.07) 47%,
        transparent 60%
      ),
      radial-gradient(110% 80% at 100% 0%, rgb(205 220 240 / 0.08), transparent 70%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .atmosphere__canvas {
    transition: none;
  }
}
</style>
