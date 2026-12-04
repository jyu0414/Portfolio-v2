/**
 * 読み込み画面が開いた（外れ始めた）合図。DESIGN.md §3.8。
 * 入場の演出（ヒーローの墨入れ・v-reveal・連絡ページ）は、これを待ってから始める。
 * 紙の下で演出が先に済んでしまったり、二重に動いたりしないようにするため。
 * 一度開いたら以後は即座に解決する（ページ遷移では待たない）。
 */
let open: () => void = () => {}
const revealed: Promise<void> = import.meta.client
  ? new Promise<void>((resolve) => {
      open = resolve
    })
  : Promise.resolve()

export const whenSiteRevealed = () => revealed
export const markSiteRevealed = () => open()
