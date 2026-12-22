import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const css = readFileSync(new URL('../assets/style.css', import.meta.url), 'utf8')
const deck = readFileSync(new URL('../src/client/deck.ts', import.meta.url), 'utf8')

/** 指定したセレクタの宣言ブロック（{ } の中身）を返す */
function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const m = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`))
  assert.ok(m, `${selector} のルールが見つからない`)
  return m[1]!
}

test('発表者ビューの行は画面の高さに収まり、長いノートは中でスクロールする', () => {
  // 行が auto のままだと中身の高さに合わせて伸び、QR が画面の外へ出る
  assert.match(rule('body.presenter #presenter'), /grid-template-rows:\s*minmax\(0,\s*1fr\)/)
  // min-height: auto のままだと flex アイテムが中身より縮まない
  assert.match(rule('.pv-right'), /min-height:\s*0/)
  assert.match(rule('.pv-notes'), /min-height:\s*0/)
  assert.match(rule('.pv-notes'), /overflow-y:\s*auto/)
})

test('右カラムの QR はノートに押しつぶされない', () => {
  assert.match(rule('.pv-clock'), /flex:\s*none/)
  assert.match(rule('.pv-controls'), /flex:\s*none/)
  assert.match(deck, /qr\.style\.cssText\s*=\s*'[^']*flex:none/)
})
