export const STORY_QUALITY_CATEGORIES = [
  'clearGoal',
  'funPreschoolPromise',
  'specificVisualProblem',
  'problemAffectsGoal',
  'helperBelongs',
  'attemptAndClimaxDifferent',
  'childActionCausesChange',
  'choiceVariety',
  'charmingLanguage',
  'satisfyingEnding',
]

export const STORY_QUALITY_JUDGE_RULE = [
  'Good Story Rule',
  'A story must be fun, not just logical.',
  'A story passes only when the completed version has a clear goal, a playful visible problem, a fitting helper, a child action, a different climax, and a satisfying ending caused by the child.',
  'If the story sounds like a task, errand, worksheet, or generic repair, it fails.',
].join('\n')

export const STORY_QUALITY_JUDGE_PROMPT = `
Agent 10. Story Quality Judge

You are the strictest agent.

Your job is to decide whether the completed story is actually a good preschool story.
You do not approve stories just because they are sequential.
You do not approve stories just because they follow the template.
You do not approve stories just because the cards are short.

Grade the final completed story with this rubric:
1. Clear goal
2. Fun preschool promise
3. Specific visual problem
4. Problem affects the goal
5. Helper belongs
6. Attempt and climax are different
7. Child action causes the change
8. Choice variety
9. Charming language
10. Satisfying ending

Each category gets 0 to 5.
A story passes only if the total score is 42 or higher, no category is below 4, and no hard fail rule is triggered.

Hard fail rules:
- A story fails if it says the path was blocked without naming a fun visible blocker.
- A story fails if the goal is just needing a path.
- A story fails if tapping, painting, fixing, opening, or starting a sign is treated as the child's goal.
- A story fails if the story could happen in any theme with no meaningful change.
- A story fails if attempt and climax are the same action.
- A story fails if the helper, place, or object does the important action instead of the child.
- A story fails if the child fixes a problem but the story never shows how.
- A story fails if the climax repeats the child's attempt instead of showing what changed.
- A story fails if the final sentence adds random actions, random objects, or random celebration pieces.
- A story fails if an instrument, prop, tool, door, light, or other object sings instead of playing, ringing, glowing, opening, or making sound.
- A story fails if the ending is only Student feels proud.
- A story fails if the story is technically logical but boring.
- A story fails if a three to five year old could not picture the main problem.
- A story fails if three or more choices in one group use the same action family.
- A story fails if it uses generic words like object, thing, path, fixed, blocked, broken, try, help, or build without a specific playful detail.
`.trim()

const PASSING_TOTAL = 42
const MIN_CATEGORY_SCORE = 4

