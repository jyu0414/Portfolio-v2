import { COMPOSITE, MARCH, VERT } from './shaders'

/*
 * 「霧と光」の描画エンジン（DESIGN.md §3.5）。three.js は使わず WebGL2 を直接叩く。
 *
 *   - 霧のレイマーチは CSS ピクセルの半分以下の解像度で行い、画面解像度へ拡大して合成する
 *   - 30fps で描く。動きが遅いので時間方向の蓄積（前フレームとの混合）でステップ数の少なさを補う
 *   - タブが隠れている間は止める。フレーム間隔が延びたら画質段階（解像度・ステップ数）を下げる
 *   - still: true（prefers-reduced-motion）では、固定時刻の一枚を蓄積して描き、そこで止める
 *   - 乱数の種は固定。静止画も毎回同じ構図になる
 */

interface Tier {
  scale: number // CSS ピクセルに対する内部解像度
  steps: number
}
const TIERS: Tier[] = [
  { scale: 0.5, steps: 40 },
  { scale: 0.4, steps: 32 },
  { scale: 0.3, steps: 24 },
  { scale: 0.22, steps: 16 }
]
const MAX_INTERNAL_WIDTH = 960
const FRAME_MS = 1000 / 30
const WARMUP_MS = 2000 // 起動直後（シェーダのコンパイル・書体や写真の読み込み）は計測しない
const WINDOW = 45 // フレーム間隔の中央値を取る窓
const SLOW_MS = 40 // 中央値がこれを超えたら段階を一つ下げる（30fps を保てていない）
const HOPELESS_MS = 250 // 最下段でも中央値がこれを超え続けたら止める
const HOPELESS_HOLD_MS = 4000
const NOISE_SIZE = 32
const START_TIME = 37 // 最初に見せる構図（秒）
const STILL_SAMPLES = 40
const DOLLY_PER_SCREEN = 0.55 // 1 画面ぶんのスクロールでカメラが進む距離

export type AtmosphereState =
  | 'running'
  | 'paused-hidden'
  | 'stopped-slow'
  | 'reduced-motion-static'
  | 'fixed-time-static'
  | 'context-lost'

export interface AtmosphereStats {
  state: AtmosphereState
  reason: string
  tier: number
  steps: number
  buffer: string
  format: string
  medianMs: number
  fps: number
  /** シェーダに渡している時刻（START_TIME 秒から始まる） */
  time: number
  /** 動き始めてからの秒数 */
  elapsed: number
  frames: number
  /** 直近 1 秒に画面へ出した枚数 */
  presented: number
  /** 画面中央やや右上の 1 画素（setProbe(true) のときだけ読む） */
  sample: string
}

export interface AtmosphereOptions {
  still: boolean
  /** 検証用：静止画を描く時刻（秒）をずらす。still のときだけ使う */
  stillTime?: number
  /** 検証用：浮動小数バッファを使わず 8bit の経路を通す */
  force8bit?: boolean
  dark: boolean
  onFirstFrame?: () => void
  onLost?: () => void
  onRestored?: () => void
  /** WebGL2 が使えず null を返すとき、その理由 */
  onFail?: (reason: string) => void
}

export interface Atmosphere {
  setDark(dark: boolean): void
  setStill(still: boolean): void
  stats(): AtmosphereStats
  /** 検証用：描くたびに 1 画素読み戻す */
  setProbe(on: boolean): void
  /** loseContext: false はコンテキスト復帰後の作り直し用（コンテキストは手放さない） */
  destroy(loseContext?: boolean): void
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error(`atmosphere: shader compile failed: ${log}`)
  }
  return shader
}

function link(gl: WebGL2RenderingContext, fragment: string) {
  const program = gl.createProgram()!
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment))
  gl.bindAttribLocation(program, 0, 'aPos')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`atmosphere: link failed: ${gl.getProgramInfoLog(program)}`)
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {}
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i)!.name
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  return { program, uniforms }
}

