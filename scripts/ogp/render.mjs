/**
 * OGP 画像を作り直す：node scripts/ogp/render.mjs [出力先ディレクトリ（既定は public/）]
 *
 * template.html を Playwright（Chromium）で 1200×630 に開き、書体（Google Fonts）の到着を待って撮る。
 * Playwright は依存に入れていない（Cloudflare Pages のビルドに要らないため）。手元で
 *   npm i --no-save playwright && npx playwright install chromium
 * してから実行する。出力は 1200×630 の PNG（public/ogp*.png）。各 200KB 弱
 *
 * 背景の fog.jpg は、サイトの「霧と光」（DESIGN.md §3.5）のライトの一枚をそのまま使っている：
 *   1. `npm run generate` した dist/ を配信し、Chromium（WebGL2 が動くもの）で 1200×630・ライトの配色で
 *      `/contact?atmosphere-time=6` を開き、本文を隠して .atmosphere だけを撮る
 *   2. 半径 1.5px でぼかし、陰の濃さを 1.6 倍（墨 7% → 11%、白い光の筋はそのまま）にして JPEG（品質 90）で保存
 * 霧の構図を変えたいときは時刻（秒）を変えて撮り直す
 */
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { statSync } from 'node:fs'
import { chromium } from 'playwright'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(process.argv[2] ?? join(here, '../../public'))

/** 出力するファイルと右上の見出し。トップ用（ogp.png）は見出しなし */
const VARIANTS = [
  { file: 'ogp.png' },
  { file: 'ogp-works.png', label: '作品', en: 'WORKS' },
  { file: 'ogp-publications.png', label: '出版', en: 'PUBLICATIONS' },
  { file: 'ogp-contact.png', label: '連絡', en: 'CONTACT' }
]

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))

for (const v of VARIANTS) {
  const url = new URL(pathToFileURL(join(here, 'template.html')))
  if (v.label) url.searchParams.set('label', v.label)
  if (v.en) url.searchParams.set('en', v.en)
  await page.goto(url.href, { waitUntil: 'networkidle' })
  // 使う字の分だけ届く書体を確実に待つ（届かなければ失敗させる。代わりの書体で撮らない）
  const ok = await page.evaluate(async () => {
    await document.fonts.ready
    const text = document.body.innerText
    const faces = ['500 38px "Shippori Mincho"', '400 15px "Shippori Mincho"', '400 15px "IBM Plex Mono"']
    await Promise.all(faces.map((f) => document.fonts.load(f, text)))
    return faces.every((f) => document.fonts.check(f, text))
  })
  if (!ok) throw new Error('書体を読み込めませんでした（fonts.googleapis.com に届くか確認）')
  const out = join(outDir, v.file)
  await page.locator('#card').screenshot({ path: out })
  console.log(`${out}  ${(statSync(out).size / 1024).toFixed(0)} KB`)
}

await browser.close()
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
