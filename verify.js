import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { validateJourney, loadJourney } from './journey.js'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const desktopSkill = await readFile('.cursor/skills/keyreplay/SKILL.md', 'utf8')
const terminalSkill = await readFile('.grok/skills/keyreplay/SKILL.md', 'utf8')
assert.equal(desktopSkill, terminalSkill, 'Grok Build skill copies must match')

const sample = await loadJourney('journeys/popover.json')
for (const invalid of [{...sample,url:'https://example.org'}, {...sample,steps:[]},
  {...sample,steps:[{...sample.steps[0],key:'evaluate'}]}]) {
  assert.throws(() => validateJourney(invalid))
}
const browser = await chromium.launch()
try {
  for (let i = 1; i <= 3; i++) {
    execFileSync(process.execPath,['runner.js'],{stdio:'inherit'})
    const context = await browser.newContext({offline:true})
    const page = await context.newPage()
    const requests = [], errors = []
    page.on('request', req => { if (/^https?:/.test(req.url())) requests.push(req.url()) })
    page.on('pageerror', err => errors.push(err.message))
    await page.goto(pathToFileURL(resolve('replay.html')).href)
    const data = JSON.parse(await page.locator('#data').textContent())
    assert.deepEqual(data.journey,sample)
    assert.deepEqual(data.runs.map(run => run.frames.map(f => f.pass)),[[true,true,false],[true,true,true]])
    assert.equal(await page.locator('#prev').isDisabled(),true)
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.id),'next')
    await page.keyboard.press('Enter')
    assert.match(await page.locator('#position').textContent(),/Step 2/)
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.locator('#next').isDisabled(),true)
    assert.deepEqual(await page.locator('.actual').allTextContents(),['Fail Focus: Document · Panel closed','Pass Focus: Inside · Panel open'])
    await page.locator('#prev').click()
    await page.keyboard.press('ArrowLeft')
    await page.locator('#next').click()
    await page.locator('#next').click()
    await page.evaluate(() => Promise.all(Array.from(document.images,img => img.decode())))
    assert.deepEqual(requests,[])
    assert.deepEqual(errors,[])
    await context.close()
    console.log('Verified run ' + i + ': offline navigation, image decoding and observed states')
  }
} finally { await browser.close() }