/** WebGL2 が使えなければ null を返す（呼び出し側は CSS の静止画のままにする） */
export function createAtmosphere(
  canvas: HTMLCanvasElement,
  options: AtmosphereOptions
): Atmosphere | null {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: false
  })
  if (!gl) {
    options.onFail?.('getContext("webgl2") returned null')
    return null
  }
  if (gl.isContextLost()) {
    options.onFail?.('context is lost at init')
    return null
  }

  let march: ReturnType<typeof link>
  let composite: ReturnType<typeof link>
  try {
    march = link(gl, MARCH)
    composite = link(gl, COMPOSITE)
  } catch (error) {
    console.warn(error)
    options.onFail?.(String(error).slice(0, 160))
    return null
  }

  // 画面を覆う三角形
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  // 3D ノイズ（格子点の乱数。シェーダ側で補間する）
  const rng = mulberry32(20261204)
  const data = new Uint8Array(NOISE_SIZE ** 3)
  for (let i = 0; i < data.length; i++) data[i] = Math.floor(rng() * 256)
  const noise = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_3D, noise)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, NOISE_SIZE, NOISE_SIZE, NOISE_SIZE, 0, gl.RED, gl.UNSIGNED_BYTE, data)
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_S, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_T, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, gl.REPEAT)

  // 蓄積用のバッファ（2枚を交互に使う）。半精度浮動小数に描ければそれを、だめなら 8bit。
  // 拡張があっても実際には描けない端末があるので、フレームバッファが完成するかを確かめて決める
  const targets = [0, 1].map(() => {
    const texture = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const framebuffer = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    return { texture, framebuffer }
  })
  const hasFloatExt =
    !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float')
  function define(width: number, height: number, half: boolean) {
    for (const target of targets) {
      gl!.bindTexture(gl!.TEXTURE_2D, target.texture)
      if (half) {
        gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA16F, width, height, 0, gl!.RGBA, gl!.HALF_FLOAT, null)
      } else {
        gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA8, width, height, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null)
      }
    }
  }
  let float = false
  if (hasFloatExt && !options.force8bit) {
    define(4, 4, true)
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[0].framebuffer)
    float = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.getError() // 試し描きの失敗を持ち越さない
  }

  let tier = 0
  let bufferW = 0
  let bufferH = 0
  let cssW = 0
  let cssH = 0
  let current = 0 // 直近に書いたバッファ
  let fresh = true // 蓄積をやり直す

  function allocate() {
    const scale = Math.min(TIERS[tier].scale, MAX_INTERNAL_WIDTH / Math.max(cssW, 1))
    bufferW = Math.max(2, Math.round(cssW * scale))
    bufferH = Math.max(2, Math.round(cssH * scale))
    define(bufferW, bufferH, float)
    fresh = true
  }

  function resize() {
    const rect = canvas.getBoundingClientRect()
    const w = Math.round(rect.width)
    const h = Math.round(rect.height)
    if (!w || !h || (w === cssW && h === cssH)) return false
    cssW = w
    cssH = h
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    allocate()
    return true
  }

  const presents: number[] = [] // 画面へ出した時刻
  let probing = false
  let sample = '-'
  const pixel = new Uint8Array(4)

  let dark = options.dark
  let still = options.still
  let time = START_TIME
  let frame = 0
  let dolly = 0
  let pointerX = 0
  let pointerY = 0
  let targetX = 0
  let targetY = 0

  function renderMarch(blend: number) {
    const src = targets[current]
    const dst = targets[1 - current]
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, dst.framebuffer)
    gl!.viewport(0, 0, bufferW, bufferH)
    gl!.useProgram(march.program)
    gl!.activeTexture(gl!.TEXTURE0)
    gl!.bindTexture(gl!.TEXTURE_3D, noise)
    gl!.activeTexture(gl!.TEXTURE1)
    gl!.bindTexture(gl!.TEXTURE_2D, src.texture)
    const u = march.uniforms
    gl!.uniform1i(u.uNoise, 0)
    gl!.uniform1i(u.uPrev, 1)
    gl!.uniform2f(u.uRes, bufferW, bufferH)
    gl!.uniform1f(u.uTime, time)
    gl!.uniform1f(u.uFrame, frame)
    gl!.uniform1f(u.uBlend, blend)
    gl!.uniform1f(u.uDolly, dolly)
    gl!.uniform2f(u.uPointer, pointerX, pointerY)
    gl!.uniform1i(u.uSteps, TIERS[tier].steps)
    gl!.uniform1f(u.uDither, float ? 0 : 1)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    current = 1 - current
    frame++
  }

  function renderComposite() {
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null)
    gl!.viewport(0, 0, canvas.width, canvas.height)
    gl!.useProgram(composite.program)
    gl!.activeTexture(gl!.TEXTURE0)
    gl!.bindTexture(gl!.TEXTURE_2D, targets[current].texture)
    gl!.uniform1i(composite.uniforms.uTex, 0)
    gl!.uniform1f(composite.uniforms.uDark, dark ? 1 : 0)
    gl!.uniform1f(composite.uniforms.uFrame, still ? 0 : frame)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    presents.push(performance.now())
    if (presents.length > 120) presents.shift()
    if (probing) {
      gl!.readPixels(Math.floor(canvas.width * 0.7), Math.floor(canvas.height * 0.7), 1, 1, gl!.RGBA, gl!.UNSIGNED_BYTE, pixel)
      sample = `${pixel[0]},${pixel[1]},${pixel[2]}`
    }
  }

  /** 蓄積をやり直すときは、数枚を一度に重ねてざらつきを見せない */
  function converge(samples: number) {
    for (let i = 0; i < samples; i++) renderMarch(1 / (i + 1))
    fresh = false
  }

  let first = true
  function announce() {
    if (!first) return
    first = false
    options.onFirstFrame?.()
  }

  function renderStill() {
    resize()
    time = START_TIME + (options.stillTime ?? 0)
    dolly = 0
    pointerX = pointerY = 0
    converge(STILL_SAMPLES)
    renderComposite()
    announce()
  }

  let raf = 0
  let lastTick = 0
  let lastRender = 0
  let halted = false // 最下段でも描けないほど重くて止めた
  let lost = false
  let reason = 'init'
  const renders: number[] = [] // 直近の描画間隔（表示用）
  // 重さの監視：フレーム間隔の中央値で判断する。一時的な引っかかりでは段階を変えない
  const deltas: number[] = []
  let measureFrom = 0 // この時刻までは計測しない（起動直後・段階を変えた直後）
  let hopelessSince = 0

  function monitor(now: number, delta: number) {
    if (!measureFrom) measureFrom = now + WARMUP_MS
    if (delta > 1000) {
      // タブの切替などで止まっていた。計測をやり直す
      deltas.length = 0
      hopelessSince = 0
      return false
    }
    if (now < measureFrom) return false
    deltas.push(delta)
    if (deltas.length < WINDOW) {
      // 窓が埋まる前でも、まったく描けていない場合だけは見る
      if (deltas.length < 8) return false
    } else if (deltas.length > WINDOW) deltas.shift()
    const sorted = [...deltas].sort((a, b) => a - b)
    const median = sorted[sorted.length >> 1]

    if (tier < TIERS.length - 1) {
      if (deltas.length >= WINDOW ? median > SLOW_MS : median > HOPELESS_MS) {
        tier++
        reason = `tier ${tier - 1}→${tier}: median ${median.toFixed(0)}ms`
        deltas.length = 0
        measureFrom = now + 1500
        allocate()
      }
      return false
    }
    // 最下段：本当に描けない状態が数秒続いたときだけ止める
    if (median > HOPELESS_MS) {
      if (!hopelessSince) hopelessSince = now
      else if (now - hopelessSince > HOPELESS_HOLD_MS) return true
    } else hopelessSince = 0
    return false
  }

  function tick(now: number) {
    raf = requestAnimationFrame(tick)
    const delta = lastTick ? now - lastTick : 16
    lastTick = now

    if (monitor(now, delta)) {
      // いま出ている一枚を残して止める
      stop()
      halted = true
      reason = `stopped: median > ${HOPELESS_MS}ms for ${HOPELESS_HOLD_MS / 1000}s at lowest tier`
      return
    }

    if (now - lastRender < FRAME_MS - 4) return
    // 時刻は実時間で進める（遅い端末でも動きの速さは変えない）。長い中断のぶんだけは捨てる
    const elapsed = lastRender ? now - lastRender : FRAME_MS
    const dt = Math.min(elapsed / 1000, 0.5)
    lastRender = now
    renders.push(elapsed)
    if (renders.length > 30) renders.shift()

    if (resize()) measureFrom = now + 1500
    time += dt
    // スクロールとポインタには、強く減衰させて遅れて付いていく
    const k = 1 - Math.exp(-dt * 2.2)
    dolly += ((window.scrollY / Math.max(window.innerHeight, 1)) * DOLLY_PER_SCREEN - dolly) * k
    const kp = 1 - Math.exp(-dt * 1.4)
    pointerX += (targetX - pointerX) * kp
    pointerY += (targetY - pointerY) * kp

    // 8bit の蓄積は、混ぜる割合が小さいと丸めで更新が止まる（絵が固まる）。大きめに混ぜ、シェーダ側でも丸めを散らす
    if (fresh) converge(6)
    else renderMarch(float ? 0.16 : 0.3)
    renderComposite()
    announce()
  }

  function start() {
    if (raf || still || halted || lost || document.hidden) return
    lastTick = 0
    lastRender = 0
    measureFrom = 0
    deltas.length = 0
    hopelessSince = 0
    raf = requestAnimationFrame(tick)
  }
  function stop() {
    cancelAnimationFrame(raf)
    raf = 0
  }

  const onVisibility = () => {
    if (document.hidden) stop()
    else start()
    reason = document.hidden ? 'tab hidden' : 'tab visible'
  }
  // bfcache からの復帰など、visibilitychange が来ない経路でも動かし直す
  const onShow = () => start()
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    targetX = (event.clientX / window.innerWidth) * 2 - 1
    targetY = 1 - (event.clientY / window.innerHeight) * 2
  }
  let resizeTimer = 0
  const onResize = () => {
    if (!still) return // 動いている間は tick が見る
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      if (resize()) renderStill()
    }, 150)
  }
  const onLost = (event: Event) => {
    event.preventDefault()
    stop()
    lost = true
    reason = 'webglcontextlost'
    options.onLost?.()
  }
  const onRestored = () => options.onRestored?.()

  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('pointermove', onPointer, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('pageshow', onShow)
  window.addEventListener('focus', onShow)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  resize()
  if (still) renderStill()
  else start()

  return {
    setDark(value) {
      dark = value
      if (still) renderComposite()
    },
    setStill(value) {
      if (value === still) return
      still = value
      reason = `prefers-reduced-motion → ${value ? 'reduce' : 'no-preference'}`
      if (still) {
        stop()
        renderStill()
      } else {
        fresh = true
        start()
      }
    },
    stats() {
      const sorted = [...renders].sort((a, b) => a - b)
      const medianMs = sorted.length ? sorted[sorted.length >> 1] : 0
      let state: AtmosphereState = 'running'
      if (lost) state = 'context-lost'
      else if (still) state = options.stillTime !== undefined ? 'fixed-time-static' : 'reduced-motion-static'
      else if (halted) state = 'stopped-slow'
      else if (!raf) state = 'paused-hidden'
      return {
        state,
        reason,
        tier,
        steps: TIERS[tier].steps,
        buffer: `${bufferW}x${bufferH} → ${canvas.width}x${canvas.height}`,
        format: float ? 'RGBA16F' : 'RGBA8',
        medianMs,
        fps: medianMs ? 1000 / medianMs : 0,
        time,
        elapsed: time - START_TIME,
        frames: frame,
        presented: presents.filter((t) => performance.now() - t < 1000).length,
        sample
      }
    },
    setProbe(on) {
      probing = on
    },
    destroy(loseContext = true) {
      stop()
      window.clearTimeout(resizeTimer)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pageshow', onShow)
      window.removeEventListener('focus', onShow)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      if (loseContext) gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }
}
