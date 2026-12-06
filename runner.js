import { readFile, writeFile, rename, rm, mkdir } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { loadJourney } from './journey.js'

try {
  const args = process.argv.slice(2)
  const validate = args[0] === '--validate'
  const pages = args[0] === '--pages'
  if (validate || pages) args.shift()
  if (pages && args.length) throw Error('Pages uses the bundled public demo')
  if (args.length > 1) throw Error('Expected one optional journey path')
  const journey = await loadJourney(args[0] ?? 'journeys/popover.json')
  if (validate) console.log('Valid journey:', journey.title)
  else {
    const { capture } = await import('./capture.js')
    const runs = await capture(journey)
    const template = await readFile(new URL('./viewer.html', import.meta.url), 'utf8')
    const data = JSON.stringify({journey, runs}).replaceAll('<', '\\u003c')
    const output = pages ? 'docs/index.html' : 'replay.html'
    if (pages) await mkdir('docs', {recursive:true})
    const temp = randomUUID() + '.tmp'
    try {
      await writeFile(temp, template.replace('/*REPLAY_DATA*/', () => data))
      await rename(temp, output)
    } finally { await rm(temp, {force:true}) }
    for (const [i, step] of journey.steps.entries()) {
      console.log('Step %d | %s | Expected focus %s, panel %s', i + 1, step.key, step.focus, step.panel)
      for (const run of runs) {
        const {actual, pass} = run.frames[i]
        console.log('  %s | Focus %s, panel %s | %s', run.version, actual.focus, actual.panel, pass ? 'Pass' : 'Fail')
      }
    }
    console.log('Saved', output)
  }
} catch (error) { console.error(error.message); process.exitCode = 1 }
