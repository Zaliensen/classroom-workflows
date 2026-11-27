const MAX_CARD_WORDS = 3

const EXACT_CARD_REPLACEMENTS = new Map([
  ['button off', 'Button Pops'],
  ['broken drums', 'Wobbly Drums'],
  ['broken brushes', 'Bent Brushes'],
  ['broken paper rocket', 'Rocket Rips'],
  ['reach the next town', 'Reach Town'],
  ['ride to the next stop', 'Ride Train'],
  ['seeds floats', 'Seeds Float'],
  ['stickers floats', 'Stickers Float'],
  ['soft net', 'Catch Net'],
  ['flying guide', 'Guide Down'],
  ['pillow stack', 'Stack Pillows'],
  ['tiny tool', 'Tap Tool'],
  ['gentle test', 'Soft Test'],
  ['flashlights', 'Shine Lights'],
  ['play mat', 'Start Play'],
  ['play the play mat', 'Start Play'],
  ['clear way', 'Roll Cone'],
  ['open gate', 'Tap Button'],
  ['path opens', 'Flag Wave'],
  ['gate opens', 'Button Clicks'],
])

const BANNED_STUDENT_CARD_PATTERNS = [
  /\bclue card\b/i,
  /\bclue spot\b/i,
  /\bmissing key\b/i,
  /\blost path\b/i,
  /\bfind the missing item\b/i,
  /\bsearch everywhere\b/i,
  /\blook everywhere\b/i,
  /\bitem was found\b/i,
]

const PROBLEM_STATE_CARD = {
  broken: 'Wobbly',
  bent: 'Bent',
  torn: 'Ripped',
  ripped: 'Ripped',
  smudged: 'Smudged',
  confusing: 'Mixed',
  unfinished: 'Unfinished',
  stuck: 'Stuck',
  blocked: 'Blocked',
  blocking: 'Blocked',
  spilled: 'Spill',
  messy: 'Messy',
  dim: 'Sleepy',
  dark: 'Sleepy',
  quiet: 'Quiet',
  flat: 'Flat',
  empty: 'Empty',
  gone: 'Empty',
  fallen: 'Fallen',
  wobbly: 'Wobbly',
  loose: 'Loose',
  locked: 'Locked',
  closed: 'Closed',
  guarded: 'Closed',
  floating: 'Wiggly',
  fly: 'Flying',
  hidden: 'Wiggly',
  missing: 'Wiggly',
  lost: 'Wiggly',
}

const ACTION_CARD_REPLACEMENTS = [
  [/\b(?:repair|fix|patch|tighten)\b/i, 'Fix'],
  [/\b(?:build|built|make|made|stack|stacked|add|added)\b/i, 'Build'],
  [/\b(?:paint|painted|decorate|decorated|draw|drew|color|colored)\b/i, 'Paint'],
  [/\b(?:carry|carried|deliver|delivered|bring|brought)\b/i, 'Carry'],
  [/\b(?:free|freed|loosen|loosened|pull|pulled)\b/i, 'Pull'],
  [/\b(?:clean|cleaned|wipe|wiped|tidy|tidied|wash|washed)\b/i, 'Clean'],
  [/\b(?:Light|turned on|light|lit|shine|shined|brighten|brightened|glow|glowed)\b/i, 'Shine'],
  [/\b(?:press|pressed|tap|tapped|test|tested|try|tried|check|checked)\b/i, 'Tap'],
  [/\b(?:hold|held)\b/i, 'Hold'],
  [/\b(?:set|place|placed|straighten|straightened)\b/i, 'Set'],
  [/\b(?:ask|asked|comfort|comforted)\b/i, 'Help'],
  [/\b(?:point|pointed)\b/i, 'Point'],
  [/\bclap\b/i, 'Clap'],
  [/\bsing\b/i, 'Sing'],
  [/\b(?:move|moved)\b/i, 'Move'],
  [/\b(?:guide|guided|lead|led)\b/i, 'Guide'],
  [/\b(?:cross|crossed)\b/i, 'Cross'],
  [/\b(?:reach|reached)\b/i, 'Reach'],
  [/\b(?:sail|sailed)\b/i, 'Sail'],
  [/\b(?:sort|sorted|match|matched)\b/i, 'Sort'],
  [/\b(?:roll|rolled)\b/i, 'Roll'],
  [/\b(?:start|started|begin|began)\b/i, 'Start'],
  [/\b(?:grow|grew)\b/i, 'Grow'],
  [/\b(?:ride|rode)\b/i, 'Ride'],
  [/\b(?:fly|flew)\b/i, 'Fly'],
  [/\b(?:win|won)\b/i, 'Win'],
  [/\b(?:play|played)\b/i, 'Play'],
  [/\b(?:help|helped|save|saved|rescue|rescued)\b/i, 'Help'],
  [/\b(?:protect|protected)\b/i, 'Protect'],
  [/^(?:water|watered)\b/i, 'Water'],
  [/^(?:pour|poured|sprinkle|sprinkled)\b/i, 'Pour'],
  [/\b(?:wave|waved)\b/i, 'Wave'],
  [/\b(?:hug|hugged)\b/i, 'Hug'],
  [/\b(?:plant|planted)\b/i, 'Plant'],
  [/\b(?:stir|stirred)\b/i, 'Stir'],
  [/\b(?:bounce|bounced|hop|hopped)\b/i, 'Bounce'],
  [/\b(?:open|opened|clear|cleared)\b/i, 'Open'],
  [/\b(?:share|shared|give|gave|serve|served)\b/i, 'Share'],
  [/\b(?:finish|finished|use|used)\b/i, 'Use'],
]

const STATE_ACTION_CARD = {
  broken: 'Fix',
  torn: 'Fix',
  ripped: 'Fix',
  smudged: 'Clean',
  confusing: 'Sort',
  unfinished: 'Finish',
  stuck: 'Free',
  blocked: 'Clear',
  blocking: 'Clear',
  spilled: 'Clean',
  messy: 'Clean',
  dim: 'Shine',
  dark: 'Shine',
  quiet: 'Sing',
  flat: 'Pump',
  empty: 'Fill',
  gone: 'Fill',
  fallen: 'Steady',
  wobbly: 'Steady',
  loose: 'Steady',
  floating: 'Guide',
  fly: 'Guide',
  hidden: 'Guide',
  missing: 'Guide',
  lost: 'Guide',
  locked: 'Open',
  closed: 'Open',
  guarded: 'Open',
  needswater: 'Water',
  needsoil: 'Plant',
  notplanted: 'Plant',
  notready: 'Set',
  loud: 'Quiet',
  waiting: 'Guide',
}

const STATE_ACTION_VARIANTS = {
  broken: ['Fix', 'Patch', 'Hold', 'Tap', 'Turn', 'Press', 'Test', 'Tighten', 'Smooth', 'Set', 'Place', 'Clean'],
  torn: ['Patch', 'Smooth', 'Tape', 'Hold', 'Match', 'Tap', 'Turn', 'Sort', 'Place', 'Set', 'Paint', 'Fix'],
  ripped: ['Patch', 'Smooth', 'Tape', 'Hold', 'Match', 'Tap', 'Turn', 'Sort', 'Place', 'Set', 'Paint', 'Fix'],
  smudged: ['Clean', 'Wipe', 'Wash', 'Tap', 'Turn', 'Sort', 'Match', 'Hold', 'Smooth', 'Shine', 'Dust', 'Set'],
  confusing: ['Sort', 'Match', 'Turn', 'Tap', 'Point', 'Trace', 'Stack', 'Slide', 'Paint', 'Count', 'Read', 'Line'],
  unfinished: ['Finish', 'Build', 'Paint', 'Draw', 'Match', 'Stack', 'Turn', 'Tap', 'Slide', 'Trace', 'Hold', 'Place'],
  stuck: ['Pull', 'Free', 'Move', 'Lift', 'Push', 'Slide', 'Hold', 'Tap', 'Clear', 'Open', 'Wiggle', 'Guide'],
  blocked: ['Clear', 'Open', 'Move', 'Lift', 'Push', 'Pull', 'Tap', 'Guide', 'Sweep', 'Roll', 'Slide', 'Build'],
  blocking: ['Clear', 'Move', 'Open', 'Lift', 'Push', 'Pull', 'Tap', 'Hold', 'Slide', 'Sweep', 'Roll', 'Guide'],
  spilled: ['Clean', 'Paint', 'Sort', 'Move', 'Set', 'Build', 'Wipe', 'Wash', 'Pick', 'Hold', 'Tap', 'Sweep'],
  messy: ['Clean', 'Paint', 'Sort', 'Move', 'Set', 'Build', 'Wipe', 'Wash', 'Pick', 'Hold', 'Tap', 'Sweep'],
  dim: ['Shine', 'Tap', 'Clean', 'Press', 'Turn', 'Hold', 'Light', 'Glow', 'Brighten', 'Wave', 'Test', 'Set'],
  dark: ['Shine', 'Tap', 'Clean', 'Press', 'Turn', 'Hold', 'Light', 'Glow', 'Brighten', 'Wave', 'Test', 'Set'],
  quiet: ['Tap', 'Clap', 'Sing', 'Listen', 'Ring', 'Play', 'Shake', 'Test', 'Hold', 'Wake', 'Turn', 'Press'],
  flat: ['Pump', 'Fill', 'Hold', 'Tap', 'Bounce', 'Press', 'Lift', 'Test', 'Move', 'Push', 'Pull', 'Pat'],
  empty: ['Fill', 'Add', 'Scoop', 'Pour', 'Set', 'Place', 'Share', 'Tap', 'Hold', 'Move', 'Lift', 'Pat'],
  gone: ['Fill', 'Add', 'Scoop', 'Pour', 'Set', 'Place', 'Share', 'Tap', 'Hold', 'Move', 'Lift', 'Pat'],
  fallen: ['Lift', 'Steady', 'Hold', 'Stand', 'Set', 'Move', 'Tap', 'Stack', 'Clear', 'Build', 'Place', 'Guide'],
  wobbly: ['Steady', 'Hold', 'Fix', 'Tap', 'Build', 'Set', 'Tighten', 'Lift', 'Stack', 'Press', 'Move', 'Balance'],
  loose: ['Steady', 'Hold', 'Fix', 'Tap', 'Build', 'Set', 'Tighten', 'Lift', 'Stack', 'Press', 'Move', 'Balance'],
  floating: ['Guide', 'Wave', 'Catch', 'Hold', 'Pull', 'Move', 'Tap', 'Slide', 'Lift', 'Open', 'Build', 'Point'],
  fly: ['Guide', 'Wave', 'Catch', 'Hold', 'Pull', 'Move', 'Tap', 'Slide', 'Lift', 'Open', 'Build', 'Point'],
  hidden: ['Guide', 'Tap', 'Open', 'Shine', 'Point', 'Move', 'Lift', 'Slide', 'Wave', 'Hold', 'Build', 'Paint'],
  missing: ['Guide', 'Tap', 'Open', 'Shine', 'Point', 'Move', 'Lift', 'Slide', 'Wave', 'Hold', 'Build', 'Paint'],
  lost: ['Guide', 'Tap', 'Open', 'Shine', 'Point', 'Move', 'Lift', 'Slide', 'Wave', 'Hold', 'Build', 'Paint'],
  locked: ['Open', 'Tap', 'Press', 'Turn', 'Move', 'Hold', 'Pull', 'Push', 'Slide', 'Lift', 'Knock', 'Touch'],
  closed: ['Open', 'Tap', 'Press', 'Turn', 'Move', 'Hold', 'Pull', 'Push', 'Slide', 'Lift', 'Knock', 'Touch'],
  guarded: ['Open', 'Tap', 'Press', 'Turn', 'Move', 'Hold', 'Pull', 'Push', 'Slide', 'Lift', 'Knock', 'Touch'],
}

const STATE_RESULT_VARIANTS = {
  broken: ['Fixed', 'Works', 'Strong', 'Steady', 'Safe', 'Ready', 'Patched', 'Smooth', 'Whole', 'Tight', 'Bright', 'Set'],
  torn: ['Whole', 'Patched', 'Smooth', 'Fixed', 'Strong', 'Safe', 'Ready', 'Taped', 'Matched', 'Flat', 'Neat', 'Set'],
  ripped: ['Whole', 'Patched', 'Smooth', 'Fixed', 'Strong', 'Safe', 'Ready', 'Taped', 'Matched', 'Flat', 'Neat', 'Set'],
  smudged: ['Clean', 'Bright', 'Neat', 'Shiny', 'Clear', 'Ready', 'Washed', 'Wiped', 'Smooth', 'Safe', 'Fresh', 'Set'],
  confusing: ['Sorted', 'Matched', 'Clear', 'Ready', 'Neat', 'Lined', 'Stacked', 'Counted', 'Pointed', 'Safe', 'Set', 'Simple'],
  unfinished: ['Finished', 'Built', 'Done', 'Painted', 'Drawn', 'Matched', 'Stacked', 'Ready', 'Safe', 'Set', 'Placed', 'Complete'],
  stuck: ['Free', 'Moving', 'Clear', 'Open', 'Loose', 'Pulled', 'Lifted', 'Slid', 'Safe', 'Ready', 'Out', 'Set'],
  blocked: ['Clear', 'Open', 'Moving', 'Safe', 'Wide', 'Free', 'Lifted', 'Moved', 'Ready', 'Set', 'Bright', 'Easy'],
  blocking: ['Clear', 'Open', 'Moving', 'Safe', 'Wide', 'Free', 'Lifted', 'Moved', 'Ready', 'Set', 'Bright', 'Easy'],
  spilled: ['Clean', 'Neat', 'Dry', 'Wiped', 'Washed', 'Tidy', 'Safe', 'Ready', 'Bright', 'Fresh', 'Clear', 'Set'],
  messy: ['Clean', 'Neat', 'Dry', 'Wiped', 'Washed', 'Tidy', 'Safe', 'Ready', 'Bright', 'Fresh', 'Clear', 'Set'],
  dim: ['Bright', 'Shines', 'Lit', 'Glowing', 'Safe', 'Ready', 'Sparkly', 'Clear', 'Warm', 'On', 'Light', 'Set'],
  dark: ['Bright', 'Shines', 'Lit', 'Glowing', 'Safe', 'Ready', 'Sparkly', 'Clear', 'Warm', 'On', 'Light', 'Set'],
  quiet: ['Sounds', 'Plays', 'Loud', 'Playing', 'Ringing', 'Humming', 'Ready', 'Clear', 'Happy', 'On', 'Safe', 'Set'],
  flat: ['Bouncy', 'Full', 'Round', 'Pumped', 'Filled', 'Ready', 'Safe', 'Strong', 'Up', 'Plump', 'Set', 'Moving'],
  empty: ['Full', 'Filled', 'Ready', 'Set', 'Happy', 'Safe', 'Bright', 'Shared', 'Neat', 'Done', 'Open', 'Strong'],
  gone: ['Full', 'Filled', 'Ready', 'Set', 'Happy', 'Safe', 'Bright', 'Shared', 'Neat', 'Done', 'Open', 'Strong'],
  fallen: ['Stands', 'Steady', 'Standing', 'Safe', 'Tall', 'Balanced', 'Strong', 'Ready', 'Held', 'Set', 'Fixed', 'Still'],
  wobbly: ['Steady', 'Strong', 'Safe', 'Balanced', 'Still', 'Standing', 'Held', 'Tight', 'Fixed', 'Ready', 'Set', 'Firm'],
  loose: ['Steady', 'Strong', 'Safe', 'Balanced', 'Still', 'Standing', 'Held', 'Tight', 'Fixed', 'Ready', 'Set', 'Firm'],
  floating: ['Safe', 'Caught', 'Close', 'Held', 'Guided', 'Low', 'Back', 'Ready', 'Still', 'Set', 'Near', 'Calm'],
  fly: ['Safe', 'Caught', 'Close', 'Held', 'Guided', 'Low', 'Back', 'Ready', 'Still', 'Set', 'Near', 'Calm'],
  hidden: ['Open', 'Bright', 'Close', 'Shown', 'Ready', 'Clear', 'Seen', 'Near', 'Safe', 'Set', 'Here', 'Up'],
  missing: ['Open', 'Bright', 'Close', 'Shown', 'Ready', 'Clear', 'Seen', 'Near', 'Safe', 'Set', 'Here', 'Up'],
  lost: ['Open', 'Bright', 'Close', 'Shown', 'Ready', 'Clear', 'Seen', 'Near', 'Safe', 'Set', 'Here', 'Up'],
  locked: ['Open', 'Safe', 'Clear', 'Unlocked', 'Ready', 'Wide', 'Moving', 'Pulled', 'Turned', 'Set', 'Easy', 'Bright'],
  closed: ['Open', 'Safe', 'Clear', 'Unlocked', 'Ready', 'Wide', 'Moving', 'Pulled', 'Turned', 'Set', 'Easy', 'Bright'],
  guarded: ['Open', 'Safe', 'Clear', 'Unlocked', 'Ready', 'Wide', 'Moving', 'Pulled', 'Turned', 'Set', 'Easy', 'Bright'],
}

