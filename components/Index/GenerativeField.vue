<template>
  <div class="gen-field" aria-hidden="true">
    <canvas ref="canvas" class="gen-field__canvas" />
  </div>
</template>

<script setup lang="ts">
/*
 * GenerativeField — Tier 2 面的な線群 (DESIGN.md §3.5「流線」).
 * A drift of thin streamlines traced through a slowly evolving simplex vector
 * field — 墨流し / the trace of wind. Sits in the whitespace band between the
 * hero and the statement (never behind body text, §3.5「本文の可読性が常に優先」).
 *
 * Discipline (§3.5「動きの規律」):
 *   - the field's 3rd (time) axis advances ~0.03 units/s (timeScale) → visible
 *     change over ~30s, well past the ≥20s「呼吸」threshold; no periodic loop
 *   - 1px lines; density carried by count (28) with low alpha 0.12, so no single
 *     line asserts itself — a background 気配, not a focal mark
 *   - seeded → the reduced-motion still is a chosen, balanced composition
 *   - box height is fixed → zero CLS; edges fade via CSS mask into the margin
 */
import { ref } from 'vue'
import { createRng } from '~/composables/generative/noise'

const props = withDefaults(
  defineProps<{
    seed?: number
    density?: number
  }>(),
  { seed: 42, density: 36 }
)

const canvas = ref<HTMLCanvasElement | null>(null)

const TIME_SCALE = 0.03 // field time axis: ~0.03 units/s → change over ~30s
const STEP = 5 // px per integration step
const MAX_HALF = 44 // max steps on each side of the seed
const FIELD_SCALE = 0.0011 // spatial noise scale (smaller = broader curves)
const BEND = Math.PI * 0.42 // how far the flow may turn away from horizontal
const TILT = -0.05 // overall drift of the flow (rad)
const DRAW_IN = 2.6 // s; each line is "drawn" over this long, once

interface Streamline {
  nx: number
  ny: number
  half: number // steps traced upstream and downstream of the seed
  alpha: number
  delay: number // s before this line starts to be drawn
}

/*
 * Seeds on a jittered grid (even coverage, no clumps). A few lines are darker
 * focal lines; the rest stay faint so the group reads as one texture.
 */
const lines: Streamline[] = []
{
  const rng = createRng(props.seed)
  const rows = Math.max(2, Math.round(Math.sqrt(props.density / 6)))
  const cols = Math.ceil(props.density / rows)
  for (let i = 0; i < props.density; i++) {
    const nx = ((i % cols) + rng()) / cols
    const ny = (Math.floor(i / cols) + rng()) / rows
    lines.push({
      nx,
      ny,
      half: 18 + Math.floor(rng() * (MAX_HALF - 18)),
      alpha: rng() < 0.15 ? 0.3 : 0.09 + rng() * 0.09,
      delay: nx * 1.1 + rng() * 0.6 // drawn roughly left → right
    })
  }
}

// Reused point buffer: [x0, y0, x1, y1, …] from the upstream end to the downstream end.
const pts = new Float32Array(2 * (2 * MAX_HALF + 1))

useGenerativeLines(canvas, {
  seed: props.seed,
  density: props.density,
  timeScale: TIME_SCALE,
  fps: 30,
  staticTime: 24,
  render({ ctx, width, height, time, color, reduced, noise }) {
    ctx.lineWidth = 1
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const seconds = reduced ? Infinity : time / TIME_SCALE
    const flow = (x: number, y: number) =>
      noise.noise3D(x * FIELD_SCALE, y * FIELD_SCALE, time) * BEND + TILT

    for (const line of lines) {
      const t = reduced ? 1 : Math.min(1, (seconds - line.delay) / DRAW_IN)
      if (t <= 0) continue
      const grown = 1 - Math.pow(1 - t, 3) // ease-out: the pen slows as it finishes

      // Trace upstream then downstream from the seed, so the seed stays the
      // still centre and neither end whips around as the field evolves.
      const mid = line.half
      let x = line.nx * width
      let y = line.ny * height
      pts[2 * mid] = x
      pts[2 * mid + 1] = y
      for (let s = 1; s <= mid; s++) {
        const a = flow(x, y)
        x -= Math.cos(a) * STEP
        y -= Math.sin(a) * STEP
        pts[2 * (mid - s)] = x
        pts[2 * (mid - s) + 1] = y
      }
      x = pts[2 * mid]
      y = pts[2 * mid + 1]
      for (let s = 1; s <= mid; s++) {
        const a = flow(x, y)
        x += Math.cos(a) * STEP
        y += Math.sin(a) * STEP
        pts[2 * (mid + s)] = x
        pts[2 * (mid + s) + 1] = y
      }

      const count = Math.max(2, Math.round(grown * (2 * mid + 1)))
      const last = 2 * (count - 1)
      // Both ends dissolve into the paper instead of stopping dead.
      const ink = ctx.createLinearGradient(pts[0], pts[1], pts[last], pts[last + 1])
      ink.addColorStop(0, `${color}00`)
      ink.addColorStop(0.3, color)
      ink.addColorStop(0.7, color)
      ink.addColorStop(1, `${color}00`)
      ctx.strokeStyle = ink
      ctx.globalAlpha = line.alpha
      ctx.beginPath()
      ctx.moveTo(pts[0], pts[1])
      for (let k = 1; k < count; k++) ctx.lineTo(pts[2 * k], pts[2 * k + 1])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }
})
</script>

<style scoped>
.gen-field {
  width: 100%;
  height: 120px;
  /* Fade all four edges so the line group melts into the surrounding
     whitespace and never reads as a hard-edged panel. */
  -webkit-mask-image: radial-gradient(
    120% 90% at 50% 50%,
    #000 45%,
    transparent 100%
  );
  mask-image: radial-gradient(120% 90% at 50% 50%, #000 45%, transparent 100%);
}
@media (min-width: 768px) {
  .gen-field {
    height: 160px;
  }
}
.gen-field__canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
