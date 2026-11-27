export const ACTION_FAMILIES = [
  'search',
  'find',
  'count',
  'flyKite',
  'noticeProblem',
  'give',
  'feed',
  'fix',
  'clean',
  'open',
  'build',
  'pull',
  'carry',
  'read',
  'help',
  'rescue',
  'protect',
  'makeSafe',
  'dance',
  'score',
  'celebrate',
  'place',
  'push',
]

export const THEME_BACKGROUNDS = [
  'forest',
  'castle',
  'space',
  'party',
  'sports',
  'food',
  'snow',
  'pirate',
  'school',
  'animal',
  'community',
  'desert',
]

export const SUPPORTING_CHARACTER_TYPES = [
  'helper',
  'companion',
  'animal',
  'friend',
  'coach',
  'teacher',
  'robot',
  'guard',
]

export const ENDING_POSES = [
  'happy',
  'proud',
  'brave',
  'kind',
  'safe',
  'excited',
  'calm',
  'caring',
  'glad',
  'creative',
]

const ACTION_PATTERNS = [
  ['flyKite', /\b(fly|flies|flying)\s+(?:a\s+)?kite|\bkite\b/i],
  ['count', /\b(count|counted|counting|stars)\b/i],
  ['noticeProblem', /\b(broken|missing|lost|stuck|spilled|blocked|dim|quiet|tangled|cannot|can't|job cannot finish)\b/i],
  ['find', /\b(find|found|discover|spotted|back|safe|here|nearby)\b/i],
  ['search', /\b(search|look|looked|looking|seek|hunt|hunted|near|for the)\b/i],
  ['give', /\b(give|gave|share|shared|bring|brought|offer|hand)\b/i],
  ['feed', /\b(feed|fed|eat|ate|drink|drank|nibble|nibbled|taste|tasted)\b/i],
  ['fix', /\b(fix|fixed|repair|repaired|mend|mended|working|turn on|turned on|steady)\b/i],
  ['clean', /\b(clean|cleaned|clear|cleared|wipe|wiped|sort|sorted|gather|gathered|pick up|picked up)\b/i],
  ['open', /\b(open|opened|unlock|unlocked|door|gate|chest|box|window)\b/i],
  ['build', /\b(build|built|pack|packed|make|made|finish|finished|plant|planted|watered|filled|full|ready|strong)\b/i],
  ['pull', /\b(pull|pulled|tug|tugged|free|freed|loose|unstuck|slide|slid)\b/i],
  ['carry', /\b(carry|carried|lift|lifted|raise|raised|move|moved)\b/i],
  ['read', /\b(read|book|story|map|recipe|note|card|bookmark)\b/i],
  ['rescue', /\b(rescue|rescued|save|saved|free|freed|trapped|stuck|danger|escape)\b/i],
  ['protect', /\b(protect|protected|safe|safety|shield|guard|cover|shelter|careful)\b/i],
  ['help', /\b(help|helped|care|comfort|kind|together|friend|needs help|came to help)\b/i],
  ['dance', /\b(dance|danced|twirl|twirled|sing|sang|music|song|parade|march)\b/i],
  ['score', /\b(score|scored|goal|ball|game|team|played|race|ran|field|court)\b/i],
  ['celebrate', /\b(celebrate|smile|smiled|cheer|cheered|clap|clapped|laugh|laughed|wave|waved|happy|proud|excited|brave|glad)\b/i],
  ['place', /\b(place|placed|put|set|set down|install|installed)\b/i],
  ['push', /\b(push|pushed|press|pressed|roll|rolled)\b/i],
]

const BACKGROUND_ALIASES = {
  animal: 'animal',
  arctic: 'snow',
  art: 'school',
  baseball: 'sports',
  basketball: 'sports',
  birthday: 'party',
  castle: 'castle',
  community: 'community',
  desert: 'desert',
  food: 'food',
  forest: 'forest',
  garden: 'community',
  ice: 'snow',
  jungle: 'animal',
  kitchen: 'food',
  library: 'school',
  ocean: 'pirate',
  party: 'party',
  pirate: 'pirate',
  robot: 'space',
  school: 'school',
  snow: 'snow',
  soccer: 'sports',
  space: 'space',
  sports: 'sports',
  town: 'community',
  zoo: 'animal',
}

const PROP_PATTERNS = [
  ['map', 'map', '🗺️', /\b(map|trail map|star map)\b/i],
  ['key', 'key', '🗝️', /\b(key)\b/i],
  ['book', 'book', '📖', /\b(book|story|bookmark|library)\b/i],
  ['ball', 'ball', '⚽', /\b(ball|soccer|basketball|baseball)\b/i],
  ['goal', 'goal', '🥅', /\b(goal|net)\b/i],
  ['gift', 'gift', '🎁', /\b(gift|present|surprise)\b/i],
  ['cake', 'cake', '🎂', /\b(cake|cupcake|treat)\b/i],
  ['food', 'food', '🍎', /\b(food|snack|carrot|cookie|sandwich|bread|berries|pancake|fruit)\b/i],
  ['water', 'water', '💧', /\b(water|drink|oasis|juice|canteen)\b/i],
  ['bowl', 'bowl', '🥣', /\b(bowl|dish|batter)\b/i],
  ['recipe', 'recipe', '📋', /\b(recipe|card|scorecard|note)\b/i],
  ['tool', 'tool', '🛠️', /\b(tool|toolbox|fix|repair|hammer|brush|paint|pencil|spoon)\b/i],
  ['sled', 'sled', '🛷', /\b(sled|snowshoes)\b/i],
  ['mitten', 'mitten', '🧤', /\b(mitten|glove|scarf|coat|hat|helmet|badge|vest|shoes|boots)\b/i],
  ['rocket', 'rocket', '🚀', /\b(rocket|ship|station|airlock|antenna|signal)\b/i],
  ['star', 'star', '⭐', /\b(star|moon|light|lantern|torch|battery)\b/i],
  ['bridge', 'bridge', '🌉', /\b(bridge|path|trail|street|dock)\b/i],
  ['nest', 'nest', '🪺', /\b(nest|bird|branch|wing)\b/i],
  ['rope', 'rope', '🪢', /\b(rope|sail|anchor|flag|banner|kite)\b/i],
  ['treasure', 'treasure', '💰', /\b(treasure|chest|compass|shell)\b/i],
  ['sign', 'sign', '🚧', /\b(sign|street light|cone|bench|fountain|tree|mural)\b/i],
  ['snowman', 'snowman', '☃️', /\b(snowman|snow|fort|castle)\b/i],
]

const SUPPORT_PATTERNS = [
  ['coach', 'coach', '📣', /\b(coach|teammate|goalie|player|team)\b/i],
  ['teacher', 'teacher', '👩‍🏫', /\b(teacher|class helper|reading buddy|science friend|stage helper)\b/i],
  ['robot', 'robot', '🤖', /\b(robot|space helper|star buddy)\b/i],
  ['guard', 'guard', '🛡️', /\b(guard|knight|ranger|crossing guard|rescuer|doctor|zookeeper|guide|scout|captain|sailor)\b/i],
  ['animal', 'animal', '🐾', /\b(deer|owl|bird|puppy|dog|kitten|camel|penguin|dragon|parrot|bunny|rabbit|fox|turtle|squirrel)\b/i],
  ['helper', 'helper', '🤝', /\b(helper|buddy|pal)\b/i],
  ['friend', 'friend', '🙂', /\b(friend|neighbor|children|class)\b/i],
]

const FEELING_PATTERNS = [
  ['proud', '🏅', /\b(proud)\b/i],
  ['brave', '🛡️', /\b(brave)\b/i],
  ['kind', '💛', /\b(kind|caring|helpful)\b/i],
  ['safe', '🏠', /\b(safe|warm|calm)\b/i],
  ['excited', '🎉', /\b(excited|creative)\b/i],
  ['glad', '😊', /\b(glad|happy|smile|smiled|laugh|laughed)\b/i],
]

export function normalizeSceneText(value) {
  return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim()
}

export function actionFamilyFromVerb(verb, sentence = '', beat = '') {
  const text = normalizeSceneText(`${verb} ${sentence}`)
  const byBeat = {
    problem: 'noticeProblem',
    helper: 'give',
    attempt: 'fix',
    climaxAction: 'find',
    solution: 'celebrate',
    endingFeeling: 'celebrate',
  }
  const match = ACTION_PATTERNS.find(([, pattern]) => pattern.test(text))
  return match?.[0] || byBeat[beat] || 'search'
}

export function backgroundFromTheme(themeInput, memory = {}, sentence = '') {
  const text = normalizeSceneText([
    memory.themeFamily,
    memory.background,
    themeInput?.resolvedFamilyKey,
    themeInput?.id,
    themeInput?.theme,
    themeInput?.label,
    ...(themeInput?.tags || []),
    sentence,
  ].filter(Boolean).join(' '))
  const direct = BACKGROUND_ALIASES[text]
  if (direct) return direct
  const alias = Object.entries(BACKGROUND_ALIASES).find(([key]) => new RegExp(`\\b${key}\\b`, 'i').test(text))
  return alias?.[1] || 'forest'
}

export function propFromNoun(noun, sentence = '', actionFamily = '') {
  const text = normalizeSceneText(`${noun} ${sentence}`)
  const match = PROP_PATTERNS.find(([, , , pattern]) => pattern.test(text))
  if (match) return { key: match[0], label: match[1], icon: match[2] }
  if (actionFamily === 'celebrate') return { key: 'gift', label: noun || 'gift', icon: '' }
  return { key: 'sign', label: noun || 'sign', icon: '' }
}

export function supportingCharacterFromText(label, preferredRole = 'helper') {
  const text = normalizeSceneText(label)
  const match = SUPPORT_PATTERNS.find(([, , , pattern]) => pattern.test(text))
  const type = match?.[0] || (preferredRole === 'companion' ? 'companion' : 'friend')
  return {
    type,
    label: label || (type === 'companion' ? 'companion' : 'helper'),
    icon: match?.[2] || (type === 'companion' ? '🙂' : '🤝'),
  }
}

export function endingPoseFromFeeling(feeling, sentence = '') {
  const text = normalizeSceneText(`${feeling} ${sentence}`)
  const match = FEELING_PATTERNS.find(([, , pattern]) => pattern.test(text))
  return {
    pose: match?.[0] || 'happy',
    icon: match?.[1] || '😊',
    feeling: feeling || match?.[0] || 'happy',
  }
}

export function costumeFromMemory(memory = {}, storyContext = {}) {
  const label = memory.wearable
    || storyContext.hero?.label
    || storyContext.selectedHero?.label
    || storyContext.theme?.label
    || 'story outfit'
  const clean = normalizeSceneText(label)
  if (/\b(crown|cape|knight|guard|helmet)\b/.test(clean)) return { key: 'royal', label }
  if (/\b(space|astronaut|rocket|helmet|glove)\b/.test(clean)) return { key: 'space', label }
  if (/\b(chef|apron|baker)\b/.test(clean)) return { key: 'chef', label }
  if (/\b(snow|coat|scarf|mitten|boot)\b/.test(clean)) return { key: 'winter', label }
  if (/\b(pirate|sailor|captain)\b/.test(clean)) return { key: 'pirate', label }
  if (/\b(jersey|cap|shoe|team)\b/.test(clean)) return { key: 'sports', label }
  if (/\b(badge|vest|helper|doctor|zookeeper)\b/.test(clean)) return { key: 'helper', label }
  return { key: 'explorer', label }
}

export function rewardEffectForScene(actionFamily, endingPose) {
  if (actionFamily === 'find') return { key: 'reveal', icon: '✨' }
  if (actionFamily === 'feed' || actionFamily === 'give') return { key: 'hearts', icon: '💛' }
  if (actionFamily === 'score' || actionFamily === 'dance' || actionFamily === 'celebrate') return { key: 'confetti', icon: '🎉' }
  if (endingPose === 'safe') return { key: 'warm-glow', icon: '🏠' }
  return { key: 'sparkle', icon: '✨' }
}
