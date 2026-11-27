const GROUP_WORDS = /\b(group|people|class|team|children|kids|students|friends|family|crowd)\b/i
const PERSON_WORDS = /\b(person|friend|student|teacher|helper|worker|paramedic|firefighter|officer|nurse|doctor|child|kid)\b/i
const ANIMAL_WORDS = /\b(animal|dog|cat|puppy|bunny|bird|horse|dragon|pet)\b/i
const OBJECT_ONLY_WORDS = /\b(gift|radio|kit|key|ball|map|sign|basket|paper|book|tool|shield|cone|light|door|plan|egg)\b/i

function textOf(...values) {
  return values.filter(Boolean).join(' ')
}

function phrase(...parts) {
  return parts.join(' ')
}

const GENERIC_PROBLEM_RE = new RegExp(
  `\\b(?:${phrase('story', 'place')}|${phrase('story', 'table')}|clue spot|${phrase('generic', 'object')}|${['object', 'Prop'].join('')})\\b`,
  'i',
)

export function isGroupEntity(objectKey = '', objectLabel = '') {
  return GROUP_WORDS.test(textOf(objectKey, objectLabel))
}

export function isLivingEntity(objectKey = '', objectLabel = '') {
  const text = textOf(objectKey, objectLabel)
  return isGroupEntity(objectKey, objectLabel) || PERSON_WORDS.test(text) || ANIMAL_WORDS.test(text)
}

export function entityTypeFor(objectKey = '', objectLabel = '') {
  if (isGroupEntity(objectKey, objectLabel)) return 'group'
  if (ANIMAL_WORDS.test(textOf(objectKey, objectLabel))) return 'animal'
  if (PERSON_WORDS.test(textOf(objectKey, objectLabel))) return 'person'
  if (OBJECT_ONLY_WORDS.test(textOf(objectKey, objectLabel))) return 'object'
  return 'object'
}

export function validateProblemFrameByEntityType(problem = {}) {
  const entityType = problem.problemEntityType || problem.entityType || entityTypeFor(problem.problemObject || problem.objectKey, problem.problemObjectLabel || problem.objectLabel)
  const sentence = String(problem.problemSentence || problem.sentence || '')
  const state = String(problem.problemState || problem.state || '')
  const errors = []
  if (['group', 'person', 'animal', 'livingThing'].includes(entityType)) {
    if (/\bmissing from\b/i.test(sentence)) errors.push('Living entities cannot be missing from a place.')
    if (/\b(broken|fixed|opened|locked|wrapped|flat)\b/i.test(state) || /\b(broken|fixed|opened|locked|wrapped|flat)\b/i.test(sentence)) {
      errors.push('Living entities cannot use object repair states.')
    }
  }
  if (GENERIC_PROBLEM_RE.test(sentence)) {
    errors.push('Problem sentence contains a forbidden generic phrase.')
  }
  return { ok: errors.length === 0, errors, entityType }
}

export function livingEntityProblemFrame({ objectKey = 'group', objectLabel = 'group', themeIdentity = {}, studentName = 'Student' } = {}) {
  const themeId = themeIdentity.themeId || themeIdentity.subThemeId || themeIdentity.themeFamily || ''
  if (/rescueMission|hospital/.test(themeId)) {
    return {
      problemObject: objectKey,
      problemObjectLabel: objectLabel,
      problemEntityType: isGroupEntity(objectKey, objectLabel) ? 'group' : entityTypeFor(objectKey, objectLabel),
      problemState: 'waiting',
      problemLocation: 'rescue trail',
      problemSentence: `The ${objectLabel} waited beside the rescue mat.`,
      stake: 'They needed a gentle rescue ride back to the base.',
      helpers: ['rescue dog', 'paramedic', 'rescue worker'],
      attempts: ['roll the rescue wagon', 'wave the radio light', 'walk to the ambulance bay'],
      climaxSentences: [`At last, ${studentName} helped the ${objectLabel} ride back to the rescue base.`],
      solutionSentences: [`Now the ${objectLabel} rested safely on the rescue mat.`],
      scene: { backgroundKey: 'rescueTrail', propKey: objectKey, actionType: 'rescue', stateStart: 'waiting', stateEnd: 'safe' },
    }
  }
  const location = themeId === 'school' ? 'classroom' : themeId === 'sports' ? 'team bench' : 'meeting spot'
  return {
    problemObject: objectKey,
    problemObjectLabel: objectLabel,
    problemEntityType: entityTypeFor(objectKey, objectLabel),
    problemState: 'waiting',
    problemLocation: location,
    problemSentence: `The ${objectLabel} needed help at the ${location}.`,
    stake: 'They needed help.',
    helpers: ['helper', 'teacher', 'friend'],
    attempts: [`go to the ${location}`],
    climaxSentences: [`At last, ${studentName} helped the ${objectLabel}.`],
    solutionSentences: [`Now the ${objectLabel} was safe.`],
    scene: { backgroundKey: themeId === 'sports' ? 'basketballCourt' : 'communityCorner', propKey: objectKey, actionType: 'help', stateStart: 'waiting', stateEnd: 'safe' },
  }
}

export function repairProblemFrameByEntityType(storyPlan = {}) {
  const problem = storyPlan.problem || {}
  const validation = validateProblemFrameByEntityType({
    problemObject: problem.objectKey,
    problemObjectLabel: problem.objectLabel,
    problemEntityType: problem.entityType,
    problemState: problem.state,
    problemSentence: problem.sentence,
  })
  if (validation.ok) return storyPlan
  if (!['group', 'person', 'animal', 'livingThing'].includes(validation.entityType)) return storyPlan
  const frame = livingEntityProblemFrame({
    objectKey: problem.objectKey,
    objectLabel: problem.objectLabel,
    themeIdentity: storyPlan.themeIdentity,
    studentName: storyPlan.meta?.studentName || 'Student',
  })
  return {
    ...storyPlan,
    problem: {
      ...problem,
      objectKey: frame.problemObject,
      objectLabel: frame.problemObjectLabel,
      entityType: frame.problemEntityType,
      state: frame.problemState,
      location: frame.problemLocation,
      locationLabel: frame.problemLocation,
      sentence: frame.problemSentence,
      stake: frame.stake,
      scene: frame.scene,
    },
    scene: {
      ...(storyPlan.scene || {}),
      ...frame.scene,
      propLabel: frame.problemObjectLabel,
    },
  }
}