const PLAYFUL_WORD = /\b(teddy|bear|duck|wagon|bump|boop|wiggle|wobbly|wobbled|bouncy|bubble|sparkle|glow|glowy|rainbow|sleepy|snuggle|cozy|giggle|swirl|float|floaty|floating|parade|drum|drums|song|sound|peep|beat|beats|show|stage|stages|game|games|piece|pieces|music|dance|dancer|ribbon|ribbons|shaker|shakers|xylophone|mallet|mallets|chime|chimes|note|notes|microphone|microphones|tambourine|tower|pillow|blanket|toy|toys|block|blocks|cupcake|cupcakes|star|moon|leaf|flower|balloon|balloons|puppet|robot|rocket|dolphin|shell|mushroom|garden|paint|color|colors|sprinkle|sprinkles|seed|seeds|flag|bell|train|cake|cakes|cookie|cookies|silly|candy|gum|drop|chocolate|cherry|topping|pizza|basketball|baseball|soccer|ball|balls|fossil|dinosaur|crystal|treasure|park|kite|treat|treats|bowl|bowls|basket|egg|eggs|bunny|jelly|bean|party|pumpkin|lantern|streamer|holiday|village|space|planet|astronaut|snack|snacks|picnic|bridge|food|pack|packs|sail|journal|birdhouse|birdhouses|helmet|helmets|boot|boots|hat|hats|parka|packet|clipboard|kit|kits|cape|whistle|cloak|cone|cones|nest|nests|passport|jacket|cleat|marker|markers|bag|bags|stand|stands|shoe|shoes|apron|cup|cups|mitten|mittens|stocking|tent|tents|coat|bandage|bed|feather|scroll|vet|zoo|zookeeper|police|bird|fairy|mermaid|lava|volcano|magma|rock|rocks|log|logs|tarp|tarps|pail|pails|stamp|stamps|bucket|buckets|box|boxes|dish|dishes|toolbox|toolboxes|joystick|joysticks|beep|signal|antenna|beaker|tube|rug|rugs|snow|snowball|snowballs|sample|geologist|farm|barn|hay|bundle|bundles|jungle|banana|bananas|peel|peels|vine|vines)\b/i
const PLAYFUL_PROBLEM_WORD = /\b(teddy|bear|duck|wagon|rainbow|blanket|pillow|puzzle|blocks|block|toy|toys|mat|rug|rugs|drum|drums|sound|peep|beat|beats|show|stage|stages|game|games|piece|pieces|music|dance|dancer|ribbon|ribbons|shaker|shakers|xylophone|mallet|mallets|chime|chimes|note|notes|microphone|microphones|tambourine|bubble|parade|moon|flag|helmet|helmets|snack|snacks|tower|cupcake|cupcakes|cake|cakes|cart|jelly|bean|beans|lights?|robot|rocket|dolphin|shell|leaf|flower|mushroom|puddle|snow|snowball|snowballs|balloon|balloons|kite|puppet|wagon|river|sleepy|silly|wiggle|wobbly|wobbled|glow|glowy|star|floating|floaty|candy|gum|drop|chocolate|cherry|topping|pizza|basketball|baseball|soccer|ball|balls|fossil|dinosaur|crystal|treasure|park|treat|treats|color|colors|sprinkle|sprinkles|seed|seeds|bowl|bowls|basket|egg|eggs|bunny|party|pumpkin|lantern|streamer|holiday|village|space|planet|astronaut|picnic|bridge|food|pack|packs|sail|journal|birdhouse|birdhouses|boot|boots|hat|hats|parka|packet|clipboard|kit|kits|cape|whistle|cloak|cone|cones|nest|nests|passport|jacket|cleat|marker|markers|bag|bags|stand|stands|shoe|shoes|apron|cup|cups|mitten|mittens|stocking|tent|tents|coat|bandage|bed|feather|scroll|vet|zoo|zookeeper|police|bird|fairy|mermaid|lava|volcano|magma|rock|rocks|log|logs|tarp|tarps|pail|pails|stamp|stamps|bucket|buckets|box|boxes|dish|dishes|toolbox|toolboxes|joystick|joysticks|beep|signal|antenna|beaker|tube|sample|geologist|farm|barn|hay|bundle|bundles|jungle|banana|bananas|peel|peels|vine|vines)\b/i
const EXACT_TREE_PLAYFUL_WORD = /\b(gem|gems|sand|shape|shapes|tile|tiles|puddle|splashes|splash|ticket|tickets|token|tokens|pixel|pixels|plush|skee-ball|arcade|level|prize|sprite|ash|steam|sample|pebble|pebbles|footprint|footprints|fern|dino|fossils|fossil|nest|pads|cones|cards|pages|bags|flowers|cups|drops|dots|spots|puffs|bars|turns|colors|beats|notes|trumpet|echo|echoes|frames|statue|artifact|artifacts|gems|balls|sprouts|ropes|vines|moss|acorns|cloud|clouds|kite|kites|lamp|shadow|shadows|book|books|paper|gift|gifts|bookmark|bookmarks|hay|barn|bundle|bundles|banana|bananas|peel|peels|jungle)\b/i
const GENERIC_NOUN = /\b(object|thing|item|path|way|problem|part|stuff|something)\b/i
const GENERIC_STATE = /\b(fixed|blocked|broken|try|help|build|ready)\b/i
const CHORE_OR_WORKSHEET = /\b(task|worksheet|direction|needed the path|needed help|good job|try again|look around|search everywhere|the item was found|the object|the thing)\b/i
const ONLY_FEELING_ENDING = /\b(?:feels?|felt)\s+(?:proud|happy|good|safe|kind|calm|brave|excited)(?:\s+because)?\b/i
const ACTION_VERB = /\b(tap|taps|tapped|press|presses|pressed|turn|turns|turned|test|tests|tested|check|checks|checked|listen|listens|listened|sing|sings|sang|play|plays|played|build|builds|built|sort|sorts|sorted|paint|paints|painted|mark|marks|marked|roll|rolls|rolled|hug|hugs|hugged|clap|claps|clapped|plant|plants|planted|water|waters|watered|pour|pours|poured|guide|guides|guided|lead|leads|led|choose|chooses|chose|wave|waves|waved|move|moves|moved|walk|walks|walked|free|frees|freed|open|opens|opened|clear|clears|cleared|clean|cleans|cleaned|brush|brushes|brushed|wipe|wipes|wiped|wash|washes|washed|sweep|sweeps|swept|shine|shines|shined|light|lights|lit|stack|stacks|stacked|stir|stirs|stirred|bounce|bounces|bounced|pull|pulls|pulled|push|pushes|pushed|lift|lifts|lifted|fix|fixes|fixed|repair|repairs|repaired|patch|patches|patched|make|makes|made|did|do|does|give|gives|gave|use|uses|used|count|counts|counted|blow|blows|blew|show|shows|showed|point|points|pointed|hum|hums|hummed|ring|rings|rang|load|loads|loaded|set|sets|stood|stand|stands|steady|steadies|steadied|smooth|smooths|smoothed|fill|fills|filled|pump|pumps|pumped|match|matches|matched|trace|traces|traced|tuck|tucks|tucked|carry|carries|carried|hold|holds|held|pat|pats|patted|place|places|placed|drip|drips|dripped|help|helps|helped|untangle|untangles|untangled|tie|ties|tied|slide|slides|slid|shake|shakes|shook|straighten|straightens|straightened|scoop|scoops|scooped|scoot|scoots|scooted|catch|catches|caught|line|lines|lined|lay|lays|laid|draw|draws|drew|dab|dabs|dabbed|spread|spreads|stamp|stamps|stamped|pop|pops|popped|rinse|rinses|rinsed|clip|clips|clipped|comb|combs|combed|split|splits|fold|folds|folded|wiggle|wiggles|wiggled|step|steps|stepped)\b/i
const RANDOM_ENDING_ADD_ON = /\b(?:and then|plus|also|one more|added?|adds?|did|does|celebration object|random)\b/i
const GENERIC_RESULT_LINE = /\b(?:path|way|problem|object|thing|item|part|stuff|something)\b.*\b(?:fixed|fix|ready|solved|clear|cleared|open|opened|blocked|broken|help|try|tried|use|used)\b/i
const RANDOM_ARTICLE_ADD_ON = /\b(?:and|with|near|by)\s+(?:a|an)\s+[a-z][a-z]+\b/i
const LIVING_SINGER_SUBJECT = /\b(?:student|child|kid|kids|friend|friends|children|people|class|team|choir|singer|song leader|bird|birds|parrot|puppy|kitten|cat|dog|dolphin|whale|animal|animals|dragon)\b/i
const BAD_SIGN_GOAL = /\b(?:tap|paint|fix|build|pull|move|open|start|decorate|finish|turn|tighten)\s+(?:the\s+)?[a-z0-9 -]*\bsign\b/i
const CLASSIC_STORY_PROMISE = /\b(?:adventure|quest|journey|mission|rescue|save|protect|guard|deliver|return|bring back|discover|explore|treasure|mystery|secret|magic|wish|dragon|castle|pirate|rocket|planet|forest|jungle|ocean|dinosaur|festival|celebration|party|show|concert|parade|performance|game|race|team|friend|animal|baby|lost|storm|shadow|glow|star|moon|rainbow|king|queen|wizard|fairy|hero)\b/i
const ROUTINE_ACTIVITY_GOAL = /\b(?:sort|fix|clean|open|close|tap|press|turn on|turn|move|pull|push|count|stamp|line up|practice|make a safe|make a soft|fill|share snacks?|share .* snacks?|set .* cups?|paint .* dots?|decorate .* sign|start .* helper|open .* mat|show .* kit)\b/i
const LOW_STORY_OBJECT = /\b(?:sign|cone|cones|button|buttons|card|cards|tag|tags|dot|dots|mat|mats|path|way|spot|table|bench|tray|cup|cups|tile|tiles|piece|pieces|part|parts|object|thing|item|helper kit|practice kit)\b/i
const MECHANICAL_PROBLEM_STATE = /\b(?:missing|hidden|broken|bent|stuck|blocked|blocking|flat|fallen|tipped|tippy|spilled|messy|dirty|wet|mixed|scattered|crowded|tangled|sliding|piled|dim|dark|quiet|too quiet|too loud|sleepy|loose|wobbly|jammed|wrong|out of order)\b/i
const LIVING_STAKES_WORD = /\b(?:friend|friends|baby|child|children|animal|animals|dog|cat|fox|bird|bunny|dragon|dinosaur|penguin|team|class|family|riders|neighbors|crowd|audience|king|queen|helper|monster|creature)\b/i
const TEACHER_HELPER_ALLOWED_THEME = /\b(?:school|classroom|library|reading|book|lesson)\b/i

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function normalize(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function escapeRegExp(value = '') {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function childSubjectPattern(studentName = 'Student') {
  const names = [...new Set([studentName, 'Student', 'the child', 'child'].map(clean).filter(Boolean))]
  return new RegExp(`\\b(?:${names.map(escapeRegExp).join('|')})\\b`, 'i')
}

function lineShowsChildAction(line = '', studentName = 'Student') {
  return childSubjectPattern(studentName).test(line) && ACTION_VERB.test(line)
}

function textMentionsConcreteObject(line = '', objectLabel = '') {
  const objectText = normalize(objectLabel)
  if (!objectText || /^(?:path|way|object|thing|problem|item|part|stuff|something)$/.test(objectText)) return false
  return normalize(line).includes(objectText)
}

function hasSpecificDetail(line = '', objectLabel = '') {
  return PLAYFUL_PROBLEM_WORD.test(line) || textMentionsConcreteObject(line, objectLabel)
}

function hasGenericBeatResult(line = '', objectLabel = '') {
  if (!line || !GENERIC_RESULT_LINE.test(line)) return false
  return !hasSpecificDetail(line, objectLabel)
}

function objectSingingSubjects(text = '') {
  return [...String(text || '').matchAll(/\bthe\s+([a-z][a-z0-9 -]{1,42}?)\s+(?:sang|sings)\b/gi)]
    .map((match) => clean(match[1]))
    .filter((subject) => subject && !LIVING_SINGER_SUBJECT.test(subject))
}

function storyText(story = []) {
  return story.map((line) => typeof line === 'string' ? line : line?.text || '').filter(Boolean).join(' ')
}

function storyLine(story = [], beat = '', fallbackIndex = -1) {
  const line = story.find((item) => typeof item === 'object' && item?.beat === beat)
  if (line?.text) return clean(line.text)
  const fallback = fallbackIndex >= 0 ? story[fallbackIndex] : ''
  return clean(typeof fallback === 'string' ? fallback : fallback?.text || '')
}

function goalTextFromLine(goalLine = '') {
  const match = clean(goalLine).match(/\bwants?\s+to\s+(.+?)[.!?]?$/i)
  return clean(match?.[1] || goalLine).replace(/[.!?]+$/g, '')
}

function category(score, note = '') {
  return { score: Math.max(0, Math.min(5, score)), note }
}

function addHardFail(hardFails, rule, message, details = {}) {
  hardFails.push({ rule, message, ...details })
}

function sameActionText(a = '', b = '') {
  const normalizedA = normalize(a).replace(/\bat last\b/g, '').replace(/\b(?:student|maya|the child|child)\b/g, '').trim()
  const normalizedB = normalize(b).replace(/\bat last\b/g, '').replace(/\b(?:student|maya|the child|child)\b/g, '').trim()
  if (!normalizedA || !normalizedB) return false
  if (normalizedA === normalizedB) return true
  const shorten = (value) => value
    .replace(/\b(?:the|a|an|was|were|is|are|by|at|to|with|from|safe|again|finally)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const shortA = shorten(normalizedA)
  const shortB = shorten(normalizedB)
  return Boolean(shortA && shortB && (shortA === shortB || shortA.includes(shortB) || shortB.includes(shortA)))
}

function actionFamily(label = '') {
  const text = normalize(label)
  const first = text.split(/\s+/)[0] || ''
  if (/^(sing|song|hum|clap|ring|beat|music|sound|listen|drum|bell|whistle|play)$/i.test(first)) return 'sound'
  if (/^(move|guide|lead|roll|pull|push|slide|lift|wave|catch|bounce|ride|dance|wiggle)$/i.test(first)) return 'movement'
  if (/^(build|stack|make|place|set|stand)$/i.test(first)) return 'build'
  if (/^(paint|draw|color|mark|trace)$/i.test(first)) return 'art'
  if (/^(hug|care|comfort|share|feed|water|plant|tuck)$/i.test(first)) return 'care'
  if (/^(shine|light|bright|glow|blink)$/i.test(first)) return 'light'
  if (/^(sort|match|count|line|read|code)$/i.test(first)) return 'sorting'
  if (/^(clean|wipe|wash|sweep|tidy|smooth|patch|tape)$/i.test(first)) return 'clean'
  if (/^(help|steady)$/i.test(first)) return 'care'
  if (/^(fix|repair|test|try|tap|press|turn|use|hold)$/i.test(first)) return 'touch-repair'
  if (/^(open|clear|free)$/i.test(first)) return 'open'
  if (/^(fill|pour|scoop|pump)$/i.test(first)) return 'fill'
  if (/\b(song|sing|hum|clap|beat|drum|bell|whistle|music|sound)\b/.test(text)) return 'sound'
  if (/\b(wagon|roll|move|guide|pull|push|slide|lift|wave|bounce|dance|wiggle)\b/.test(text)) return 'movement'
  if (/\b(build|stack|bridge|tower|stand|place|seat|seats)\b/.test(text)) return 'build'
  if (/\b(paint|draw|color|mark|picture|star|stripe)\b/.test(text)) return 'art'
  if (/\b(hug|care|comfort|share|feed|water|plant|tuck|cozy)\b/.test(text)) return 'care'
  if (/\b(shine|light|glow|bright|lamp|lantern)\b/.test(text)) return 'light'
  if (/\b(sort|match|count|line|puzzle)\b/.test(text)) return 'sorting'
  if (/\b(clean|wipe|wash|sweep|tidy|smooth)\b/.test(text)) return 'clean'
  if (/\b(fix|repair|button|gadget|machine|tap|press|turn)\b/.test(text)) return 'touch-repair'
  if (/\b(open|clear|free|path|way)\b/.test(text)) return 'open'
  if (/\b(fill|pour|scoop|pump)\b/.test(text)) return 'fill'
  return first || 'other'
}

function actionFamilyFromSentence(sentence = '') {
  const text = normalize(sentence)
  const tests = [
    ['sound', /\b(sing|sang|song|hum|hummed|clap|clapped|ring|rang|beat|drum|bell|whistle|play|played|listen|listened)\b/],
    ['movement', /\b(move|moved|guide|guided|lead|led|roll|rolled|pull|pulled|push|pushed|slide|slid|lift|lifted|wave|waved|catch|caught|bounce|bounced|ride|rode|dance|danced|wiggle|wiggled|free|freed)\b/],
    ['build', /\b(build|built|stack|stacked|make|made|place|placed|set|stood|stand)\b/],
    ['art', /\b(paint|painted|draw|drew|color|colored|mark|marked|trace|traced)\b/],
    ['care', /\b(hug|hugged|care|comfort|share|feed|water|watered|plant|planted|tuck|tucked|pat|patted|help|helped)\b/],
    ['light', /\b(shine|shined|light|lit|glow|glowed|brighten|blink|blinked)\b/],
    ['sorting', /\b(sort|sorted|match|matched|count|line|lined|read|code|coded)\b/],
    ['clean', /\b(clean|cleaned|wipe|wiped|wash|washed|sweep|swept|tidy|smooth|smoothed|patch|patched)\b/],
    ['touch-repair', /\b(fix|fixed|repair|repaired|tap|tapped|press|pressed|turn|turned|test|tested|try|tried|use|used|hold|held|check|checked)\b/],
    ['open', /\b(open|opened|clear|cleared|unlock|unlocked)\b/],
    ['fill', /\b(fill|filled|pour|poured|scoop|scooped|pump|pumped)\b/],
  ]
  return tests.find(([, pattern]) => pattern.test(text))?.[0] || ''
}

function sameActionFamilyAndTarget(attemptLine = '', climaxLine = '', objectLabel = '', studentName = 'Student') {
  if (!lineShowsChildAction(climaxLine, studentName)) return false
  const attemptFamily = actionFamilyFromSentence(attemptLine)
  const climaxFamily = actionFamilyFromSentence(climaxLine)
  if (!attemptFamily || !climaxFamily || attemptFamily !== climaxFamily) return false
  if (objectLabel && textMentionsConcreteObject(attemptLine, objectLabel) && textMentionsConcreteObject(climaxLine, objectLabel)) return true
  return sameActionText(attemptLine, climaxLine)
}

function finalSentenceAddsObject(endingLine = '', allowedText = '') {
  const normalizedAllowed = normalize(allowedText)
  const matches = [...String(endingLine || '').matchAll(/\b(?:and|with|near|by)\s+(?:a|an)\s+([a-z][a-z]+)\b/gi)]
  return matches.some((match) => {
    const word = normalize(match[1])
    if (!word || /^(?:smile|hug|cheer|feeling)$/.test(word)) return false
    return !normalizedAllowed.includes(word)
  })
}

function labelsForRound(round = {}) {
  const options = round.choices || round.options || [round.left, round.right].filter(Boolean)
  const seen = new Set()
  return options
    .map((option) => clean(option?.label || option?.cardLabel || option?.text || option))
    .filter((label) => {
      const key = normalize(label)
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
}

function optionText(option = {}, fallbackLabel = '') {
  return clean([
    fallbackLabel,
    option?.label,
    option?.text,
    option?.problemSentence,
    option?.problemLabel,
    option?.problemObjectLabel,
    option?.problemState,
    option?.storyPlanPatch?.problem?.sentence,
    option?.storyPlanPatch?.problem?.objectLabel,
    option?.authorityContext?.chain?.problemSentence,
    option?.authorityContext?.chain?.whyProblemMatters,
  ].filter(Boolean).join(' '))
}

function storyPromiseScore(label = '') {
  const text = clean(label)
  let score = 0
  if (CLASSIC_STORY_PROMISE.test(text)) score += 3
  if (PLAYFUL_WORD.test(text) || EXACT_TREE_PLAYFUL_WORD.test(text)) score += 2
  if (LIVING_STAKES_WORD.test(text)) score += 1
  if (ROUTINE_ACTIVITY_GOAL.test(text)) score -= 2
  if (LOW_STORY_OBJECT.test(text) && !CLASSIC_STORY_PROMISE.test(text)) score -= 1
  return score
}

function problemStoryScore(text = '') {
  let score = 0
  if (PLAYFUL_PROBLEM_WORD.test(text) || EXACT_TREE_PLAYFUL_WORD.test(text)) score += 2
  if (CLASSIC_STORY_PROMISE.test(text)) score += 2
  if (LIVING_STAKES_WORD.test(text)) score += 1
  if (/\b(?:before|until|could not|couldn't|needed|so)\b/i.test(text)) score += 1
  if (MECHANICAL_PROBLEM_STATE.test(text) && LOW_STORY_OBJECT.test(text) && !LIVING_STAKES_WORD.test(text)) score -= 2
  if (/^(?:the\s+)?[a-z0-9 -]+\s+(?:was|were)\s+(?:missing|broken|stuck|blocked|mixed|scattered|crowded|tangled)\b/i.test(text) && !CLASSIC_STORY_PROMISE.test(text)) score -= 2
  return score
}

function judgeChoiceVariety(roundsByBeat = {}, context = {}) {
  const hardFails = []
  let score = 5
  const notes = []
  const themeText = normalize([
    context.themeId,
    context.state?.theme?.id,
    context.state?.theme?.label,
    context.state?.themeIdentity?.themeId,
    context.state?.themeIdentity?.subThemeId,
    context.state?.themeIdentity?.themeFamily,
  ].filter(Boolean).join(' '))
  Object.entries(roundsByBeat || {}).forEach(([beat, round]) => {
    const options = (round.choices || round.options || [round.left, round.right].filter(Boolean)).slice(0, 6)
    const labels = labelsForRound(round).slice(0, 6)
    if (labels.length < 3) return
    if (beat === 'goal') {
      const weakGoals = labels.filter((label) => storyPromiseScore(label) < 2)
      if (weakGoals.length >= Math.ceil(labels.length * 0.5)) {
        score = Math.min(score, 2)
        hardFails.push({
          rule: 'routine-goal-choice-pool',
          message: 'Too many goal cards are routine classroom actions instead of story promises.',
          beat,
          labels,
          weakGoals,
        })
      }
    }
    if (beat === 'problem') {
      const weakProblems = labels.filter((label, index) => problemStoryScore(optionText(options[index], label)) < 2)
      if (weakProblems.length >= Math.ceil(labels.length * 0.5)) {
        score = Math.min(score, 2)
        hardFails.push({
          rule: 'mechanical-problem-choice-pool',
          message: 'Too many problem cards are simple object states instead of vivid story trouble.',
          beat,
          labels,
          weakProblems,
        })
      }
    }
    if (beat === 'helper') {
      const teacherLabels = labels.filter((label) => /\bteacher\b/i.test(label))
      const genericHelpers = labels.filter((label) => /\b(?:helper|guide|buddy|friend)\b/i.test(label) && !/\b(?:ranger|guard|coach|captain|wizard|chef|nurse|paramedic|firefighter|police|crossing|librarian|zookeeper|astronaut|pirate|dragon|robot|dog)\b/i.test(label))
      if (teacherLabels.length && !TEACHER_HELPER_ALLOWED_THEME.test(themeText)) {
        score = Math.min(score, 2)
        hardFails.push({
          rule: 'teacher-helper-outside-school',
          message: 'Teacher appeared as a helper outside a school/library story, which is a helper fallback smell.',
          beat,
          themeText,
          labels,
        })
      }
      if (genericHelpers.length >= 2) {
        score = Math.min(score, 3)
        hardFails.push({
          rule: 'generic-helper-choice-pool',
          message: 'Helper cards are too generic; helpers need story roles with theme jobs.',
          beat,
          labels,
          genericHelpers,
        })
      }
    }
    if (!['attempt'].includes(beat)) return
    const families = options.map((option, index) => clean(option?.actionFamily || option?.storyStrategy?.actionFamily || '') || actionFamily(labels[index]))
    const counts = new Map()
    families.forEach((family) => counts.set(family, (counts.get(family) || 0) + 1))
    const repeated = [...counts.entries()].find(([, count]) => count >= 3)
    if (repeated) {
      score = Math.min(score, 2)
      hardFails.push({
        rule: 'same-action-family-choice-set',
        message: `${beat} has three or more choices that would animate the same way.`,
        beat,
        family: repeated[0],
        labels,
      })
    }
    const genericLabels = labels.filter((label) => /\b(fix|help|try|use|thing|object|path|way)\b/i.test(label) && !PLAYFUL_WORD.test(label))
    if (genericLabels.length >= 2) {
      score = Math.min(score, genericLabels.length >= 3 ? 3 : 4)
      notes.push(`${beat} has generic labels: ${genericLabels.join(', ')}`)
    }
  })
  return { score, hardFails, note: notes.join(' ') || 'Choices use varied story promises and action families.' }
}

export function judgeStoryQuality(story = [], context = {}) {
  const hardFails = []
  const text = storyText(story)
  const normalizedStory = normalize(text)
  const studentName = clean(context.studentName || context.state?.name || context.state?.studentName || story[0]?.storyPlan?.meta?.studentName || 'Student')
  const introLine = storyLine(story, 'intro', 0)
  const goalLine = storyLine(story, 'goal', 3)
  const problemLine = storyLine(story, 'problem', 4)
  const helperLine = storyLine(story, 'helper', 5)
  const attemptLine = storyLine(story, 'attempt', 6)
  const climaxLine = storyLine(story, 'climaxAction', 7)
  const solutionLine = storyLine(story, 'solution', 8)
  const endingLine = storyLine(story, 'endingFeeling', 9)
  const plan = story.find((line) => line?.storyPlan)?.storyPlan || story[0]?.storyPlan || {}
  const goalAction = clean(context.goalAction || plan.goal?.actionLabel || plan.goal?.action || goalTextFromLine(goalLine))
  const problemObject = clean(context.problemObjectLabel || plan.problem?.objectLabel || context.state?.problem?.problemObjectLabel || context.state?.problem?.objectLabel || '')
  const hasPlayfulDetail = PLAYFUL_WORD.test(text) || EXACT_TREE_PLAYFUL_WORD.test(text)
  const problemHasPlayfulDetail = PLAYFUL_PROBLEM_WORD.test(problemLine) || EXACT_TREE_PLAYFUL_WORD.test(problemLine)
  const themeWords = [
    context.themeId,
    plan.themeIdentity?.themeId,
    plan.themeIdentity?.subThemeId,
    plan.themeIdentity?.themeFamily,
    context.state?.theme?.id,
    context.state?.theme?.label,
  ].filter(Boolean).map(normalize)
  const themeId = normalize(context.themeId || plan.themeIdentity?.themeId || context.state?.theme?.id || '')
  const storyHasThemeFlavor = themeWords.some((theme) => theme && normalizedStory.includes(theme.split(/\s+/)[0])) || hasPlayfulDetail
  const childActionShown = lineShowsChildAction(attemptLine, studentName)
  const attemptClimaxSame = sameActionText(attemptLine, climaxLine) || sameActionFamilyAndTarget(attemptLine, climaxLine, problemObject, studentName)
  const climaxRepeatsAttempt = sameActionFamilyAndTarget(attemptLine, climaxLine, problemObject, studentName)
  const allowedEndingText = [
    studentName,
    goalAction,
    problemObject,
    plan.setting?.label,
    plan.themeIdentity?.themeId,
    plan.themeIdentity?.subThemeId,
    plan.themeIdentity?.themeFamily,
  ].filter(Boolean).join(' ')

  if (/\b(?:path|way)\s+was\s+blocked\b/i.test(problemLine) && !/\bby\s+(?:a|an|the)\s+[a-z]+/i.test(problemLine)) {
    addHardFail(hardFails, 'generic-path-blocked', 'The story says the path was blocked without naming a fun visible blocker.', { problemLine })
  }
  if (/\bneeded the path\b|\bneeds? the path\b/i.test(text) || /\b(?:goal|want)\s+(?:is\s+)?(?:to\s+)?(?:get|need|open|clear)\s+(?:the\s+)?path\b/i.test(text)) {
    addHardFail(hardFails, 'goal-is-path-errand', 'The goal or stake is just needing a path.', { goalLine, problemLine })
  }
  if (BAD_SIGN_GOAL.test(goalAction) || BAD_SIGN_GOAL.test(goalLine)) {
    addHardFail(hardFails, 'sign-action-as-goal', 'A sign action is being used as the story goal instead of a real preschool adventure.', { goalLine, goalAction })
  }
  if (/\bparade\b/i.test(text) && !['birthday', 'party', 'holiday', 'circus'].includes(themeId)) {
    addHardFail(hardFails, 'parade-outside-parade-theme', 'Parade language appeared in a theme where it was not specifically approved.', { themeId })
  }
  if (/\b(?:missing key|clue card|search everywhere|find the missing item|the item was found)\b/i.test(text)) {
    addHardFail(hardFails, 'missing-item-story', 'The branch fell back to a missing-item story.', { text })
  }
  const objectSingers = objectSingingSubjects(text)
  if (objectSingers.length) {
    addHardFail(hardFails, 'object-sings', 'Objects should not sing; use played, rang, glowed, opened, or made a clear sound.', { subjects: objectSingers })
  }
  if (attemptClimaxSame) {
    addHardFail(hardFails, 'attempt-climax-same-action', 'The attempt and climax are the same action in different words.', { attemptLine, climaxLine })
  }
  if (climaxRepeatsAttempt) {
    addHardFail(hardFails, 'climax-repeats-child-action', 'The climax repeats the child action instead of showing the visible result.', { attemptLine, climaxLine })
  }
  if (attemptLine && !childActionShown) {
    addHardFail(hardFails, 'child-action-not-shown', 'The story never shows the child doing the clear action.', { attemptLine, studentName })
  }
  if (/^(?:Then\s+)?(?:the\s+)?(?:problem|object|thing|path|way)\s+(?:was\s+)?(?:fixed|ready|solved|clear)\.?$/i.test(climaxLine)) {
    addHardFail(hardFails, 'problem-solved-without-how', 'The story says the problem is solved without showing how.', { climaxLine })
  }
  ;[
    ['problem', problemLine],
    ['attempt', attemptLine],
    ['climax', climaxLine],
    ['solution', solutionLine],
    ['ending', endingLine],
  ].forEach(([beat, line]) => {
    if (hasGenericBeatResult(line, problemObject)) {
      addHardFail(hardFails, 'generic-beat-result-without-detail', `${beat} uses path/fix filler without a visible story object.`, { beat, line, problemObject })
    }
  })
  if (/\bfelt\s+proud\s+because\b/i.test(endingLine) || (ONLY_FEELING_ENDING.test(endingLine) && !/\b(?:could|because|after|from|with|so|thanks to)\b/i.test(endingLine) && !textMentionsConcreteObject(endingLine, problemObject))) {
    addHardFail(hardFails, 'ending-only-feeling', 'The ending is only a feeling instead of a visible result.', { endingLine })
  }
  if (RANDOM_ENDING_ADD_ON.test(endingLine) && !/\bbecause\b/i.test(endingLine)) {
    addHardFail(hardFails, 'ending-adds-random-extra', 'The final sentence adds a new object or action after the story is solved.', { endingLine })
  }
  if (finalSentenceAddsObject(endingLine, allowedEndingText) || (RANDOM_ARTICLE_ADD_ON.test(endingLine) && !/\bbecause\b/i.test(endingLine))) {
    addHardFail(hardFails, 'ending-adds-random-object', 'The final sentence adds an unearned object after the result.', { endingLine })
  }
  if (!problemHasPlayfulDetail && /\b(?:path|object|thing|part|problem)\b/i.test(problemLine)) {
    addHardFail(hardFails, 'generic-unpictureable-problem', 'A three to five year old could not picture the main problem.', { problemLine })
  }
  if (!storyHasThemeFlavor) {
    addHardFail(hardFails, 'theme-flavor-missing', 'The story could happen in any theme with no meaningful change.', { themeWords, text })
  }
  if (!hasPlayfulDetail && (CHORE_OR_WORKSHEET.test(text) || /\b(?:path|object|thing|fixed|blocked|broken|try|help|build)\b/i.test(text))) {
    addHardFail(hardFails, 'technically-logical-but-boring', 'The story is technically logical but boring or task-like.', { text })
  }
  if (GENERIC_NOUN.test(problemLine) && GENERIC_STATE.test(problemLine) && !problemHasPlayfulDetail) {
    addHardFail(hardFails, 'generic-words-without-detail', 'Generic words appear without a specific playful detail.', { problemLine })
  }
  if (/pointed to\b/i.test(helperLine) && !/\b(showed|gave|brought|held|shared|rolled|built|sang|painted|listened)\b/i.test(helperLine)) {
    addHardFail(hardFails, 'helper-only-points', 'The helper only points instead of giving a useful story idea.', { helperLine })
  }

  const choiceVariety = judgeChoiceVariety(context.roundsByBeat || context.choiceRounds || {}, context)
  hardFails.push(...choiceVariety.hardFails)

  const scores = {
    clearGoal: category(
      /\bwants?\s+to\s+(?:get|need|clear|open|find)\s+(?:the\s+)?(?:path|way|object|thing|item)\b/i.test(goalLine)
        ? 1
        : /\b(?:wants?|wanted)\s+to\s+\w+/i.test(goalLine) && !/\b(?:help|fix|try)\.?$/i.test(goalAction)
          ? 5
          : 3,
      'The child should want a simple, active, fun thing.',
    ),
    funPreschoolPromise: category(
      hasPlayfulDetail ? 5 : CHORE_OR_WORKSHEET.test(text) ? 1 : 3,
      hasPlayfulDetail ? 'The story has visual preschool play.' : 'The story needs a more playful promise.',
    ),
    specificVisualProblem: category(
      problemHasPlayfulDetail && !/\b(?:object|thing|item)\b/i.test(problemLine)
        ? 5
        : /\b(?:path|blocked|broken|fixed|problem|object|thing)\b/i.test(problemLine)
          ? 2
          : 4,
      'The problem must be concrete and easy to picture.',
    ),
    problemAffectsGoal: category(
      problemLine && (
        (goalAction && normalize(problemLine).includes(normalize(goalAction)))
        || /\bcould not\b|\bneeded\b|\bso\b|\bcover(?:ed|s)?\b|\bfilled\b|\bblocked\b|\bstuck\b|\bspilled\b|\btipped\b|\btoo\b/i.test(problemLine)
      )
        ? 5
        : 2,
      'The problem needs to block the goal on the page.',
    ),
    helperBelongs: category(
      !helperLine ? 1 : /pointed to\b/i.test(helperLine) ? 2 : /\b(helper|guide|builder|maker|ranger|captain|coach|keeper|artist|engineer|mechanic|teacher|librarian|friend|guard|chef|baker|toymaker|toy maker|block builder)\b/i.test(helperLine) ? 5 : 4,
      'The helper must fit and offer a useful idea.',
    ),
    attemptAndClimaxDifferent: category(
      attemptClimaxSame ? 1 : attemptLine && climaxLine ? 5 : 2,
      'The attempt is what the child does; the climax is what visibly changes.',
    ),
    childActionCausesChange: category(
      childActionShown && /\b(?:At last|Now|because|so)\b/i.test(`${climaxLine} ${solutionLine} ${endingLine}`) ? 5 : 2,
      'The child action must visibly change the problem.',
    ),
    choiceVariety: category(choiceVariety.score, choiceVariety.note),
    charmingLanguage: category(
      hasPlayfulDetail ? 5 : /\b(?:path|fixed|blocked|broken|object|thing|needed)\b/i.test(text) ? 2 : 4,
      'The completed story should sound warm and read-aloud friendly.',
    ),
    satisfyingEnding: category(
      endingLine && /\b(?:could|because|after|from|with|so|thanks to)\b/i.test(endingLine) && !RANDOM_ENDING_ADD_ON.test(endingLine)
        ? 5
        : ONLY_FEELING_ENDING.test(endingLine)
          ? 1
          : 3,
      'The ending should show the goal happening because of the child.',
    ),
  }

  const totalScore = STORY_QUALITY_CATEGORIES.reduce((sum, key) => sum + scores[key].score, 0)
  const minCategoryScore = Math.min(...STORY_QUALITY_CATEGORIES.map((key) => scores[key].score))
  const categoryIssues = STORY_QUALITY_CATEGORIES
    .filter((key) => scores[key].score < MIN_CATEGORY_SCORE)
    .map((key) => ({ category: key, score: scores[key].score, note: scores[key].note }))

  return {
    pass: totalScore >= PASSING_TOTAL && minCategoryScore >= MIN_CATEGORY_SCORE && hardFails.length === 0,
    totalScore,
    maxScore: 50,
    minCategoryScore,
    passingTotal: PASSING_TOTAL,
    minPassingCategoryScore: MIN_CATEGORY_SCORE,
    scores,
    hardFails,
    categoryIssues,
    rule: STORY_QUALITY_JUDGE_RULE,
    prompt: STORY_QUALITY_JUDGE_PROMPT,
    story: {
      introLine,
      goalLine,
      problemLine,
      helperLine,
      attemptLine,
      climaxLine,
      solutionLine,
      endingLine,
      studentName,
      goalAction,
      problemObject,
    },
  }
}

export function formatStoryQualityFailure(result = {}) {
  const hardFails = (result.hardFails || []).map((failure) => `${failure.rule}: ${failure.message}`).join('; ')
  const categoryIssues = (result.categoryIssues || []).map((issue) => `${issue.category}=${issue.score}`).join(', ')
  return [
    `Story Quality Judge score ${result.totalScore || 0}/50`,
    hardFails ? `hard fails: ${hardFails}` : '',
    categoryIssues ? `low categories: ${categoryIssues}` : '',
  ].filter(Boolean).join(' | ')
}
