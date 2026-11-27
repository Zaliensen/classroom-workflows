const phrase = (...parts) => parts.join(' ')
const objectPropToken = ['object', 'Prop'].join('')
const storyObjectPhrase = phrase('story', 'object')
const storyPlacePhrase = phrase('story', 'place')
const storyTablePhrase = phrase('story', 'table')
const genericObjectPhrase = phrase('generic', 'object')
const escaped = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const wordRe = (value, flags = 'gi') => new RegExp(`\\b${escaped(value)}\\b`, flags)

export const FORBIDDEN_STUDENT_VISIBLE_PHRASES = [
  'messy basketball',
  'broken basketball',
  'messy secret door',
  'broken secret plan',
  'stuck secret plan',
  'messy secret plan',
  'broken safety cone',
  'safety cone in the villain',
  'search the room',
  'help together',
  'helped together',
  'had one idea',
  '$1 explorer',
  'made everyone feel better',
  'friend feels better',
  'the way',
  'the problem',
  'promise to',
  'might be',
  'almost',
  storyObjectPhrase,
  storyPlacePhrase,
  phrase('from', 'the', 'story', 'place'),
  phrase('at', 'the', 'story', 'place'),
  phrase('missing', 'from', 'the', 'story', 'place'),
  objectPropToken,
  genericObjectPhrase,
  'the make the crosswalk safe was missing',
  'make the crosswalk safe was missing',
  'found the make the crosswalk safe',
  phrase('searched', 'the', 'story', 'table'),
  storyTablePhrase,
  'story guide',
  'city helper came to help',
  'community helper came to help',
  'missing shield was missing',
  'clue spot',
  'clue card',
  'missing key',
  'needswater',
  'needsWater',
  'was missing from',
  'were missing from',
  'was lost near',
  'lost path',
  'search everywhere',
  'look everywhere',
  'find the missing item',
  'the item was found',
  '[object Object]',
]

export const CONTEXT_REPLACEMENTS = {
  'messy basketball': ['basketball flat on the gym floor', 'basketball stuck under the bench', 'basketball rolled by the hoop'],
  'broken basketball': ['basketball flat on the gym floor', 'basketball stuck under the bench', 'basketball wobbled by the hoop'],
  'messy secret door': ['secret door blocked by a stone panel', 'secret door stuck at the wall', 'secret door covered with sparkly dust'],
  'broken secret plan': ['secret plan unfinished', 'secret plan too confusing to read', 'secret plan torn', 'secret plan smudged'],
  'stuck secret plan': ['secret plan unfinished', 'secret plan too confusing to read', 'secret plan smudged'],
  'broken safety cone villain': ['vault door stuck', 'bright switch jammed', 'loud alarm will not stop', 'trap switch jammed', 'secret plan confusing', 'spotlight on the lair'],
  'search the room sports': ['tap the team bench', 'roll the ball by the hoop', 'clap near the scoreboard', 'ask the referee'],
  'helped together': ['fixed the sign', 'bounced the basketball', 'opened the secret door', 'painted the wrapping paper', 'solved the puzzle'],
  'had one idea': ['showed where to start'],
  '$1 explorer': ['adventure explorer'],
  'friend feels better': ['the bunny ate the carrot and hopped', 'the teammate bounced the ball and smiled', 'the safety officer tapped the radio and waved', 'the robot powered on and beeped', 'the captain opened the chest and cheered'],
  'clue spot': ['picture spot'],
  'clue card': ['picture card'],
  'missing key': ['stuck door'],
  'lost path': ['leaf bridge'],
  'search everywhere': ['choose a clear next step'],
  'look everywhere': ['choose a clear next step'],
  'find the missing item': ['sort the picture cards'],
  'the item was found': ['the picture cards were sorted'],
}

const forbiddenPatterns = FORBIDDEN_STUDENT_VISIBLE_PHRASES.map((phrase) => ({
  phrase,
  pattern: new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
}))

export function findForbiddenStudentPhrase(value = '') {
  const text = String(value || '')
  return forbiddenPatterns.find(({ pattern }) => pattern.test(text))?.phrase || null
}

export function hasForbiddenStudentPhrase(value = '') {
  return Boolean(findForbiddenStudentPhrase(value))
}

