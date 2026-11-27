const MIN_LEVEL3_QUALITY_SCORE = 90

const FAMILY_ALIASES = {
  animal: 'animal',
  airplane: 'community',
  arctic: 'snow',
  art: 'school',
  band: 'party',
  birthday: 'party',
  candy: 'food',
  car: 'community',
  cave: 'castle',
  circus: 'party',
  city: 'community',
  day: 'snow',
  desert: 'desert',
  dinosaur: 'forest',
  dream: 'party',
  farm: 'forest',
  future: 'space',
  ice: 'snow',
  magic: 'castle',
  music: 'party',
  night: 'castle',
  ocean: 'pirate',
  party: 'party',
  rainbow: 'party',
  robot: 'space',
  shadow: 'castle',
  sky: 'snow',
  superhero: 'community',
  timeTravel: 'space',
  transport: 'community',
  travel: 'community',
  villain: 'castle',
  weather: 'snow',
}

const QUALITY_PATTERNS = {
  identityOpening: /^This is\s+\w+\./i,
  genericProblem: /\b(someone needs help|they cannot help|they feel worried)\b/i,
  emptyAction: /\b(they help|they try to help|they do something|they find a safe place|together,\s*they help)\b/i,
  abstractObject: /\b(the way|something|thing|stuff|object)\b/i,
  forbiddenPreschoolLanguage: /\b(missing|lost|found|hidden|search|look for|looked for|find)\b/i,
  concreteProblem: /\b(blocked|stuck|fell|fallen|broken|broke|spilled|rolled away|rolled under|dropped|dark|empty|loose|closed|quiet|wet|dry|far|heavy|messy|hurt|sleepy|wobbly|too small|too dim)\b/i,
  emotionalHook: /\b(waiting|needed|ready|cold|hungry|blinking|almost ready|stuck|surprise|story time|safe way)\b/i,
  physicalAction: /\b(cleaned|cleared|picked|pulled|fixed|opened|carried|brought|rode|read|made|finished|caught|followed|crossed|raised|scored|played|gave|shared|moved|watered|stirred|packed|dried|filled|placed|rang|wrote|drew|painted|tapped|waved|rolled)\b.+\b[a-z]{2,}\b/i,
  climaxChange: /\b(opened|open|clean|clear|free|fixed|worked|stood up|turned on|slid free|came loose|caught|safe|glowed|cheered|smiled|bright|ready|full|strong|high|smooth|warm|cool|standing|loud|neat|wet|landed|blinked|rolled|flew|sailed|drank|rang|sang)\b/i,
  transformation: /\b(opened|open|clean|clear|free|fixed|worked|stood|turned on|slid free|came loose|played|caught|ate|smiled|cheered|clapped|glowed|zoomed|lifted|crossed|read|finished|gave|moved|ready|bright|full|strong|high|smooth|warm|cool|standing|loud|neat|wet|landed|blinked|rolled|flew|sailed|drank|grew|wrote|drew|listened|pointed|entered|rang|sang|painted|tapped|waved)\b/i,
  visual: /\b(put on|walked|went|stepped|ran|carried|saw|waiting|needed|wanted|ready|blocked|stuck|fell|fallen|spilled|broken|broke|dark|empty|loose|closed|quiet|wet|dry|far|heavy|messy|hurt|sleepy|wobbly|bright|full|strong|high|smooth|warm|cool|standing|loud|neat|came to help|cleaned|cleared|fixed|pulled|picked|opened|inside|smiled|ate|nibbled|jumped|cheered|clapped|laughed|waved|glowed|zoomed|lifted|cross|crossed|read|ride|rode|share|give|finish|make|made|stay warm|feel better|start|started|adventure started|turned on|blowing|blinking|blinked|beeped|rocked|stood|rolled|slid|moved|played|hopped|sang|rested|danced|wagged|wrote|drew|landed|watered|stirred|mixed|baked|packed|dried|filled|placed|rang|listened|pointed|entered|drank|grew|flew|sailed|painted|tapped)\b/i,
  solution: /\b(Now\b|could\b|started|opened|shared|crossed|read|made|gave|game could start|ate|nibbled|hopped|rested|smiled|laughed|clapped|cheered|danced|played|beeped|rolled|glowed|landed|listened|wrote|drew|sang|waved|rode|walked|sailed|drank|grew|felt)\b/i,
}

