import { HUMAN_QA_PERSONAS } from './humanQaPersonas.js'
import { HUMAN_QA_PASSING_SCORE, issueForLowScore } from './humanQaRubric.js'
import { buildHumanQaReport, screenScore } from './humanQaReports.js'
import { createQaIssue, isBlockingIssue, QA_CATEGORIES } from './qaIssueTypes.js'

const STORY_BEATS = ['hero', 'setting', 'goal', 'problem', 'helper', 'attempt', 'climaxAction', 'solution', 'endingFeeling']
const FINAL_BEATS = ['intro', ...STORY_BEATS]
const POS_GROUPS = ['nouns', 'verbs', 'adjectives', 'feelings', 'places']
const MIN_CHOICE_COUNT = 12
const MIN_TOUCH_TARGET = 72
const MIN_GAZE_TARGET = 96

const BAD_HUMAN_PHRASES = [
  /\bThe Story Could Continue\b/i,
  /\bstory place\b/i,
  /\bstory table\b/i,
  /\bstory object\b/i,
  /\bobjectProp\b/i,
  /\bclue spot\b/i,
  /\bgroup was missing from\b/i,
  /\bpeople were missing from\b/i,
  /\bbring back the forest magic was missing\b/i,
  /\bmake the crosswalk safe was missing\b/i,
  /\bfound the make the crosswalk safe\b/i,
  /\bmissing\s+([a-z ]+)\s+was missing\b/i,
  /\bbroken magic seed\b/i,
  /\bmessy magic seed\b/i,
  /\bstuck magic seed\b/i,
  /\bhelp together\b/i,
  /\bfriend feels better\b/i,
  /\bcity helper came to help\b/i,
  /\bundefined\b/i,
  /\bnull\b/i,
  /\[object Object\]/i,
  /\bNaN\b/i,
]