const COMMON_RESULT_VARIANTS = [
  'Ready',
  'Safe',
  'Strong',
  'Fixed',
  'Works',
  'Steady',
  'Clear',
  'Open',
  'Bright',
  'Moving',
  'Free',
  'Whole',
  'Smooth',
  'Full',
  'Standing',
  'Bouncy',
  'Clean',
  'Sorted',
  'Finished',
]

function isLivingGroupObjectLabel(label = '') {
  const text = normalized(label)
  if (!/\b(group|team|class|people|friends|children|kids)\b/.test(text)) return false
  if (/\b(?:team|group|class)\s+(?:flag|sign|cart|drum|bell|basket|bench|score|scoreboard|shirt|hat|badge|button|light|stage)\b/.test(text)) return false
  return true
}

const STATE_RESULT_CARD = {
  broken: 'Fixed',
  torn: 'Whole',
  ripped: 'Whole',
  smudged: 'Clean',
  confusing: 'Sorted',
  unfinished: 'Finished',
  stuck: 'Free',
  blocked: 'Clear',
  blocking: 'Clear',
  spilled: 'Clean',
  messy: 'Clean',
  dim: 'Bright',
  dark: 'Bright',
  quiet: 'Sounds',
  flat: 'Full',
  empty: 'Full',
  gone: 'Full',
  fallen: 'Steady',
  wobbly: 'Steady',
  loose: 'Steady',
  floating: 'Safe',
  fly: 'Safe',
  hidden: 'Open',
  missing: 'Open',
  lost: 'Open',
  locked: 'Open',
  closed: 'Open',
  guarded: 'Open',
}

const THEME_RENAMES = {
  spaceBattle: 'Space Rescue Games',
  police: 'Safety Station',
  hiddenVillage: 'Cozy Village',
  shadow: 'Shadow Puppet World',
  treasureHunt: 'Treasure Show',
  rescueMission: 'Rescue Mission',
}

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function stripArticle(value = '') {
  return clean(value).replace(/^(?:the|a|an)\s+/i, '')
}