function titleCaseName(value) {
  const clean = String(value || '').trim()
  if (!clean) return 'Student'
  return clean
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

function stripArticle(text) {
  return String(text || '').replace(/^(a|an|the)\s+/i, '').trim()
}

function normalizeStory(story) {
  return (story || []).map((item, index) => (
    typeof item === 'string'
      ? { text: item, beat: defaultBeat(index) }
      : { ...item, text: item?.text || item?.polishedText || '', beat: item?.beat || defaultBeat(index) }
  )).filter((item) => item.text)
}

function defaultBeat(index) {
  return ['hero', 'setting', 'goal', 'problem', 'helper', 'attempt', 'climaxAction', 'solution', 'endingFeeling'][index] || 'story'
}

function themeFamilyFromContext(storyContext = {}) {
  const theme = storyContext.theme || {}
  const explicitAlias = FAMILY_ALIASES[theme.id] || FAMILY_ALIASES[theme.theme] || FAMILY_ALIASES[storyContext.themeFamily]
  if (explicitAlias) return explicitAlias
  const text = [
    storyContext.themeFamily,
    theme.id,
    theme.label,
    storyContext.theme?.theme,
    ...(theme.tags || []),
  ].filter(Boolean).join(' ').toLowerCase()

  if (/\bparty|birthday|holiday|halloween|christmas|easter|music|song|dance|band|circus\b/.test(text)) return 'party'
  if (/\bfood|pizza|kitchen|snack|bakery|candy|fruit|ice cream\b/.test(text)) return 'food'
  if (/\bsport|sports|soccer|basketball|baseball|stadium|field|court|race|team|game|arcade|video game\b/.test(text)) return 'sports'
  if (/\bcastle|knight|dragon|magic|wizard|fairy\b/.test(text)) return 'castle'
  if (/\bdesert|oasis|canyon|dune\b/.test(text)) return 'desert'
  if (/\bsnow|ice|arctic|winter|cold|weather|rain|storm|cloud|sun\b/.test(text)) return 'snow'
  if (/\bpirate|treasure|ship|cove|harbor|ocean|sea|reef|boat|underwater\b/.test(text)) return 'pirate'
  if (/\bschool|class|book|library|teacher|lab|science|museum|art|paint|canvas\b/.test(text)) return 'school'
  if (/\bspace|star|moon|planet|rocket|robot|future|cyber|alien\b/.test(text)) return 'space'
  if (/\bhospital|fire|police|rescue|village|community|neighbor|street|town|train|airport|car|construction\b/.test(text)) return 'community'
  if (/\bzoo|animal|puppy|dog|cat|kitten|bird|pet|bug|dinosaur|farm\b/.test(text)) return 'animal'
  if (/\bforest|jungle|rainforest|garden|nature|park|mountain|safari|explorer|adventure\b/.test(text)) return 'forest'
  return FAMILY_ALIASES[theme.id] || 'forest'
}

function helperFromContext(storyContext = {}, family) {
  const raw = storyContext.helper?.label
    || storyContext.selectedHelper?.label
    || storyContext.selectedHelper?.madLib?.selections?.helper?.label
  const helper = stripArticle(raw)
  if (helper) return helper
  return {
    castle: 'castle guard',
    party: 'party helper',
    forest: 'forest ranger',
    sports: 'kind coach',
    food: 'little chef',
    snow: 'snow helper',
    pirate: 'sailor',
    space: 'friendly robot',
    school: 'teacher',
    community: 'neighbor',
    animal: 'zookeeper',
    desert: 'oasis helper',
  }[family] || 'helper'
}

function getLineByBeat(lines, beat, fallbackIndex) {
  return lines.find((line) => line.beat === beat)?.text || lines[fallbackIndex]?.text || ''
}

export function canChildVisualize(sentence) {
  const text = String(sentence || '').toLowerCase()
  if (!text || QUALITY_PATTERNS.abstractObject.test(text)) return false
  if (QUALITY_PATTERNS.concreteProblem.test(text) || QUALITY_PATTERNS.climaxChange.test(text)) return true
  if (/\b(feel|felt)\b/.test(text) && !/\b(feel better|smile|smiled|laugh|laughed|clap|clapped|cheer|cheered|jump|jumped|wave|waved|beep|beeped|play|played|hop|hopped|sing|sang|rest|rested|eat|ate|nibble|nibbled|dance|danced|slide|slid|wag|wagged|roll|rolled|blink|blinked|land|landed|fly|flew|sail|sailed|drink|drank|grow|grew|listen|listened|write|wrote|draw|drew|point|pointed|enter|entered|cross|crossed|walk|walked|mix|mixed|bake|baked|start|started|ride|rode)\b/.test(text)) return false
  return QUALITY_PATTERNS.visual.test(text)
}

function storyWarnings(story) {
  const lines = normalizeStory(story)
  const text = lines.map((line) => line.text).join(' ')
  const opening = lines[0]?.text || ''
  const problem = getLineByBeat(lines, 'problem', 3)
  const attempt = getLineByBeat(lines, 'attempt', 5)
  const climax = getLineByBeat(lines, 'climaxAction', 6)
  const solution = getLineByBeat(lines, 'solution', 7)
  const goal = getLineByBeat(lines, 'goal', 2)
  const warnings = []

  if (QUALITY_PATTERNS.identityOpening.test(opening)) warnings.push({ type: 'weakOpening', message: 'Opening is an identity sentence.' })
  if (!/\b(put on|walked|stepped|ran|carried|tied|zipped|held|climbed|floated|adventure started)\b/i.test(opening)) warnings.push({ type: 'weakOpening', message: 'Opening does not introduce the student through action.' })
  if (QUALITY_PATTERNS.forbiddenPreschoolLanguage.test(text)) warnings.push({ type: 'forbiddenPreschoolStoryLanguage', message: 'Story uses missing/lost/search language.' })
  if (QUALITY_PATTERNS.genericProblem.test(problem) || !QUALITY_PATTERNS.concreteProblem.test(problem)) warnings.push({ type: 'weakProblems', message: 'Problem is not concrete and visible.' })
  if (QUALITY_PATTERNS.emptyAction.test(attempt) || !QUALITY_PATTERNS.physicalAction.test(attempt)) warnings.push({ type: 'weakActions', message: 'Attempt does not show a clear verb plus object.' })
  if (!QUALITY_PATTERNS.climaxChange.test(climax)) warnings.push({ type: 'weakClimax', message: 'Climax does not show what changed.' })
  if (!QUALITY_PATTERNS.solution.test(solution)) warnings.push({ type: 'weakSolution', message: 'Solution does not connect back to the goal.' })
  if (QUALITY_PATTERNS.abstractObject.test(text) || (/\bgoal\b/i.test(text) && !/\bscore a goal|goal was|goal line\b/i.test(text))) warnings.push({ type: 'abstractObjects', message: 'Story uses abstract nouns.' })
  if (lines.some((line) => !canChildVisualize(line.text))) warnings.push({ type: 'nonVisualStories', message: 'At least one sentence is hard to draw.' })
  if (!QUALITY_PATTERNS.emotionalHook.test(text)) warnings.push({ type: 'lowQualityStories', message: 'Story does not show why it matters.' })
  if (!QUALITY_PATTERNS.transformation.test(`${climax} ${solution}`)) warnings.push({ type: 'loopStories', message: 'Story does not transform from problem to changed ending.' })
  if (goal && solution) {
    const goalPhrase = goal.replace(/^.*?\b(?:wanted to|made a plan to)\s+/i, '').replace(/\s+(?:so|near)\b.*$/i, '').replace(/[.!?]$/g, '').trim()
    const solutionPhrase = solution.replace(/^Now .*? could\s+/i, '').replace(/[.!?].*$/g, '').trim()
    if (goalPhrase && goalPhrase === solutionPhrase && !QUALITY_PATTERNS.climaxChange.test(climax)) warnings.push({ type: 'loopStories', message: 'Goal equals solution with no meaningful change.' })
  }

  return warnings
}

export function scoreLevel3Story(story) {
  const lines = normalizeStory(story)
  const text = lines.map((line) => line.text).join(' ')
  const opening = lines[0]?.text || ''
  const problem = getLineByBeat(lines, 'problem', 3)
  const attempt = getLineByBeat(lines, 'attempt', 5)
  const climax = getLineByBeat(lines, 'climaxAction', 6)
  const solution = getLineByBeat(lines, 'solution', 7)
  const ending = getLineByBeat(lines, 'endingFeeling', lines.length - 1)
  const warnings = storyWarnings(lines)
  const categories = {
    clearOpening: !QUALITY_PATTERNS.identityOpening.test(opening) && /\b(put on|walked|stepped|ran|carried|tied|zipped|held|climbed|floated|adventure started)\b/i.test(opening) ? 12 : 0,
    themeConsistency: !QUALITY_PATTERNS.abstractObject.test(text) && !QUALITY_PATTERNS.forbiddenPreschoolLanguage.test(text) ? 10 : 0,
    concreteProblem: QUALITY_PATTERNS.concreteProblem.test(problem) && !QUALITY_PATTERNS.genericProblem.test(problem) && !QUALITY_PATTERNS.forbiddenPreschoolLanguage.test(problem) ? 13 : 0,
    emotionalReasonToCare: QUALITY_PATTERNS.emotionalHook.test(text) ? 10 : 0,
    visibleAttempt: QUALITY_PATTERNS.physicalAction.test(attempt) && !QUALITY_PATTERNS.emptyAction.test(attempt) ? 12 : 0,
    climaxSolvesProblem: QUALITY_PATTERNS.climaxChange.test(climax) ? 13 : 0,
    solutionConnectsToGoal: QUALITY_PATTERNS.solution.test(solution) ? 12 : 0,
    naturalEnding: /\b(felt|smiled|happy|proud|excited|brave|safe|glad)\b/i.test(ending) ? 8 : 0,
    noRoboticRepetition: !QUALITY_PATTERNS.identityOpening.test(text) && !/\b(\w+)\s+\1\b/i.test(text) ? 10 : 0,
  }
  const rawScore = Object.values(categories).reduce((sum, value) => sum + value, 0)
  const score = Math.max(0, Math.min(100, rawScore - warnings.length * 8))
  return {
    score,
    rawScore,
    categories,
    warnings,
  }
}

export function scoreLevel3StoryQuality(story, screens = [], thread = null) {
  const result = scoreLevel3Story(story)
  const screenWarnings = []
  screens.forEach((screen) => {
    if (screen?.validation && !screen.validation.ok) {
      screenWarnings.push(...screen.validation.errors.map((error) => ({
        type: error.type || 'badMadLibScreen',
        message: error.message || 'Mad Lib screen failed validation.',
        screenId: screen.id || screen.frame?.id,
      })))
    }
  })
  const threadWarnings = thread?.id ? [] : [{ type: 'missingThread', message: 'Story has no locked Level 3 thread.' }]
  const warnings = [...result.warnings, ...screenWarnings, ...threadWarnings]
  return {
    ...result,
    score: Math.max(0, result.score - (screenWarnings.length + threadWarnings.length) * 5),
    warnings,
  }
}

export function validateLevel3StoryQuality(story) {
  const result = scoreLevel3StoryQuality(story)
  return {
    ok: result.score >= MIN_LEVEL3_QUALITY_SCORE && result.warnings.length === 0,
    score: result.score,
    warnings: result.warnings,
    categories: result.categories,
  }
}

function fallbackStory(storyContext = {}, originalStory = []) {
  const family = themeFamilyFromContext(storyContext)
  const name = titleCaseName(storyContext.name) || titleCaseName(storyContext.studentName) || 'Student'
  const helper = helperFromContext(storyContext, family)
  const error = new Error(`Level 3 story failed quality validation for ${name} in ${family} with ${helper}; refusing to emit fallback story text.`)
  error.code = 'LEVEL3_STORY_FALLBACK_BLOCKED'
  error.storyContext = storyContext
  error.rawStory = originalStory
  throw error
}

export function autoFixLevel3Story(story, storyContext = {}) {
  const rawStory = normalizeStory(story)
  const before = scoreLevel3Story(rawStory)
  if (before.score >= MIN_LEVEL3_QUALITY_SCORE && before.warnings.length === 0) {
    return {
      story: rawStory,
      rawStory,
      scoreBefore: before.score,
      scoreAfter: before.score,
      fixesApplied: [],
      remainingWarnings: [],
      usedFallback: false,
    }
  }

  fallbackStory(storyContext, rawStory)
}

export { MIN_LEVEL3_QUALITY_SCORE }
