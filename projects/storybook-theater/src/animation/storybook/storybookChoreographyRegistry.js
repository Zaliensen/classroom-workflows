const STORYBOOK_BEATS = [
  'hero',
  'setting',
  'goal',
  'problem',
  'helper',
  'attempt',
  'climaxAction',
  'solution',
  'endingFeeling',
]

const FRAME_DURATIONS = {
  finalPlayback: 5200,
  level3: 4200,
  eyeGaze: 1,
}

const STORYBOOK_SAFE_ZONES = {
  touchSafe: { top: 0, left: 0, right: 0, bottom: 0 },
  gazeSafe: { top: 0, left: 0, right: 0, bottom: 0 },
  level3Safe: { top: 0, left: 0, right: 0, bottom: 35 },
}

const ACTION_ALIASES = {
  restore: 'restore',
  grow: 'grow',
  light: 'light',
  clear: 'clear',
  makeSafe: 'makeSafe',
  callForHelp: 'call',
  complete: 'celebrate',
  goal: 'noticeGoal',
  setting: 'lookAround',
}

const STATE_INTENT = {
  hidden: 'revealHidden',
  missing: 'searchMissing',
  lost: 'rescueLost',
  dry: 'restoreDry',
  dim: 'lightDim',
  dark: 'lightDark',
  blocked: 'clearBlocked',
  blocking: 'clearBlocked',
  fallen: 'standSafe',
  flat: 'fixFlat',
  broken: 'fixBroken',
  stuck: 'freeStuck',
  locked: 'unlockLocked',
  confusing: 'solveConfusing',
  spilled: 'cleanMessy',
  messy: 'cleanMessy',
}

const CHAIN_INTENTS = {
  forestMagicSeedHidden: 'forestSeedReveal',
  forestMagicSeedDry: 'forestSeedGrow',
  forestPathBlockedByLog: 'forestPathClear',
  forestLanternDim: 'forestLanternLight',
  protectCastleShieldMissing: 'castleShieldFind',
  protectCastleGateBlocked: 'castleGateOpen',
  missingBasketball: 'basketballFind',
  flatBasketball: 'basketballInflate',
  secretPlanConfusing: 'secretPlanSolve',
  vaultDoorLocked: 'vaultDoorUnlock',
  holidayGiftMissing: 'giftFind',
  christmasGiftMissing: 'giftFind',
  christmasTreeGiftMissing: 'giftUnderTreeFind',
  rescueLostGroup: 'rescueGroupReturn',
  rescueRadioMissing: 'rescueRadioFind',
  rescueFirstAidKitMissing: 'firstAidKitFind',
  rescuePathBlocked: 'rescuePathClear',
  missingEggs: 'eggBasketFind',
  cityCrosswalkSignMissing: 'crosswalkSignPlace',
  citySafetyConeFallen: 'safetyConeStand',
  cityTrafficLightDark: 'trafficLightRepair',
}

