import { chromium } from 'playwright'
import { createServer } from 'vite'
import { fileURLToPath } from 'node:url'

export async function capture(journey) {
  const server = await createServer({ root: fileURLToPath(new URL('./fixture/', import.meta.url)),
    logLevel: 'error', optimizeDeps: { include: ['react', 'react-dom/client', 'before', 'after'] },
    server: { host: '127.0.0.1', port: 0, hmr: false } })
  let browser
  try {
    await server.listen()
    browser = await chromium.launch()
    const runs = []
    for (const [side, version] of [['before', '2.0.3'], ['after','2.0.4']]) {
      const page = await browser.newPage({viewport:{width:520,height:236}, reducedMotion:'reduce'})
      await page.goto(server.resolvedUrls.local[0] + '?' + side)
      await page.getByRole('button', {name:'Open', exact:true}).waitFor()
      const frames = []
      for (const step of journey.steps) {
        await page.keyboard.press(step.key)
        await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
        const actual = await page.evaluate(() => ({
          focus: document.activeElement === document.body ? 'Document' : document.activeElement.textContent.trim() || document.activeElement.tagName,
          panel: document.querySelector('#panel')?.getClientRects().length ? 'open' : 'closed'
        }))
        frames.push({actual, pass:actual.focus === step.focus && actual.panel === step.panel,
          image:(await page.screenshot()).toString('base64')})
      }
      runs.push({version, frames})
      await page.close()
    }
    return runs
  } finally {
    try { await browser?.close() } finally { await server.close() }
  }
}
