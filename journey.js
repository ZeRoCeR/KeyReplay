import { readFile } from 'node:fs/promises'

function fields(value, names, where) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).length !== names.length || !names.every(name => Object.hasOwn(value, name)))
    throw Error(where + ' requires exactly ' + names.join(', '))
}
export async function loadJourney(path) {
  return validateJourney(JSON.parse(await readFile(path, 'utf8')))
}

export function validateJourney(journey) {
  fields(journey, ['fixture', 'title', 'steps'], 'Journey')
  if (journey.fixture !== 'popover' || typeof journey.title !== 'string' ||
      !journey.title.trim() || journey.title.length > 100) throw Error('Invalid fixture or title')
  if (!Array.isArray(journey.steps) || !journey.steps.length || journey.steps.length > 32)
    throw Error('Provide 1 to 32 steps')
  for (const [i, step] of journey.steps.entries()) {
    fields(step, ['key', 'focus', 'panel'], 'Step ' + (i + 1))
    if (!['Tab','Shift+Tab','Enter','Escape','Space'].includes(step.key) ||
        !['Open','Inside','After','Document'].includes(step.focus) ||
        !['open','closed'].includes(step.panel)) throw Error('Unsupported value in step ' + (i + 1))
  }
  return journey
}