const INTENT_PHASES = {
  intro: [
    ['open', 'intro', 'hero', 'hero', 'none', 'wide', 'wave'],
    ['arrive', 'intro', 'heroAction', 'hero', 'sparkleTrail', 'medium', 'walk'],
    ['pose', 'intro', 'hero', 'main', 'softSparkles', 'reaction', 'presentChoice'],
  ],
  lookAround: [
    ['open', 'intro', 'hero', 'main', 'none', 'wide', 'lookLeft'],
    ['scan', 'intro', 'heroAction', 'main', 'softSparkles', 'medium', 'lookRight'],
    ['point', 'intro', 'heroAction', 'main', 'softSparkles', 'wide', 'pointRight'],
  ],
  noticeGoal: [
    ['open', 'intro', 'hero', 'main', 'none', 'wide', 'thinking'],
    ['reach', 'attempt', 'heroAction', 'main', 'lightbulb', 'medium', 'pointRight'],
    ['commit', 'attempt', 'heroAction', 'main', 'softSparkles', 'reaction', 'nod'],
  ],
  noticeProblem: [
    ['notice', 'problem', 'hero', 'problem', 'questionMark', 'wide', 'thinking'],
    ['inspect', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'pointRight'],
    ['plan', 'problem', 'heroAction', 'problem', 'lightbulb', 'reaction', 'think'],
  ],
  help: [
    ['enter', 'attempt', 'hero', 'main', 'none', 'wide', 'wave'],
    ['meet', 'attempt', 'heroAction', 'main', 'hearts', 'medium', 'presentChoice'],
    ['teamUp', 'attempt', 'heroAction', 'main', 'softSparkles', 'reaction', 'nod'],
  ],
  searchMissing: [
    ['lookAround', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'lookLeft'],
    ['searchNearPlace', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['findObject', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'presentChoice'],
    ['showObject', 'solution', 'heroCelebrate', 'resolved', 'softSparkles', 'payoff', 'celebrate'],
  ],
  revealHidden: [
    ['spotCover', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'think'],
    ['liftCover', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['revealProp', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['celebrateFind', 'celebration', 'heroCelebrate', 'resolved', 'softSparkles', 'payoff', 'celebrate'],
  ],
  forestSeedReveal: [
    ['noticeOldLeaves', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'think'],
    ['brushLeaves', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['seedAppears', 'solution', 'heroAction', 'resolved', 'lightBeam', 'propFocus', 'surprised'],
    ['seedGlows', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  forestSeedGrow: [
    ['noticeDrySeed', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'gentleConcern'],
    ['bringWater', 'attempt', 'heroAction', 'problem', 'waterShine', 'medium', 'pointRight'],
    ['seedSprouts', 'solution', 'heroAction', 'resolved', 'lightBeam', 'propFocus', 'surprised'],
    ['forestMagicReturns', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  forestPathClear: [
    ['seeMossyLog', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'gentleConcern'],
    ['pushTogether', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['pathOpens', 'solution', 'heroAction', 'resolved', 'shine', 'wide', 'surprised'],
    ['walkForward', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  forestLanternLight: [
    ['noticeDimLight', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'thinking'],
    ['addGlow', 'attempt', 'heroAction', 'problem', 'lightbulb', 'medium', 'pointRight'],
    ['lanternBrightens', 'solution', 'heroAction', 'resolved', 'lightBeam', 'propFocus', 'surprised'],
    ['trailGlows', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  restoreDry: [
    ['noticeDry', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'gentleConcern'],
    ['carefullyWater', 'attempt', 'heroAction', 'problem', 'waterShine', 'medium', 'pointRight'],
    ['readyAgain', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['celebrate', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  lightDim: [
    ['noticeDim', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'thinking'],
    ['checkLight', 'attempt', 'heroAction', 'problem', 'lightbulb', 'medium', 'pointRight'],
    ['lightReturns', 'solution', 'heroAction', 'resolved', 'lightBeam', 'propFocus', 'surprised'],
    ['safeGlow', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  lightDark: [
    ['noticeDark', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'thinking'],
    ['repairSignal', 'attempt', 'heroAction', 'problem', 'lightbulb', 'medium', 'pointRight'],
    ['signalOn', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['crossSafely', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  clearBlocked: [
    ['blockedView', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'gentleConcern'],
    ['workTogether', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['pathClear', 'solution', 'heroAction', 'resolved', 'shine', 'wide', 'surprised'],
    ['moveAhead', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  castleShieldFind: [
    ['emptyArmorySpot', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'thinking'],
    ['searchArmory', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['shieldFound', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['guardCastle', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  castleGateOpen: [
    ['blockedGate', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'gentleConcern'],
    ['clearGate', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['gateOpens', 'solution', 'heroAction', 'resolved', 'shine', 'wide', 'surprised'],
    ['castleSafe', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  basketballFind: [
    ['emptyBench', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'thinking'],
    ['lookBleachers', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['ballFound', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['teamReady', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  basketballInflate: [
    ['flatBall', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'gentleConcern'],
    ['usePump', 'attempt', 'heroAction', 'problem', 'motionLines', 'medium', 'pointRight'],
    ['ballBounces', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['gameStarts', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  secretPlanSolve: [
    ['symbolsConfusing', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'thinking'],
    ['matchSymbols', 'attempt', 'heroAction', 'problem', 'lightbulb', 'medium', 'think'],
    ['planMakesSense', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['nextStepClear', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  vaultDoorUnlock: [
    ['lockedDoor', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'gentleConcern'],
    ['findSwitch', 'attempt', 'heroAction', 'problem', 'lightbulb', 'medium', 'pointRight'],
    ['doorOpens', 'solution', 'heroAction', 'resolved', 'shine', 'wide', 'surprised'],
    ['lairGuarded', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  giftFind: [
    ['emptyGiftSpot', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'gentleConcern'],
    ['searchMarket', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['giftFound', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['giftShared', 'celebration', 'heroCelebrate', 'resolved', 'hearts', 'payoff', 'celebrate'],
  ],
  giftUnderTreeFind: [
    ['checkTree', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'thinking'],
    ['lookUnderTree', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['giftAppears', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['holidayCheer', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  rescueLost: [
    ['noticeLostGroup', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'gentleConcern'],
    ['followTrail', 'attempt', 'heroAction', 'problem', 'motionLines', 'medium', 'pointRight'],
    ['groupFound', 'solution', 'heroAction', 'resolved', 'hearts', 'wide', 'surprised'],
    ['everyoneSafe', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  rescueGroupReturn: [
    ['lostByTrail', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'gentleConcern'],
    ['trackFootprints', 'attempt', 'heroAction', 'problem', 'motionLines', 'medium', 'pointRight'],
    ['guideGroupBack', 'solution', 'heroAction', 'resolved', 'hearts', 'wide', 'surprised'],
    ['safeAtBase', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  rescueRadioFind: [
    ['missingRadioDesk', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'thinking'],
    ['checkAmbulance', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['radioFound', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['callForHelp', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  firstAidKitFind: [
    ['emptyKitSpot', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'thinking'],
    ['searchSupplyCart', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['kitFound', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['helpSafely', 'celebration', 'heroCelebrate', 'resolved', 'hearts', 'payoff', 'celebrate'],
  ],
  rescuePathClear: [
    ['branchBlocksTrail', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'gentleConcern'],
    ['moveBranch', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['trailClear', 'solution', 'heroAction', 'resolved', 'shine', 'wide', 'surprised'],
    ['reachGroup', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  eggBasketFind: [
    ['emptyBasket', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'gentleConcern'],
    ['followBunnyTrail', 'attempt', 'heroAction', 'problem', 'motionLines', 'medium', 'pointRight'],
    ['eggsFound', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['basketFull', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  crosswalkSignPlace: [
    ['missingSign', 'problem', 'heroAction', 'problem', 'questionMark', 'wide', 'gentleConcern'],
    ['findSign', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['placeSign', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['crosswalkSafe', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  safetyConeStand: [
    ['fallenCone', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'gentleConcern'],
    ['standCone', 'attempt', 'heroAction', 'problem', 'motionLines', 'medium', 'pointRight'],
    ['coneSafe', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['carsSlow', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  trafficLightRepair: [
    ['darkTrafficLight', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'thinking'],
    ['checkLightBox', 'attempt', 'heroAction', 'problem', 'lightbulb', 'medium', 'pointRight'],
    ['greenLightOn', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['crossSafely', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  standSafe: [
    ['noticeFallen', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'gentleConcern'],
    ['standUp', 'attempt', 'heroAction', 'problem', 'motionLines', 'medium', 'pointRight'],
    ['safeAgain', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['celebrate', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  fixFlat: [
    ['noticeFlat', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'gentleConcern'],
    ['pumpUp', 'attempt', 'heroAction', 'problem', 'motionLines', 'medium', 'pointRight'],
    ['readyAgain', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['celebrate', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  fixBroken: [
    ['noticeBroken', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'gentleConcern'],
    ['fixTogether', 'attempt', 'heroAction', 'problem', 'motionLines', 'medium', 'pointRight'],
    ['fixed', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['celebrate', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  freeStuck: [
    ['noticeStuck', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'gentleConcern'],
    ['wiggleFree', 'attempt', 'heroAction', 'problem', 'motionLines', 'medium', 'pointRight'],
    ['freeAgain', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['celebrate', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  unlockLocked: [
    ['noticeLocked', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'thinking'],
    ['findKey', 'attempt', 'heroAction', 'problem', 'lightbulb', 'medium', 'pointRight'],
    ['unlock', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['openPath', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  solveConfusing: [
    ['noticeConfusing', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'thinking'],
    ['matchClues', 'attempt', 'heroAction', 'problem', 'lightbulb', 'medium', 'think'],
    ['answerAppears', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['ideaReady', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  cleanMessy: [
    ['noticeMess', 'problem', 'heroAction', 'problem', 'questionMark', 'propFocus', 'gentleConcern'],
    ['cleanTogether', 'attempt', 'heroAction', 'problem', 'dustPuff', 'medium', 'pointRight'],
    ['cleanAgain', 'solution', 'heroAction', 'resolved', 'shine', 'propFocus', 'surprised'],
    ['celebrate', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'payoff', 'celebrate'],
  ],
  celebrate: [
    ['startCelebrate', 'celebration', 'heroCelebrate', 'resolved', 'softSparkles', 'wide', 'clap'],
    ['bigCelebrate', 'celebration', 'heroCelebrate', 'resolved', 'sparkles', 'medium', 'celebrate'],
    ['calmFinish', 'celebration', 'heroCelebrate', 'resolved', 'hearts', 'payoff', 'storyPose'],
  ],
}

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function normalizeAction(actionKey = '') {
  return ACTION_ALIASES[actionKey] || actionKey || 'help'
}

function chainIdFor(storyPlan = {}) {
  return storyPlan.problem?.chainId || storyPlan.meta?.chain?.chainId || ''
}

function intentFor({ storyPlan = {}, beat = 'story', actionKey = '' } = {}) {
  if (beat === 'hero') return 'intro'
  if (beat === 'setting') return 'lookAround'
  if (beat === 'goal') return 'noticeGoal'
  if (beat === 'helper') return 'help'
  if (beat === 'endingFeeling') return 'celebrate'
  if (beat === 'problem') return 'noticeProblem'

  const chainIntent = CHAIN_INTENTS[chainIdFor(storyPlan)]
  if (chainIntent && ['attempt', 'climaxAction', 'solution'].includes(beat)) return chainIntent

  const stateIntent = STATE_INTENT[storyPlan.problem?.state] || STATE_INTENT[storyPlan.scene?.stateStart]
  if (stateIntent && ['attempt', 'climaxAction', 'solution'].includes(beat)) return stateIntent

  const normalized = normalizeAction(actionKey || storyPlan.scene?.actionType)
  if (INTENT_PHASES[normalized]) return normalized
  if (['find', 'search'].includes(normalized)) return 'searchMissing'
  if (['fix'].includes(normalized)) return 'fixBroken'
  if (['open'].includes(normalized)) return 'unlockLocked'
  if (['makeSafe'].includes(normalized)) return 'standSafe'
  if (['rescue'].includes(normalized)) return 'rescueLost'
  if (['clean'].includes(normalized)) return 'cleanMessy'
  if (['pull', 'push', 'clear'].includes(normalized)) return 'clearBlocked'
  if (['light'].includes(normalized)) return 'lightDim'
  if (['grow', 'restore'].includes(normalized)) return 'restoreDry'
  if (['solve', 'read', 'count'].includes(normalized)) return 'solveConfusing'
  return 'help'
}

function choosePhaseRows(intent = 'help', beat = 'story') {
  const rows = INTENT_PHASES[intent] || INTENT_PHASES.help
  if (!['problem', 'attempt', 'climaxAction', 'solution'].includes(beat)) return rows
  if (beat === 'problem') return rows.slice(0, 2)
  if (beat === 'attempt') return rows.slice(1, 3)
  if (beat === 'climaxAction') return rows.slice(2, 4)
  if (beat === 'solution') return rows.slice(2)
  return rows
}

function rowToFrame(row, index, count, durationMs, context) {
  const [phase, scenePlateAsset, heroAsset, propAsset, effectKey, camera, gesture] = row
  return {
    index,
    phase,
    progress: count <= 1 ? 1 : index / (count - 1),
    durationMs: Math.max(1, Math.round(durationMs / Math.max(1, count))),
    choreographyId: context.choreographyId,
    choreographyIntent: context.intent,
    chainId: context.chainId,
    scenePlateAsset,
    heroAsset,
    helperAsset: ['helper', 'attempt', 'climaxAction', 'solution', 'endingFeeling'].includes(context.beat) ? 'helperAction' : 'helper',
    propAsset,
    effectKey,
    effectAsset: ['sparkles', 'softSparkles', 'shine', 'hearts', 'lightBeam'].includes(effectKey) ? 'success' : null,
    camera,
    safeZones: STORYBOOK_SAFE_ZONES,
    spriteMotion: {
      fps: 24,
      frameStart: index * 24,
      frameEnd: (index + 1) * 24,
      layerActions: [
        { layer: 'background', asset: scenePlateAsset, motion: camera === 'wide' ? 'slow-pan' : 'hold' },
        { layer: 'hero', asset: heroAsset, motion: phase },
        { layer: 'helper', asset: 'helperAction', motion: gesture },
        { layer: 'prop', asset: propAsset, motion: effectKey },
        { layer: 'effect', asset: effectKey, motion: 'fade-pop' },
      ],
    },
    riveInputs: {
      expression: ['questionMark', 'gentleConcern'].includes(effectKey) ? 'gentleConcern' : ['lightbulb', 'thinking'].includes(effectKey) ? 'thinking' : 'excited',
      gesture,
      energyLevel: context.beat === 'endingFeeling' ? 0.9 : 0.65,
      reducedMotion: false,
    },
  }
}

export function storybookChoreographyFor({ storyPlan = {}, beat = 'story', actionKey = '', mode = 'finalPlayback' } = {}) {
  const intent = intentFor({ storyPlan, beat, actionKey })
  const rows = choosePhaseRows(intent, beat)
  const durationMs = FRAME_DURATIONS[mode] ?? FRAME_DURATIONS.finalPlayback
  const chainId = chainIdFor(storyPlan)
  const context = {
    intent,
    chainId,
    beat,
    choreographyId: [
      storyPlan.themeIdentity?.themeId || 'theme',
      chainId || 'fallback',
      beat,
      intent,
    ].join('__'),
  }

  return rows.map((row, index) => rowToFrame(row, index, rows.length, durationMs, context))
}

export function pageBeatFromIndex(index = 0) {
  return STORYBOOK_BEATS[Math.max(0, Math.min(STORYBOOK_BEATS.length - 1, index))]
}

export function listStorybookChoreographyIntents() {
  return Object.keys(INTENT_PHASES)
}

export function listStorybookChainIntents() {
  return { ...CHAIN_INTENTS }
}

export function describeStorybookChoreography({ storyPlan = {}, beat = 'story', actionKey = '' } = {}) {
  const frames = storybookChoreographyFor({ storyPlan, beat, actionKey })
  return {
    choreographyId: frames[0]?.choreographyId || '',
    intent: frames[0]?.choreographyIntent || '',
    chainId: chainIdFor(storyPlan),
    themeId: storyPlan.themeIdentity?.themeId || '',
    beat,
    actionKey: clean(actionKey || storyPlan.scene?.actionType),
    phases: frames.map((frame) => frame.phase),
    scenePlates: [...new Set(frames.map((frame) => frame.scenePlateAsset).filter(Boolean))],
    assets: {
      hero: [...new Set(frames.map((frame) => frame.heroAsset).filter(Boolean))],
      helper: [...new Set(frames.map((frame) => frame.helperAsset).filter(Boolean))],
      prop: [...new Set(frames.map((frame) => frame.propAsset).filter(Boolean))],
      effects: [...new Set(frames.map((frame) => frame.effectAsset).filter(Boolean))],
    },
  }
}
