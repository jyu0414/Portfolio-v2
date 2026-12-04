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
 *   - WebGL のコンテキストが失われたら土台に戻し、復帰したら作り直す
 * 画面に固定し、流れの外に置くのでレイアウトには影響しない。
 *
 * 検証用の URL パラメータ:
 *   ?atmosphere-debug      左下に状態を表示（動かない原因の切り分け用）。=8bit で 8bit バッファの経路を強制
 *   ?atmosphere-time=6     その時刻（秒）の一枚を静止画として描く
 */
import { createAtmosphere, type Atmosphere } from '~/composables/atmosphere/engine'

const canvas = ref<HTMLCanvasElement | null>(null)
const live = ref(false)

let atmosphere: Atmosphere | null = null
let darkQuery: MediaQueryList | null = null
let motionQuery: MediaQueryList | null = null
let failure = ''
let boots = 0
let debugMode: string | null = null
let probe: string | null = null
let debugTimer = 0
let debugEl: HTMLPreElement | null = null
let swatchEl: HTMLDivElement | null = null
let swatchRaf = 0
let bootTimer = 0
let unmounted = false
const BOOT_DELAY_MS = 2400 // 内容が出てから起動するまで（ヒーローの氏名・本文の墨入れが済む頃）
function removeDebug() {
  cancelAnimationFrame(swatchRaf)
  debugEl?.remove()
  swatchEl?.remove()
  debugEl = null
  swatchEl = null
  atmosphere?.setProbe(false)
}

function boot() {
  if (!canvas.value || !darkQuery || !motionQuery) return
  boots++
  failure = ''
  atmosphere = createAtmosphere(canvas.value, {
    dark: darkQuery.matches,
    still: motionQuery.matches || probe !== null,
    stillTime: probe !== null ? Number(probe) || 0 : undefined,
    force8bit: debugMode === '8bit',
    onFirstFrame: () => {
      live.value = true
    },
    onLost: () => {
      live.value = false
    },
    onRestored: () => {
      atmosphere?.destroy(false)
      atmosphere = null
      boot()
    },
    onFail: (reason) => {
      failure = reason
    }
  })
}

function report() {
  const lines = [
    `webgl2: ${atmosphere ? 'yes' : 'NO'}`,
    `reduced-motion: ${motionQuery?.matches ? 'reduce' : 'no-preference'}`,
    `scheme: ${darkQuery?.matches ? 'dark' : 'light'}  dpr: ${window.devicePixelRatio}`
  ]
  if (atmosphere) {
    const s = atmosphere.stats()
    lines.push(
      `state: ${s.state}`,
      `reason: ${s.reason}`,
      `tier: ${s.tier} (${s.steps} steps)  ${s.format}`,
      `buffer: ${s.buffer}`,
      `frame: ${s.medianMs.toFixed(1)}ms  ${s.fps.toFixed(1)}fps`,
      `presented last 1s: ${s.presented}`,
      `elapsed: ${s.elapsed.toFixed(1)}s  frames: ${s.frames}`,
      `shader time: ${s.time.toFixed(2)}s (starts at 37)`,
      `pixel: ${s.sample}`
    )
  } else {
    lines.push('state: no-webgl-fallback', `reason: ${failure || 'unknown'}`)
  }
  lines.push(`boots: ${boots}  hidden: ${document.hidden}`)
  if (!debugEl) {
    // 景は画面の奥（z-index: -1）にあるので、表示は body 直下に別に出す
    debugEl = document.createElement('pre')
    debugEl.className = 'atmosphere-debug'
    debugEl.style.cssText =
      'position:fixed;z-index:9999;left:8px;bottom:8px;margin:0;padding:8px 10px;pointer-events:none;' +
      'font:11px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0;white-space:pre;' +
      'color:#fff;background:rgba(0,0,0,.78)'
    document.body.appendChild(debugEl)
    // 描くたびに色の変わる小片。これが変わり続けていれば、描画は生きている
    swatchEl = document.createElement('div')
    swatchEl.style.cssText =
      'position:fixed;z-index:9999;left:8px;bottom:0;width:48px;height:8px;pointer-events:none'
    document.body.appendChild(swatchEl)
    const beat = () => {
      if (!swatchEl) return
      const frames = atmosphere?.stats().frames ?? 0
      swatchEl.style.background = `hsl(${(frames * 23) % 360} 90% 50%)`
      swatchRaf = requestAnimationFrame(beat)
    }
    swatchRaf = requestAnimationFrame(beat)
  }
  atmosphere?.setProbe(true)
  debugEl.textContent = lines.join('\n')
}

const onDark = () => atmosphere?.setDark(!!darkQuery?.matches)
const onMotion = () => atmosphere?.setStill(!!motionQuery?.matches)

/*
 * 検証用のパラメータを読む。事前生成したページでは、ハイドレーションの間は URL からクエリが外れており
 * （Nuxt が後から本来の URL に付け直す）、マウント時に location を見ても取れない。ルートの変化を見て反映する。
 */
const route = useRoute()
const param = (name: string) => {
  const value = route.query[name]
  if (value === undefined) return null
  return String(Array.isArray(value) ? value[0] ?? '' : value ?? '')
}
function applyParams() {
  const nextDebug = param('atmosphere-debug')
  const nextProbe = param('atmosphere-time')
  const rebuild = nextProbe !== probe || (nextDebug === '8bit') !== (debugMode === '8bit')
  debugMode = nextDebug
  probe = nextProbe
  if (rebuild && darkQuery) {
    atmosphere?.destroy(false)
    atmosphere = null
    boot()
  }
  window.clearInterval(debugTimer)
  if (debugMode !== null) {
    report()
    debugTimer = window.setInterval(report, 250)
  } else {
    removeDebug()
  }
}
watch(() => [route.query['atmosphere-debug'], route.query['atmosphere-time']], () => {
  if (darkQuery) applyParams()
})

onMounted(() => {
  darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  debugMode = param('atmosphere-debug')
  probe = param('atmosphere-time')
  darkQuery.addEventListener('change', onDark)
  motionQuery.addEventListener('change', onMotion)
  /*
   * 起動（シェーダのコンパイル）は主スレッドを止めるので、最初のページの CMS の内容が出て（§3.8）、
   * ヒーローの墨入れがひと通り済んでから行う。データ取得や入場の動きと取り合わないようにするため。
   * それまでは土台の静止画が見えている（キャンバスは最初の一枚が描けてから 1.8 秒で重なる）
   */
  whenContentReady().then(() => {
    bootTimer = window.setTimeout(() => {
      if (unmounted || atmosphere) return
      boot()
      applyParams()
    }, BOOT_DELAY_MS)
  })
})

onBeforeUnmount(() => {
  unmounted = true
  window.clearTimeout(bootTimer)
  window.clearInterval(debugTimer)
  removeDebug()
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
