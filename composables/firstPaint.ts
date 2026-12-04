import type { InjectionKey, Ref } from 'vue'

/**
 * 静的 HTML からの最初の表示まわりの合図（DESIGN.md §3.8）。
 *
 * useHydrated(): ハイドレーションが済んだら true。
 *   静的 HTML は表示言語が決まらないまま作られるため、ハイドレーションが済むまでは
 *   言語で変わる文字・属性を出さない（components/Loc.vue は日英の両方を出して CSS で片方を見せる）。
 *   サーバーとハイドレーション中のクライアントで描画を一致させ、食い違い（hydration mismatch）を起こさないため。
 *
 * whenContentReady(): 最初のページの CMS の内容が出た（または出せないと決まった）ときに解決する。
 *   霧と光（Atmosphere）のシェーダのコンパイルは主スレッドを止めるので、これを待ってから起動する。
 */
const hydrated = ref(false)
export const useHydrated = () => hydrated
export const markHydrated = () => {
  hydrated.value = true
}

let open: () => void = () => {}
const contentReady: Promise<void> = import.meta.client
  ? new Promise<void>((resolve) => {
      open = resolve
    })
  : Promise.resolve()
export const whenContentReady = () => contentReady
export const markContentReady = () => open()

/*
 * <deferred-content> の中で、内容が見えるようになったか（骨組みが外れ始めたか）。
 * 入場の動き（ヒーローの墨入れ）はこれを待つ。<deferred-content> の外では常に true。
 */
export const DEFERRED_REVEALED: InjectionKey<Ref<boolean>> = Symbol('deferred-revealed')
export const useDeferredRevealed = () => inject(DEFERRED_REVEALED, ref(true))