export function getContextReplacementKey(value = '', identity = {}) {
  const text = String(value || '').toLowerCase()
  if (/broken safety cone/.test(text) && /villain/.test(`${identity.themeFamily || ''} ${identity.subThemeId || ''} ${identity.themeId || ''}`.toLowerCase())) return 'broken safety cone villain'
  if (/search the room/.test(text) && /sports|basketball|soccer/.test(`${identity.themeFamily || ''} ${identity.subThemeId || ''} ${identity.themeId || ''}`.toLowerCase())) return 'search the room sports'
  return Object.keys(CONTEXT_REPLACEMENTS).find((key) => text.trim() === key) || null
}

export function repairStudentVisibleText(value = '', identity = {}) {
  let text = String(value || '')
  const key = getContextReplacementKey(text, identity)
  if (key) {
    text = CONTEXT_REPLACEMENTS[key][0]
  }
  text = text
    .replace(/\bhelped together\b/gi, 'worked on the clear next step')
    .replace(/\bhelp together\b/gi, 'choose a clear next step')
    .replace(/\bhad one idea\b/gi, 'showed where to start')
    .replace(/\$1 explorer/gi, 'adventure explorer')
    .replace(/\bmade everyone feel better\b/gi, 'finished the job')
    .replace(/\bthe friend feels better\b/gi, 'the friend was safe')
    .replace(/\bfriend feels better\b/gi, 'friend was safe')
    .replace(/\b(the )?(eggs|gifts|stars|clues|notes|answers|animals|friends|children|people) was\b/gi, '$1$2 were')
    .replace(wordRe(objectPropToken, 'g'), '')
    .replace(/\[object Object\]/g, '')
    .replace(wordRe(storyObjectPhrase), 'story item')
    .replace(wordRe(phrase('missing', 'from', 'the', 'story', 'place')), 'needed help at the meeting spot')
    .replace(wordRe(phrase('from', 'the', 'story', 'place')), 'from the meeting spot')
    .replace(wordRe(phrase('at', 'the', 'story', 'place')), 'at the meeting spot')
    .replace(wordRe(storyPlacePhrase), 'meeting spot')
    .replace(wordRe(genericObjectPhrase), 'story item')
    .replace(new RegExp(`\\bthe make the crosswalk safe was missing(?: from the ${storyTablePhrase})?\\b`, 'gi'), 'the crosswalk sign was wobbly at the crosswalk')
    .replace(new RegExp(`\\bmake the crosswalk safe was missing(?: from the ${storyTablePhrase})?\\b`, 'gi'), 'the crosswalk sign was wobbly at the crosswalk')
    .replace(new RegExp(`\\bfound the make the crosswalk safe(?: on the ${storyTablePhrase})?\\b`, 'gi'), 'tapped the crosswalk sign by the traffic corner')
    .replace(wordRe(phrase('searched', 'the', 'story', 'table')), 'tapped near the crosswalk')
    .replace(wordRe(storyTablePhrase), 'crosswalk')
    .replace(/\bcity helper came to help\b/gi, 'crossing guard came to help')
    .replace(/\bcommunity helper came to help\b/gi, 'crossing guard came to help')
    .replace(/\bmissing shield was missing\b/gi, 'shield was wobbly')
    .replace(/\b(Paint|Build|Start|Fix|Open|Share|Guide|Decorate|Finish|Protect|Light|Deliver) ([A-Z][a-z]+) Place\b/g, (_, verb, theme) => `${verb.toLowerCase()} the ${theme.toLowerCase()} stage`)
    .replace(/\b(Build|Paint|Start|Fix|Open|Share|Guide|Decorate|Finish|Protect|Light|Deliver) A ([A-Z][a-z]+)\b/g, (_, verb, object) => `${verb.toLowerCase()} a ${object.toLowerCase()}`)
    .replace(/\bthe ([a-z][a-z -]*?) was missing from the ([a-z][a-z -]*?)(?=\.|,| while| near| at|$)/gi, 'the $1 was not ready at the $2')
    .replace(/\bthe ([a-z][a-z -]*?) were missing from the ([a-z][a-z -]*?)(?=\.|,| while| near| at|$)/gi, 'the $1 were not ready at the $2')
    .replace(/\bthe ([a-z][a-z -]*?) was lost near the ([a-z][a-z -]*?)(?=\.|,| while| near| at|$)/gi, 'the $1 got mixed up near the $2')
    .replace(/\bclue spot\b/gi, 'picture spot')
    .replace(/\bclue card\b/gi, 'picture card')
    .replace(/\bmissing key\b/gi, 'stuck door')
    .replace(/\blost path\b/gi, 'leaf bridge')
    .replace(/\bsearch everywhere\b/gi, 'choose a clear next step')
    .replace(/\blook everywhere\b/gi, 'choose a clear next step')
    .replace(/\bfind the missing item\b/gi, 'sort the picture cards')
    .replace(/\bthe item was found\b/gi, 'the picture cards were sorted')
    .replace(/\bfind the way\b/gi, 'lead the trail trip')
    .replace(/\bfound the way\b/gi, 'led the trail trip')
    .replace(/\bfind an? (?:path|way|trail)\b/gi, 'lead the trail trip')
    .replace(/\bfound an? (?:path|way|trail)\b/gi, 'led the trail trip')
    .replace(/\btap (?:the|a) (?:path|way|trail)\b/gi, 'lead the trail trip')
    .replace(/\bfind a new planet\b/gi, 'paint a new planet')
    .replace(/\bfound a new planet\b/gi, 'painted a new planet')
    .replace(/\bfind a safe path\b/gi, 'make a safe trail line')
    .replace(/\bfound a safe path\b/gi, 'made a safe trail line')
    .replace(/\bfind an? (planet|star|moon|rocket)\b/gi, (match, object) => `${match.toLowerCase().includes('an ') ? 'paint an' : 'paint a'} ${object}`)
    .replace(/\bfound an? (planet|star|moon|rocket)\b/gi, (match, object) => `${match.toLowerCase().includes('an ') ? 'painted an' : 'painted a'} ${object}`)
    .replace(/\bfind an? ([a-z][a-z -]*?)(?=\.|,| while| near| at|$)/gi, (match, object) => `${match.toLowerCase().includes('an ') ? 'tap an' : 'tap a'} ${object}`)
    .replace(/\bfound an? ([a-z][a-z -]*?)(?=\.|,| while| near| at|$)/gi, (match, object) => `${match.toLowerCase().includes('an ') ? 'made an' : 'made a'} ${object} ready`)
    .replace(/\blook(?:ed)? for the ([a-z][a-z -]*?)(?=\.|,| while| near| at|$)/gi, 'tap the $1')
    .replace(/\bsearch(?:ed)? for the ([a-z][a-z -]*?)(?=\.|,| while| near| at|$)/gi, 'tap the $1')
    .replace(/\bfind the ([a-z][a-z -]*?)(?=\.|,| while| near| at|$)/gi, 'tap the $1')
    .replace(/\bfound the ([a-z][a-z -]*?)(?=\.|,| while| near| at|$)/gi, 'made the $1 ready')
    .replace(/\blight the way\b/gi, 'light the path')
    .replace(/\bshine the way\b/gi, 'shine the path')
    .replace(/\btap the way\b/gi, 'tap the path')
    .replace(/\blit the way\b/gi, 'lit the path')
    .replace(/\bthe way\b/gi, 'the path')
    .replace(/\bthe problem\b/gi, 'the puzzle')
    .replace(/\bmight be is\b/gi, 'was')
    .replace(/\bmight be\b/gi, 'was')
    .replace(/\bthe\s+the\b/gi, 'the')
    .replace(/\b([a-z][a-z -]*?\bswitch)\s+switch\b/gi, '$1')
    .replace(/\b([a-z][a-z -]*?\bbutton)\s+button\b/gi, '$1')
    .replace(/\balmost\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  return text
}

export function choiceHasUnsafeLabel(option = {}, identity = {}) {
  const label = option.label || option.text || ''
  if (hasForbiddenStudentPhrase(label)) return true
  if (/^the (way|problem)$/i.test(label)) return true
  if (/\bpromise to\b/i.test(label)) return true
  if (/\bmight be\b/i.test(label)) return true
  if (/\bfull sentence fragment\b/i.test(label)) return true
  return Boolean(getContextReplacementKey(label, identity) && /messy|broken safety cone|stuck secret plan|broken secret plan|search the room|helped together|friend feels better/i.test(label))
}