function titleCase(value = '') {
  return clean(value)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function words(value = '') {
  return clean(value).replace(/[^\w\s-]/g, '').split(/\s+/).filter(Boolean)
}

function removeRepeatedCardWords(value = '') {
  const parts = words(value)
  const compacted = []
  parts.forEach((part) => {
    const key = normalized(part)
    const previous = normalized(compacted[compacted.length - 1] || '')
    if (key && key !== previous) compacted.push(part)
  })
  if (compacted.length >= 3 && normalized(compacted[0]) === normalized(compacted[compacted.length - 1])) {
    compacted.pop()
  }
  return compacted.join(' ')
}

function firstWords(value = '', count = MAX_CARD_WORDS) {
  const parts = words(value).slice(0, count)
  while (parts.length > 1 && /^(?:the|a|an)$/i.test(parts[parts.length - 1])) parts.pop()
  return removeRepeatedCardWords(parts.join(' '))
}

function normalized(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function hasBannedStudentCardText(value = '') {
  return BANNED_STUDENT_CARD_PATTERNS.some((pattern) => pattern.test(value))
}

function objectLabelFromChoice(option = {}, label = '') {
  const raw = option.problemObjectLabel
    || option.objectLabel
    || option.targetObjectLabel
    || option.branchContext?.problemObjectLabel
    || option.branchContext?.problemObject
    || option.authorityContext?.chain?.problemObjectLabel
    || option.problemObject
    || option.targetObject
    || option.authorityContext?.chain?.problemObject
    || option.storyPlanPatch?.problem?.objectLabel
    || label
  return stripArticle(raw)
    .replace(/^(?:missing|lost|hidden|broken|stuck|blocked|fallen|messy|spilled|flat|empty|gone|quiet|dark|dim|sleepy|wobbly|ripped|bent)\s+/i, '')
}

function objectCardNoun(value = '') {
  const text = stripArticle(value)
    .replace(/^(?:find|search|look for|tap|paint|roll|open|share|start|follow|light|fix|build|make|bring|carry|guide|cross|reach|sail|water|feed|plant|clean|wash|brush|stamp|sort|ring|catch|pick|serve|decorate|ride|fly|play|sing|dance|score|pass)\s+(?:the|a|an)\s+/i, '')
    .replace(/^(?:find|search|look for|tap|paint|roll|open|share|start|follow|light|fix|build|make|bring|carry|guide|cross|reach|sail|water|feed|plant|clean|wash|brush|stamp|sort|ring|catch|pick|serve|decorate|ride|fly|play|sing|dance|score|pass)\s+/i, '')
  if (!text) return 'Thing'
  if (normalized(text) === 'card') return 'Card'
  const specificCard = text.match(/\b([a-z0-9]+(?:\s+[a-z0-9]+)?)\s+card\b/i)
  if (specificCard && !/\bclue\s+card\b/i.test(text)) return titleCase(`${specificCard[1]} card`)
  const replacements = [
    [/\bpaper rocket\b/i, 'Rocket'],
    [/\bstage lights?\b/i, 'Lights'],
    [/\blight switch\b/i, 'Switch'],
    [/\bcontrol panel\b/i, 'Panel'],
    [/\btreasure chest\b/i, 'Chest'],
    [/\btraffic cone\b/i, 'Cone'],
    [/\bsafety cone\b/i, 'Cone'],
    [/\bcrosswalk sign\b/i, 'Sign'],
    [/\bhidden switch\b/i, 'Switch'],
    [/\bsecret door\b/i, 'Door'],
    [/\bclaw machine token\b/i, 'Claw Token'],
    [/\bcastle key\b|\bmagic key\b|\bmystery key\b|\bdoor key\b/i, 'Door'],
    [/\bkey\b/i, 'Key'],
    [/\btreasure map\b|\bmap\b/i, 'Map'],
    [/\bcode card\b/i, 'Code Card'],
    [/\bsong card\b/i, 'Song Card'],
    [/\bgreeting card\b|\bholiday card\b/i, 'Greeting Card'],
    [/\brecipe card\b/i, 'Recipe Card'],
    [/\bpicture card\b/i, 'Picture Card'],
    [/\blibrary card\b/i, 'Library Card'],
    [/\bstory card\b/i, 'Story Card'],
    [/\bgame card\b/i, 'Game Card'],
    [/\border card\b/i, 'Order Card'],
    [/\bticket\b/i, 'Ticket'],
    [/\bclue\b|\bcard\b/i, 'Sign'],
  ]
  const match = replacements.find(([pattern]) => pattern.test(text))
  if (match) return match[1]
  const parts = titleCase(text).split(/\s+/).filter(Boolean)
  return parts.slice(-2).join(' ') || 'Thing'
}

function stateForChoice(option = {}, storyContext = {}) {
  const problem = storyContext.problem || storyContext.selectedProblem || {}
  const raw = option.problemState
    || option.storyPlanPatch?.problem?.state
    || option.state
    || option.branchContext?.problemState
    || option.authorityContext?.chain?.problemState
    || problem.problemState
    || problem.storyPlanPatch?.problem?.state
    || problem.state
    || problem.authorityContext?.chain?.problemState
    || ''
  return normalized(raw).split(/\s+/)[0] || ''
}

function concreteGoalForTheme(label = '', themeLabel = 'story', storyContext = {}) {
  const text = normalized(label)
  const themeText = [
    storyContext.theme?.id,
    storyContext.theme?.label,
    storyContext.selectedTheme?.id,
    storyContext.selectedTheme?.label,
    storyContext.themeIdentity?.themeId,
    storyContext.themeIdentity?.subThemeId,
    storyContext.themeIdentity?.themeFamily,
    themeLabel,
  ].filter(Boolean).join(' ').toLowerCase()
  const abstractGroupGoal = /\b(?:help|guide)\s+(?:the\s+)?[a-z0-9 -]*\b(?:team|class|guide|partner|crew|group)\b/.test(text)
    || /\bhelp\s+(?:the\s+)?(?:world|village|friends)\b/.test(text)
  const abstractSurpriseGoal = /\b(?:share|build|make|plan)\s+(?:a\s+|the\s+)?[a-z0-9 -]*\bsurprise\b/.test(text)
  const genericThemeGoal = /\b(?:tap|start|finish|decorate|fix|paint|guide|test|turn|tighten)\s+(?:the\s+)?[a-z0-9 -]*\b(?:show|celebration|stage|gate|tool|sign|light|parade)\b/.test(text)
    || /\b(?:tap|paint|fix|build|pull|move|open|start)\b.*\b(?:world|land|helper|park|day|candy)\s+sign\b/.test(text)
    || (/\bsign\b/.test(text) && /\b(?:tap|paint|fix|build|pull|move|open|start|decorate)\b/.test(text))
  if (!abstractGroupGoal && !abstractSurpriseGoal && !genericThemeGoal) return ''
  if (/\b(?:museum)\b/.test(themeText)) return 'start the museum tour'
  if (/\b(?:library|book|reading)\b/.test(themeText)) return 'share a story'
  if (/\b(?:school|classroom)\b/.test(themeText)) return 'share a story'
  if (/\b(?:science|lab|experiment)\b/.test(themeText)) return 'start the experiment'
  if (/\b(?:food|kitchen|pizza|cake|snack|candy|icecream|ice\s*cream|birthday|party|holiday|christmas|easter)\b/.test(themeText)) return 'set the snack table'
  if (/\b(?:rescue|hospital|fire|police|community|city|street)\b/.test(themeText)) return 'call the rescue radio'
  if (/\b(?:space|rocket|moon|star|planet|alien)\b/.test(themeText)) return 'launch the rocket'
  if (/\b(?:shadow|puppet|nightlight|flashlight)\b/.test(themeText)) return 'light the lanterns'
  if (/\b(?:bug)\b/.test(themeText)) return 'start the bug parade'
  if (/\b(?:dinosaur|fossil)\b/.test(themeText)) return 'start the fossil dig'
  if (/\b(?:future|robot|arcade|video\s*game|cyber)\b/.test(themeText)) return 'start the robot game'
  if (/\b(?:farm|zoo|pet|animal|bird)\b/.test(themeText)) return 'feed the animals'
  if (/\b(?:forest|garden|jungle)\b/.test(themeText)) return 'build the treehouse'
  if (/\b(?:castle|royal|knight|dragon)\b/.test(themeText)) return 'start the castle parade'
  if (/\b(?:ocean|sea|reef|pirate|boat|island|underwater)\b/.test(themeText)) return 'start the ocean song'
  if (/\b(?:music|band|dance|stage)\b/.test(themeText)) return 'start the show'
  if (/\b(?:sports|soccer|basketball|baseball|game|race)\b/.test(themeText)) return 'start the game'
  if (/\b(?:train|airport|airplane|car|travel)\b/.test(themeText)) return 'start the trip'
  if (/\b(?:weather|rain|sun|cloud|sky|rainbow)\b/.test(themeText)) return 'start the weather show'
  if (/\b(?:toy|play)\b/.test(themeText)) return 'start the toy game'
  if (/\b(?:magic|fairy|wizard)\b/.test(themeText)) return 'start the magic parade'
  if (/\b(?:volcano|lava)\b/.test(themeText)) return 'start the rock parade'
  if (/\b(?:mountain|cave|explorer|trail)\b/.test(themeText)) return 'start the trail trip'
  const safeTheme = stripArticle(themeLabel).toLowerCase() || 'story'
  return `start the ${safeTheme} parade`
}

function repairStoryLabel(label = '', beat = '', option = {}, storyContext = {}) {
  let text = clean(label)
  if (!text) return text

  const object = objectLabelFromChoice(option, text).toLowerCase()
  const noun = objectCardNoun(object).toLowerCase()
  const themeLabel = stripArticle(storyContext.theme?.label || storyContext.selectedTheme?.label || option.theme || 'story').toLowerCase()

  text = text
    .replace(/\bOh no,?\s*/gi, '')
    .replace(/\bUh oh,?\s*/gi, '')
    .replace(/\bCrash,?\s*/gi, '')
    .replace(/\bBonk,?\s*/gi, '')
    .replace(/\bSilly problem,?\s*/gi, '')
    .replace(/\bthe hero\b/gi, 'the child')
    .replace(/\bhero\b/gi, 'child')

  if (beat === 'hero') {
    text = text
      .replace(/\bmarine biologist\b/gi, 'ocean explorer')
      .replace(/\bpaleontologist\b/gi, 'fossil digger')
      .replace(/\bvolcanologist\b/gi, 'lava explorer')
      .replace(/\bmeteorologist\b/gi, 'weather watcher')
      .replace(/\bocean helper\b/gi, 'ocean explorer')
      .replace(/\blava helper\b/gi, 'lava explorer')
      .replace(/\bweather helper\b/gi, 'weather watcher')
      .replace(/\bscientist\b/gi, 'lab explorer')
  }

  if (beat === 'goal') {
    text = concreteGoalForTheme(text, themeLabel, storyContext) || text
  }

  if (beat === 'goal' && /\b(find|search|look for|clue|key|lost item|missing item)\b/i.test(text)) {
    if (/\b(police|safety|crossing|rescue|community)\b/i.test(`${themeLabel} ${storyContext?.theme?.id || ''} ${storyContext?.themeIdentity?.themeFamily || ''}`)) return 'help the rescue friends'
    if (/\btreasure\b/i.test(text)) return 'start the treasure show'
    if (/\bplanet|star|moon|rocket|space\b/i.test(text)) return `paint the ${noun}`
    if (/\bball|wheel|sled|cart\b/i.test(text)) return `roll the ${noun}`
    if (/\bfood|snack|cake|water|carrot|cookie\b/i.test(text)) return `share the ${noun}`
    if (/\bbook|story|library\b/i.test(text)) return 'share a story'
    if (/\bpath|trail|gate|door\b/i.test(text)) return `open the ${noun}`
    if (/\bmap|sign|card|clue\b/i.test(text)) return `paint the ${noun}`
    if (noun && !/^thing$/i.test(noun)) return `tap the ${noun}`
    return `start the ${themeLabel} fun`
  }

  if (['attempt', 'climaxAction', 'solution'].includes(beat)) {
    text = text
      .replace(/\blook for\b/gi, 'tap')
      .replace(/\bsearch near\b/gi, 'tap near')
      .replace(/\bsearch for\b/gi, 'tap')
      .replace(/\bfind a repair tool for\b/gi, 'tap a tool for')
      .replace(/\bfind the\b/gi, 'tap the')
      .replace(/\bfound the\b/gi, 'tapped the')
      .replace(/\blook behind\b/gi, 'peek behind')
      .replace(/\blook under\b/gi, 'peek under')
      .replace(/\bask the ([a-z0-9 -]+?) to\b/gi, 'work with the $1 to')
      .replace(/\bAt last, they\b/gi, 'At last, the child and friends')
      .replace(/\bAt last, the ([^.]+?) came back\b/gi, 'At last, the child made the $1 ready')
      .replace(/\bAt last, Student made the ([^.]+?) fixed(?: at the ([^.]+))?\./gi, (_, object, place) => `At last, Student fixed the ${object}${place ? ` at the ${place}` : ''}.`)
      .replace(/\bAt last, Student made the ([^.]+?) working(?: at the ([^.]+))?\./gi, (_, object, place) => `At last, Student fixed the ${object}${place ? ` at the ${place}` : ''}.`)
      .replace(/\bAt last, Student made the ([^.]+?) clean(?: at the ([^.]+))?\./gi, (_, object, place) => `At last, Student cleaned the ${object}${place ? ` at the ${place}` : ''}.`)
      .replace(/\bAt last, Student made the ([^.]+?) bright(?: at the ([^.]+))?\./gi, (_, object, place) => `At last, Student lit the ${object}${place ? ` at the ${place}` : ''}.`)
      .replace(/\bAt last, Student made the ([^.]+?) free(?: at the ([^.]+))?\./gi, (_, object, place) => `At last, Student freed the ${object}${place ? ` at the ${place}` : ''}.`)
      .replace(/\bAt last, Student made the ([^.]+?) open(?: at the ([^.]+))?\./gi, (_, object, place) => `At last, Student opened the ${object}${place ? ` at the ${place}` : ''}.`)
      .replace(/\bAt last, Student made the ([^.]+?) loud(?: at the ([^.]+))?\./gi, (_, object, place) => `At last, Student helped the ${object} make a clear sound${place ? ` at the ${place}` : ''}.`)
      .replace(/\bAt last, Student made the ([^.]+?) bright enough to ([^.]+)\./gi, (_, object, goal) => `At last, Student lit the ${object} so Student could ${goal}.`)
      .replace(/\bAt last, Student made the ([^.]+?) loud enough to ([^.]+)\./gi, (_, object, goal) => `At last, Student helped the ${object} play so Student could ${goal}.`)
      .replace(/\bAt last, Student made the ([^.]+?) ready so Student could ([^.]+)\./gi, (_, object, goal) => `At last, Student got the ${object} ready so Student could ${goal}.`)
      .replace(/\bStudent made the ([^.]+?) moment happy with the ([^.]+)\./gi, (_, theme, object) => `The ${object} helped the ${theme} moment feel happy.`)
  }

  if (beat === 'solution' && object && !normalized(text).includes(normalized(object))) {
    const verb = beVerbForLabel(object)
    text = text
      .replace(/^Now Student could ([^.]+)\./i, `The ${object} ${verb} ready so Student could $1.`)
      .replace(/^Student got (?:a|an|the) ([^.]+?) cheer at (?:the )?([^.]+)\./i, `The ${object} made the $1 cheer ready at the $2.`)
      .replace(/^Everyone at (?:the )?([^.]+?) could use it\./i, `Everyone at the $1 could use the ${object}.`)
    if (!normalized(text).includes(normalized(object))) {
      const goalText = storyContext.goal?.storyLabel || storyContext.goal?.fullLabel || storyContext.goal?.actionLabel || storyContext.goal?.label || ''
      text = `The ${object} ${verb} ready so Student could ${concreteGoalForTheme(goalText, themeLabel, storyContext) || stripArticle(goalText) || 'finish the story'}.`
    }
  }

  if (beat === 'problem') {
    text = text
      .replace(/\bwas missing\b/gi, 'would not start')
      .replace(/\bwere missing\b/gi, 'would not start')
      .replace(/\bwas lost\b/gi, 'would not settle')
      .replace(/\bwere lost\b/gi, 'would not settle')
      .replace(/\bwas hidden\b/gi, 'would not wake up')
      .replace(/\bwere hidden\b/gi, 'would not wake up')
      .replace(/\bmissing from\b/gi, 'not ready at')
  }

  return clean(text)
    .replace(/\b(the\s+)?(eggs|gifts|stars|clues|notes|answers|animals|friends|children|people|skates)\s+was\b/gi, (_, article = '', noun = '') => `${article}${noun} were`)
}

function problemCardLabel(option = {}, label = '') {
  const authoredLabel = clean(option.problemLabel || option.authorityContext?.chain?.problemLabel || '')
  if (authoredLabel) return firstWords(titleCase(authoredLabel))
  const state = normalized(option.problemState || option.storyPlanPatch?.problem?.state || option.state || label).split(' ')[0]
  const object = objectCardNoun(objectLabelFromChoice(option, label))
  const lower = normalized(`${label} ${object}`)

  if (/\blights?\b/.test(lower) && /\b(out|dark|dim|sleepy|blink)\b/.test(lower)) return 'Lights Out'
  if (/\bbutton\b/.test(lower) && /\b(off|pop|falls?)\b/.test(lower)) return 'Button Pops'
  if (/\bflag\b/.test(lower) && /\b(float|wiggle|drift)\b/.test(lower)) return 'Flag Wiggles'
  if (/\bdrums?\b/.test(lower) && /\b(broken|break|wobble)\b/.test(lower)) return 'Wobbly Drums'
  if (/\bbrush\b/.test(lower) && /\b(broken|break|bend|bent)\b/.test(lower)) return 'Bent Brushes'
  if (/\bpaper rocket|rocket\b/.test(lower) && /\b(rip|tear|broken|break)\b/.test(lower)) return 'Rocket Rips'
  if (/\bhelmet|hat\b/.test(lower) && /\b(tiny|small|fit)\b/.test(lower)) return 'Tiny Hats'
  if (/\bwagon\b/.test(lower) && /\b(stuck|bump)\b/.test(lower)) return 'Wagon Bump'
  if (state === 'stuck' && /\blantern\b/i.test(object)) return 'Lantern Sticks'
  if (/\blantern\b/.test(lower) && /\bstuck\b/.test(lower)) return 'Lantern Sticks'

  const prefix = PROBLEM_STATE_CARD[state] || PROBLEM_STATE_CARD[normalized(option.problemState || '')] || ''
  if (prefix === 'Spill') return firstWords(`${object} Spill`)
  if (prefix) return firstWords(`${prefix} ${object}`)
  return firstWords(titleCase(label))
}

function stripStoryBoilerplateForCard(label = '') {
  return clean(label)
    .replace(/^At last,?\s*/i, '')
    .replace(/^Now,?\s*/i, '')
    .replace(/^Student\s+/i, '')
    .replace(/^the child and friends\s+/i, '')
    .replace(/^the child\s+/i, '')
    .replace(/^everyone\s+(?:saw|could|at)\s+/i, '')
    .replace(/^the [a-z][a-z -]*? team\s+/i, '')
    .replace(/^the [a-z][a-z -]*? path worked because of\s+/i, '')
    .replace(/\s+so the child could\b.*$/i, '')
    .replace(/\s+so Student could\b.*$/i, '')
    .replace(/\s+because of\b/i, ' ')
}

function actionCardLabel(label = '', option = {}, storyContext = {}) {
  const compactLabel = stripStoryBoilerplateForCard(label)
  const exact = EXACT_CARD_REPLACEMENTS.get(normalized(compactLabel)) || EXACT_CARD_REPLACEMENTS.get(normalized(label))
  if (exact) return exact
  const compactText = normalized(compactLabel || label)
  if (/\bbear wagon\b/.test(compactText)) return 'Bear Wagon'
  if (/\bblock bridge\b/.test(compactText)) return 'Block Bridge'
  if (/\bteddy seats?\b/.test(compactText)) return 'Teddy Seats'
  if (/\bwake up song\b|\bsorting song\b/.test(compactText)) return 'Soft Song'
  if (/\bsoft blanket\b|\bsweep\b/.test(compactText)) return 'Soft Sweep'
  if (/\btoy ducks?\b|\bduck parade\b/.test(compactText)) return 'Duck Parade'
  if (/\brainbow blocks?\b|\bcolor towers?\b/.test(compactText)) return 'Color Blocks'
  if (!/\bmake room\b/.test(compactText)) {
    const explicitCard = explicitActionCardFromStoryLabel(compactLabel || label)
    if (explicitCard && !hasBannedStudentCardText(explicitCard)) return explicitCard
  }
  const rawObject = objectLabelFromChoice(option, compactLabel || label)
  const object = objectCardNoun(rawObject)
  const livingGroup = isLivingGroupObjectLabel(rawObject)
  if (livingGroup) return firstWords(`Guide ${object === 'group' ? 'Kids' : object}`)
  const state = stateForChoice(option, storyContext)
  const stateMatches = (...states) => states.some((candidate) => state === candidate || state.includes(candidate))
  if (/\bmake room\b/.test(compactText)) return firstWords(`Clear ${object}`)
  if (/\bsafe side\b/.test(compactText)) return firstWords(`Tap ${object}`)
  if (/\bmake\b.*\bsafe spot\b/.test(compactText)) return firstWords(`Clear ${object}`)
  if (/\bmake\b.*\bneat place\b/.test(compactText)) return firstWords(`Tidy ${object}`)
  if (/\bmake\b.*\bwork again\b/.test(compactText)) return firstWords(`Fix ${object}`)
  if (/\bmove closer\b|\blisten\b/.test(compactText) && stateMatches('quiet', 'silent')) return firstWords(`Listen ${object}`)
  if (/\bmake a neat place\b/.test(compactText)) return firstWords(`Tidy ${object}`)
  if (/\bbiggest spill\b/.test(compactText)) return firstWords(`Clean ${object}`)
  if (/^clear\b/.test(compactText) && stateMatches('messy', 'spilled', 'dirty', 'wet')) return firstWords(`Clean ${object}`)
  if (/\bguide everyone around\b/.test(compactText) && stateMatches('blocked', 'blocking', 'stuck', 'fallen', 'wobbly', 'loose')) return firstWords(`Move ${object}`)
  if (/\b(?:draw|paint)\s+(?:a\s+)?dot\b/.test(compactText)) return firstWords(`Paint ${object}`)
  if (/\bbright mark\b/.test(compactText)) return firstWords(`Paint ${object}`)
  if (/\bbuild\b.*\bstand\b|\bsmall stand\b/.test(compactText)) return firstWords(`Build ${object}`)
  if (/\bmake\b.*\bhome\b/.test(compactText)) return firstWords(`Build ${object}`)
  if (/\btowel\b/.test(compactText)) return firstWords(`Wipe ${object}`)
  const stateAction = option.beat === 'attempt' || option.role === 'attempt'
    ? STATE_ACTION_CARD[state]
    : ''
  const action = ACTION_CARD_REPLACEMENTS.find(([pattern]) => pattern.test(compactLabel || label))?.[1]
  if (action) {
    const candidate = firstWords(`${action} ${object}`)
    if (normalized(candidate) !== normalized(object)) return candidate
  }
  if (stateAction) return firstWords(`${stateAction} ${object}`)
  return firstWords(titleCase(compactLabel || label))
}

const CARD_ACTION_WORDS = new Set([
  'add', 'build', 'bounce', 'brighten', 'carry', 'catch', 'clap', 'clean', 'clear',
  'count', 'dust', 'fill', 'finish', 'fix', 'free', 'glow', 'guide', 'hold', 'hug',
  'knock', 'lift', 'light', 'line', 'listen', 'make', 'mark', 'match', 'move', 'open',
  'paint', 'patch', 'pat', 'pick', 'place', 'plant', 'play', 'point', 'press',
  'pull', 'pump', 'push', 'read', 'ring', 'roll', 'set', 'shake', 'shine', 'sing',
  'slide', 'smooth', 'sort', 'stack', 'stand', 'steady', 'stir', 'sweep', 'tap',
  'test', 'tighten', 'tidy', 'touch', 'trace', 'turn', 'wake', 'wash', 'wave',
  'wiggle', 'wipe',
])

function actionFitsCardObject(candidate = '', object = '', state = '') {
  const [action = ''] = normalized(candidate).split(/\s+/)
  const objectText = normalized(object)
  const stateText = normalized(state)
  const blocked = (...actions) => actions.includes(action)
  const stateAllowed = (...actions) => actions.includes(action)

  if (/\b(?:wobbly|loose|fallen)\b/.test(stateText)
    && !stateAllowed('steady', 'stand', 'hold', 'lift', 'set', 'move', 'clear', 'build', 'tap', 'stack', 'fix', 'place', 'tighten', 'press', 'balance', 'paint', 'wave', 'open', 'roll', 'guide', 'shine', 'light')) {
    return false
  }
  if (/\b(?:spilled|messy|dirty|wet|smudged)\b/.test(stateText)
    && !stateAllowed('clean', 'wipe', 'tidy', 'wash', 'pick', 'move', 'set', 'sort', 'hold', 'tap', 'shine', 'sweep', 'paint', 'build', 'carry')) {
    return false
  }
  if (/\b(?:dim|dark|sleepy|out)\b/.test(stateText)
    && !stateAllowed('shine', 'light', 'tap', 'press', 'hold', 'glow', 'brighten', 'test', 'lift', 'point', 'wave', 'turn', 'clean', 'wipe', 'paint', 'sing', 'build', 'set')) {
    return false
  }
  if (/\b(?:quiet|silent)\b/.test(stateText)
    && !stateAllowed('sing', 'tap', 'press', 'wake', 'clap', 'listen', 'test', 'hold', 'play', 'hum', 'ring', 'shake', 'paint', 'build', 'wave', 'turn')) {
    return false
  }
  if (/\b(?:broken|torn|ripped|bent|confusing|unfinished)\b/.test(stateText)
    && !stateAllowed('fix', 'patch', 'tape', 'smooth', 'clean', 'wipe', 'wash', 'sort', 'match', 'finish', 'build', 'paint', 'draw', 'tap', 'press', 'turn', 'hold', 'steady', 'tighten', 'test', 'move', 'trace', 'stack', 'slide', 'fold', 'dust', 'shine', 'count', 'wave', 'sing', 'clap', 'open', 'clear', 'roll', 'lift')) {
    return false
  }
  if (/\b(?:stuck|blocked|blocking|heavy|far|too high|too low)\b/.test(stateText)
    && !stateAllowed('free', 'pull', 'move', 'wiggle', 'push', 'lift', 'loosen', 'clear', 'open', 'hold', 'tap', 'slide', 'build', 'sweep', 'roll', 'paint', 'wave', 'sing', 'shine', 'light', 'guide')) {
    return false
  }
  if (/\b(?:flat|empty|gone)\b/.test(stateText)
    && !stateAllowed('pump', 'fill', 'add', 'scoop', 'pour', 'set', 'place', 'share', 'hold', 'tap', 'bounce', 'press', 'lift', 'test', 'move', 'push', 'pull', 'pat')) {
    return false
  }
  if (/\b(?:closed|locked|guarded)\b/.test(stateText)
    && !stateAllowed('open', 'tap', 'press', 'turn', 'move', 'hold', 'pull', 'push', 'slide', 'lift', 'knock', 'touch')) {
    return false
  }
  if (/\b(?:hidden|lost|floating|flying|wrong spot)\b/.test(stateText)
    && !stateAllowed('guide', 'tap', 'open', 'shine', 'point', 'move', 'lift', 'slide', 'wave', 'hold', 'build', 'paint', 'catch', 'pull')) {
    return false
  }

  if (!CARD_ACTION_WORDS.has(action)) return true
  if (isLivingGroupObjectLabel(object)) {
    return !blocked('fix', 'repair', 'patch', 'tighten', 'pump', 'fill', 'open', 'paint', 'light', 'shine', 'roll', 'build', 'stack', 'sort', 'clean', 'wipe')
  }
  if (/\bteam\s+(?:flag|sign|cart|drum|bell|basket|bench|score|scoreboard|shirt|hat|badge|button|light|stage)\b/.test(objectText)) {
    return !blocked('light', 'shine', 'fix', 'repair', 'patch', 'tighten', 'pump', 'fill', 'open')
  }
  if (/\b(?:map|book|paper|card|ticket|recipe|plan|chart|note|journal|pass)\b/.test(objectText)) {
    return !blocked('bounce', 'stir', 'plant', 'press', 'tighten', 'sing', 'clap', 'hug', 'pump')
  }
  if (/\b(?:battery|button|switch|gadget|robot|machine|panel|engine|controller|control)\b/.test(objectText)) {
    return !blocked('plant', 'stir', 'sing', 'clap', 'hug', 'bounce', 'stack', 'roll')
  }
  if (/\b(?:whistle|drum|bell|speaker|horn|song|sound|music)\b/.test(objectText)) {
    return !blocked('plant', 'stir', 'bounce', 'tighten', 'shine', 'open', 'sort')
  }
  if (/\b(?:bowl|jar|cup|bucket|cone|pot|basket|box|chest|bag)\b/.test(objectText)) {
    return !blocked('sing', 'shine', 'bounce', 'plant', 'wave', 'tighten', 'press', 'test')
  }
  if (/\b(?:bridge|path|trail|road|street|gate|door|track|crosswalk)\b/.test(objectText)) {
    return !blocked('sing', 'clap', 'stir', 'plant', 'bounce', 'hug')
  }
  if (/\b(?:ball|wheel)\b/.test(objectText) || /\bflat\b/.test(stateText)) {
    return !blocked('stir', 'plant', 'sing', 'shine', 'tighten')
  }
  return true
}

function goalCardLabel(storyContext = {}) {
  const goal = storyContext.goal || storyContext.selectedGoal || {}
  const goalText = goal.storyLabel || goal.fullLabel || goal.actionLabel || goal.label || ''
  return goalText ? actionCardLabel(goalText, { beat: 'goal' }, storyContext) : ''
}

function themeTextForStoryContext(storyContext = {}) {
  return normalized([
    storyContext.theme?.id,
    storyContext.theme?.label,
    storyContext.selectedTheme?.id,
    storyContext.selectedTheme?.label,
    storyContext.themeIdentity?.themeId,
    storyContext.themeIdentity?.subThemeId,
    storyContext.themeIdentity?.themeFamily,
    ...(storyContext.theme?.tags || []),
    ...(storyContext.selectedTheme?.tags || []),
  ].filter(Boolean).join(' '))
}

function isTechStoryContext(storyContext = {}) {
  return /\b(?:future|robot|gadget|machine|tech|science|lab|experiment|arcade|video game|computer|code)\b/.test(themeTextForStoryContext(storyContext))
}

function explicitActionCardFromStoryLabel(label = '') {
  const text = stripStoryBoilerplateForCard(label)
  const match = normalized(text).match(/^(wave|roll|build|paint|sort|clean|shine|tap|turn|press|pump|water|plant|guide|clap|sing|light|open|pull|push|lift|free|steady|mark|trace|count|read|line|make)\s+(?:the|a|an)?\s*([a-z0-9 ]+?)(?:\s+(?:to|for|near|by|at|around|beside|with|from|into|on|in)\b|$)/i)
  if (!match) return ''
  const action = titleCase(match[1])
  const target = objectCardNoun(match[2])
  if (!target || /^(?:Thing|Object|Problem|Part|Room|Space)$/i.test(target)) return ''
  if (/^Make$/i.test(action) && /\b(?:line|bridge|stand|ramp|path|arrow)\b/i.test(target)) return firstWords(`Build ${target}`)
  return firstWords(`${action} ${target}`)
}

function actionEventCardsForObject(object = '', state = '', storyContext = {}) {
  const objectText = normalized(object)
  const themeText = themeTextForStoryContext(storyContext)
  const stateText = normalized(state)
  const cards = []
  if (/\b(?:light|lamp|lantern|star|moon|sun|battery|signal|switch|button)\b/.test(objectText) || /\b(?:dim|dark)\b/.test(state)) {
    cards.push('Lights Glow', 'Glow Starts', 'Shine Light', 'Light Clicks')
  }
  if ((/\b(?:drum|bell|whistle|horn|speaker|song|music|guitar)\b/.test(objectText) && !/\b(?:broken|bent|torn|ripped|messy|spilled|dim|dark)\b/.test(stateText)) || /\bquiet\b/.test(stateText)) {
    cards.push('Music Starts', 'Happy Sound', 'Tap Beat', 'Clap Song')
  }
  if (/\b(?:gate|door|path|trail|bridge|road|way)\b/.test(objectText) || /\b(?:blocked|closed|locked)\b/.test(state)) {
    cards.push('Path Opens', 'Gate Opens', 'Clear Way', 'Build Bridge')
  }
  if (/\b(?:flag|banner|ribbon|kite)\b/.test(objectText)) cards.push('Flag Waves', 'Wave Flag', 'Paint Flag', 'Guide Flag')
  if (/\b(?:cart|wagon|train|car|boat|sled|rocket|ship|wheel)\b/.test(objectText) || /\bstuck\b/.test(state)) {
    cards.push('Cart Rolls', 'Ride Starts', 'Push Cart', 'Clear Bump')
  }
  if (/\b(?:sign|map|book|card|ticket|picture|painting)\b/.test(objectText)) {
    cards.push('Sign Shines', 'Picture Ready', 'Paint Sign', 'Sort Pictures')
  }
  if (/\b(?:table|basket|bowl|snack|cake|pizza|treat|gift|egg)\b/.test(objectText)) {
    cards.push('Treat Ready', 'Share Treat', 'Clean Table', 'Fill Basket')
  }
  if (/\b(?:robot|gadget|machine|screen|controller)\b/.test(objectText) || (isTechStoryContext(storyContext) && /\b(?:button|switch|panel)\b/.test(objectText))) {
    cards.push('Robot Beeps', 'Gadget Works', 'Screen Glows', 'Code Dances')
  } else if (/\b(?:button|switch|panel)\b/.test(objectText)) {
    cards.push('Light Clicks', 'Glow Starts', 'Switch Taps', 'Lights Glow')
  }
  if (/\b(?:friend|group|team|kids|people|animal|pet)\b/.test(objectText)) cards.push('Friends Cheer', 'Team Safe', 'Guide Friends', 'Help Team')
  if (/\b(?:rain|cloud|storm|weather|snow|sun|rainbow|sky)\b/.test(themeText)) cards.push('Clouds Glow', 'Rain Dance', 'Rainbow Shows')
  return [...new Set(cards.map((card) => firstWords(card)).filter(Boolean))]
}

function attemptEventCardsForObject(object = '', state = '', storyContext = {}) {
  const objectText = normalized(object)
  const stateText = normalized(state)
  const cards = []
  if ((/\b(?:drum|bell|whistle|horn|speaker|song|sound|music|guitar|radio|microphone|mic)\b/.test(objectText) && /\bquiet\b/.test(stateText)) || /\bquiet\b/.test(stateText)) {
    cards.push('Tap Speaker', 'Clap Song', 'Wave Hand', 'Build Stand', 'Paint Dot', 'Turn Knob', 'Press Button')
  }
  if (/\b(?:robot|gadget|machine|screen|controller|control|console|joystick|panel|button|switch|battery|engine)\b/.test(objectText)) {
    cards.push('Tap Button', 'Turn Switch', 'Press Button', 'Light Screen', 'Build Stand', 'Paint Dot', 'Wave Flag', 'Sort Code')
  }
  if (/\b(?:map|book|paper|card|ticket|recipe|plan|chart|note|journal|pass|sign|picture|painting)\b/.test(objectText)) {
    const noun = objectCardNoun(object)
    const head = noun.split(/\s+/).filter(Boolean).slice(-1)[0] || noun || 'Page'
    cards.push(
      `Paint ${head}`,
      `Sort ${head}`,
      `Tap ${head}`,
      `Wave ${head}`,
      `Build ${head}`,
      `Clean ${head}`,
      `Read ${head}`,
      `Trace ${head}`,
      `Match ${head}`,
      `Line ${head}`,
      `Open ${head}`,
      `Point ${head}`,
      `Mark ${head}`,
      `Draw ${head}`,
      `Count ${head}`,
    )
  }
  if (/\b(?:cart|wagon|train|car|boat|sled|rocket|ship|wheel|bike|bus)\b/.test(objectText) || /\bstuck\b/.test(stateText)) {
    cards.push('Push Cart', 'Roll Wheel', 'Wave Flag', 'Build Ramp', 'Clear Bump', 'Tap Bell')
  }
  if (/\b(?:table|basket|bowl|snack|cake|pizza|treat|gift|egg|cup|bucket|box|bag)\b/.test(objectText)
    && !/\b(?:fallen|wobbly|loose|dim|dark|blocked|stuck)\b/.test(stateText)) {
    cards.push('Clean Table', 'Fill Basket', 'Share Treat', 'Build Stack', 'Paint Dot', 'Tap Bowl')
  } else if (/\b(?:messy|spilled|dirty|wet|smudged)\b/.test(stateText)) {
    cards.push('Soft Sweep', 'Clean Spot', 'Tidy Place', 'Carry Towel', 'Paint Dot', 'Build Stand')
  }
  if ((/\b(?:gate|door)\b/.test(objectText) && /\b(?:closed|locked|guarded)\b/.test(stateText)) || /\b(?:closed|locked|guarded)\b/.test(stateText)) {
    cards.push('Tap Button', 'Turn Handle', 'Tiny Knock', 'Pull Door', 'Slide Latch', 'Open Door')
  } else if (/\b(?:path|trail|road|street|way)\b/.test(objectText) || /\bblocked\b/.test(stateText)) {
    cards.push('Roll Cone', 'Wave Flag', 'Tap Sign', 'Build Bridge', 'Paint Arrow', 'Soft Sweep')
  }
  if (/\b(?:light|lamp|lantern|star|moon|sun|signal)\b/.test(objectText) || /\b(?:dim|dark)\b/.test(stateText)) {
    cards.push('Shine Light', 'Tap Button', 'Wave Glow', 'Paint Star', 'Build Stand', 'Turn Lamp')
  }
  return [...new Set(cards.map((card) => firstWords(card)).filter(Boolean))]
}

function resultVarietyEventCardsForObject(object = '', state = '') {
  const objectText = normalized(object)
  const stateText = normalized(state)
  const noun = objectCardNoun(object)
  const head = noun.split(/\s+/).filter(Boolean).slice(-1)[0] || noun || 'Thing'
  const card = (value) => firstWords(value)
  if (isLivingGroupObjectLabel(object)) {
    return [
      card(`${noun} Safe`),
      card(`Guide ${head}`),
      card(`Wave ${head}`),
      card(`Clap ${head}`),
      card(`Help ${head}`),
      card(`Hug ${head}`),
      card(`${noun} Ready`),
      card(`${noun} Cheers`),
    ]
  }
  if (/\b(?:flag|banner|ribbon|kite)\b/.test(objectText)) {
    return [
      resultVerbCard(noun, 'Waves', 'Wave'),
      card(`Wave ${head}`),
      card(`Paint ${head}`),
      card(`Guide ${head}`),
      card(`Build ${head}`),
      card(`Tap ${head}`),
      card(`Clear ${head}`),
      card(`Clap ${head}`),
    ]
  }
  if (/\b(?:light|lamp|lantern|star|moon|sun|battery|signal|switch|button|phone|cloud|rainbow)\b/.test(objectText) || /\b(?:dim|dark)\b/.test(stateText)) {
    return [
      resultVerbCard(noun, 'Glows', 'Glow'),
      card(`Tap ${head}`),
      card(`Paint ${head}`),
      card(`Build ${head}`),
      card(`Wave ${head}`),
      card(`Guide ${head}`),
      card(`Clean ${head}`),
      card(`Clap ${head}`),
    ]
  }
  if (/\b(?:ball|balloon|tire|wheel)\b/.test(objectText) || /\b(?:flat|empty|gone)\b/.test(stateText)) {
    return [
      card(`${noun} Bouncy`),
      card(`Pump ${head}`),
      card(`Roll ${head}`),
      card(`Catch ${head}`),
      card(`Paint ${head}`),
      card(`Tap ${head}`),
      card(`Guide ${head}`),
      card(`Hold ${head}`),
    ]
  }
  if (/\b(?:tool|wrench|hammer|gadget|machine|screen|controller|control|console|joystick|panel|engine|battery|switch|button|plan|map|book|paper|card|ticket|recipe|chart|note|journal)\b/.test(objectText) || /\b(?:broken|torn|ripped|bent|unfinished|confusing)\b/.test(stateText)) {
    return [
      card(`${noun} Works`),
      card(`Build ${head}`),
      card(`Paint ${head}`),
      card(`Sort ${head}`),
      card(`Tap ${head}`),
      card(`Guide ${head}`),
      card(`Clean ${head}`),
      card(`Wave ${head}`),
    ]
  }
  if (/\b(?:drum|bell|whistle|horn|speaker|song|sound|music|guitar|radio|microphone|mic)\b/.test(objectText) || /\bquiet\b/.test(stateText)) {
    return [
      resultVerbCard(noun, 'Sounds', 'Sound'),
      card(`Wave ${head}`),
      card(`Build ${head}`),
      card(`Paint ${head}`),
      card(`Guide ${head}`),
      card(`Tap ${head}`),
      card(`Ring ${head}`),
      card(`Clap ${head}`),
    ]
  }
  if (/\b(?:gate|door|path|trail|bridge|road|street|way|track)\b/.test(objectText) || /\b(?:stuck|blocked|closed|locked)\b/.test(stateText)) {
    return [
      resultVerbCard(noun, 'Opens', 'Open'),
      card(`Build ${head}`),
      card(`Paint ${head}`),
      card(`Guide ${head}`),
      card(`Light ${head}`),
      card(`Tap ${head}`),
      card(`Clear ${head}`),
      card(`Wave ${head}`),
    ]
  }
  if (/\b(?:cart|wagon|train|car|boat|sled|rocket|ship|wheel|bike|bus)\b/.test(objectText)) {
    return [
      resultVerbCard(noun, 'Rolls', 'Roll'),
      card(`Build ${head}`),
      card(`Paint ${head}`),
      card(`Wave ${head}`),
      card(`Light ${head}`),
      card(`Tap ${head}`),
      card(`Guide ${head}`),
      card(`Clear ${head}`),
    ]
  }
  if (/\b(?:fallen|wobbly|loose)\b/.test(stateText)) {
    return [
      resultVerbCard(noun, 'Stands', 'Stand'),
      card(`Build ${head}`),
      card(`Hold ${head}`),
      card(`Paint ${head}`),
      card(`Guide ${head}`),
      card(`Tap ${head}`),
      card(`Light ${head}`),
      card(`Clear ${head}`),
    ]
  }
  return []
}

function eventCardLabelsForObject(object = '', state = '', storyContext = {}) {
  const goalCard = goalCardLabel(storyContext)
  const cards = []
  if (goalCard) cards.push(goalCard)
  cards.push(...actionEventCardsForObject(object, state, storyContext))
  if (/\b(?:clean|messy|spilled|smudged)\b/.test(state)) cards.push('Spot Clean', 'Clean Start')
  if (/\b(?:stuck|blocked|closed|locked)\b/.test(state)) cards.push('Way Opens', 'Room Opens')
  if (/\b(?:broken|torn|ripped|unfinished|confusing)\b/.test(state)) cards.push('Fix Works', 'Plan Works')
  if (/\b(?:dim|dark)\b/.test(state)) cards.push('Lights Glow', 'Glow Starts')
  if (/\bquiet\b/.test(state)) cards.push('Music Starts', 'Sound Wakes')
  return [...new Set(cards.map((card) => firstWords(card)).filter(Boolean))]
}

function resultCardLabel(label = '', option = {}, storyContext = {}, beat = '') {
  const compactLabel = stripStoryBoilerplateForCard(label)
  const text = normalized(compactLabel || label)
  const rawObject = objectLabelFromChoice(option, compactLabel || label)
  const object = objectCardNoun(rawObject)
  const livingGroup = isLivingGroupObjectLabel(rawObject)
  if (livingGroup) {
    const labelObject = object === 'group' ? 'Kids' : object
    if (/\bcross|crossed|walk|safe\b/.test(text)) return firstWords(`${labelObject} Safe`)
      return firstWords(`${labelObject} Ready`)
  }
  const state = stateForChoice(option, storyContext)
  const goalCard = goalCardLabel(storyContext)
  const eventCards = eventCardLabelsForObject(object, state, storyContext)
  const variedResultCards = resultVarietyEventCardsForObject(object, state)
  if (beat === 'solution' && goalCard && /\b(?:could|so student could|now student could|made it possible|ready because|helped)\b/.test(text)) {
    return firstWords(`${object} ${resultWordForState(state)}`)
  }
  const storyAction = actionCardLabel(compactLabel || label, { ...option, beat: 'attempt', role: 'attempt' }, storyContext)
  if (/\bStudent\s+(?:fixed|moved|used|brought|gave|put|opened|lit|cleaned|filled|set|freed|steadied|painted|built|matched|sorted|tapped|waved|rolled|pulled|pushed|lifted|patched|smoothed|finished|made)\b/i.test(compactLabel || label)
    && storyAction
    && normalized(storyAction) !== normalized(object)) {
    return storyAction
  }
  if (variedResultCards.length) return variedResultCards[0]
  if (eventCards.length) return eventCards[0]
  const stateResult = STATE_RESULT_CARD[state]
  if (stateResult) return firstWords(`${object} ${stateResult}`)
  if (/\bcould\s+protect\b/.test(text)) return 'Castle Safe'
  if (/\beveryone\s+was\s+ready\b/.test(text)) return firstWords(`${object} Ready`)
  if (/\bcould\b/.test(text)) return firstWords(`${object} Ready`)
  if (/\bcould\s+(?:start|reach|pick|make|share|learn|tap|read|light|open|finish)\b/.test(text)) return firstWords(`${object} Ready`)
  if (/\b(?:made|finished|checked|used|brought)\b/.test(text)) return firstWords(`${object} Ready`)
  if (/\bshine|bright|glow|lit\b/.test(text)) return firstWords(`${object} Shines`)
  if (/\bready|start|begins|work|worked\b/.test(text)) return firstWords(`${object} Ready`)
  if (/\bfix|fixed|repair|repaired|work|worked\b/.test(text)) return firstWords(`${object} Works`)
  if (/\bmove|moved|free|freed|slide|roll\b/.test(text)) return firstWords(`${object} Moves`)
  if (/\bbounce|bounced\b/.test(text)) return firstWords(`${object} Bounces`)
  if (/\bstood|stand|standing\b/.test(text)) return firstWords(`${object} Stands`)
  if (/\bclean|neat|tidy\b/.test(text)) return firstWords(`${object} Clean`)
  if (/\bsound|song|music|play|loud\b/.test(text)) return firstWords(`${object} Sounds`)
  if (/\bopen|clear\b/.test(text)) return firstWords(`${object} Opens`)
  if (/\bcheer|celebrat|happy|smile\b/.test(text)) return firstWords(`${object} Cheer`)
  return firstWords(`${object} Ready`)
}

function isActionStyleResultCard(candidate = '', beat = '') {
  if (!['climaxAction', 'solution'].includes(beat)) return false
  return /^(?:tap|press|touch|turn|paint|build|wave|guide|clean|clap|sort|pull|push|roll|hold|catch|pump|ring|light|clear|fix|move|lift|open|knock|carry|stack|plant|stir|hug|shine|bounce|free|steady|finish)\b/i.test(clean(candidate))
}

function compactChoiceLabel(label = '', beat = '', option = {}, storyContext = {}) {
  const repaired = repairStoryLabel(label, beat, option, storyContext)
  const exact = EXACT_CARD_REPLACEMENTS.get(normalized(repaired)) || EXACT_CARD_REPLACEMENTS.get(normalized(label))
  if (exact) return exact
  if (beat === 'theme' && option.id && THEME_RENAMES[option.id]) return THEME_RENAMES[option.id]
  if (beat === 'problem') return problemCardLabel(option, repaired)
  if (beat === 'attempt' || beat === 'goal') return actionCardLabel(repaired, option, storyContext)
  if (beat === 'climaxAction' || beat === 'solution') {
    const resultLabel = resultCardLabel(repaired, option, storyContext, beat)
    if (!isActionStyleResultCard(resultLabel, beat)) return resultLabel
    const object = objectCardNoun(objectLabelFromChoice(option, repaired))
    return firstWords(`${object} ${resultWordForState(stateForChoice(option, storyContext))}`)
  }
  if (beat === 'helper' || beat === 'hero') return firstWords(titleCase(repaired))
  if (beat === 'setting') return firstWords(titleCase(repaired))
  if (beat === 'endingFeeling') return firstWords(titleCase(repaired), 2)
  return firstWords(titleCase(repaired))
}

function uniqueCardLabel(label = '', used = new Set(), storyLabel = '', beat = '', option = {}, storyContext = {}) {
  const baseCard = firstWords(label)
  const rawObject = objectLabelFromChoice(option, storyLabel || label)
  const baseIsBareObject = ['attempt', 'climaxAction', 'solution'].includes(beat)
    && normalized(baseCard).replace(/^the\s+/, '') === normalized(rawObject)
  if (!used.has(normalized(baseCard)) && !baseIsBareObject) return baseCard
  const object = objectCardNoun(rawObject)
  const state = normalized(option.problemState || option.storyPlanPatch?.problem?.state || option.state || '')
  const statePrefix = PROBLEM_STATE_CARD[state] || ''
  const stateAction = STATE_ACTION_CARD[state] || ''
  const objectHead = object.split(/\s+/).filter(Boolean).slice(-1)[0] || object
  const isStuckLantern = state === 'stuck' && /\blantern\b/i.test(object)
  const storyTail = titleCase(storyLabel).split(/\s+/).filter(Boolean).slice(-2).join(' ')
  const nounOptions = ['attempt', 'climaxAction', 'solution'].includes(beat)
    ? [object].filter(Boolean)
    : [...new Set([object, storyTail, objectCardNoun(storyTail)].filter(Boolean))]
  const actions = ['Tap', 'Pull', 'Move', 'Fix', 'Build', 'Paint', 'Roll', 'Wave', 'Sing', 'Clap', 'Sort', 'Carry', 'Open', 'Clean', 'Shine', 'Bounce', 'Plant', 'Stir', 'Hug', 'Stack', 'Guide', 'Free', 'Steady', 'Pump', 'Clear', 'Finish']
  const results = [...new Set([...(STATE_RESULT_VARIANTS[state] || []), ...COMMON_RESULT_VARIANTS])]
  const eventAlternatives = eventCardLabelsForObject(object, state, storyContext)
  const isBareObjectCard = (candidate = '') => {
    if (!['attempt', 'climaxAction', 'solution'].includes(beat)) return false
    const normalizedObject = normalized(object)
    const normalizedRawObject = normalized(rawObject)
    const normalizedCandidate = normalized(candidate).replace(/^the\s+/, '')
    return Boolean(normalizedCandidate && (normalizedCandidate === normalizedObject || normalizedCandidate === normalizedRawObject))
  }
  const isSentenceFragmentCard = (candidate = '') => ['attempt', 'climaxAction', 'solution'].includes(beat) && /^(?:could|everyone|the)\b/i.test(clean(candidate))
  const problemAlternatives = beat === 'problem'
    ? [
      isStuckLantern && 'Lantern Jam',
      isStuckLantern && 'Lantern Wiggle',
      !isStuckLantern && statePrefix && `${statePrefix} ${object}`,
      statePrefix && `${object} ${statePrefix}`,
      !isStuckLantern && statePrefix && objectHead && `${statePrefix} ${objectHead}`,
      statePrefix && objectHead && `${objectHead} ${statePrefix}`,
      state === 'stuck' && objectHead && `${objectHead} Jam`,
      state === 'blocked' && objectHead && `${objectHead} Blocked`,
    ].filter(Boolean)
    : []
  const actionAlternative = actionCardLabel(storyLabel, option, storyContext)
  const resultAlternatives = [
    resultCardLabel(storyLabel, option, storyContext, beat),
    ...resultVarietyEventCardsForObject(object, state),
    ...eventAlternatives,
    ...nounOptions.flatMap((noun) => results.slice(0, 8).map((result) => `${noun} ${result}`)),
    actionCardLabel(storyLabel, { ...option, beat: 'attempt', role: 'attempt' }, storyContext),
    ...(STATE_ACTION_VARIANTS[state]
      ? STATE_ACTION_VARIANTS[state].flatMap((action) => nounOptions.map((noun) => `${action} ${noun}`))
      : []),
  ]
  const actionAlternatives = [
    stateAction && `${stateAction} ${object}`,
    actionAlternative,
    ...(beat === 'attempt' ? attemptEventCardsForObject(object, state, storyContext) : []),
    ...(beat === 'attempt' && STATE_ACTION_VARIANTS[state]
      ? STATE_ACTION_VARIANTS[state].flatMap((action) => nounOptions.map((noun) => `${action} ${noun}`))
      : actions.flatMap((action) => nounOptions.map((noun) => `${action} ${noun}`))),
  ].filter(Boolean)
  const alternatives = [
    ...problemAlternatives,
    ...(beat === 'attempt' ? actionAlternatives : []),
    ...(beat === 'solution' || beat === 'climaxAction' ? resultAlternatives : []),
    ...(!['attempt', 'solution', 'climaxAction'].includes(beat) ? actionAlternatives : []),
  ].filter((candidate) => (
    candidate
    && !/\bnext\b/i.test(candidate)
    && !isActionStyleResultCard(candidate, beat)
    && !(['climaxAction', 'solution'].includes(beat) && goalEventCards(storyContext).some((goalCard) => normalized(goalCard) === normalized(candidate)))
    && actionFitsCardObject(candidate, object, state)
  ))
  const card = alternatives
    .map((candidate) => firstWords(candidate))
    .find((candidate) => candidate && !isBareObjectCard(candidate) && !isSentenceFragmentCard(candidate) && !used.has(normalized(candidate)))
  if (card) return card
  if (beat === 'solution' || beat === 'climaxAction') {
    const eventFallbacks = [
      ...resultVarietyEventCardsForObject(object, state),
      ...nounOptions.flatMap((noun) => results.slice(0, 8).map((result) => `${noun} ${result}`)),
      ...eventAlternatives,
    ]
    const eventCard = eventFallbacks
      .map((candidate) => firstWords(candidate))
      .find((candidate) => (
        candidate
        && !isBareObjectCard(candidate)
        && !isActionStyleResultCard(candidate, beat)
        && !goalEventCards(storyContext).some((goalCard) => normalized(goalCard) === normalized(candidate))
        && !used.has(normalized(candidate))
      ))
    if (eventCard) return eventCard
    return firstWords(`${object} ${results[used.size % results.length] || 'Ready'}`)
  }
  return firstWords(`${actions[used.size % actions.length]} ${object}`)
}

function resultWordForState(state = '') {
  if (/\b(?:dim|dark)\b/.test(state)) return 'bright'
  if (/\b(?:quiet)\b/.test(state)) return 'ready'
  if (/\b(?:stuck|floating|fly|hidden|missing|lost)\b/.test(state)) return 'free'
  if (/\b(?:blocked|blocking|closed|locked|guarded)\b/.test(state)) return 'open'
  if (/\b(?:messy|spilled|smudged)\b/.test(state)) return 'clean'
  if (/\b(?:fallen|wobbly|loose)\b/.test(state)) return 'steady'
  if (/\b(?:flat|empty|gone)\b/.test(state)) return 'full'
  if (/\b(?:torn|ripped|broken|bent|unfinished|confusing)\b/.test(state)) return 'ready'
  return 'ready'
}

function choiceObjectCore(choice = {}) {
  const label = normalized(choice.label || choice.cardLabel || '')
  const parts = label.split(/\s+/).filter(Boolean)
  const stop = new Set(['tap', 'press', 'touch', 'turn', 'paint', 'build', 'wave', 'guide', 'clean', 'clap', 'sort', 'pull', 'push', 'roll', 'hold', 'catch', 'pump', 'ring', 'light', 'clear', 'fix', 'move', 'lift', 'open', 'knock', 'carry', 'stack', 'plant', 'stir', 'hug', 'shine', 'bounce', 'free', 'steady', 'finish', 'glows', 'glow', 'starts', 'ready', 'safe', 'opens', 'bright', 'strong', 'stands', 'standing', 'works', 'sounds', 'bouncy', 'full', 'sorted', 'finished', 'cheer', 'cheers', 'neat', 'dry', 'tidy', 'fresh'])
  const content = parts.filter((part) => !stop.has(part))
  const head = content[content.length - 1] || parts[parts.length - 1] || ''
  return head.replace(/s$/, '')
}

const RESULT_SURFACE_WORDS = new Set([
  'ready', 'fixed', 'works', 'work', 'working', 'strong', 'steady', 'balanced', 'safe', 'open', 'opens',
  'clear', 'bright', 'glows', 'glow', 'shines', 'lit', 'clean', 'neat', 'full', 'filled', 'bouncy',
  'free', 'sorted', 'finished', 'stands', 'standing', 'tall', 'loud', 'sounds',
  'cheer', 'waves', 'wave', 'moving', 'moved', 'patched', 'smooth', 'shiny', 'sparkly', 'wide', 'glowing', 'round',
  'dry', 'tidy', 'fresh', 'washed', 'wiped', 'whole', 'tight', 'set', 'matched', 'lined', 'stacked',
  'counted', 'pointed', 'simple', 'built', 'done', 'painted', 'drawn', 'complete', 'easy', 'warm',
  'on', 'light', 'playing', 'ringing', 'humming', 'happy', 'pumped', 'up', 'plump', 'held', 'still',
  'firm', 'caught', 'close', 'guided', 'low', 'back', 'near', 'calm', 'shown', 'seen', 'here',
  'unlocked', 'pulled', 'turned',
])

function surfaceResultCore(label = '') {
  const parts = normalized(label).split(/\s+/).filter(Boolean)
  if (parts.length < 2) return ''
  const last = parts[parts.length - 1]
  if (!RESULT_SURFACE_WORDS.has(last)) return ''
  return parts.slice(0, -1).join(' ')
}

function surfaceCardFamily(label = '') {
  const text = normalized(label)
  const first = text.split(/\s+/)[0] || ''
  if (/^(?:sing|song|hum|clap|ring|beat|music|sound|listen|play|wake|bell|whistle)$/.test(first)) return 'sound'
  if (/^(?:move|guide|lead|roll|pull|push|slide|lift|wave|catch|bounce|ride|dance|shake)$/.test(first)) return 'movement'
  if (/^(?:build|stack|make|place|set|stand)$/.test(first)) return 'build'
  if (/^(?:paint|draw|color|mark|trace)$/.test(first)) return 'art'
  if (/^(?:hug|help|care|comfort|share|feed|water|plant)$/.test(first)) return 'care'
  if (/^(?:shine|light|bright|glow)$/.test(first)) return 'light'
  if (/^(?:sort|match|count|line|read|code)$/.test(first)) return 'sorting'
  if (/^(?:clean|wipe|wash|sweep|tidy|smooth|patch|tape)$/.test(first)) return 'clean'
  if (/^(?:fix|repair|works|test|try|tap|press|turn|hold|use)$/.test(first)) return 'touch-repair'
  if (/^(?:open|clear|free)$/.test(first)) return 'open'
  if (/^(?:fill|pour|scoop|pump)$/.test(first)) return 'fill'
  if (/\b(?:sing|song|hum|clap|ring|beat|music|sound|listen|drum|bell|whistle)\b/.test(text)) return 'sound'
  if (/\b(?:move|guide|lead|roll|pull|push|slide|lift|wave|catch|bounce|ride|cart|wagon|dance)\b/.test(text)) return 'movement'
  if (/\b(?:build|stack|make|place|set|stand|bridge|tower)\b/.test(text)) return 'build'
  if (/\b(?:paint|draw|color|mark|trace|picture|sign)\b/.test(text)) return 'art'
  if (/\b(?:hug|help|care|comfort|share|feed|water|plant|treat|team|friends)\b/.test(text)) return 'care'
  if (/\b(?:shine|light|bright|glow|lamp|lantern|click|cloud|rainbow)\b/.test(text)) return 'light'
  if (/\b(?:sort|match|count|line|read|code)\b/.test(text)) return 'sorting'
  if (/\b(?:clean|wipe|wash|sweep|tidy|smooth|patch|tape)\b/.test(text)) return 'clean'
  if (/\b(?:fix|repair|works|gadget|robot|screen|machine|tap|press|turn|hold)\b/.test(text)) return 'touch-repair'
  if (/\b(?:open|clear|free|way|path|gate|door)\b/.test(text)) return 'open'
  if (/\b(?:fill|pour|scoop|pump)\b/.test(text)) return 'fill'
  return first || 'other'
}

function beVerbForLabel(label = '') {
  return /\b(?:friends|kids|children|people|eggs|gifts|lights|stars|clues|notes|animals|pets|skates)\b/i.test(label)
    || /\w+s$/i.test(stripArticle(label))
    ? 'were'
    : 'was'
}

function goalActionText(storyContext = {}) {
  const goal = storyContext.goal || storyContext.selectedGoal || {}
  return stripArticle(goal.storyLabel || goal.fullLabel || goal.actionLabel || goal.label || '').replace(/\.$/, '').trim()
}

function goalEventCards(storyContext = {}) {
  const goal = normalized(goalActionText(storyContext))
  if (/\b(?:song|music|band|dance|show|stage)\b/.test(goal)) return ['Music Starts', 'Show Starts', 'Happy Clap']
  if (/\b(?:game|team|score|race|ball|practice)\b/.test(goal)) return ['Game Starts', 'Team Cheers', 'Big Point']
  if (/\b(?:trip|ride|train|rocket|moon|sail|boat|flight|travel|route)\b/.test(goal)) return ['Trip Starts', 'Ride Starts', 'Happy Wave']
  if (/\b(?:snack|treat|cake|pizza|food|recipe|picnic|candy)\b/.test(goal)) return ['Treats Ready', 'Snack Time', 'Happy Share']
  if (/\bparade\b/.test(goal)) return ['Parade Starts', 'Happy March', 'Flags Wave']
  if (/\b(?:garden|flower|plant|seed|tree)\b/.test(goal)) return ['Garden Grows', 'Flowers Wake', 'Happy Leaves']
  if (/\b(?:story|book|read|library)\b/.test(goal)) return ['Story Opens', 'Pages Turn', 'Happy Reading']
  if (/\b(?:safe|rescue|help|care)\b/.test(goal)) return ['Friends Safe', 'Helper Cheers', 'Safe Smile']
  return ['Fun Starts', 'Happy Cheer', 'Big Smile']
}

function actionPhraseForCard(cardLabel = '', objectLabel = '', state = '', tense = 'base') {
  const [action = ''] = normalized(cardLabel).split(/\s+/)
  const object = stripArticle(objectLabel).toLowerCase() || 'story part'
  const glowWord = /\b(?:dim|dark)\b/.test(state)
    ? 'glow'
    : /\b(?:broken|torn|ripped|bent)\b/.test(state)
      ? 'repair'
      : /\b(?:messy|spilled|smudged)\b/.test(state)
        ? 'neat'
        : 'wiggle'
  const phrases = {
    shine: ['shine the', 'lit the'],
    light: ['shine the', 'lit the'],
    glow: ['shine the', 'lit the'],
    brighten: ['shine the', 'lit the'],
    turn: ['turn the', 'turned the'],
    tap: ['tap the', 'tapped the'],
    press: ['press the', 'pressed the'],
    test: ['test the', 'tested the'],
    tighten: ['tighten the', 'tightened the'],
    hold: ['hold the', 'held the'],
    clean: ['wipe the', 'wiped the'],
    wipe: ['wipe the', 'wiped the'],
    wash: ['wash the', 'washed the'],
    sweep: ['sweep by the', 'swept by the'],
    tidy: ['tidy the', 'tidied the'],
    pick: ['pick up the', 'picked up the'],
    set: ['set the', 'set the'],
    place: ['place the', 'placed the'],
    carry: ['carry a towel to the', 'carried a towel to the'],
    paint: [`paint a ${glowWord} mark by the`, `painted a ${glowWord} mark by the`],
    sing: [`sing a ${glowWord} song to the`, `sang a ${glowWord} song to the`],
    clap: ['clap near the', 'clapped near the'],
    shake: ['shake the', 'shook the'],
    wake: ['wake the', 'woke the'],
    play: ['play the', 'played the'],
    ring: ['ring the', 'rang the'],
    listen: ['listen to the', 'listened to the'],
    wave: [/\b(?:dim|dark)\b/.test(state) ? 'wave light near the' : 'wave near the', /\b(?:dim|dark)\b/.test(state) ? 'waved light near the' : 'waved near the'],
    point: ['point to the', 'pointed to the'],
    pull: ['pull the', 'pulled the'],
    push: ['push the', 'pushed the'],
    slide: ['slide the', 'slid the'],
    knock: ['knock on the', 'knocked on the'],
    move: ['move the', 'moved the'],
    guide: ['guide the', 'guided the'],
    lift: ['lift the', 'lifted the'],
    roll: ['roll a helper cart to the', 'rolled a helper cart to the'],
    build: ['build a helper stand for the', 'built a helper stand for the'],
    clear: ['clear space by the', 'cleared space by the'],
    open: ['open the', 'opened the'],
    free: ['free the', 'freed the'],
    steady: ['steady the', 'steadied the'],
    fix: ['fix the', 'fixed the'],
    patch: ['patch the', 'patched the'],
    smooth: ['smooth the', 'smoothed the'],
    sort: ['sort the', 'sorted the'],
    fill: ['fill the', 'filled the'],
    pump: ['pump the', 'pumped the'],
    share: ['share the', 'shared the'],
  }
  const phrase = phrases[action]
  if (!phrase) return ''
  return `${phrase[tense === 'past' ? 1 : 0]} ${object}`.replace(/\s+/g, ' ').trim()
}

function fixPluralAgreementText(text = '') {
  return clean(text)
    .replace(/\b(the\s+)?(eggs|gifts|stars|clues|notes|answers|animals|friends|children|people|skates)\s+was\b/gi, (_, article = '', noun = '') => `${article}${noun} were`)
}

function resultVerbCard(noun = '', singularVerb = '', pluralVerb = '') {
  const verb = beVerbForLabel(noun) === 'were' ? (pluralVerb || singularVerb.replace(/s$/i, '')) : singularVerb
  return firstWords(`${noun} ${verb}`)
}

function alignStoryLabelToCard(cardLabel = '', beat = '', choice = {}, storyContext = {}) {
  if (!['attempt', 'climaxAction', 'solution'].includes(beat)) return choice.storyLabel
  const state = stateForChoice(choice, storyContext)
  const object = objectLabelFromChoice(choice, choice.storyLabel || cardLabel)
  const baseAction = actionPhraseForCard(cardLabel, object, state, 'base')
  if (!baseAction) {
    const existing = choice.storyLabel || choice.fullLabel || choice.text || ''
    const objectText = stripArticle(object).toLowerCase()
    if (['climaxAction', 'solution'].includes(beat)
      && objectText
      && !normalized(existing).includes(normalized(objectText))) {
      const result = resultWordForState(state)
      const verb = beVerbForLabel(object)
      if (beat === 'climaxAction') return fixPluralAgreementText(`At last, the ${objectText} ${verb} ${result}.`)
      const goalText = goalActionText(storyContext)
      return fixPluralAgreementText(`The ${objectText} stayed ${result} so Student could ${goalText || 'finish the fun'}.`)
    }
    return choice.storyLabel
  }
  if (beat === 'attempt') return baseAction
  const pastAction = actionPhraseForCard(cardLabel, object, state, 'past')
  const result = resultWordForState(state)
  const verb = beVerbForLabel(object)
  if (beat === 'climaxAction') return fixPluralAgreementText(`At last, Student ${pastAction}, and the ${stripArticle(object).toLowerCase()} ${verb} ${result}.`)
  const goalText = goalActionText(storyContext)
  return fixPluralAgreementText(`Because Student ${pastAction}, the ${stripArticle(object).toLowerCase()} ${verb} ${result}. Now Student could ${goalText || 'finish the story'}.`)
}

function choiceActionFamily(choice = {}, beat = '') {
  const label = clean(choice.label || choice.cardLabel || '')
  const story = clean(choice.storyLabel || choice.fullLabel || choice.actionLabel || '')
  const text = normalized([label, story].join(' '))
  const first = normalized(label).split(/\s+/)[0] || ''
  if (beat === 'attempt' || beat === 'goal') {
    if (/^(?:sing|song|hum|clap|ring|beat|music|sound|listen|play|wake|bell|whistle)$/.test(first)) return 'sound'
    if (/^(?:move|guide|lead|roll|pull|push|slide|lift|wave|catch|bounce|ride|dance|shake)$/.test(first)) return 'movement'
    if (/^(?:build|stack|make|place|set|stand)$/.test(first)) return 'build'
    if (/^(?:paint|draw|color|mark|trace)$/.test(first)) return 'art'
    if (/^(?:hug|help|care|comfort|share|feed|water|plant)$/.test(first)) return 'care'
    if (/^(?:shine|light|bright|glow)$/.test(first)) return 'light'
    if (/^(?:sort|match|count|line|read|code)$/.test(first)) return 'sorting'
    if (/^(?:clean|wipe|wash|sweep|tidy|smooth|patch|tape)$/.test(first)) return 'clean'
    if (/^(?:fix|repair|works|test|try|tap|press|turn|hold|use)$/.test(first)) return 'touch-repair'
    if (/^(?:open|clear|free)$/.test(first)) return 'open'
    if (/^(?:fill|pour|scoop|pump)$/.test(first)) return 'fill'
    if (/\b(?:sing|hum|clap|ring|play|sound|listen)\b/.test(text)) return 'sound'
    if (/\b(?:move|guide|lead|roll|pull|push|slide|lift|wave|catch|bounce)\b/.test(text)) return 'movement'
    if (/\b(?:build|stack|make|place|set|stand)\b/.test(text)) return 'build'
    if (/\b(?:paint|draw|color|mark|trace)\b/.test(text)) return 'art'
    if (/\b(?:hug|help|care|comfort|share|feed|water|plant)\b/.test(text)) return 'care'
    if (/\b(?:shine|light|bright|glow|lamp|lantern)\b/.test(text)) return 'light'
    if (/\b(?:sort|match|count|line|read)\b/.test(text)) return 'sorting'
    if (/\b(?:clean|wipe|wash|sweep|tidy|smooth|patch|tape|fix)\b/.test(text)) return 'repair'
    if (/\b(?:open|clear|free)\b/.test(text)) return 'open'
  }
  if (beat === 'climaxAction' || beat === 'solution') {
    if (/^(?:sing|song|hum|clap|ring|beat|music|sound|listen|play|wake|bell|whistle)$/.test(first)) return 'sound'
    if (/^(?:move|guide|lead|roll|pull|push|slide|lift|wave|catch|bounce|ride|dance|shake)$/.test(first)) return 'movement'
    if (/^(?:build|stack|make|place|set|stand)$/.test(first)) return 'build'
    if (/^(?:paint|draw|color|mark|trace)$/.test(first)) return 'art'
    if (/^(?:hug|help|care|comfort|share|feed|water|plant)$/.test(first)) return 'care'
    if (/^(?:shine|light|bright|glow)$/.test(first)) return 'light'
    if (/^(?:sort|match|count|line|read|code)$/.test(first)) return 'sorting'
    if (/^(?:clean|wipe|wash|sweep|tidy|smooth|patch|tape)$/.test(first)) return 'clean'
    if (/^(?:fix|repair|works|test|try|tap|press|turn|hold|use)$/.test(first)) return 'touch-repair'
    if (/^(?:open|clear|free)$/.test(first)) return 'open'
    if (/^(?:fill|pour|scoop|pump)$/.test(first)) return 'fill'
    if (/\b(?:sing|song|hum|clap|ring|beat|music|sound|listen|drum|bell|whistle)\b/.test(text)) return 'sound'
    if (/\b(?:move|guide|lead|roll|pull|push|slide|lift|wave|catch|bounce|ride|cart|wagon|dance)\b/.test(text)) return 'movement'
    if (/\b(?:build|stack|make|place|set|stand|bridge|tower)\b/.test(text)) return 'build'
    if (/\b(?:paint|draw|color|mark|trace|picture|sign)\b/.test(text)) return 'art'
    if (/\b(?:hug|help|care|comfort|share|feed|water|plant|treat|team|friends)\b/.test(text)) return 'care'
    if (/\b(?:shine|light|bright|glow|lamp|lantern|click|cloud|rainbow)\b/.test(text)) return 'light'
    if (/\b(?:sort|match|count|line|read|code)\b/.test(text)) return 'sorting'
    if (/\b(?:clean|wipe|wash|sweep|tidy|smooth|patch|tape)\b/.test(text)) return 'clean'
    if (/\b(?:fix|repair|works|gadget|robot|screen|machine|tap|press|turn|hold)\b/.test(text)) return 'touch-repair'
    if (/\b(?:open|clear|free|way|path|gate|door)\b/.test(text)) return 'open'
    if (/\b(?:fill|pour|scoop|pump)\b/.test(text)) return 'fill'
  }
  return normalized(label).split(/\s+/)[0] || 'other'
}

function problemDiversityStateFamily(state = '') {
  const text = normalized(state)
  if (/\b(?:broken|bent)\b/.test(text)) return 'broken'
  if (/\b(?:torn|ripped)\b/.test(text)) return 'ripped'
  if (/\b(?:blocked|blocking)\b/.test(text)) return 'blocked'
  if (/\b(?:wobbly|loose)\b/.test(text)) return 'wobbly'
  if (/\b(?:messy|spilled|dirty|wet)\b/.test(text)) return 'messy'
  if (/\b(?:dim|dark|sleepy|out)\b/.test(text)) return 'dim'
  if (/\b(?:closed|locked|guarded)\b/.test(text)) return 'closed'
  if (/\b(?:floating|flying|wrong spot|hidden|missing|lost)\b/.test(text)) return 'wiggly'
  return text.split(/\s+/)[0] || ''
}

function problemDiversityKeys(choice = {}) {
  const rawState = choice.problemState
    || choice.storyPlanPatch?.problem?.state
    || choice.state
    || choice.authorityContext?.chain?.problemState
    || ''
  const stateFamily = problemDiversityStateFamily(rawState)
  const object = objectCardNoun(objectLabelFromChoice(choice, choice.storyLabel || choice.label || ''))
  const objectWords = normalized(object).split(/\s+/).filter(Boolean)
  const objectHead = objectWords[objectWords.length - 1] || objectWords.join(' ')
  const labelHead = normalized(choice.label || '').split(/\s+/)[0] || ''
  const family = stateFamily || labelHead || objectHead
  const signature = [family, objectHead || normalized(object)].filter(Boolean).join(':')
  return { family, signature }
}

function repairedChoiceIdentity(choice = {}) {
  if (choice.helperRoleLabel) {
    return normalized(choice.label || choice.helperRoleLabel || '')
  }
  return normalized(
    choice.id
      || choice.chainId
      || choice.sourceChainId
      || choice.storyPlanPatch?.problem?.chainId
      || choice.storyLabel
      || choice.fullLabel
      || choice.label
      || '',
  )
}

export function repairPreschoolChoice(choice = {}, beat = choice.beat || '', storyContext = {}) {
  if (!choice) return choice
  const problem = storyContext.problem || storyContext.selectedProblem || {}
  const needsProblemContext = ['problem', 'helper', 'attempt', 'climaxAction', 'solution'].includes(beat)
  const enrichedChoice = {
    ...choice,
    problemObjectLabel: needsProblemContext
      ? choice.problemObjectLabel
        || choice.storyPlanPatch?.problem?.objectLabel
        || choice.authorityContext?.chain?.problemObjectLabel
        || problem.problemObjectLabel
        || problem.storyPlanPatch?.problem?.objectLabel
        || problem.objectLabel
        || problem.authorityContext?.chain?.problemObjectLabel
      : choice.problemObjectLabel,
    problemState: needsProblemContext
      ? choice.problemState
        || choice.storyPlanPatch?.problem?.state
        || choice.authorityContext?.chain?.problemState
        || problem.problemState
        || problem.storyPlanPatch?.problem?.state
        || problem.state
        || problem.authorityContext?.chain?.problemState
      : choice.problemState,
  }
  const originalLabel = clean(enrichedChoice.label || enrichedChoice.text || enrichedChoice.name || '')
  const storyLabel = repairStoryLabel(enrichedChoice.storyLabel || enrichedChoice.fullLabel || enrichedChoice.actionLabel || enrichedChoice.problemSentence || originalLabel, beat, enrichedChoice, storyContext)
  const problemSentence = beat === 'problem' && enrichedChoice.problemSentence
    ? repairStoryLabel(enrichedChoice.problemSentence, 'problem', enrichedChoice, storyContext)
    : enrichedChoice.problemSentence
  const problemCardLabel = beat === 'problem'
    ? clean(enrichedChoice.problemLabel || enrichedChoice.authorityContext?.chain?.problemLabel || '')
    : ''
  const cardSource = problemCardLabel
    || (['problem', 'attempt', 'climaxAction', 'solution'].includes(beat)
      ? storyLabel
      : originalLabel || storyLabel)
  let cardLabel = compactChoiceLabel(cardSource, beat, enrichedChoice, storyContext)
  if (beat === 'attempt') {
    const object = objectCardNoun(enrichedChoice.problemObjectLabel || objectLabelFromChoice(enrichedChoice, storyLabel || cardLabel))
    const state = stateForChoice(enrichedChoice, storyContext)
    if (!actionFitsCardObject(cardLabel, object, state)) {
      cardLabel = safeAttemptCardLabel(enrichedChoice, storyContext) || firstWords(`${STATE_ACTION_CARD[state] || 'Tap'} ${object}`)
    }
  }
  return {
    ...enrichedChoice,
    originalLabel: enrichedChoice.originalLabel || originalLabel,
    problemSentence,
    storyLabel,
    fullLabel: storyLabel,
    cardLabel,
    label: cardLabel,
    text: enrichedChoice.text && enrichedChoice.text !== originalLabel ? enrichedChoice.text : storyLabel,
    preschoolRulePass: true,
  }
}

function priorActionCardLabels(storyContext = {}, beat = '') {
  const priorBeats = {
    climaxAction: ['attempt'],
    solution: ['attempt', 'climaxAction'],
  }[beat] || []
  return priorBeats
    .map((priorBeat) => storyContext[priorBeat]?.cardLabel || storyContext[priorBeat]?.label)
    .filter(Boolean)
}

function backfillResultSurfaceChoices(choices = [], beat = '', storyContext = {}) {
  if (!['climaxAction', 'solution'].includes(beat)) return choices
  const problem = storyContext.problem || storyContext.selectedProblem || {}
  const template = choices[0] || {}
  const object = objectCardNoun(objectLabelFromChoice(template, template.storyLabel || template.label || problem.problemObjectLabel || problem.objectLabel || 'story part'))
  const objectText = stripArticle(object).toLowerCase()
  const state = stateForChoice(template, storyContext)
  const result = resultWordForState(state)
  const goalText = goalActionText(storyContext)
  const setting = objectCardNoun(storyContext.setting?.label || storyContext.selectedSetting?.label || storyContext.place?.label || 'Story Place')
  const helper = objectCardNoun(storyContext.helper?.label || storyContext.selectedHelper?.label || 'Helper')
  const candidateLabels = [
    ...goalEventCards(storyContext),
    `${setting} Ready`,
    `${helper} Checks`,
    'Fun Starts',
    'Happy Cheer',
  ].map(firstWords)
  const used = new Set(choices.map((choice) => normalized(choice.label || choice.cardLabel || '')))
  const extraChoices = []
  candidateLabels.forEach((label, index) => {
    const key = normalized(label)
    if (!key || used.has(key) || hasBannedStudentCardText(label)) return
    used.add(key)
    const verb = beVerbForLabel(objectText)
    const storyLabel = beat === 'climaxAction'
      ? fixPluralAgreementText(`At last, the ${objectText} ${verb} ${result}.`)
      : fixPluralAgreementText(`The ${objectText} stayed ${result} so Student could ${goalText || 'finish the fun'}.`)
    extraChoices.push({
      ...template,
      id: `${template.id || template.chainId || 'result'}-${beat}-surface-${index}`,
      label,
      cardLabel: label,
      storyLabel,
      fullLabel: storyLabel,
      text: storyLabel,
      surfaceBackfill: true,
    })
  })
  return [...choices, ...extraChoices]
}

function attemptSurfaceBackfillLabels(state = '') {
  const text = normalized(state)
  if (/\bquiet|silent\b/.test(text)) return ['Clap Song', 'Wave Hand', 'Build Stand', 'Paint Dot']
  if (/\bdim|dark|sleepy|out\b/.test(text)) return ['Shine Light', 'Wave Glow', 'Paint Star', 'Build Stand']
  if (/\bbroken|torn|ripped|bent|confusing|unfinished\b/.test(text)) return ['Build Stand', 'Paint Mark', 'Sort Pieces', 'Trace Shape']
  if (/\bstuck|blocked|blocking|heavy|far\b/.test(text)) return ['Wave Flag', 'Build Bridge', 'Paint Arrow', 'Soft Sweep']
  if (/\bmessy|spilled|dirty|wet|smudged\b/.test(text)) return ['Soft Sweep', 'Clean Spot', 'Tidy Place', 'Carry Towel']
  if (/\bwobbly|loose|fallen\b/.test(text)) return ['Build Stand', 'Hold Steady', 'Clear Space', 'Set Upright']
  if (/\bflat|empty|gone\b/.test(text)) return ['Pump Air', 'Hold Steady', 'Bounce Test', 'Fill Air']
  if (/\bclosed|locked|guarded\b/.test(text)) return ['Tiny Knock', 'Tap Button', 'Turn Handle', 'Pull Door']
  if (/\bneedswater|dry|thirsty\b/.test(text)) return ['Water Seed', 'Pat Dirt', 'Sing Song', 'Shine Sun']
  return ['Wave Flag', 'Build Stand', 'Paint Dot', 'Soft Clap']
}

function safeAttemptCardLabel(choice = {}, storyContext = {}, used = new Set()) {
  const state = stateForChoice(choice, storyContext)
  const object = objectCardNoun(choice.problemObjectLabel || objectLabelFromChoice(choice, choice.storyLabel || choice.label || 'story part'))
  const candidates = [
    `${STATE_ACTION_CARD[state] || 'Tap'} ${object}`,
    ...(STATE_ACTION_VARIANTS[state] || []).map((action) => `${action} ${object}`),
  ]
    .map((candidate) => firstWords(candidate))
    .filter((candidate) => candidate && actionFitsCardObject(candidate, object, state))
  return candidates.find((candidate) => !used.has(normalized(candidate)))
    || candidates[0]
    || ''
}

function backfillAttemptSurfaceChoices(choices = [], beat = '', storyContext = {}) {
  if (beat !== 'attempt') return choices
  const template = choices[0] || {}
  const state = stateForChoice(template, storyContext)
  const object = objectLabelFromChoice(template, template.storyLabel || template.label || 'story part')
  const used = new Set(choices.map((choice) => normalized(choice.label || choice.cardLabel || '')))
  const extraChoices = []
  attemptSurfaceBackfillLabels(state).forEach((label, index) => {
    const key = normalized(label)
    if (!key || used.has(key) || hasBannedStudentCardText(label)) return
    used.add(key)
    const storyLabel = actionPhraseForCard(label, object, state, 'base') || `${normalized(label).split(/\s+/)[0] || 'tap'} the ${stripArticle(object).toLowerCase()}`
    extraChoices.push({
      ...template,
      id: `${template.id || template.chainId || 'attempt'}-surface-${index}`,
      label,
      cardLabel: label,
      storyLabel,
      fullLabel: storyLabel,
      text: storyLabel,
      surfaceBackfill: true,
    })
  })
  return [...choices, ...extraChoices]
}

export function repairPreschoolChoicesForBeat(options = [], beat = '', storyContext = {}) {
  const allStoryPodChoices = options.length > 0 && options.every((choice) => (
    choice?.generatedBy === 'story-pod-engine'
    || choice?.source === 'storyPodEngine'
    || choice?.storyPodId
  ))
  if (allStoryPodChoices) {
    return orderPreschoolChoicesByFamily(
      options
        .filter((choice) => choice?.label && !hasBannedStudentCardText(choice.label))
        .map((choice) => ({
          ...choice,
          cardLabel: choice.cardLabel || choice.label,
          storyLabel: choice.storyLabel || choice.fullLabel || choice.text || choice.label,
          fullLabel: choice.fullLabel || choice.storyLabel || choice.text || choice.label,
          text: choice.text || choice.storyLabel || choice.fullLabel || choice.label,
        })),
      beat,
    )
  }
  const used = new Set(priorActionCardLabels(storyContext, beat).map((label) => normalized(label)))
  const added = new Set()
  const repairedChoices = options.map((choice) => repairPreschoolChoice(choice, beat, storyContext))
    .filter((choice) => choice?.label && !hasBannedStudentCardText(choice.label))
  const finalized = []
  const addChoice = (repaired, diversityMode = 'any') => {
    const identity = repairedChoiceIdentity(repaired)
    if (identity && added.has(identity)) return false
    if (diversityMode === 'label' && used.has(normalized(repaired.label))) return false
    const diversity = beat === 'problem' ? problemDiversityKeys(repaired) : {}
    if (diversityMode === 'family' && diversity.family && finalized.some((choice) => problemDiversityKeys(choice).family === diversity.family)) return false
    if (diversityMode === 'signature' && diversity.signature && finalized.some((choice) => problemDiversityKeys(choice).signature === diversity.signature)) return false
    let label = uniqueCardLabel(repaired.label, used, repaired.storyLabel, beat, repaired, storyContext)
    if (!label || hasBannedStudentCardText(label)) return false
    if (beat === 'attempt') {
      const object = objectCardNoun(repaired.problemObjectLabel || objectLabelFromChoice(repaired, repaired.storyLabel || label))
      const state = stateForChoice(repaired, storyContext)
      if (!actionFitsCardObject(label, object, state)) {
        label = safeAttemptCardLabel(repaired, storyContext, used)
        if (!label || used.has(normalized(label)) || !actionFitsCardObject(label, object, state)) return false
      }
    }
    if (diversityMode === 'family2' && ['attempt', 'climaxAction', 'solution', 'goal'].includes(beat)) {
      const family = choiceActionFamily({ ...repaired, label, cardLabel: label }, beat)
      const count = finalized.filter((choice) => choiceActionFamily(choice, beat) === family).length
      if (family && count >= 2) return false
    }
    const alignedStoryLabel = alignStoryLabelToCard(label, beat, repaired, storyContext) || repaired.storyLabel
    used.add(normalized(label))
    if (identity) added.add(identity)
    finalized.push({
      ...repaired,
      label,
      cardLabel: label,
      storyLabel: alignedStoryLabel,
      fullLabel: alignedStoryLabel,
      text: alignedStoryLabel,
    })
    return true
  }

  if (beat === 'problem') {
    repairedChoices.forEach((choice) => addChoice(choice, 'family'))
    repairedChoices.forEach((choice) => addChoice(choice, 'signature'))
  } else if (['attempt', 'climaxAction', 'solution', 'goal'].includes(beat)) {
    repairedChoices.forEach((choice) => addChoice(choice, 'family2'))
    repairedChoices.forEach((choice) => addChoice(choice, 'label'))
  }
  repairedChoices.forEach((choice) => addChoice(choice, 'any'))
  const surfacedChoices = backfillResultSurfaceChoices(
    backfillAttemptSurfaceChoices(finalized, beat, storyContext),
    beat,
    storyContext,
  )
  return orderPreschoolChoicesByFamily(surfacedChoices, beat)
}

function orderPreschoolChoicesByFamily(choices = [], beat = '') {
  if (!['attempt', 'climaxAction', 'solution', 'goal'].includes(beat)) return choices
  const firstPass = []
  const overflow = []
  const resultOverflow = []
  const counts = new Map()
  const objectCounts = new Map()
  const resultCounts = new Map()
  choices.forEach((choice) => {
    const label = choice.label || choice.cardLabel || ''
    const family = surfaceCardFamily(label) || choiceActionFamily(choice, beat)
    const count = counts.get(family) || 0
    const resultCore = ['climaxAction', 'solution'].includes(beat) ? surfaceResultCore(label) : ''
    const resultCount = resultCore ? resultCounts.get(resultCore) || 0 : 0
    const objectCore = ['climaxAction', 'solution'].includes(beat) ? resultCore || choiceObjectCore(choice) : ''
    const objectCount = objectCore ? objectCounts.get(objectCore) || 0 : 0
    if (resultCore && resultCount >= 2) {
      resultOverflow.push(choice)
    } else if (count < 2 && (!objectCore || objectCount < 2)) {
      firstPass.push(choice)
      counts.set(family, count + 1)
      if (objectCore) objectCounts.set(objectCore, objectCount + 1)
      if (resultCore) resultCounts.set(resultCore, resultCount + 1)
    } else {
      overflow.push(choice)
    }
  })
  return [...firstPass, ...overflow, ...resultOverflow]
}

const GOAL_PROMPT_GERUNDS = {
  start: 'starting',
  begin: 'starting',
  fix: 'fixing',
  repair: 'fixing',
  build: 'building',
  make: 'making',
  open: 'opening',
  read: 'reading',
  ride: 'riding',
  fly: 'flying',
  share: 'sharing',
  serve: 'serving',
  carry: 'carrying',
  bring: 'bringing',
  guide: 'guiding',
  save: 'helping',
  help: 'helping',
  protect: 'protecting',
  cross: 'crossing',
  finish: 'finishing',
  play: 'playing',
  win: 'winning',
  score: 'scoring',
  reach: 'reaching',
  guard: 'guarding',
  grow: 'growing',
  pick: 'picking',
  beat: 'beating',
  count: 'counting',
  wrap: 'wrapping',
  meet: 'meeting',
  study: 'studying',
  learn: 'learning',
  sort: 'sorting',
  test: 'testing',
  roll: 'rolling',
  tap: 'tapping',
  clap: 'clapping',
  add: 'adding',
  scoop: 'scooping',
  lead: 'leading',
  cheer: 'cheering',
  hit: 'hitting',
  catch: 'catching',
  run: 'running',
  keep: 'keeping',
  rescue: 'helping',
  deliver: 'delivering',
  call: 'calling',
  sing: 'singing',
  dance: 'dancing',
  feed: 'feeding',
  paint: 'painting',
  plant: 'planting',
}

function promptText(value = '') {
  return stripArticle(value)
    .replace(/^student\s+wants\s+to\s+/i, '')
    .replace(/^wants\s+to\s+/i, '')
    .replace(/\.$/, '')
    .toLowerCase()
}

function goalPromptPhrase(goalText = '') {
  const text = promptText(goalText)
  const match = text.match(/^([a-z]+)\s+(.+)$/)
  const withArticle = (value = '') => {
    const phrase = promptText(value)
    if (!phrase) return ''
    return /^(?:the|a|an)\s+/i.test(phrase) ? phrase : `the ${phrase}`
  }
  if (!match) return withArticle(text) || 'the fun'
  const [, verb, rest] = match
  const gerund = GOAL_PROMPT_GERUNDS[verb]
    || (/e$/i.test(verb) && !/ee$/i.test(verb) ? `${verb.slice(0, -1)}ing` : `${verb}ing`)
  return `${gerund} ${withArticle(rest)}`
}

function promptPlace(storyContext = {}) {
  const setting = storyContext.setting || storyContext.selectedSetting || storyContext.place || {}
  const label = setting.storyLabel || setting.fullLabel || setting.label || setting.name || ''
  const text = promptText(label)
  if (!text || ['setting', 'place', 'story place'].includes(text)) return ''
  return text
}

function promptStateWord(state = '') {
  const text = normalized(state)
  if (/\b(?:needswater|dry|thirsty)\b/.test(text)) return 'dry'
  if (/\b(?:needssoil|notplanted|unplanted)\b/.test(text)) return 'unplanted'
  if (/\b(?:tangled)\b/.test(text)) return 'tangled'
  if (/\b(?:waiting|notready|needinghelp|farfrombase)\b/.test(text)) return 'waiting'
  if (/\b(?:torn|ripped)\b/.test(text)) return 'ripped'
  if (/\b(?:broken|bent)\b/.test(text)) return 'wobbly'
  if (/\b(?:confusing)\b/.test(text)) return 'mixed'
  if (/\b(?:unfinished)\b/.test(text)) return 'unfinished'
  if (/\b(?:stuck|blocked|blocking|heavy)\b/.test(text)) return 'stuck'
  if (/\b(?:wobbly|loose|fallen)\b/.test(text)) return 'wobbly'
  if (/\b(?:messy|spilled|dirty|smudged|wet)\b/.test(text)) return 'messy'
  if (/\b(?:dim|dark|sleepy|out)\b/.test(text)) return 'sleepy'
  if (/\b(?:quiet|silent|faint)\b/.test(text)) return 'quiet'
  if (/\b(?:flat|empty|gone)\b/.test(text)) return 'empty'
  if (/\b(?:closed|locked|guarded)\b/.test(text)) return 'closed'
  if (/\b(?:floating|flying|wrong spot)\b/.test(text)) return 'wiggly'
  return ''
}

export function getPreschoolPromptForBeat(beat = '', storyContext = {}, fallback = '') {
  const problem = storyContext.problem || storyContext.selectedProblem || {}
  const goal = storyContext.goal || storyContext.selectedGoal || {}
  const state = normalized(problem.problemState || problem.state || problem.storyPlanPatch?.problem?.state || '')
  const goalText = promptText(goal.storyLabel || goal.fullLabel || goal.actionLabel || goal.label || '')
  const goalPrompt = goalPromptPhrase(goalText)
  const place = promptPlace(storyContext)
  const rawSource = problem.problemObjectLabel
    || problem.storyPlanPatch?.problem?.objectLabel
    || problem.objectLabel
    || problem.authorityContext?.chain?.problemObjectLabel
    || problem.problemObject
    || problem.authorityContext?.chain?.problemObject
    || problem.targetObjectLabel
    || problem.label
    || problem.storyLabel
    || fallback
  const rawObject = objectCardNoun(
    rawSource || 'problem part',
  ).toLowerCase()
  const object = ['it', 'thing'].includes(rawObject) ? 'problem part' : rawObject
  const hasObject = Boolean(rawSource && object && !['problem part', 'story part', 'thing'].includes(object))
  const livingGroup = isLivingGroupObjectLabel(object)
  const stateWord = promptStateWord(state)
  const stateObject = hasObject ? `${stateWord ? `${stateWord} ` : ''}${object}` : ''
  const hasState = (...states) => states.some((candidate) => state === candidate || state.includes(candidate))
  const prompts = {
    theme: 'Pick a story world',
    hero: 'Who is the child today?',
    setting: 'Where does the adventure happen?',
    goal: 'What adventure should happen?',
    problem: 'What gets in the way?',
    helper: hasObject || stateObject ? 'Who gives a good idea?' : 'Who gives a good idea?',
    climaxAction: hasObject ? 'What changes next?' : 'What changes next?',
    solution: livingGroup || goalText ? 'How does the story get happy?' : 'How does the story get happy?',
    endingFeeling: 'Pick the story feeling',
  }
  if (beat === 'attempt') {
    if (!hasObject || hasState('needswater', 'dry', 'thirsty', 'needssoil', 'notplanted', 'unplanted', 'tangled', 'waiting', 'notready', 'needinghelp', 'farfrombase', 'stuck', 'blocked', 'blocking', 'heavy', 'far', 'too high', 'too low', 'broken', 'torn', 'ripped', 'smudged', 'bent', 'confusing', 'unfinished', 'wobbly', 'loose', 'fallen', 'spilled', 'messy', 'dirty', 'wet', 'dim', 'dark', 'sleepy', 'too dim', 'out', 'quiet', 'silent', 'too quiet', 'too faint', 'flat', 'empty', 'gone', 'closed', 'locked', 'guarded', 'hidden', 'lost', 'floating', 'flying', 'wrong spot') || livingGroup || object) {
      return 'How does the child save the day?'
    }
  }
  return prompts[beat] || fallback || 'What happens next?'
}

export function repairThemeChoiceLabel(theme = {}) {
  return theme?.id && THEME_RENAMES[theme.id] ? THEME_RENAMES[theme.id] : theme?.label
}

export { hasBannedStudentCardText }
