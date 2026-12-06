import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { validateJourney, loadJourney } from './journey.js'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const desktopSkill = await readFile('.cursor/skills/keyreplay/SKILL.md')
const terminalSkill = await readFile('.grok/skills/keyreplay/SKILL.md')
assert.deepEqual(desktopSkill, terminalSkill, 'Grok Build skill copies must match')

const sample = await loadJourney('journeys/popover.json')
for (const invalid of [{...sample,url:'https://example.org'}, {...sample,steps:[]},
  {...sample,steps:[{...sample.steps[0],key:'evaluate'}]}]) {
  assert.throws(() => validateJourney(invalid))
}
const sampleURL = pathToFileURL(resolve('replay.html')).href
const browser = await chromium.launch()
try {
  for (let i = 1; i <= 3; i++) {
    execFileSync(process.execPath, ['runner.js'], {stdio:'inherit'})
    const context = await browser.newContext({offline:true, permissions:['clipboard-read','clipboard-write']})
    const page = await context.newPage()
    const requests = [], errors = []
    page.on('request', req => { if (/^https?:/.test(req.url())) requests.push(req.url()) })
    page.on('pageerror', err => errors.push(err.message))
    await page.goto(sampleURL)
    const data = JSON.parse(await page.locator('#data').textContent())
    assert.deepEqual(data.journey,sample)
    assert.deepEqual(data.runs.map(run => run.frames.map(f => f.pass)),[[true,true,false],[true,true,true]])
    const expectStep = async number => {
      await page.waitForFunction(n => document.querySelector('#position').textContent.startsWith('Step ' + n + ' of '), number)
    }
    await expectStep(3)
    assert.deepEqual(await page.locator('.actual').allTextContents(),['Fail Focus: Document · Panel closed','Pass Focus: Inside · Panel open'])
    await page.goto(sampleURL + '#step=1')
    await expectStep(1)
    assert(await page.locator('#prev').isDisabled())
    await page.locator('#next').focus()
    await page.keyboard.press('Enter')
    await expectStep(2)
    await page.locator('#copy').click()
    await page.waitForFunction(() => document.querySelector('#copied').textContent === 'Link copied')
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), sampleURL + '#step=2')
    await page.keyboard.press('ArrowLeft')
    await expectStep(1)
    await page.keyboard.press('ArrowRight')
    await expectStep(2)
    await page.locator('#jump').click()
    await expectStep(3)
    assert(await page.locator('#next').isDisabled())
    assert(await page.locator('#jump').isHidden())
    await page.locator('#prev').click()
    await expectStep(2)
    await page.locator('#next').click()
    await expectStep(3)
    await page.goto(sampleURL + '#step=999')
    await expectStep(3)
    await page.evaluate(() => Promise.all(Array.from(document.images,img => img.decode())))
    if (i === 1) {
      // The first two real frames match expectations in both versions.
      const allPass = structuredClone(data)
      allPass.journey.steps.pop()
      for (const run of allPass.runs) run.frames.pop()
      const template = await readFile('viewer.html', 'utf8')
      await page.goto('about:blank')
      await page.setContent(template.replace('/*REPLAY_DATA*/', () => JSON.stringify(allPass)))
      await expectStep(1)
      assert(await page.locator('#jump').isHidden())
    }
    assert.deepEqual(requests,[])
    assert.deepEqual(errors,[])
    await context.close()
    console.log('Verified offline replay ' + i + ': results, navigation, step links and clipboard')
  }
} finally { await browser.close() }
