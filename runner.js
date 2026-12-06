import { readFile, writeFile, rename, rm } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { loadJourney } from './journey.js'

try {
  const args = process.argv.slice(2)
  const validate = args[0] === '--validate'
  if (validate) args.shift()
  if (args.length > 1) throw Error('Expected one optional journey path')
  const journey = await loadJourney(args[0] ?? 'journeys/popover.json')
  if (validate) console.log('Valid journey:', journey.title)
  else {
    const { capture } = await import('./capture.js')
    const runs = await capture(journey)
    const template = await readFile(new URL('./viewer.html', import.meta.url), 'utf8')
    const data = JSON.stringify({journey, runs}).replaceAll('<', '\\u003c')
    const temp = randomUUID() + '.tmp'
    try {
      await writeFile(temp, template.replace('/*REPLAY_DATA*/', () => data))
      await rename(temp, 'replay.html')
    } finally { await rm(temp, {force:true}) }
    for (const run of runs) console.log(run.version, run.frames.map(f => f.pass ? 'Pass' : 'Fail').join(' / '))
    console.log('Saved replay.html')
  }
} catch (error) { console.error(error.message); process.exitCode = 1 }
