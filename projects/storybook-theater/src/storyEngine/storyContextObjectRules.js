const cleanKey = (value = '') =>
  String(value || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/\b(a|an|the)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

export const OBJECT_ALIASES = {
  basketball: 'basketball',
  'basket ball': 'basketball',
  soccerball: 'soccerBall',
  'soccer ball': 'soccerBall',
  safetycone: 'safetyCone',
  'safety cone': 'safetyCone',
  trafficcone: 'safetyCone',
  'traffic cone': 'safetyCone',
  secretdoor: 'secretDoor',
  'secret door': 'secretDoor',
  hiddendoor: 'secretDoor',
  'hidden door': 'secretDoor',
  vaultdoor: 'vaultDoor',
  'vault door': 'vaultDoor',
  secrectplan: 'secretPlan',
  secretplan: 'secretPlan',
  'secret plan': 'secretPlan',
  toy: 'toy',
  wrappingpaper: 'wrappingPaper',
  'wrapping paper': 'wrappingPaper',
  egg: 'egg',
  eggs: 'egg',
  basket: 'basket',
  hose: 'hose',
  ladder: 'ladder',
  helmet: 'helmet',
  alarm: 'alarm',
  radio: 'radio',
  badge: 'badge',
  crosswalksign: 'crosswalkSign',
  'crosswalk sign': 'crosswalkSign',
  gadget: 'gadget',
  trapswitch: 'trapSwitch',
  'trap switch': 'trapSwitch',
  spotlight: 'spotlight',
  hiddenkey: 'hiddenKey',
  'hidden key': 'hiddenKey',
  puzzle: 'puzzle',
  puzzleboard: 'puzzleBoard',
  'puzzle board': 'puzzleBoard',
  answer: 'answerCard',
  answercard: 'answerCard',
  'answer card': 'answerCard',
  clue: 'clueCard',
  cluecard: 'clueCard',
  'clue card': 'clueCard',
  friend: 'friend',
  bunny: 'bunny',
  robot: 'robot',
}

export const OBJECT_PROBLEM_RULES = {
  basketball: {
    label: 'basketball',
    categories: ['sports', 'ball', 'gameEquipment'],
    allowedThemes: ['sports', 'basketball'],
    allowedStates: ['missing', 'lost', 'flat', 'stuckUnderBleachers', 'rolledAway'],
    blockedStates: ['messy', 'broken', 'hungry', 'thirsty', 'locked', 'hidden'],
    allowedProblemSentences: [
      'The basketball was missing from the team bench.',
      'The basketball was flat on the gym floor.',
      'The basketball rolled under the bleachers.',
      'The basketball was stuck near the hoop.',
    ],
    allowedAttemptLocations: ['team bench', 'gym floor', 'under the bleachers', 'near the hoop', 'score table'],
    allowedAttempts: ['look under the bleachers', 'search near the team bench', 'check near the hoop', 'ask the referee', 'find the pump'],
    allowedClimax: ['found the basketball under the bleachers', 'found the basketball near the hoop', 'the basketball bounced again'],
    allowedSolutions: ['Student could pass the ball and the game could start', 'the game could start'],
  },
  soccerBall: {
    label: 'soccer ball',
    categories: ['sports', 'ball', 'gameEquipment'],
    allowedThemes: ['sports', 'soccer'],
    allowedStates: ['missing', 'lost', 'flat', 'stuckInNet', 'rolledAway'],
    blockedStates: ['messy', 'broken', 'hungry', 'locked'],
    allowedProblemSentences: [
      'The soccer ball was missing from the sideline.',
      'The soccer ball was flat near the goal.',
      'The soccer ball was stuck in the net.',
    ],
    allowedAttemptLocations: ['sideline', 'goal net', 'field cone', 'team bench'],
    allowedAttempts: ['look near the sideline', 'check the goal net', 'ask the coach', 'find the pump'],
    allowedClimax: ['found the soccer ball near the sideline', 'the soccer ball came out of the net', 'the soccer ball bounced again'],
    allowedSolutions: ['Student could kick the ball and start the game', 'the team could score the goal'],
  },
  safetyCone: {
    label: 'safety cone',
    categories: ['traffic', 'community', 'police', 'safetyObject'],
    allowedThemes: ['community', 'police', 'construction', 'cityStreet'],
    blockedThemes: ['villain', 'castle', 'space', 'easter', 'treasureHunt', 'party', 'sports'],
    allowedStates: ['fallen', 'missing', 'blockingCrosswalk', 'inWrongPlace'],
    blockedStates: ['broken', 'messy', 'hungry', 'secret', 'magic'],
    allowedProblemSentences: [
      'The safety cone was missing from the crosswalk.',
      'The safety cone was tipped into a wobbly hat stack near the crosswalk.',
      'The safety cone was in the wrong place.',
    ],
    allowedAttempts: ['stand the cone up', 'move the cone to the crosswalk', 'make the crosswalk safe', 'ask the officer'],
    allowedClimax: ['the cone stood by the crosswalk', 'the safety cone was in the right place'],
    allowedSolutions: ['the crosswalk was safe', 'everyone crossed safely'],
  },
  secretDoor: {
    label: 'secret door',
    categories: ['door', 'openable', 'lockedObject', 'hiddenObject', 'villain', 'castle'],
    allowedThemes: ['villain', 'castle', 'magic', 'cave', 'adventure'],
    allowedStates: ['locked', 'hidden', 'guarded', 'closed', 'blocked'],
    blockedStates: ['messy', 'broken', 'hungry', 'thirsty', 'spilled'],
    allowedProblemSentences: [
      'The secret door was locked.',
      'The secret door was hidden behind the wall.',
      'The secret door was guarded.',
      'The secret door was blocked by a stone panel.',
    ],
    allowedAttempts: ['find the key', 'look for a hidden switch', 'read the clue', 'ask the guard', 'unlock the door'],
    allowedClimax: ['the secret door opened', 'the hidden switch clicked', 'the key opened the secret door'],
    allowedSolutions: ['the hidden room was safe to enter', 'Student could enter the hidden room'],
  },
  secretPlan: {
    label: 'secret plan',
    categories: ['plan', 'paper', 'ideaContainer', 'villain', 'readable'],
    allowedThemes: ['villain', 'castle', 'magic', 'spy', 'adventure'],
    allowedStates: ['missing', 'hidden', 'unfinished', 'confusing', 'torn', 'smudged'],
    blockedStates: ['broken', 'stuck', 'hungry', 'thirsty', 'locked', 'messy'],
    allowedProblemSentences: [
      'The secret plan was missing.',
      'The secret plan was hidden.',
      'The secret plan was unfinished.',
      'The secret plan pictures wiggled into silly swirls on the control room floor.',
      'The secret plan was torn.',
      'The secret plan was smudged.',
    ],
    allowedAttempts: ['match the moon symbols', 'sort the picture cards', 'trace the plan line', 'ask the spy', 'tap the plan corner'],
    allowedClimax: ['the secret plan pictures sorted into a tiny map', 'the secret plan made sense'],
    allowedSolutions: ['the plan made sense', 'Student could guard the lair'],
  },
  toy: {
    label: 'toy',
    categories: ['toy', 'playObject', 'shareObject'],
    allowedThemes: ['toy', 'toyStore', 'party', 'birthday', 'school', 'community'],
    allowedStates: ['missing', 'lost', 'onShelf', 'needsSharing', 'inToyBin'],
    blockedStates: ['hungry', 'thirsty', 'locked'],
    allowedProblemSentences: [
      'The toy was missing from the toy shelf.',
      'The toy was lost in the toy bin.',
      'The toy was on the high shelf.',
    ],
    allowedAttempts: ['move the step stool', 'point to the toy shelf', 'roll the toy cart', 'build block steps', 'share the toy'],
    allowedClimax: ['Student brought the toy down', 'the toy rolled to the play mat'],
    allowedSolutions: ['the toy was ready to share', 'Student could play safely'],
  },
  wrappingPaper: {
    label: 'wrapping paper',
    categories: ['paper', 'holiday', 'giftTool'],
    allowedThemes: ['holiday', 'christmas', 'birthday', 'party'],
    allowedStates: ['missing', 'lost', 'torn', 'emptyRoll'],
    blockedStates: ['broken', 'hungry', 'stuck'],
    allowedProblemSentences: [
      'The wrapping paper was missing from the gift table.',
      'The wrapping paper was torn.',
      'The wrapping paper roll was empty.',
    ],
    allowedAttempts: ['look near the gift table', 'check the holiday market stall', 'ask the gift wrapper', 'find new wrapping paper'],
    allowedClimax: ['they found the wrapping paper', 'the wrapping paper was ready'],
    allowedSolutions: ['they found the wrapping paper', 'the gift was wrapped'],
  },
  egg: {
    label: 'eggs',
    categories: ['easter', 'holiday'],
    allowedThemes: ['easter', 'holiday'],
    allowedStates: ['missing', 'hidden'],
    blockedStates: ['broken', 'messy', 'stuck'],
    allowedProblemSentences: ['The eggs were missing from the basket table.', 'The eggs were hidden near the flowers.'],
    allowedAttempts: ['look near the flowers', 'check the basket table', 'follow the bunny trail'],
    allowedClimax: ['found the eggs near the flowers'],
    allowedSolutions: ['the basket was full', 'the egg hunt could start'],
  },
  basket: {
    label: 'basket',
    categories: ['easter', 'container'],
    allowedThemes: ['easter', 'holiday'],
    allowedStates: ['empty', 'missing'],
    blockedStates: ['broken', 'hungry'],
    allowedProblemSentences: ['The basket spilled painted eggs into a rainbow trail before the egg hunt.'],
    allowedAttempts: ['roll the painted eggs back', 'fill the basket', 'stack the soft eggs'],
    allowedClimax: ['the basket filled with painted eggs'],
    allowedSolutions: ['the egg hunt could start'],
  },
  hose: {
    label: 'hose',
    categories: ['fireStation', 'tool'],
    allowedThemes: ['fireStation', 'community'],
    allowedStates: ['missing', 'tangled'],
    blockedStates: ['messy', 'hungry'],
    allowedProblemSentences: ['The hose was missing from the fire truck.', 'The hose was tangled on the hose rack.'],
    allowedAttempts: ['look near the ladder', 'check the hose rack', 'ask the fire captain'],
    allowedClimax: ['found the hose by the truck', 'the hose was ready'],
    allowedSolutions: ['the truck was ready'],
  },
  alarm: {
    label: 'alarm',
    categories: ['signal', 'villain', 'fireStation'],
    allowedStates: ['loud', 'quiet', 'broken'],
    blockedStates: ['messy', 'hungry', 'stuck'],
    allowedProblemSentences: ['The loud alarm would not stop.', 'The alarm was too quiet at the fire station.'],
    allowedAttempts: ['check the alarm', 'press the quiet button', 'turn on the alarm', 'ask the fire captain'],
    allowedClimax: ['quieted the alarm', 'the alarm rang clearly'],
    allowedSolutions: ['the lair was quiet again', 'everyone heard the safety signal'],
  },
  radio: {
    label: 'radio',
    categories: ['police', 'tool'],
    allowedThemes: ['police', 'community'],
    allowedStates: ['missing', 'quiet'],
    blockedStates: ['messy', 'hungry'],
    allowedProblemSentences: ['The radio was missing from the patrol desk.'],
    allowedAttempts: ['look near the patrol car', 'check the patrol desk', 'ask the dispatcher'],
    allowedClimax: ['found the radio on the desk'],
    allowedSolutions: ['the officer could call for help'],
  },
  gadget: {
    label: 'gadget',
    categories: ['villain', 'tool'],
    allowedThemes: ['villain', 'future'],
    allowedStates: ['missing', 'hidden', 'broken'],
    blockedStates: ['messy', 'hungry'],
    allowedProblemSentences: ['The gadget was missing from the control room.', 'The gadget was broken in the gadget lab.'],
    allowedAttempts: ['search the control room', 'look near the vault door', 'ask the spy', 'check the gadget button', 'fix the loose wire'],
    allowedClimax: ['found the gadget', 'the gadget worked again'],
    allowedSolutions: ['the secret plan could continue', 'the gadget lab was ready'],
  },
  trapSwitch: {
    label: 'trap switch',
    categories: ['villain', 'mechanism'],
    allowedThemes: ['villain'],
    allowedStates: ['jammed', 'missing'],
    blockedStates: ['messy', 'hungry'],
    allowedProblemSentences: ['The trap switch was jammed.'],
    allowedAttempts: ['check the trap switch', 'ask the trap builder', 'look for the lever'],
    allowedClimax: ['fixed the trap switch'],
    allowedSolutions: ['the trap was safe to use'],
  },
  vaultDoor: {
    label: 'vault door',
    categories: ['villain', 'door', 'lockedObject'],
    allowedThemes: ['villain'],
    allowedStates: ['locked', 'closed'],
    blockedStates: ['messy', 'broken'],
    allowedProblemSentences: ['The vault door was locked.'],
    allowedAttempts: ['press the door button', 'turn the door handle', 'tap the wall switch', 'sing a knock-knock song'],
    allowedClimax: ['the vault door opened with sparkle lights'],
    allowedSolutions: ['the hidden room was safe to enter'],
  },
  puzzle: {
    label: 'puzzle',
    categories: ['puzzle'],
    allowedStates: ['confusing', 'unsolved', 'missingAnswer'],
    blockedStates: ['broken', 'hungry', 'messy'],
    allowedProblemSentences: ['The puzzle was tricky.', 'The answer card was missing from the puzzle.'],
    allowedAttempts: ['look at the clue card', 'match the puzzle pieces', 'ask the helper to read the clue', 'check the answer card'],
    allowedClimax: ['the answer card was found', 'the puzzle pieces matched', 'the puzzle was solved'],
    allowedSolutions: ['Student understood the answer'],
  },
}

export function normalizeStoryObjectKey(value) {
  const clean = cleanKey(value)
  if (!clean) return null
  if (OBJECT_ALIASES[clean]) return OBJECT_ALIASES[clean]
  if (/\bbasketball\b/.test(clean)) return 'basketball'
  if (/\bsoccer ball|soccerball\b/.test(clean)) return 'soccerBall'
  if (/\bsecret door|hidden door|vault door\b/.test(clean)) return clean.includes('vault') ? 'vaultDoor' : 'secretDoor'
  if (/\bsecret plan|plan\b/.test(clean) && /\bsecret|villain|lair\b/.test(clean)) return 'secretPlan'
  if (/\bsafety cone|traffic cone|cone\b/.test(clean)) return 'safetyCone'
  if (/\bwrapping paper|gift wrap\b/.test(clean)) return 'wrappingPaper'
  if (/\bpuzzle|answer card|clue card\b/.test(clean)) return 'puzzle'
  if (/\btoy\b/.test(clean)) return 'toy'
  if (/\bhose\b/.test(clean)) return 'hose'
  if (/\balarm\b/.test(clean)) return 'alarm'
  if (/\bradio\b/.test(clean)) return 'radio'
  if (/\bgadget\b/.test(clean)) return 'gadget'
  if (/\btrap switch\b/.test(clean)) return 'trapSwitch'
  if (/\begg/.test(clean)) return 'egg'
  if (/\bbasket\b/.test(clean)) return 'basket'
  return clean.replace(/\s+([a-z])/g, (_, chr) => chr.toUpperCase())
}

export function getObjectProblemRule(value) {
  return OBJECT_PROBLEM_RULES[normalizeStoryObjectKey(value)] || null
}

export function themeAllowsObject(rule, identity = {}) {
  if (!rule) return true
  const tokens = [
    identity.themeId,
    identity.themeFamily,
    identity.subThemeId,
    identity.contentPackKey,
    ...(identity.themeTags || []),
  ].filter(Boolean).map((item) => String(item).toLowerCase())
  if (rule.blockedThemes?.some((blocked) => tokens.includes(String(blocked).toLowerCase()))) return false
  if (!rule.allowedThemes?.length) return true
  return rule.allowedThemes.some((allowed) => tokens.includes(String(allowed).toLowerCase()))
}

export function stateAllowedForObject(rule, state) {
  if (!rule || !state) return true
  if (rule.blockedStates?.includes(state)) return false
  if (!rule.allowedStates?.length) return true
  return rule.allowedStates.includes(state)
}

export function inferObjectStateFromLabel(label = '') {
  const text = cleanKey(label)
  if (/\bflat\b/.test(text)) return 'flat'
  if (/\bunder the bleachers\b/.test(text)) return 'stuckUnderBleachers'
  if (/\bstuck in the net\b/.test(text)) return 'stuckInNet'
  if (/\brolled\b/.test(text)) return 'rolledAway'
  if (/\bfallen|fell\b/.test(text)) return 'fallen'
  if (/\bwrong place\b/.test(text)) return 'inWrongPlace'
  if (/\bblocking crosswalk|crosswalk\b/.test(text) && /\bblock/.test(text)) return 'blockingCrosswalk'
  if (/\block/.test(text)) return 'locked'
  if (/\bhidden\b/.test(text)) return 'hidden'
  if (/\bguarded\b/.test(text)) return 'guarded'
  if (/\bconfusing|too confusing|tricky\b/.test(text)) return 'confusing'
  if (/\bunfinished\b/.test(text)) return 'unfinished'
  if (/\btorn\b/.test(text)) return 'torn'
  if (/\bsmudged\b/.test(text)) return 'smudged'
  if (/\bempty\b/.test(text)) return 'empty'
  if (/\bjammed\b/.test(text)) return 'jammed'
  if (/\bquiet\b/.test(text)) return 'quiet'
  if (/\bloud\b/.test(text)) return 'loud'
  if (/\bmissing|lost\b/.test(text)) return 'missing'
  if (/\bbroken|fix|repair\b/.test(text)) return 'broken'
  if (/\bstuck\b/.test(text)) return 'stuck'
  if (/\bmess|messy|spilled|dirty|sticky|crumbly|scattered|muddy\b/.test(text)) return 'messy'
  return null
}