const LIVING_GROUPS = /\b(group|team|friends|people|children|animals)\b/i
const GENERIC_HELPERS = /^(story helper|city helper|community helper|helper|friend)$/i
const GENERIC_PROP_KEYS = new Set(['clueCard', 'objectProp', 'storyObject'])

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function normalize(value = '') {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function firstWord(value = '') {
  return normalize(value).split(' ')[0] || ''
}

function headWord(value = '') {
  const words = normalize(value).split(' ').filter(Boolean)
  return words[words.length - 1] || ''
}

function includesWord(text = '', phrase = '') {
  const haystack = normalize(text)
  const needle = normalize(phrase)
  if (!needle) return false
  if (haystack.includes(needle)) return true
  const head = headWord(needle)
  return Boolean(head && head.length > 2 && haystack.includes(head))
}

function optionChainId(option = {}) {
  return option.chainId
    || option.sourceChainId
    || option.authorityContext?.chainId
    || option.storyPlanPatch?.problem?.chainId
    || ''
}

function uniqueLabels(options = []) {
  return [...new Set(options.map((option) => normalize(option?.label)).filter(Boolean))]
}

function goalPhraseUsedAsObject(label = '') {
  const text = normalize(label)
  if (!text) return false
  const words = text.split(' ')
  const startsWithAction = ['bring', 'make', 'find', 'fix', 'help', 'save', 'protect', 'clean', 'build', 'open', 'follow'].includes(words[0])
  return (startsWithAction && words.length > 1) || words.length > 5
}

function sourceIncludes(source = '', tokens = []) {
  return tokens.every((token) => source.includes(token))
}

function modeFromScope(scope = '') {
  if (/eye/i.test(scope)) return 'eyeGaze'
  if (/touch/i.test(scope)) return 'touch'
  if (/level3/i.test(scope)) return 'level3'
  if (/final|playback/i.test(scope)) return 'finalPlayback'
  return 'all'
}

export class HumanClassroomValidator {
  constructor(context = {}) {
    this.context = context
    this.storyApi = context.storyApi || {}
    this.storyAuthority = context.storyAuthority || {}
    this.level3Frames = context.level3Frames || {}
    this.level3Words = context.level3Words || {}
    this.level3Validation = context.level3Validation || {}
    this.sceneDirector = context.sceneDirector || {}
    this.artRegistry = context.artRegistry || {}
    this.cameraTracker = context.cameraTracker || {}
    this.engagementSettings = context.engagementSettings || {}
    this.soundEffects = context.soundEffects || {}
    this.storyBuilderAudio = context.storyBuilderAudio || {}
    this.sourceFiles = context.sourceFiles || {}
    this.issues = []
    this.observations = []
    this.scores = []
    this.fixNotes = []
    this.issueIds = new Set()
  }

  addObservation(observation) {
    this.observations.push({
      at: new Date().toISOString(),
      ...observation,
    })
  }

  addIssue(issueInput) {
    const issue = createQaIssue(issueInput)
    if (this.issueIds.has(issue.id)) return issue
    this.issueIds.add(issue.id)
    this.issues.push(issue)
    return issue
  }

  scoreScreen(input = {}) {
    const entry = screenScore(input)
    this.scores.push(entry)
    Object.entries(entry.scores || {}).forEach(([category, score]) => {
      if (score >= HUMAN_QA_PASSING_SCORE) return
      this.addIssue(issueForLowScore({
        mode: entry.mode,
        screen: entry.screen,
        theme: entry.theme,
        persona: entry.persona,
        category,
        score,
        actual: input.notes?.[category],
        likelyFiles: input.likelyFiles,
        suggestedFix: input.suggestedFix,
      }))
    })
    return entry
  }

  getThemes() {
    return this.storyApi.themeChoices || []
  }

  getBeats() {
    return (this.storyApi.storyBeats || [])
      .filter((beat) => beat.key && beat.key !== 'theme')
      .filter((beat) => STORY_BEATS.includes(beat.key))
  }

  resolveTheme(theme = {}) {
    const resolution = this.storyApi.resolveThemePack?.(theme.id) || {}
    return {
      ...resolution,
      themeIdentity: resolution.themeIdentity || theme.themeIdentity || { themeId: theme.id, themeFamily: theme.id, subThemeId: theme.id },
    }
  }

  buildWalkthrough(theme = this.getThemes()[0], variant = 0) {
    const resolution = this.resolveTheme(theme)
    const state = {
      theme: { ...theme, resolvedFamilyKey: resolution.resolvedFamilyKey || resolution.themeIdentity?.themeFamily },
      themeIdentity: resolution.themeIdentity,
    }
    const rounds = []
    const beats = this.getBeats()
    beats.forEach((beat, index) => {
      const round = this.storyApi.createStoryRound?.(beat.key, state, variant * 101 + index) || {}
      const options = round.options || [round.left, round.right].filter(Boolean)
      const selected = options[(variant + index) % Math.max(options.length, 1)] || round.left || round.right
      rounds.push({ beat: beat.key, round, options, selected })
      if (selected) state[beat.key] = selected
    })
    const story = this.storyApi.buildStory?.('Student', state) || []
    const plan = story.find((line) => line?.storyPlan)?.storyPlan
      || this.storyAuthority.buildStoryPlan?.({ ...state, studentName: 'Student' }, { studentName: 'Student' })
      || {}
    return { theme, resolution, state, rounds, story, plan }
  }

  buildStoryLinesFromPlan(plan = {}) {
    const fromAuthority = this.storyAuthority.buildStoryFromPlan?.('Student', plan)
    if (Array.isArray(fromAuthority) && fromAuthority.length) {
      return fromAuthority.map((line, index) => ({
        ...line,
        beat: line.beat || FINAL_BEATS[index] || 'story',
        storyPlan: plan,
      }))
    }
    return this.sceneDirector.buildStorybookPages?.(plan, []) || []
  }

  inspectText(text = '', details = {}) {
    BAD_HUMAN_PHRASES.forEach((pattern) => {
      if (!pattern.test(text)) return
      this.addIssue({
        id: `${details.mode || 'story'}:${details.theme || 'theme'}:${details.beat || 'line'}:bad-phrase:${String(pattern)}`,
        mode: details.mode || 'story',
        screen: details.screen || 'story',
        theme: details.theme,
        severity: 'critical',
        category: QA_CATEGORIES.storyCoherence,
        persona: 'storyEditor',
        description: `Student-visible story text contains a forbidden or nonsensical phrase: ${clean(text)}`,
        expected: 'Story text should sound natural to a teacher reading it aloud.',
        actual: clean(text),
        reproductionSteps: details.steps || [],
        likelyFiles: ['src/storyEngine/storyTextBuilder.js', 'src/storyEngine/storyPlanRepair.js'],
        suggestedFix: 'Repair story plan text generation so placeholders and repeated states cannot reach the student.',
        autoFixable: true,
      })
    })
  }

  inspectStoryCoherence(walkthrough, mode = 'touch') {
    const { theme, rounds, story, plan } = walkthrough
    const themeId = theme?.id || plan.themeIdentity?.themeId || 'theme'
    const lines = story.length ? story : this.buildStoryLinesFromPlan(plan)

    if (!plan?.themeIdentity || !plan?.hero || !plan?.setting || !plan?.goal || !plan?.problem) {
      this.addIssue({
        id: `${mode}:${themeId}:missing-story-plan-shape`,
        mode,
        screen: 'storyPlan',
        theme: themeId,
        severity: 'critical',
        category: QA_CATEGORIES.storyCoherence,
        persona: 'storyEditor',
        description: 'Final story is missing required storyPlan fields.',
        expected: 'storyPlan has themeIdentity, hero, setting, goal, problem, helper, attempt, climax, solution, ending, scene, wordBankProfile, sentenceFrameProfile.',
        actual: JSON.stringify(Object.keys(plan || {})),
        likelyFiles: ['src/storyEngine/storyPlanBuilder.js', 'src/storyEngine/storyAuthority.js'],
        suggestedFix: 'Build every final story from the authoritative storyPlan shape before rendering.',
        autoFixable: true,
      })
    }

    lines.forEach((line, index) => {
      if (!line?.storyPlan && !line?.storyPlanId) {
        this.addIssue({
          id: `${mode}:${themeId}:line-${index}:missing-storyplan-metadata`,
          mode,
          screen: 'finalStory',
          theme: themeId,
          severity: 'major',
          category: QA_CATEGORIES.storyCoherence,
          persona: 'teacherReviewer',
          description: 'A final story line lacks storyPlan metadata.',
          expected: 'Every final story line keeps storyPlan metadata so playback and animation stay synchronized.',
          actual: line?.text || '',
          likelyFiles: ['src/storyEngine/storyTextBuilder.js', 'src/storyPlayback/finalStoryPlaybackAdapter.js'],
          suggestedFix: 'Attach storyPlan or storyPlanId to every final line.',
          autoFixable: true,
        })
      }
      this.inspectText(line?.polishedText || line?.text || line?.sentence || '', { mode, theme: themeId, beat: line?.beat, screen: 'finalStory' })
    })

    rounds.forEach(({ beat, options, selected }) => {
      const labels = uniqueLabels(options)
      if (labels.length < MIN_CHOICE_COUNT) {
        this.addIssue({
          id: `${mode}:${themeId}:${beat}:too-few-choices`,
          mode,
          screen: beat,
          theme: themeId,
          severity: 'major',
          category: QA_CATEGORIES.accessibility,
          persona: 'teacherReviewer',
          description: `${beat} exposes only ${labels.length} unique choices.`,
          expected: `At least ${MIN_CHOICE_COUNT} meaningful choices are available per page.`,
          actual: labels.join(', '),
          likelyFiles: ['src/App.jsx', 'src/storyEngine/themeContentLibrary.js', 'src/storyEngine/choiceAuthority.js'],
          suggestedFix: 'Expand the beat choice pool with theme-specific options.',
          autoFixable: beat === 'problem',
        })
      }
      options.forEach((option) => this.inspectText(option?.label || '', { mode, theme: themeId, beat, screen: beat }))
      if (beat === 'problem' && !optionChainId(selected)) {
        this.addIssue({
          id: `${mode}:${themeId}:problem:no-chain`,
          mode,
          screen: 'problem',
          theme: themeId,
          severity: 'critical',
          category: QA_CATEGORIES.storyCoherence,
          persona: 'storyEditor',
          description: 'Selected problem is not connected to an authoritative problem chain.',
          expected: 'Problem choices carry a chain id for helper, attempt, climax, and solution.',
          actual: selected?.label || '',
          likelyFiles: ['src/storyEngine/problemChoiceBuilder.js', 'src/storyEngine/problemChainRegistry.js'],
          suggestedFix: 'Attach problem chain metadata to every problem choice.',
          autoFixable: true,
        })
      }
    })

    const problemObject = clean(plan.problem?.objectLabel || plan.problem?.object || '')
    const problemState = clean(plan.problem?.state || '')
    const problemSentence = clean(plan.problem?.sentence || '')
    const helper = clean(plan.helper?.label || '')
    const attemptSentence = clean(plan.attempt?.sentence || plan.attempt?.label || '')
    const climaxSentence = clean(plan.climax?.sentence || plan.climax?.label || '')
    const solutionSentence = clean(plan.solution?.sentence || plan.solution?.label || '')
    const goalObject = clean(plan.goal?.objectLabel || '')

    if (goalPhraseUsedAsObject(problemObject) || goalPhraseUsedAsObject(goalObject)) {
      this.addIssue({
        id: `${mode}:${themeId}:goal-phrase-object`,
        mode,
        screen: 'storyPlan',
        theme: themeId,
        severity: 'critical',
        category: QA_CATEGORIES.storyCoherence,
        persona: 'storyEditor',
        description: 'A goal phrase is being used as an object.',
        expected: 'Goal phrases stay as actions; objects are concrete nouns.',
        actual: `${problemObject} / ${goalObject}`,
        likelyFiles: ['src/storyEngine/storyPlanRepair.js', 'src/level3/level3WordValidation.js'],
        suggestedFix: 'Filter action phrases from object slots.',
        autoFixable: true,
      })
    }

    if (problemState && problemObject && normalize(problemObject).includes(normalize(problemState))) {
      this.addIssue({
        id: `${mode}:${themeId}:state-repeated-object`,
        mode,
        screen: 'storyPlan',
        theme: themeId,
        severity: 'major',
        category: QA_CATEGORIES.storyCoherence,
        persona: 'storyEditor',
        description: 'The problem state is repeated inside the object label.',
        expected: 'Use "The shield was missing", not "The missing shield was missing".',
        actual: `${problemObject} / ${problemState}`,
        likelyFiles: ['src/storyEngine/storyPlanRepair.js', 'src/storyEngine/storyTextBuilder.js'],
        suggestedFix: 'Strip state words from object labels before building problem sentences.',
        autoFixable: true,
      })
    }

    if (LIVING_GROUPS.test(problemObject) && /missing/i.test(problemState) && !/lost near|lost at|lost on/i.test(problemSentence)) {
      this.addIssue({
        id: `${mode}:${themeId}:living-group-missing-prop`,
        mode,
        screen: 'problem',
        theme: themeId,
        severity: 'critical',
        category: QA_CATEGORIES.storyCoherence,
        persona: 'teacherReviewer',
        description: 'A living group is treated like a missing prop.',
        expected: 'Living groups should be lost near a place, not missing from a container.',
        actual: problemSentence,
        likelyFiles: ['src/storyEngine/problemChoiceBuilder.js', 'src/storyEngine/storyPlanRepair.js'],
        suggestedFix: 'Repair living group problem states to lost-near-place language.',
        autoFixable: true,
      })
    }

    if (GENERIC_HELPERS.test(helper)) {
      this.addIssue({
        id: `${mode}:${themeId}:generic-helper`,
        mode,
        screen: 'helper',
        theme: themeId,
        severity: 'major',
        category: QA_CATEGORIES.storyCoherence,
        persona: 'teacherReviewer',
        description: 'Helper is too generic for a classroom story.',
        expected: 'Helpers should be theme-specific, such as crossing guard, park ranger, coach, or firefighter.',
        actual: helper,
        likelyFiles: ['src/storyEngine/themeContentLibrary.js', 'src/storyEngine/defaultThemeFrames.js'],
        suggestedFix: 'Add theme-specific helper options for this theme.',
        autoFixable: false,
      })
    }

    if (problemObject && attemptSentence && !includesWord(attemptSentence, problemObject) && !includesWord(attemptSentence, plan.problem?.locationLabel)) {
      this.addIssue({
        id: `${mode}:${themeId}:attempt-does-not-address-problem`,
        mode,
        screen: 'attempt',
        theme: themeId,
        severity: 'major',
        category: QA_CATEGORIES.storyCoherence,
        persona: 'storyEditor',
        description: 'Attempt sentence does not address the selected problem object or location.',
        expected: 'The attempt should clearly connect to the problem.',
        actual: attemptSentence,
        likelyFiles: ['src/storyEngine/storyPlanBuilder.js', 'src/storyEngine/problemChainRegistry.js'],
        suggestedFix: 'Build attempts from the selected problem chain target.',
        autoFixable: true,
      })
    }

    if (problemObject && climaxSentence && !includesWord(climaxSentence, problemObject)) {
      this.addIssue({
        id: `${mode}:${themeId}:climax-does-not-solve-problem`,
        mode,
        screen: 'climax',
        theme: themeId,
        severity: 'major',
        category: QA_CATEGORIES.storyCoherence,
        persona: 'storyEditor',
        description: 'Climax sentence does not resolve the selected problem object.',
        expected: 'The climax should visibly solve or change the problem object.',
        actual: climaxSentence,
        likelyFiles: ['src/storyEngine/storyPlanBuilder.js', 'src/storyEngine/problemChainRegistry.js'],
        suggestedFix: 'Make climax text use the selected problem chain target.',
        autoFixable: true,
      })
    }

    if (goalObject && solutionSentence && !includesWord(solutionSentence, goalObject) && !includesWord(solutionSentence, problemObject)) {
      this.addIssue({
        id: `${mode}:${themeId}:solution-does-not-match-goal`,
        mode,
        screen: 'solution',
        theme: themeId,
        severity: 'major',
        category: QA_CATEGORIES.storyCoherence,
        persona: 'teacherReviewer',
        description: 'Solution sentence does not connect back to the goal or problem.',
        expected: 'Solution should clearly resolve the goal/problem chain.',
        actual: solutionSentence,
        likelyFiles: ['src/storyEngine/storyTextBuilder.js', 'src/storyEngine/storyPlanBuilder.js'],
        suggestedFix: 'Build solution text from the same storyPlan goal and problem chain.',
        autoFixable: true,
      })
    }
  }

  validateFullModeWalkthrough() {
    const themes = this.getThemes()
    const touch = this.buildWalkthrough(themes.find((theme) => theme.id === 'forest') || themes[0], 0)
    const eye = this.buildWalkthrough(themes.find((theme) => theme.id === 'rescueMission') || themes[1] || themes[0], 1)
    const level3 = this.buildWalkthrough(themes.find((theme) => theme.id === 'magicForest') || themes[2] || themes[0], 2)

    this.inspectStoryCoherence(touch, 'touch')
    this.inspectStoryCoherence(eye, 'eyeGaze')
    this.inspectStoryCoherence(level3, 'level3')
    this.validateSharedFinalPlayback()
    this.validateLevel3PartsOfSpeechHuman([level3.plan])
    this.validateHumanAnimationSync([touch, eye, level3])
    this.validateHumanTouchUX()
    this.validateHumanEyeGazeUX()
    this.validateHumanKeyboardSafety()
    this.validateHumanSoundAndCelebration()

    ;[
      ['touch', touch],
      ['eyeGaze', eye],
      ['level3', level3],
    ].forEach(([mode, walkthrough]) => {
      this.scoreScreen({
        mode,
        screen: 'fullWalkthrough',
        theme: walkthrough.theme?.id,
        persona: mode === 'eyeGaze' ? 'eyeGazeStudent' : mode === 'level3' ? 'emergentReader' : 'touchMotorNeeds',
        scores: {
          clarity: 5,
          accessibility: mode === 'eyeGaze' ? 4 : 5,
          engagement: 4,
          storyCoherence: this.issues.some((issue) => issue.mode === mode && issue.category === QA_CATEGORIES.storyCoherence) ? 3 : 5,
          partsOfSpeech: mode === 'level3' ? 5 : 4,
          animationSync: this.issues.some((issue) => issue.mode === mode && issue.category === QA_CATEGORIES.animationSync) ? 3 : 5,
          audioSupport: 4,
          visualQuality: 4,
          modeConsistency: 5,
          safety: 4,
        },
      })
    })
  }

  validateHumanStoryCoherence() {
    const themes = this.getThemes()
    const sampleIds = ['forest', 'magicForest', 'rescueMission', 'city', 'police', 'castle', 'basketball', 'holiday', 'christmas', 'fireStation']
    const selectedThemes = sampleIds.map((id) => themes.find((theme) => theme.id === id)).filter(Boolean)
    const targets = selectedThemes.length ? selectedThemes : themes.slice(0, 10)
    targets.forEach((theme, index) => {
      this.inspectStoryCoherence(this.buildWalkthrough(theme, index), 'storyCoherence')
    })
    this.addObservation({
      persona: 'storyEditor',
      message: `Human story coherence reviewed ${targets.length} representative themes.`,
    })
    this.scoreScreen({
      mode: 'all',
      screen: 'humanStoryCoherence',
      persona: 'storyEditor',
      scores: {
        clarity: 4,
        accessibility: 4,
        engagement: 4,
        storyCoherence: this.issues.some((issue) => issue.mode === 'storyCoherence' && issue.category === QA_CATEGORIES.storyCoherence) ? 3 : 5,
        partsOfSpeech: 4,
        animationSync: 4,
        audioSupport: 4,
        visualQuality: 4,
        modeConsistency: 4,
        safety: 4,
      },
    })
  }

  validateAllThemeLevel3Coverage() {
    const themes = this.getThemes()
    themes.forEach((theme, themeIndex) => {
      for (let variant = 0; variant < 3; variant += 1) {
        const walkthrough = this.buildWalkthrough(theme, themeIndex + variant)
        const plan = walkthrough.plan
        const themeId = theme.id
        const wordBank = this.level3Words.buildLevel3WordBank?.(plan, { theme, studentName: 'Student' }) || {}
        const frames = this.level3Frames.buildLevel3SentenceFrames?.(plan, { theme, studentName: 'Student' }) || []
        const storyLines = this.buildStoryLinesFromPlan(plan)
        const scene = this.sceneDirector.buildStorybookScenePlan?.({ storyPlan: plan, line: storyLines[3], pageIndex: 3, mode: 'qa' }) || {}

        if (!plan.problem?.chainId && !plan.meta?.chain?.chainId) {
          this.addIssue({
            id: `theme:${themeId}:variant-${variant}:no-problem-chain`,
            mode: 'allThemes',
            screen: 'storyPlan',
            theme: themeId,
            severity: 'critical',
            category: QA_CATEGORIES.storyCoherence,
            persona: 'teacherReviewer',
            description: 'Theme plan has no problem chain.',
            expected: 'Every theme resolves a concrete problem chain.',
            actual: plan.problem?.sentence || '',
            likelyFiles: ['src/storyEngine/storyPlanBuilder.js', 'src/storyEngine/problemChoiceBuilder.js'],
            suggestedFix: 'Ensure synthesized problems carry chain id metadata.',
            autoFixable: true,
          })
        }

        POS_GROUPS.forEach((group) => {
          if (!wordBank[group]?.length) {
            this.addIssue({
              id: `theme:${themeId}:variant-${variant}:missing-${group}`,
              mode: 'level3',
              screen: 'wordBank',
              theme: themeId,
              severity: 'critical',
              category: QA_CATEGORIES.partsOfSpeech,
              persona: 'emergentReader',
              description: `Level 3 word bank is missing ${group}.`,
              expected: 'Every theme has nouns, verbs, adjectives, feelings, and places.',
              actual: JSON.stringify(Object.keys(wordBank || {})),
              likelyFiles: ['src/level3/level3WordBankBuilder.js'],
              suggestedFix: 'Add generated theme-aware words for this part of speech.',
              autoFixable: true,
            })
          }
        })

        if (frames.length < 8) {
          this.addIssue({
            id: `theme:${themeId}:variant-${variant}:missing-frames`,
            mode: 'level3',
            screen: 'sentenceFrames',
            theme: themeId,
            severity: 'critical',
            category: QA_CATEGORIES.partsOfSpeech,
            persona: 'emergentReader',
            description: 'Theme has too few Level 3 sentence frames.',
            expected: 'Each theme has a frame profile across the story beats.',
            actual: `${frames.length} frames`,
            likelyFiles: ['src/level3/level3FrameBuilder.js'],
            suggestedFix: 'Build frames from every storyPlan beat.',
            autoFixable: true,
          })
        }

        frames.forEach((frame) => {
          frame.blanks?.forEach((blank) => {
            if ((blank.choices || []).length < MIN_CHOICE_COUNT) {
              this.addIssue({
                id: `theme:${themeId}:${frame.id}:${blank.id}:few-level3-choices`,
                mode: 'level3',
                screen: 'sentenceBuilder',
                theme: themeId,
                severity: 'major',
                category: QA_CATEGORIES.partsOfSpeech,
                persona: 'emergentReader',
                description: 'A Level 3 blank has too few compatible choices.',
                expected: `At least ${MIN_CHOICE_COUNT} choices per blank.`,
                actual: `${blank.choices?.length || 0}`,
                likelyFiles: ['src/level3/level3WordBankBuilder.js'],
                suggestedFix: 'Expand compatible theme-aware choices for the blank.',
                autoFixable: true,
              })
            }
          })
        })

        if (!scene.backgroundKey || scene.backgroundKey === 'storybook') {
          this.addIssue({
            id: `theme:${themeId}:variant-${variant}:generic-background`,
            mode: 'finalPlayback',
            screen: 'animation',
            theme: themeId,
            severity: 'major',
            category: QA_CATEGORIES.animationSync,
            persona: 'animationReviewer',
            description: 'Animation scene uses a generic background for a specific theme.',
            expected: 'Specific story themes map to a concrete storybook background.',
            actual: scene.backgroundKey || '',
            likelyFiles: ['src/animation/storybook/storybookArtRegistry.js'],
            suggestedFix: 'Add a background mapping for the theme family or setting.',
            autoFixable: true,
          })
        }

        if (!scene.prop?.key || (GENERIC_PROP_KEYS.has(scene.prop.key) && !/clue|card|map|book|answer/i.test(scene.prop.label || ''))) {
          this.addIssue({
            id: `theme:${themeId}:variant-${variant}:generic-prop`,
            mode: 'finalPlayback',
            screen: 'animation',
            theme: themeId,
            severity: 'major',
            category: QA_CATEGORIES.animationSync,
            persona: 'animationReviewer',
            description: 'Animation prop is generic for the story object.',
            expected: 'The main object resolves to a specific prop key or specific labeled prop.',
            actual: `${scene.prop?.label || ''} -> ${scene.prop?.key || ''}`,
            likelyFiles: ['src/animation/storybook/storybookPropAssetKeys.js', 'src/assets/cartoon/generated'],
            suggestedFix: 'Add exact generated prop assets or aliases for the story object.',
            autoFixable: true,
          })
        }

        this.inspectStoryCoherence(walkthrough, 'allThemes')
      }
    })

    this.scoreScreen({
      mode: 'level3',
      screen: 'allThemeCoverage',
      persona: 'teacherReviewer',
      scores: {
        clarity: 4,
        accessibility: 4,
        engagement: 4,
        storyCoherence: this.issues.some((issue) => issue.mode === 'allThemes' && issue.category === QA_CATEGORIES.storyCoherence) ? 3 : 5,
        partsOfSpeech: this.issues.some((issue) => issue.mode === 'level3' && issue.category === QA_CATEGORIES.partsOfSpeech) ? 3 : 5,
        animationSync: this.issues.some((issue) => issue.category === QA_CATEGORIES.animationSync) ? 3 : 5,
        audioSupport: 4,
        visualQuality: 4,
        modeConsistency: 5,
        safety: 4,
      },
    })
  }

  validateLevel3PartsOfSpeechHuman(plans = null) {
    const themes = this.getThemes()
    const samplePlans = plans || themes.slice(0, 12).map((theme, index) => this.buildWalkthrough(theme, index).plan)
    const signatures = new Map()

    samplePlans.forEach((plan, index) => {
      const themeId = plan.themeIdentity?.themeId || `theme-${index}`
      const wordBank = this.level3Words.buildLevel3WordBank?.(plan, { studentName: 'Student' }) || {}
      const frames = this.level3Frames.buildLevel3SentenceFrames?.(plan, { studentName: 'Student' }) || []
      const signature = POS_GROUPS.map((group) => (wordBank[group] || []).slice(0, 8).map((word) => word.label).join(',')).join('|')
      signatures.set(themeId, signature)

      frames.forEach((frame) => {
        if (!frame.blanks?.length) {
          this.addIssue({
            id: `level3:${themeId}:${frame.id}:no-blanks`,
            mode: 'level3',
            screen: 'sentenceBuilder',
            theme: themeId,
            severity: 'critical',
            category: QA_CATEGORIES.partsOfSpeech,
            persona: 'emergentReader',
            description: 'Sentence frame has no explicit blanks.',
            expected: 'Each Level 3 frame has explicit, labeled part-of-speech blanks.',
            actual: frame.template || '',
            likelyFiles: ['src/level3/level3FrameBuilder.js'],
            suggestedFix: 'Define blanks from storyPlan instead of relying on generic parsing.',
            autoFixable: true,
          })
        }
        frame.blanks?.forEach((blank) => {
          if (!blank.partOfSpeech || !blank.semanticRole) {
            this.addIssue({
              id: `level3:${themeId}:${frame.id}:${blank.id}:missing-pos`,
              mode: 'level3',
              screen: 'sentenceBuilder',
              theme: themeId,
              severity: 'critical',
              category: QA_CATEGORIES.partsOfSpeech,
              persona: 'emergentReader',
              description: 'A blank is missing part-of-speech or semantic role metadata.',
              expected: 'Every blank names what kind of word can fill it.',
              actual: JSON.stringify(blank),
              likelyFiles: ['src/level3/level3FrameBuilder.js'],
              suggestedFix: 'Attach partOfSpeech and semanticRole to every blank.',
              autoFixable: true,
            })
          }
          ;(blank.choices || []).forEach((word) => {
            if (!word.partOfSpeech) {
              this.addIssue({
                id: `level3:${themeId}:${frame.id}:${blank.id}:${word.label}:word-missing-pos`,
                mode: 'level3',
                screen: 'wordBank',
                theme: themeId,
                severity: 'critical',
                category: QA_CATEGORIES.partsOfSpeech,
                persona: 'emergentReader',
                description: 'A word tile is missing part-of-speech metadata.',
                expected: 'Every word tile has a partOfSpeech.',
                actual: JSON.stringify(word),
                likelyFiles: ['src/level3/level3WordBankBuilder.js'],
                suggestedFix: 'Normalize word metadata before rendering.',
                autoFixable: true,
              })
            }
            const validation = this.level3Validation.validateWordFitsBlank?.(word, blank, { expectedThemeFamily: plan.themeIdentity?.themeFamily })
            if (validation && !validation.ok) {
              this.addIssue({
                id: `level3:${themeId}:${frame.id}:${blank.id}:${word.label}:word-does-not-fit`,
                mode: 'level3',
                screen: 'wordBank',
                theme: themeId,
                severity: 'critical',
                category: QA_CATEGORIES.partsOfSpeech,
                persona: 'emergentReader',
                description: 'A word can fill an incompatible blank.',
                expected: 'Nouns fill noun blanks, verbs fill verb blanks, feelings fill feeling blanks, and places fill place blanks.',
                actual: `${word.label} (${word.partOfSpeech}) -> ${blank.partOfSpeech}`,
                likelyFiles: ['src/level3/level3WordValidation.js'],
                suggestedFix: 'Strengthen blank compatibility filtering.',
                autoFixable: true,
              })
            }
          })
        })
      })
    })

    const uniqueSignatures = new Set(signatures.values())
    if (samplePlans.length > 3 && uniqueSignatures.size <= 2) {
      this.addIssue({
        id: 'level3:wordbank:same-across-themes',
        mode: 'level3',
        screen: 'wordBank',
        severity: 'critical',
        category: QA_CATEGORIES.partsOfSpeech,
        persona: 'emergentReader',
        description: 'Word banks look identical across unrelated themes.',
        expected: 'Word banks should change by theme.',
        actual: `${uniqueSignatures.size} unique signatures for ${samplePlans.length} plans`,
        likelyFiles: ['src/level3/level3WordBankBuilder.js'],
        suggestedFix: 'Blend theme words and problem-chain words into every bank.',
        autoFixable: true,
      })
    }

    const styleText = this.sourceFiles['src/level3/level3Styles.css'] || ''
    const hasColors = ['blue', 'green', 'purple', 'pink', 'orange'].every((color) => styleText.includes(`--${color}`) || styleText.includes(color))
    if (!hasColors) {
      this.addIssue({
        id: 'level3:style:missing-pos-colors',
        mode: 'level3',
        screen: 'sentenceBuilder',
        severity: 'critical',
        category: QA_CATEGORIES.partsOfSpeech,
        persona: 'emergentReader',
        description: 'Level 3 style is missing required part-of-speech color coding.',
        expected: 'Noun blue, verb green, adjective purple, feeling pink, place orange.',
        actual: 'Required color markers were not found in level3Styles.css.',
        likelyFiles: ['src/level3/level3Styles.css'],
        suggestedFix: 'Add explicit part-of-speech color classes.',
        autoFixable: true,
      })
    }

    this.scoreScreen({
      mode: 'level3',
      screen: 'partsOfSpeech',
      persona: 'emergentReader',
      scores: {
        clarity: 5,
        accessibility: 4,
        engagement: 4,
        storyCoherence: this.issues.some((issue) => issue.mode === 'level3' && issue.category === QA_CATEGORIES.storyCoherence) ? 3 : 5,
        partsOfSpeech: this.issues.some((issue) => issue.mode === 'level3' && issue.category === QA_CATEGORIES.partsOfSpeech) ? 3 : 5,
        animationSync: 4,
        audioSupport: 4,
        visualQuality: /worksheet/i.test(styleText) ? 3 : 4,
        modeConsistency: 4,
        safety: 4,
      },
    })
  }

  validateSharedFinalPlayback() {
    const storyScreen = this.sourceFiles['src/components/StoryScreen.jsx'] || ''
    const level3Final = this.sourceFiles['src/level3/Level3FinalPlayback.jsx'] || ''
    const finalPlayback = this.sourceFiles['src/storyPlayback/FinalStoryPlayback.jsx'] || ''
    const finalAnimation = this.sourceFiles['src/storyPlayback/FinalStoryAnimationPanel.jsx'] || ''

    const checks = [
      ['touch', storyScreen.includes('FinalStoryPlayback')],
      ['eyeGaze', storyScreen.includes('modeForPlayback') && storyScreen.includes('FinalStoryPlayback')],
      ['level3', level3Final.includes('FinalStoryPlayback')],
    ]
    checks.forEach(([mode, ok]) => {
      if (!ok) {
        this.addIssue({
          id: `finalPlayback:${mode}:not-shared`,
          mode,
          screen: 'finalPlayback',
          severity: 'critical',
          category: QA_CATEGORIES.modeConsistency,
          persona: 'teacherReviewer',
          description: `${mode} does not route through shared FinalStoryPlayback.`,
          expected: 'Touch, Eye Gaze, and Level 3 all use FinalStoryPlayback.',
          actual: 'Shared route not found.',
          likelyFiles: ['src/components/StoryScreen.jsx', 'src/level3/Level3FinalPlayback.jsx'],
          suggestedFix: 'Render FinalStoryPlayback for every final story route.',
          autoFixable: true,
        })
      }
    })

    ;['FinalStoryTextPanel', 'FinalStoryAnimationPanel', 'FinalStoryControls'].forEach((token) => {
      if (!finalPlayback.includes(token)) {
        this.addIssue({
          id: `finalPlayback:missing-${token}`,
          mode: 'finalPlayback',
          screen: 'finalPlayback',
          severity: 'critical',
          category: QA_CATEGORIES.modeConsistency,
          persona: 'teacherReviewer',
          description: `Final playback is missing ${token}.`,
          expected: 'Final playback has text panel, animation panel, and read controls.',
          actual: finalPlayback.slice(0, 120),
          likelyFiles: ['src/storyPlayback/FinalStoryPlayback.jsx'],
          suggestedFix: 'Use the shared final playback component structure.',
          autoFixable: true,
        })
      }
    })

    if (/StoryCartoonScene|Level3AnimationEngine|sentence guessing/i.test(finalAnimation + storyScreen + level3Final)) {
      this.addIssue({
        id: 'finalPlayback:legacy-animation-active',
        mode: 'finalPlayback',
        screen: 'animation',
        severity: 'critical',
        category: QA_CATEGORIES.modeConsistency,
        persona: 'animationReviewer',
        description: 'Legacy animation route is active in final playback.',
        expected: 'Final playback uses storybook animation from storyPlan.',
        actual: 'Legacy route token found.',
        likelyFiles: ['src/storyPlayback/FinalStoryAnimationPanel.jsx', 'src/components/StoryScreen.jsx'],
        suggestedFix: 'Remove old animation imports from final playback.',
        autoFixable: true,
      })
    }

    this.scoreScreen({
      mode: 'finalPlayback',
      screen: 'sharedPlayback',
      persona: 'teacherReviewer',
      scores: {
        clarity: 4,
        accessibility: 4,
        engagement: 4,
        storyCoherence: 5,
        partsOfSpeech: 4,
        animationSync: this.issues.some((issue) => issue.mode === 'finalPlayback' && issue.category === QA_CATEGORIES.animationSync) ? 3 : 5,
        audioSupport: 4,
        visualQuality: 4,
        modeConsistency: this.issues.some((issue) => issue.screen === 'finalPlayback') ? 3 : 5,
        safety: 4,
      },
    })
  }

  validateHumanAnimationSync(walkthroughs = null) {
    const targets = walkthroughs || this.getThemes().slice(0, 20).map((theme, index) => this.buildWalkthrough(theme, index))
    targets.forEach((walkthrough) => {
      const plan = walkthrough.plan
      const themeId = walkthrough.theme?.id || plan.themeIdentity?.themeId || 'theme'
      const lines = walkthrough.story.length ? walkthrough.story : this.buildStoryLinesFromPlan(plan)
      lines.forEach((line, index) => {
        const scene = this.sceneDirector.buildStorybookScenePlan?.({ storyPlan: plan, line, pageIndex: index, mode: 'humanQa' }) || {}
        const sentence = clean(line.polishedText || line.text || line.sentence || scene.sentence)
        const propLabel = clean(scene.prop?.label || plan.problem?.objectLabel || plan.goal?.objectLabel)

        const studentEntityText = `${scene.student?.entityType || ''} ${scene.student?.role || ''}`
        const shouldRenderAnimal = /^(?:animal|dog|cat|fox|owl|bunny|deer|penguin|dragon|dinosaur)$/i.test(scene.student?.entityType || '')
          || /\b(?:dog|cat|fox|owl|bunny|deer|penguin|dragon|dinosaur)\b/i.test(studentEntityText)
        if (shouldRenderAnimal && /student|humanRole/i.test(scene.student?.actorKey || '')) {
          this.addIssue({
            id: `animation:${themeId}:${index}:animal-renders-human`,
            mode: 'finalPlayback',
            screen: 'animation',
            theme: themeId,
            severity: 'critical',
            category: QA_CATEGORIES.animationSync,
            persona: 'animationReviewer',
            description: 'Animal hero appears to render with a human actor key.',
            expected: 'Animal hero text renders animal actor.',
            actual: `${scene.student.role} -> ${scene.student.actorKey}`,
            likelyFiles: ['src/animation/storybook/storybookActorAssetKeys.js', 'src/assets/cartoon/generated'],
            suggestedFix: 'Map animal entity types to exact generated actor sprite keys.',
            autoFixable: true,
          })
        }

        if (scene.prop?.visible && propLabel && !includesWord(sentence, propLabel) && !['helper', 'endingFeeling'].includes(scene.beat)) {
          this.addIssue({
            id: `animation:${themeId}:${index}:prop-sentence-mismatch`,
            mode: 'finalPlayback',
            screen: 'animation',
            theme: themeId,
            severity: 'major',
            category: QA_CATEGORIES.animationSync,
            persona: 'animationReviewer',
            description: 'Animation prop label does not match the sentence.',
            expected: 'Visible prop should be the object in the current sentence or story plan.',
            actual: `${sentence} / prop: ${propLabel}`,
            likelyFiles: ['src/animation/storybook/storybookSceneDirector.js'],
            suggestedFix: 'Choose prop per beat from storyPlan instead of guessing from old sentence text.',
            autoFixable: true,
          })
        }

        if (GENERIC_PROP_KEYS.has(scene.prop?.key) && !/clue|card|map|book|answer/i.test(propLabel)) {
          this.addIssue({
            id: `animation:${themeId}:${index}:generic-prop-key`,
            mode: 'finalPlayback',
            screen: 'animation',
            theme: themeId,
            severity: 'major',
            category: QA_CATEGORIES.animationSync,
            persona: 'animationReviewer',
            description: 'Animation uses a generic prop key for a specific story object.',
            expected: 'Specific object maps to a specific prop key.',
            actual: `${propLabel} -> ${scene.prop?.key}`,
            likelyFiles: ['src/animation/storybook/storybookArtRegistry.js'],
            suggestedFix: 'Add a prop alias or infer a specific prop key.',
            autoFixable: true,
          })
        }

        if (!scene.backgroundKey || scene.backgroundKey === 'storybook') {
          this.addIssue({
            id: `animation:${themeId}:${index}:generic-background`,
            mode: 'finalPlayback',
            screen: 'animation',
            theme: themeId,
            severity: 'major',
            category: QA_CATEGORIES.animationSync,
            persona: 'animationReviewer',
            description: 'Animation uses a generic background for a specific story.',
            expected: 'Background should match theme or setting.',
            actual: `${plan.setting?.label || ''} -> ${scene.backgroundKey || ''}`,
            likelyFiles: ['src/animation/storybook/storybookArtRegistry.js'],
            suggestedFix: 'Add background mapping from themeIdentity or setting.',
            autoFixable: true,
          })
        }

        if (scene.beat === 'helper' && !scene.helper?.visible) {
          this.addIssue({
            id: `animation:${themeId}:${index}:helper-not-visible`,
            mode: 'finalPlayback',
            screen: 'animation',
            theme: themeId,
            severity: 'major',
            category: QA_CATEGORIES.animationSync,
            persona: 'animationReviewer',
            description: 'Helper beat does not show the helper.',
            expected: 'Helper appears from helper beat onward.',
            actual: JSON.stringify(scene.helper || {}),
            likelyFiles: ['src/animation/storybook/storybookSceneDirector.js'],
            suggestedFix: 'Set helper.visible based on story beat.',
            autoFixable: true,
          })
        }
      })
    })

    this.scoreScreen({
      mode: 'finalPlayback',
      screen: 'animationSync',
      persona: 'animationReviewer',
      scores: {
        clarity: 4,
        accessibility: 4,
        engagement: 4,
        storyCoherence: 5,
        partsOfSpeech: 4,
        animationSync: this.issues.some((issue) => issue.category === QA_CATEGORIES.animationSync) ? 3 : 5,
        audioSupport: 4,
        visualQuality: 4,
        modeConsistency: 5,
        safety: 4,
      },
    })
  }

  validateHumanEyeGazeUX() {
    const profile = this.engagementSettings.resolveEngagementSettings?.({ selectionProfile: 'accessible' })
      || this.engagementSettings.DEFAULT_ENGAGEMENT_SETTINGS
      || {}
    const trackerProfile = this.cameraTracker.TRACKING_PROFILES?.accessible || {}
    const simulated = []
    let progress = 0
    let target = null
    const sequence = [
      { currentTarget: null, quality: { level: 'strong', score: 0.9 }, dt: 0.2 },
      { currentTarget: 'left', quality: { level: 'strong', score: 0.92 }, dt: 0.5 },
      { currentTarget: null, quality: { level: 'medium', score: 0.52 }, dt: 0.18 },
      { currentTarget: 'left', quality: { level: 'strong', score: 0.93 }, dt: 0.55 },
      { currentTarget: 'left', quality: { level: 'weak', score: 0.2 }, dt: 0.2 },
      { currentTarget: 'left', quality: { level: 'strong', score: 0.94 }, dt: 0.65 },
    ]
    sequence.forEach((step) => {
      const result = this.cameraTracker.updateDwellProgress?.({
        currentTarget: step.currentTarget,
        previousTarget: target,
        deltaSeconds: step.dt,
        quality: step.quality,
        isNearTarget: step.currentTarget === 'left',
        selectionEnabled: true,
        presentationReady: true,
        progress,
        holdSeconds: profile.dwellSeconds || trackerProfile.holdSeconds || 1.35,
        holdGraceSeconds: profile.holdGraceSeconds || trackerProfile.holdGraceSeconds || 0.5,
        holdDecayRate: profile.holdDecayRate || trackerProfile.holdDecayRate || 0.2,
        profile: trackerProfile,
      }) || { progress, target, completed: false }
      progress = result.progress
      target = result.target
      simulated.push(result)
    })

    const completed = simulated.some((item) => item.completed || item.progress >= 0.95)
    const resetTooHard = simulated.some((item, index) => index > 1 && simulated[index - 1].progress > 0.35 && item.progress < 0.1)
    const source = `${this.sourceFiles['src/components/ChoiceScreen.jsx'] || ''}\n${this.sourceFiles['src/components/CameraTracker.jsx'] || ''}`

    if (!source.includes('selectionActive') || !source.includes('isPromptReading') || !source.includes('Now choose')) {
      this.addIssue({
        id: 'eyeGaze:prompt-gating-missing',
        mode: 'eyeGaze',
        screen: 'choices',
        severity: 'critical',
        category: QA_CATEGORIES.safety,
        persona: 'eyeGazeStudent',
        description: 'Eye Gaze selection does not clearly wait for prompt completion.',
        expected: 'Prompt and choices are read before selection activates.',
        actual: 'Prompt gating tokens missing.',
        likelyFiles: ['src/components/ChoiceScreen.jsx'],
        suggestedFix: 'Gate selection with promptReady/isPromptReading and a Now choose state.',
        autoFixable: true,
      })
    }
    if (!source.includes('choice-gaze-star') || !source.includes('dwell')) {
      this.addIssue({
        id: 'eyeGaze:visible-dwell-missing',
        mode: 'eyeGaze',
        screen: 'choices',
        severity: 'major',
        category: QA_CATEGORIES.accessibility,
        persona: 'eyeGazeStudent',
        description: 'Eye Gaze does not expose a visible star cursor or dwell ring.',
        expected: 'Large cursor and dwell progress are visible.',
        actual: 'Cursor/dwell tokens missing.',
        likelyFiles: ['src/components/ChoiceScreen.jsx', 'src/components/ChoiceScreen.css'],
        suggestedFix: 'Render star cursor and card dwell progress.',
        autoFixable: true,
      })
    }
    if (resetTooHard) {
      this.addIssue({
        id: 'eyeGaze:dwell-resets-too-hard',
        mode: 'eyeGaze',
        screen: 'choices',
        severity: 'major',
        category: QA_CATEGORIES.accessibility,
        persona: 'eyeGazeStudent',
        description: 'Brief wobble or tracking loss resets dwell progress too aggressively.',
        expected: 'Brief gaze wobble should decay progress gently.',
        actual: JSON.stringify(simulated),
        likelyFiles: ['src/components/CameraTracker.jsx'],
        suggestedFix: 'Use hold grace and slow decay for off-target/weak tracking states.',
        autoFixable: true,
      })
    }
    if (!completed && progress < 0.65) {
      this.addIssue({
        id: 'eyeGaze:selection-unreliable',
        mode: 'eyeGaze',
        screen: 'choices',
        severity: 'critical',
        category: QA_CATEGORIES.accessibility,
        persona: 'eyeGazeStudent',
        description: 'Simulated gaze sequence does not make reliable progress toward selection.',
        expected: 'Near-card gaze with brief wobble should still complete or nearly complete selection.',
        actual: JSON.stringify(simulated),
        likelyFiles: ['src/components/CameraTracker.jsx'],
        suggestedFix: 'Tune accessible dwell timing, target margin, and grace.',
        autoFixable: true,
      })
    }
    if ((profile.targetMargin || 0) < 0.20 || (profile.dwellSeconds || 9) > 1.6) {
      this.addIssue({
        id: 'eyeGaze:profile-not-accessible-enough',
        mode: 'eyeGaze',
        screen: 'choices',
        severity: 'major',
        category: QA_CATEGORIES.accessibility,
        persona: 'eyeGazeStudent',
        description: 'Default Eye Gaze profile is not forgiving enough.',
        expected: 'Accessible profile uses generous target margins and practical dwell timing.',
        actual: JSON.stringify(profile),
        likelyFiles: ['src/engagement/engagementSettings.js'],
        suggestedFix: 'Use accessible/veryAccessible profile defaults.',
        autoFixable: true,
      })
    }

    this.addObservation({
      persona: 'eyeGazeStudent',
      message: 'Eye Gaze simulation checked prompt gating, target margin, wobble, tracking loss, and dwell progress.',
      metrics: {
        selectionSuccessRate: completed || progress >= 0.65 ? 1 : 0,
        averageDwellTime: profile.dwellSeconds || trackerProfile.holdSeconds,
        falseStarts: resetTooHard ? 1 : 0,
        progressResetCount: resetTooHard ? 1 : 0,
        targetSwitchCount: 0,
        cursorJumpCount: source.includes('limitCursorStep') ? 0 : 1,
      },
    })
    this.scoreScreen({
      mode: 'eyeGaze',
      screen: 'gazeInteraction',
      persona: 'eyeGazeStudent',
      scores: {
        clarity: 4,
        accessibility: this.issues.some((issue) => issue.mode === 'eyeGaze' && issue.category === QA_CATEGORIES.accessibility) ? 3 : 5,
        engagement: 4,
        storyCoherence: 4,
        partsOfSpeech: 4,
        animationSync: 4,
        audioSupport: 4,
        visualQuality: 4,
        modeConsistency: 5,
        safety: this.issues.some((issue) => issue.mode === 'eyeGaze' && issue.category === QA_CATEGORIES.safety) ? 3 : 5,
      },
    })
  }

  validateHumanTouchUX() {
    const accessibleSource = `${this.sourceFiles['src/accessibility/GazeTargetProvider.jsx'] || ''}\n${this.sourceFiles['src/accessibility/AccessibleChoiceCard.jsx'] || ''}`
    const level3Css = this.sourceFiles['src/level3/level3Styles.css'] || ''
    const choiceCss = this.sourceFiles['src/components/ChoiceScreen.css'] || ''
    const finalCss = this.sourceFiles['src/storyPlayback/finalStoryStyles.css'] || ''

    if (!accessibleSource.includes(`MIN_TOUCH_TARGET_SIZE = ${MIN_TOUCH_TARGET}`)) {
      this.addIssue({
        id: 'touch:min-target-constant',
        mode: 'touch',
        screen: 'all',
        severity: 'critical',
        category: QA_CATEGORIES.accessibility,
        persona: 'touchMotorNeeds',
        description: 'Touch minimum target size constant is missing or too small.',
        expected: `${MIN_TOUCH_TARGET}px minimum target size.`,
        actual: 'Minimum target constant not found.',
        likelyFiles: ['src/accessibility/GazeTargetProvider.jsx'],
        suggestedFix: 'Set MIN_TOUCH_TARGET_SIZE to at least 72.',
        autoFixable: true,
      })
    }
    if (!accessibleSource.includes(`MIN_GAZE_TARGET_SIZE = ${MIN_GAZE_TARGET}`)) {
      this.addIssue({
        id: 'touch:gaze-target-constant',
        mode: 'eyeGaze',
        screen: 'all',
        severity: 'major',
        category: QA_CATEGORIES.accessibility,
        persona: 'eyeGazeStudent',
        description: 'Eye gaze target minimum is missing or too small.',
        expected: `${MIN_GAZE_TARGET}px or larger target regions.`,
        actual: 'Minimum gaze constant not found.',
        likelyFiles: ['src/accessibility/GazeTargetProvider.jsx'],
        suggestedFix: 'Set MIN_GAZE_TARGET_SIZE to at least 96.',
        autoFixable: true,
      })
    }
    if (!/min-height:\s*5rem|min-height:\s*(8[0-9]|9[0-9]|1[0-9]{2})px/.test(level3Css)) {
      this.addIssue({
        id: 'touch:level3-word-tile-small',
        mode: 'level3',
        screen: 'wordBank',
        severity: 'major',
        category: QA_CATEGORIES.accessibility,
        persona: 'touchMotorNeeds',
        description: 'Level 3 word tiles may be too small for touch.',
        expected: 'Word tiles are at least 72px tall, preferably larger.',
        actual: 'No large min-height found for word tiles.',
        likelyFiles: ['src/level3/level3Styles.css'],
        suggestedFix: 'Set word tiles to at least 5rem min-height.',
        autoFixable: true,
      })
    }
    ;['Back', 'More', 'Shuffle', 'Next', 'Help'].forEach((label) => {
      const sources = `${level3Css}\n${choiceCss}\n${finalCss}\n${this.sourceFiles['src/level3/Level3CheckStory.jsx'] || ''}\n${this.sourceFiles['src/level3/Level3WorldScreen.jsx'] || ''}\n${this.sourceFiles['src/level3/Level3HelpPanel.jsx'] || ''}\n${this.sourceFiles['src/storyPlayback/FinalStoryControls.jsx'] || ''}`
      if (!sources.includes(label) && label !== 'More') {
        this.addIssue({
          id: `touch:missing-${label.toLowerCase()}-control`,
          mode: 'touch',
          screen: 'controls',
          severity: 'minor',
          category: QA_CATEGORIES.clarity,
          persona: 'touchMotorNeeds',
          description: `${label} control was not found in the active accessible screens.`,
          expected: 'Common controls are easy to find.',
          actual: `${label} token missing.`,
          likelyFiles: ['src/level3/Level3CheckStory.jsx', 'src/storyPlayback/FinalStoryControls.jsx'],
          suggestedFix: `Add or clarify ${label} control.`,
          autoFixable: false,
        })
      }
    })

    this.scoreScreen({
      mode: 'touch',
      screen: 'touchTargets',
      persona: 'touchMotorNeeds',
      scores: {
        clarity: 4,
        accessibility: this.issues.some((issue) => issue.mode === 'touch' && issue.category === QA_CATEGORIES.accessibility) ? 3 : 5,
        engagement: 4,
        storyCoherence: 4,
        partsOfSpeech: 4,
        animationSync: 4,
        audioSupport: 4,
        visualQuality: 4,
        modeConsistency: 4,
        safety: 4,
      },
    })
  }

  validateHumanSoundAndCelebration() {
    const volumes = this.soundEffects.SOUND_EFFECT_VOLUMES || {}
    const choiceSource = this.sourceFiles['src/components/ChoiceScreen.jsx'] || ''
    const builderAudio = this.sourceFiles['src/audio/storyBuilderAudio.js'] || ''
    const soundEffectsSource = this.sourceFiles['src/audio/soundEffects.js'] || ''
    const required = ['selectionSuccess', 'selectionCelebration', 'dwellHalfway']

    required.forEach((key) => {
      if (!Number.isFinite(volumes[key])) {
        this.addIssue({
          id: `sound:${key}:missing`,
          mode: 'all',
          screen: 'sound',
          severity: key === 'selectionSuccess' ? 'critical' : 'major',
          category: QA_CATEGORIES.audioSupport,
          persona: 'aacUser',
          description: `${key} sound is missing.`,
          expected: 'Choice, dwell, success, and celebration sounds exist.',
          actual: JSON.stringify(volumes),
          likelyFiles: ['src/utils/soundEffects.js'],
          suggestedFix: `Add ${key} volume and playback branch.`,
          autoFixable: true,
        })
      }
    })
    if ((volumes.selectionSuccess || 0) <= (volumes.gazeEnterCard || 0)) {
      this.addIssue({
        id: 'sound:success-too-quiet',
        mode: 'all',
        screen: 'sound',
        severity: 'major',
        category: QA_CATEGORIES.audioSupport,
        persona: 'sensoryReviewer',
        description: 'Selection success sound is not stronger than hover/gaze sound.',
        expected: 'Success should be clearly more celebratory than hover.',
        actual: JSON.stringify(volumes),
        likelyFiles: ['src/utils/soundEffects.js'],
        suggestedFix: 'Raise success volume or lower hover volume.',
        autoFixable: true,
      })
    }
    if (!choiceSource.includes('soundEnabled') || !soundEffectsSource.includes('reducedSensory')) {
      this.addIssue({
        id: 'sound:settings-not-respected',
        mode: 'all',
        screen: 'sound',
        severity: 'critical',
        category: QA_CATEGORIES.audioSupport,
        persona: 'sensoryReviewer',
        description: 'Sound settings or reduced sensory mode are not clearly respected.',
        expected: 'Sounds respect sound enabled and reduced sensory mode.',
        actual: 'soundEnabled/reducedSensory token missing.',
        likelyFiles: ['src/components/ChoiceScreen.jsx', 'src/audio/soundEffects.js'],
        suggestedFix: 'Gate all generated sounds through settings.',
        autoFixable: true,
      })
    }
    if (!builderAudio.includes('storyComplete') || !builderAudio.includes('wordPicked')) {
      this.addIssue({
        id: 'sound:level3-events-missing',
        mode: 'level3',
        screen: 'sound',
        severity: 'major',
        category: QA_CATEGORIES.audioSupport,
        persona: 'aacUser',
        description: 'Level 3 word/sentence sounds are incomplete.',
        expected: 'Word selected, sentence completed, and story complete sounds exist.',
        actual: 'Required motif token missing.',
        likelyFiles: ['src/audio/storyBuilderAudio.js'],
        suggestedFix: 'Add Level 3 event motifs.',
        autoFixable: true,
      })
    }

    this.scoreScreen({
      mode: 'all',
      screen: 'soundAndCelebration',
      persona: 'sensoryReviewer',
      scores: {
        clarity: 4,
        accessibility: 4,
        engagement: 5,
        storyCoherence: 4,
        partsOfSpeech: 4,
        animationSync: 4,
        audioSupport: this.issues.some((issue) => issue.category === QA_CATEGORIES.audioSupport) ? 3 : 5,
        visualQuality: 4,
        modeConsistency: 4,
        safety: 4,
      },
    })
  }

  validateHumanKeyboardSafety() {
    const keyboard = this.context.keyboardEffects || {}
    const events = [
      { key: 'a' },
      { key: '7' },
      { key: ' ' },
      { key: 'Enter' },
      { key: 'Escape' },
      { key: 'ArrowLeft' },
      { key: 'F1' },
      { key: 'F12' },
      { key: 'ArrowRight', altKey: true },
      { key: 's', ctrlKey: true },
    ]
    const results = events.map((event) => {
      const calls = []
      const mockEvent = {
        ...event,
        target: { tagName: 'div', getAttribute: () => null, closest: () => null },
        preventDefault: () => calls.push('preventDefault'),
        stopPropagation: () => calls.push('stopPropagation'),
      }
      return { event, result: keyboard.handleKeyboardSafetyEvent?.(mockEvent, {}) || {}, calls }
    })
    const inputEvent = {
      key: 'a',
      target: { tagName: 'input', getAttribute: () => null, closest: () => null },
      preventDefault: () => {},
      stopPropagation: () => {},
    }
    const inputResult = keyboard.handleKeyboardSafetyEvent?.(inputEvent, {}) || {}
    const unprotected = results.filter((entry) => !entry.result.prevented)

    if (unprotected.length) {
      this.addIssue({
        id: 'keyboard:unsafe-keys-not-captured',
        mode: 'all',
        screen: 'keyboardSafety',
        severity: 'critical',
        category: QA_CATEGORIES.safety,
        persona: 'teacherReviewer',
        description: 'Some random/story keys are not captured by keyboard safety.',
        expected: 'Letters, numbers, arrows, F keys, Escape, and modifier keys cannot corrupt story state.',
        actual: JSON.stringify(unprotected),
        likelyFiles: ['src/engagement/keyboardEffects.js'],
        suggestedFix: 'Prevent and stop propagation for story-screen stray keys.',
        autoFixable: true,
      })
    }
    if (!inputResult.ignored) {
      this.addIssue({
        id: 'keyboard:name-input-blocked',
        mode: 'all',
        screen: 'nameScreen',
        severity: 'critical',
        category: QA_CATEGORIES.safety,
        persona: 'teacherReviewer',
        description: 'Keyboard safety would block normal text input.',
        expected: 'Name screen input still works normally.',
        actual: JSON.stringify(inputResult),
        likelyFiles: ['src/engagement/keyboardEffects.js'],
        suggestedFix: 'Ignore keyboard safety inside inputs/textareas/contenteditable.',
        autoFixable: true,
      })
    }

    this.scoreScreen({
      mode: 'all',
      screen: 'keyboardSafety',
      persona: 'teacherReviewer',
      scores: {
        clarity: 4,
        accessibility: 4,
        engagement: 4,
        storyCoherence: 4,
        partsOfSpeech: 4,
        animationSync: 4,
        audioSupport: 4,
        visualQuality: 4,
        modeConsistency: 4,
        safety: this.issues.some((issue) => issue.screen === 'keyboardSafety' || issue.screen === 'nameScreen') ? 3 : 5,
      },
    })
  }

  validateHumanClassroom() {
    this.addObservation({
      persona: 'teacherReviewer',
      message: `HumanClassroomValidator started with ${HUMAN_QA_PERSONAS.length} personas.`,
      personas: HUMAN_QA_PERSONAS.map((persona) => persona.label),
    })
    this.validateFullModeWalkthrough()
    this.validateHumanStoryCoherence()
    this.validateAllThemeLevel3Coverage()
    this.validateSharedFinalPlayback()
    this.validateHumanSoundAndCelebration()
    this.validateHumanKeyboardSafety()
  }

  run(scope = 'humanClassroom') {
    const before = this.issues.length
    switch (scope) {
      case 'fullModeWalkthrough':
        this.validateFullModeWalkthrough()
        break
      case 'humanStoryCoherence':
        this.validateHumanStoryCoherence()
        break
      case 'allThemeLevel3Coverage':
        this.validateAllThemeLevel3Coverage()
        break
      case 'level3PartsOfSpeechHuman':
        this.validateLevel3PartsOfSpeechHuman()
        break
      case 'sharedFinalPlayback':
        this.validateSharedFinalPlayback()
        break
      case 'humanAnimationSync':
        this.validateHumanAnimationSync()
        break
      case 'humanEyeGazeUX':
        this.validateHumanEyeGazeUX()
        break
      case 'humanTouchUX':
        this.validateHumanTouchUX()
        break
      case 'humanSound':
        this.validateHumanSoundAndCelebration()
        break
      case 'humanKeyboardSafety':
        this.validateHumanKeyboardSafety()
        break
      case 'humanClassroom':
      default:
        this.validateHumanClassroom()
        break
    }
    this.addObservation({
      persona: 'teacherReviewer',
      message: `${scope} completed with ${this.issues.length - before} new issues.`,
      mode: modeFromScope(scope),
    })
    return this.report(scope)
  }

  report(scope = 'humanClassroom') {
    return buildHumanQaReport({
      scope,
      scores: this.scores,
      issues: this.issues,
      observations: this.observations,
      fixesApplied: this.fixNotes,
      metadata: {
        personas: HUMAN_QA_PERSONAS,
        blockingIssueCount: this.issues.filter(isBlockingIssue).length,
      },
    })
  }
}

export default HumanClassroomValidator
