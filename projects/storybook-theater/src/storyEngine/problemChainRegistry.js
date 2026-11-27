function normalize(value = '') {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

export const PROBLEM_CHAINS = {
  forestMagic: {
    forestMagicSeedHidden: {
      themes: ['forest', 'magicForest'],
      goals: ['bring back the forest magic', 'restore the forest magic'],
      goalAction: 'restore',
      goalObject: 'forestMagic',
      problemObject: 'magicSeed',
      problemObjectLabel: 'magic seed',
      problemState: 'needsWater',
      problemLocation: 'treehouse garden',
      problemSentence: 'The magic seed needed water before the forest could glow.',
      stake: 'Student needed the magic seed before the forest flowers could grow.',
      helpers: ['park ranger', 'wise owl', 'forest fox', 'river spirit'],
      attempts: ['water the magic seed', 'plant the seed in soft soil', 'tap the seed bed', 'sing to the seed'],
      climaxSentences: ['At last, the magic seed glowed in the garden.'],
      solutionSentences: ['Now Student could bring back the forest magic.'],
      solutionChoices: ['The magic seed glowed.', 'The forest friends cheered.', 'The magic trees sparkled.'],
      scene: { backgroundKey: 'magicForestGrove', propKey: 'magicSeed', actionType: 'water', stateStart: 'needsWater', stateEnd: 'glowing' },
    },
    forestMagicSeedDry: {
      themes: ['forest', 'magicForest'],
      goals: ['bring back the forest magic', 'restore the forest magic'],
      goalAction: 'restore',
      goalObject: 'forestMagic',
      problemObject: 'magicSeed',
      problemObjectLabel: 'magic seed',
      problemState: 'dry',
      problemLocation: 'treehouse garden',
      problemSentence: 'The magic seed was too dry to grow.',
      stake: 'Student needed the magic seed before the forest flowers could grow.',
      helpers: ['park ranger', 'river spirit', 'wise owl'],
      attempts: ['bring water from the river', 'plant the seed in soft soil', 'ask the river spirit'],
      climaxSentences: ['At last, the magic seed began to glow.'],
      solutionSentences: ['Now Student could bring back the forest magic.'],
      solutionChoices: ['The magic seed glowed.', 'The treehouse garden sparkled.', 'The river spirit smiled.'],
      scene: { backgroundKey: 'treehouseGarden', propKey: 'magicSeed', actionType: 'grow', stateStart: 'dry', stateEnd: 'glowing' },
    },
    forestPathBlockedByLog: {
      themes: ['forest', 'magicForest'],
      goals: ['bring back the forest magic', 'help the forest friends', 'reach the magic trees'],
      goalAction: 'reach',
      goalObject: 'magicTrees',
      problemObject: 'mossyLog',
      problemObjectLabel: 'mossy log',
      problemState: 'blocking',
      problemLocation: 'forest path',
      problemSentence: 'A mossy log was blocking the forest path.',
      stake: 'Student could not reach the magic trees yet.',
      helpers: ['park ranger', 'strong deer', 'wise owl'],
      attempts: ['move the mossy log', 'clear the forest path', 'ask the strong deer'],
      climaxSentences: ['At last, the forest path was clear.'],
      solutionSentences: ['Now Student could reach the magic trees.'],
      solutionChoices: ['The forest path opened.', 'The mossy log moved aside.', 'The magic trees sparkled.'],
      scene: { backgroundKey: 'forestPath', propKey: 'mossyLog', actionType: 'clear', stateStart: 'blocking', stateEnd: 'clear' },
    },
    forestLanternDim: {
      themes: ['forest', 'magicForest'],
      goals: ['bring back the forest magic', 'light the glowing trail'],
      goalAction: 'find',
      goalObject: 'glowingTrail',
      problemObject: 'forestLantern',
      problemObjectLabel: 'forest lantern',
      problemState: 'dim',
      problemLocation: 'treehouse',
      problemSentence: 'The forest lantern was too dim to light the trail.',
      stake: 'Student could not see the glowing trail yet.',
      helpers: ['park ranger', 'wise owl', 'firefly friend'],
      attempts: ['add glow dust to the lantern', 'ask the firefly friend', 'carry the lantern carefully'],
      climaxSentences: ['At last, the forest lantern shined brightly.'],
      solutionSentences: ['Now Student could light the glowing trail.'],
      solutionChoices: ['The forest lantern shined.', 'The glowing trail appeared.', 'The fireflies danced.'],
      scene: { backgroundKey: 'treehouse', propKey: 'forestLantern', actionType: 'light', stateStart: 'dim', stateEnd: 'bright' },
    },
  },
  castle: {
    protectCastleShieldMissing: {
      themes: ['castle', 'knight'],
      goals: ['protect the castle'],
      problemObject: 'shield',
      problemObjectLabel: 'shield',
      problemState: 'fallen',
      problemLocation: 'armory',
      problemSentence: 'The shiny shield wobbled off the armory stand and flopped onto a pillow stack.',
      stake: 'Student needed the shield standing tall before the castle guard parade could begin.',
      helpers: ['castle guard', 'brave knight', 'wise wizard', 'royal scout'],
      attempts: ['lift the shield', 'steady the shield stand', 'tap the shield strap', 'ask the guard'],
      climaxSentences: ['At last, the shield stood tall and sparkle-bright in the armory.', 'At last, Student made the shield safe on its pillow stand.'],
      solutionSentences: ['Now Student could protect the castle with the shiny shield.', 'Now the castle gate was safe and sparkly.'],
      scene: {
        backgroundKey: 'castleArmory',
        propKey: 'shield',
        actionType: 'lift',
        stateStart: 'fallen',
        stateEnd: 'safe',
      },
    },
    protectCastleGateBlocked: {
      themes: ['castle', 'knight'],
      goals: ['protect the castle'],
      problemObject: 'castleGate',
      problemObjectLabel: 'castle gate',
      problemState: 'blocked',
      problemLocation: 'castle gate',
      problemSentence: 'The castle gate was blocked.',
      helpers: ['castle guard', 'brave knight', 'royal scout'],
      attempts: ['clear the castle gate', 'ask the guard', 'move the heavy beam', 'check the gate latch'],
      climaxSentences: ['At last, the castle gate opened.', 'At last, the castle gate was clear.'],
      solutionSentences: ['Now Student could protect the castle.', 'Now the castle was safe.'],
      scene: {
        backgroundKey: 'castleGate',
        propKey: 'castleGate',
        actionType: 'open',
        stateStart: 'blocked',
        stateEnd: 'open',
      },
    },
  },
  basketball: {
    missingBasketball: {
      themes: ['basketball', 'sports'],
      goals: ['pass the ball', 'start the game', 'score a point', 'help the team win'],
      problemObject: 'basketball',
      problemObjectLabel: 'basketball',
      problemState: 'flat',
      problemLocation: 'team bench',
      problemSentence: 'The basketball went flat by the team bench.',
      helpers: ['referee', 'coach', 'teammate', 'team captain'],
      attempts: ['pump the basketball', 'tap the air pump', 'hold the pump hose', 'test the basketball bounce'],
      climaxSentences: ['At last, the basketball bounced again.', 'At last, Student made the basketball bouncy.'],
      solutionSentences: ['Now Student could pass the ball and the game could start.', 'Now the team could play the game.'],
      scene: {
        backgroundKey: 'basketballCourt',
        propKey: 'basketball',
        actionType: 'fix',
        stateStart: 'flat',
        stateEnd: 'bouncy',
      },
    },
    flatBasketball: {
      themes: ['basketball', 'sports'],
      goals: ['pass the ball', 'start the game', 'score a point'],
      problemObject: 'basketball',
      problemObjectLabel: 'basketball',
      problemState: 'flat',
      problemLocation: 'gym floor',
      problemSentence: 'The basketball was flat on the gym floor.',
      helpers: ['coach', 'referee', 'team captain'],
      attempts: ['tap the pump', 'press the air valve', 'hold the pump hose', 'pump up the ball'],
      climaxSentences: ['At last, the basketball bounced again.'],
      solutionSentences: ['Now Student could pass the ball and the game could start.'],
      scene: {
        backgroundKey: 'basketballCourt',
        propKey: 'basketball',
        actionType: 'fix',
        stateStart: 'flat',
        stateEnd: 'bouncy',
      },
    },
  },
  toy: {
    toyBlockRugSleepyBears: {
      themes: ['toy', 'toyStore'],
      goals: ['build with blocks', 'build the block tower', 'start the toy game', 'build something new'],
      goalAction: 'buildWithBlocks',
      goalObject: 'blockTower',
      problemObject: 'blockRug',
      problemObjectLabel: 'block rug',
      problemState: 'blocked',
      problemLocation: 'block corner',
      problemLabel: 'Sleepy Bears',
      problemSentence: 'Sleepy teddy bears rolled across the block rug and covered the building spot.',
      stake: 'Student could not build with blocks there yet.',
      helpers: ['block builder', 'toy maker', 'shelf sorter', 'puppet friend'],
      attempts: [
        'roll a bear wagon on the block rug',
        'build a block bridge over the block rug',
        'paint teddy seats by the block rug',
        'sing a wake-up song by the block rug',
        'sweep the soft blanket off the block rug',
        'guide toy ducks around the block rug',
      ],
      climaxSentences: [
        'At last, the block rug opened wide for the tower.',
        'At last, the teddy bears sat beside the clear block rug.',
        'At last, the block rug was clear and ready.',
      ],
      solutionChoices: [
        'Now Student could build with blocks on the open block rug.',
        'The block tower grew tall on the clear block rug.',
        'The teddy bears watched from cozy seats by the block rug.',
      ],
      solutionSentences: ['Now Student could build with blocks on the open block rug.'],
      scene: { backgroundKey: 'playroom', propKey: 'blockRug', actionType: 'move', stateStart: 'blocked', stateEnd: 'clear' },
    },
    toyBlockRugRainbowBlocks: {
      themes: ['toy', 'toyStore'],
      goals: ['build with blocks', 'build the block tower', 'start the toy game', 'build something new'],
      goalAction: 'buildWithBlocks',
      goalObject: 'blockTower',
      problemObject: 'blockRug',
      problemObjectLabel: 'block rug',
      problemState: 'messy',
      problemLocation: 'block corner',
      problemLabel: 'Rainbow Blocks',
      problemSentence: 'Rainbow blocks spilled into a bumpy puddle on the block rug.',
      stake: 'Student could not build a tall tower on the bumpy rug yet.',
      helpers: ['block builder', 'toy maker', 'shelf sorter', 'puzzle friend'],
      attempts: [
        'sort rainbow blocks on the block rug',
        'stack color towers by the block rug',
        'roll a block basket on the block rug',
        'paint color dots beside the block rug',
        'sweep tiny blocks into a tray',
        'sing a sorting song by the block rug',
      ],
      climaxSentences: [
        'At last, the block rug was neat and colorful.',
        'At last, the rainbow blocks made neat little towers.',
        'At last, the block rug was clean and ready.',
      ],
      solutionChoices: [
        'Now Student could build with blocks on the smooth block rug.',
        'The color towers made room for Student to build.',
        'The block rug was clear for the tall toy tower.',
      ],
      solutionSentences: ['Now Student could build with blocks on the smooth block rug.'],
      scene: { backgroundKey: 'playroom', propKey: 'blockRug', actionType: 'sort', stateStart: 'messy', stateEnd: 'clean' },
    },
    toyPlayMatDuckParade: {
      themes: ['toy', 'toyStore'],
      goals: ['start a play', 'start the toy game', 'share a toy', 'pick a new toy'],
      goalAction: 'startPlay',
      goalObject: 'toyGame',
      problemObject: 'playMat',
      problemObjectLabel: 'play mat',
      problemState: 'blocked',
      problemLocation: 'play mat',
      problemLabel: 'Duck Parade',
      problemSentence: 'Toy ducks waddled across the play mat and filled the stage spot.',
      stake: 'Student could not start the toy play there yet.',
      helpers: ['game coach', 'toy maker', 'puppet friend', 'shop clerk'],
      attempts: [
        'wave a duck flag by the play mat',
        'roll a tiny wagon on the play mat',
        'build duck seats beside the play mat',
        'sing a parade song by the play mat',
        'paint a stage star on the play mat',
        'guide ducks around the play mat',
      ],
      climaxSentences: [
        'At last, the play mat opened like a tiny stage.',
        'At last, the toy ducks waddled to their seats beside the play mat.',
        'At last, the play mat was clear for the show.',
      ],
      solutionChoices: [
        'Now Student could start the toy play on the clear play mat.',
        'The toy play began on the open play mat.',
        'The ducks watched the show from their seats beside the play mat.',
      ],
      solutionSentences: ['Now Student could start the toy play on the clear play mat.'],
      scene: { backgroundKey: 'playroom', propKey: 'playMat', actionType: 'guide', stateStart: 'blocked', stateEnd: 'clear' },
    },
  },
  villain: {
    secretPlanConfusing: {
      themes: ['villain'],
      goals: ['protect the secret plan', 'hide the gadget', 'guard the lair'],
      problemObject: 'secretPlan',
      problemObjectLabel: 'secret plan',
      problemState: 'confusing',
      problemLocation: 'control room',
      problemSentence: 'The secret plan pictures wiggled into silly swirls on the control room floor.',
      stake: 'Student needed the plan pictures lined up before Student could guard the lair.',
      helpers: ['spy', 'mastermind', 'lookout', 'lair guard'],
      attempts: [
        'match the moon symbols',
        'trace the plan line',
        'tap the plan corner',
        'sort the picture cards',
        'trace the plan line',
        'point to the gadget spot',
        'paint a safe dot by the plan',
        'build a plan stand',
        'wave the spy flag',
        'clean the plan smudge',
        'draw the plan arrow',
        'count the plan stars',
      ],
      climaxSentences: ['At last, the secret plan pictures sorted into a tiny map.'],
      solutionSentences: ['The secret plan was sorted. Now Student could guard the lair.'],
      scene: {
        backgroundKey: 'villainControlRoom',
        propKey: 'secretPlan',
        actionType: 'solve',
        stateStart: 'confusing',
        stateEnd: 'sorted',
      },
    },
    vaultDoorLocked: {
      themes: ['villain'],
      goals: ['guard the lair', 'hide the gadget', 'escape the tower'],
      problemObject: 'vaultDoor',
      problemObjectLabel: 'vault door',
      problemState: 'locked',
      problemLocation: 'vault door',
      problemSentence: 'The vault door was locked.',
      helpers: ['lair guard', 'spy', 'mastermind'],
      attempts: ['press the door button', 'tap the wall switch', 'ask the lair guard', 'read the door code'],
      climaxSentences: ['At last, the vault door opened.'],
      solutionSentences: ['Now Student could guard the lair.'],
      scene: {
        backgroundKey: 'vaultDoorRoom',
        propKey: 'vaultDoor',
        actionType: 'open',
        stateStart: 'locked',
        stateEnd: 'open',
      },
    },
  },
  holidayChristmas: {
    holidayGiftMissing: {
      themes: ['holiday', 'holidayGeneric'],
      goals: ['share the gift', 'give the gift', 'decorate the gift table'],
      problemObject: 'gift',
      problemObjectLabel: 'gift',
      problemEntityType: 'object',
      problemState: 'fallen',
      problemLocation: 'gift table',
      problemSentence: 'The gift tower tipped over on the gift table.',
      helpers: ['gift helper', 'market helper', 'shop keeper'],
      attempts: ['stack the gifts', 'tie the gift bow', 'ask the shop keeper', 'straighten the gift tower'],
      climaxSentences: ['At last, the gift tower stood tall.'],
      solutionSentences: ['Now Student could share the gift.'],
      scene: {
        backgroundKey: 'holidayMarket',
        propKey: 'gift',
        actionType: 'stack',
        stateStart: 'fallen',
        stateEnd: 'ready',
      },
    },
    christmasGiftMissing: {
      themes: ['christmas'],
      goals: ['share the gift', 'give the gift', 'decorate the gift table'],
      problemObject: 'gift',
      problemObjectLabel: 'gift',
      problemEntityType: 'object',
      problemState: 'fallen',
      problemLocation: 'Christmas market',
      problemSentence: 'The gift stack tipped over at the Christmas market.',
      helpers: ['gift wrapper', 'market helper', 'shop keeper'],
      attempts: ['stack the gifts', 'tie the ribbon', 'ask the gift wrapper', 'straighten the gift booth'],
      climaxSentences: ['At last, the Christmas gifts stood tall.'],
      solutionSentences: ['Now Student could share the gift.'],
      scene: {
        backgroundKey: 'christmasMarket',
        propKey: 'gift',
        actionType: 'stack',
        stateStart: 'fallen',
        stateEnd: 'ready',
      },
    },
    christmasTreeGiftMissing: {
      themes: ['christmas'],
      seasonalObjectKey: 'christmasTree',
      decoratedTreeAllowed: true,
      problemObject: 'gift',
      problemObjectLabel: 'gift',
      problemEntityType: 'object',
      problemState: 'fallen',
      problemLocation: 'under the Christmas tree',
      problemSentence: 'The gift slid out from under the Christmas tree.',
      helpers: ['gift wrapper', 'decorator', 'event host'],
      attempts: ['slide the gift back', 'tie the ribbon', 'ask the gift wrapper', 'straighten the tree skirt'],
      climaxSentences: ['At last, the gift sat neatly under the Christmas tree.'],
      solutionSentences: ['Now Student could share the gift.'],
      scene: {
        backgroundKey: 'christmasTreeRoom',
        propKey: 'gift',
        actionType: 'slide',
        stateStart: 'fallen',
        stateEnd: 'ready',
      },
    },
  },
  rescueMission: {
    rescueLostGroup: {
      themes: ['rescueMission', 'hospital', 'community'],
      goals: ['help the group', 'rescue the group', 'help people', 'keep everyone safe'],
      goalAction: 'rescue',
      goalObject: 'group',
      problemObject: 'group',
      problemObjectLabel: 'rescue friends',
      problemEntityType: 'group',
      problemState: 'waiting',
      problemLocation: 'rescue trail',
      problemSentence: 'The rescue friends waited behind a tumble of soft foam blocks on the rescue trail.',
      stake: 'Student could not help the rescue friends yet.',
      helpers: ['rescue dog', 'paramedic', 'firefighter', 'rescue worker'],
      attempts: ['wave the rescue flag', 'roll the foam blocks', 'make a cone line', 'guide the rescue friends'],
      climaxSentences: ['At last, the rescue friends followed the flag to the safe spot.'],
      solutionSentences: ['Now the rescue friends were safe at the rescue base.'],
      scene: {
        backgroundKey: 'rescueTrail',
        propKey: 'group',
        actionType: 'rescue',
        stateStart: 'waiting',
        stateEnd: 'safe',
      },
    },
    rescueRadioMissing: {
      themes: ['rescueMission', 'hospital', 'community'],
      goals: ['help the group', 'rescue the group', 'call for help'],
      goalAction: 'callForHelp',
      goalObject: 'group',
      problemObject: 'rescueRadio',
      problemObjectLabel: 'rescue radio',
      problemEntityType: 'object',
      problemState: 'quiet',
      problemLocation: 'rescue base',
      problemSentence: 'The rescue radio made tiny bubble squeaks instead of a big helper call.',
      stake: 'Student could not ring the rescue radio clearly yet.',
      helpers: ['rescue dog', 'paramedic', 'dispatcher', 'rescue worker'],
      attempts: ['tap the radio button', 'turn up the speaker', 'clap the call rhythm', 'press the call button'],
      climaxSentences: ['At last, the rescue radio rang a bright bell song.'],
      solutionSentences: ['Now the rescue radio made a clear helper song.'],
      scene: {
        backgroundKey: 'rescueBase',
        propKey: 'rescueRadio',
        actionType: 'sound',
        stateStart: 'quiet',
        stateEnd: 'loud',
      },
    },
    rescueFirstAidKitMissing: {
      themes: ['rescueMission', 'hospital', 'community'],
      goals: ['help the group', 'help a friend', 'keep everyone safe'],
      goalAction: 'help',
      goalObject: 'group',
      problemObject: 'firstAidKit',
      problemObjectLabel: 'first aid kit',
      problemEntityType: 'object',
      problemState: 'messy',
      problemLocation: 'ambulance bay',
      problemSentence: 'The first aid kit spilled open in the ambulance bay.',
      stake: 'The rescue crew needed the first aid kit before Student could help the rescue friends safely.',
      helpers: ['rescue dog', 'paramedic', 'nurse', 'rescue worker'],
      attempts: ['sort the bandages', 'close the kit lid', 'ask the nurse', 'stack the supply cart'],
      climaxSentences: ['At last, the first aid kit was neat and ready.'],
      solutionSentences: ['Now Student could help the group safely.'],
      scene: {
        backgroundKey: 'ambulanceBay',
        propKey: 'firstAidKit',
        actionType: 'sort',
        stateStart: 'messy',
        stateEnd: 'ready',
      },
    },
    rescuePathBlocked: {
      themes: ['rescueMission', 'community'],
      goals: ['help the group', 'rescue the group', 'reach the group'],
      goalAction: 'reach',
      goalObject: 'group',
      problemObject: 'safetyCones',
      problemObjectLabel: 'safety cones',
      problemEntityType: 'object',
      problemState: 'fallen',
      problemLocation: 'rescue trail',
      problemSentence: 'The safety cones tipped into a wobbly tower on the rescue trail.',
      stake: 'Student could not reach the rescue friends yet.',
      helpers: ['rescue dog', 'firefighter', 'rescue worker'],
      attempts: ['roll the cones', 'stack the cones', 'wave the rescue flag', 'make a cone line'],
      climaxSentences: ['At last, the safety cones stood in a bright line.'],
      solutionSentences: ['Now Student could reach the group.'],
      scene: {
        backgroundKey: 'rescueTrail',
        propKey: 'safetyCones',
        actionType: 'steady',
        stateStart: 'fallen',
        stateEnd: 'steady',
      },
    },
  },
  easter: {
    'easter-adventure-painted-egg-broken-0': {
      themes: ['easter'],
      problemObject: 'basket',
      problemObjectLabel: 'basket',
      problemState: 'empty',
      problemLocation: 'basket table',
      problemSentence: 'The bunny basket tipped, and painted eggs rolled into a rainbow trail.',
      stake: 'Student could not fill the basket until the painted eggs came back.',
      helpers: ['egg hunt guide', 'basket maker', 'bunny helper'],
      attempts: ['roll the eggs back', 'scoop the painted eggs', 'fill the bunny basket'],
      climaxSentences: ['At last, the basket filled with painted eggs.'],
      solutionSentences: ['Now Student could fill the basket for the egg parade.'],
      scene: {
        backgroundKey: 'easterGarden',
        propKey: 'basket',
        actionType: 'fill',
        stateStart: 'empty',
        stateEnd: 'full',
      },
    },
  },
  community: {
    cityCrosswalkSignMissing: {
      themes: ['community', 'cityStreet', 'police'],
      goals: ['make the crosswalk safe', 'keep the crosswalk safe'],
      goalAction: 'makeSafe',
      goalObject: 'crosswalk',
      problemObject: 'crosswalkSign',
      problemObjectLabel: 'crosswalk sign',
      problemState: 'fallen',
      problemLocation: 'crosswalk',
      problemSentence: 'The crosswalk sign was tipped over like a sleepy rectangle by the crosswalk.',
      stake: 'People needed the crosswalk sign before they could cross safely.',
      helpers: ['crossing guard', 'police officer', 'safety helper', 'city worker'],
      attempts: ['stand the crosswalk sign up', 'steady the sign pole', 'hold the sign base', 'hold the sign straight'],
      climaxSentences: ['At last, Student stood the crosswalk sign by the traffic corner.'],
      solutionSentences: ['The crosswalk sign stood tall. Now Student could make the crosswalk safe.'],
      scene: {
        backgroundKey: 'crosswalkCorner',
        propKey: 'crosswalkSign',
        actionType: 'makeSafe',
        stateStart: 'fallen',
        stateEnd: 'safe',
      },
    },
    citySafetyConeFallen: {
      themes: ['community', 'cityStreet', 'police'],
      goals: ['make the crosswalk safe', 'keep the crosswalk safe'],
      goalAction: 'makeSafe',
      goalObject: 'crosswalk',
      problemObject: 'safetyCone',
      problemObjectLabel: 'safety cone',
      problemState: 'fallen',
      problemLocation: 'street corner',
      problemSentence: 'The safety cone was tipped into a wobbly hat stack near the crosswalk.',
      stake: 'Student could not finish the safety job yet.',
      helpers: ['crossing guard', 'police officer', 'safety helper', 'city worker'],
      attempts: ['stand the cone up', 'roll the cone gently', 'wave the safety flag', 'make a cone line'],
      climaxSentences: ['At last, the safety cone stood by the crosswalk.'],
      solutionSentences: ['Now everyone could cross safely.'],
      scene: {
        backgroundKey: 'crosswalkCorner',
        propKey: 'safetyCone',
        actionType: 'makeSafe',
        stateStart: 'fallen',
        stateEnd: 'safe',
      },
    },
    cityTrafficLightDark: {
      themes: ['community', 'cityStreet', 'police'],
      goals: ['make the crosswalk safe', 'keep the crosswalk safe'],
      goalAction: 'makeSafe',
      goalObject: 'crosswalk',
      problemObject: 'trafficLight',
      problemObjectLabel: 'traffic light',
      problemState: 'dark',
      problemLocation: 'traffic corner',
      problemSentence: 'The traffic light was dark at the street corner.',
      stake: 'People needed the traffic light before they could cross the street safely.',
      helpers: ['police officer', 'city worker', 'safety helper'],
      attempts: ['check the traffic light', 'call the city worker', 'turn on the safety light'],
      climaxSentences: ['At last, the traffic light turned on.'],
      solutionSentences: ['Now everyone could cross safely.'],
      scene: {
        backgroundKey: 'crosswalkCorner',
        propKey: 'trafficLight',
        actionType: 'makeSafe',
        stateStart: 'dark',
        stateEnd: 'safe',
      },
    },
  },
}

export function allProblemChains() {
  return Object.entries(PROBLEM_CHAINS).flatMap(([group, chains]) =>
    Object.entries(chains).map(([chainId, chain]) => ({ ...chain, group, chainId })))
}

export function findProblemChain({ themeIdentity = {}, goal = {}, problem = {} } = {}) {
  const themeKeys = [themeIdentity.themeId, themeIdentity.subThemeId, themeIdentity.themeFamily].filter(Boolean)
  const goalText = normalize([
    goal?.storyLabel,
    goal?.fullLabel,
    goal?.actionLabel,
    goal?.label,
    goal?.sentence,
    typeof goal === 'string' ? goal : '',
  ].filter(Boolean).join(' '))
  const problemText = normalize([
    problem?.problemLabel,
    problem?.problemSentence,
    problem?.storyLabel,
    problem?.fullLabel,
    problem?.label,
    problem?.sentence,
    typeof problem === 'string' ? problem : '',
  ].filter(Boolean).join(' '))
  const chainId = problem?.storyPlanPatch?.problem?.chainId || problem?.authorityContext?.chain?.chainId || problem?.authorityContext?.chainId || problem?.chainId
  const candidates = allProblemChains()
    .filter((chain) => chain.themes.some((theme) => themeKeys.includes(theme)))
    .sort((a, b) => {
      const score = (chain) => Math.min(...chain.themes
        .map((theme) => themeKeys.indexOf(theme))
        .filter((index) => index >= 0))
      return score(a) - score(b)
    })
  if (!candidates.length) return null
  if (chainId) {
    const exact = candidates.find((chain) => chain.chainId === chainId)
    if (exact) return exact
  }
  if (themeKeys.some((key) => ['forest', 'magicForest'].includes(key))) {
    if (/\bbring back the forest magic|restore the forest magic\b/.test(goalText)) {
      if (/\bdry|water|grow\b/.test(problemText)) return candidates.find((chain) => chain.chainId === 'forestMagicSeedDry') || candidates[0]
      if (/\blog|path|blocked|reach\b/.test(problemText)) return candidates.find((chain) => chain.chainId === 'forestPathBlockedByLog') || candidates[0]
      if (/\blantern|dim|trail\b/.test(problemText)) return candidates.find((chain) => chain.chainId === 'forestLanternDim') || candidates[0]
      return candidates.find((chain) => chain.chainId === 'forestMagicSeedHidden') || candidates[0]
    }
    if (/\blog|path|blocked\b/.test(problemText)) return candidates.find((chain) => chain.chainId === 'forestPathBlockedByLog') || candidates[0]
    if (/\blantern|dim\b/.test(problemText)) return candidates.find((chain) => chain.chainId === 'forestLanternDim') || candidates[0]
  }
  if (themeKeys.includes('rescueMission')) {
    if (/\bradio|call\b/.test(problemText) || /\bcall\b/.test(goalText)) return candidates.find((chain) => chain.chainId === 'rescueRadioMissing') || candidates[0]
    if (/\b(first aid|kit|supply)\b/.test(problemText)) return candidates.find((chain) => chain.chainId === 'rescueFirstAidKitMissing') || candidates[0]
    if (/\b(path|blocked|branch|reach)\b/.test(problemText)) return candidates.find((chain) => chain.chainId === 'rescuePathBlocked') || candidates[0]
    if (/\b(group|people|everyone)\b/.test(goalText) || /\b(group|people|missing|lost|vague)\b/.test(problemText) || !problemText) {
      return candidates.find((chain) => chain.chainId === 'rescueLostGroup') || candidates[0]
    }
  }
  if (themeKeys.some((key) => ['community', 'cityStreet', 'police', 'construction'].includes(key)) && /\bcall\b.*\bradio\b|\brescue radio\b/.test(goalText)) {
    return candidates.find((chain) => chain.chainId === 'rescueRadioMissing')
      || candidates.find((chain) => chain.problemObject === 'rescueRadio')
      || candidates[0]
  }
  if (themeKeys.includes('christmas')) {
    if (/\bchristmas tree|under the tree|decorated tree\b/.test(problemText)) {
      return candidates.find((chain) => chain.chainId === 'christmasTreeGiftMissing') || candidates[0]
    }
    return candidates.find((chain) => chain.chainId === 'christmasGiftMissing') || candidates[0]
  }
  if (themeKeys.includes('holiday') || themeKeys.includes('holidayGeneric')) {
    return candidates.find((chain) => chain.chainId === 'holidayGiftMissing') || candidates[0]
  }
  if (themeKeys.some((key) => ['community', 'cityStreet', 'police'].includes(key)) && /\bcrosswalk\b/.test(goalText)) {
    if (/\bcone|fallen\b/.test(problemText)) return candidates.find((chain) => chain.problemObject === 'safetyCone') || candidates[0]
    if (/\blight|dark\b/.test(problemText)) return candidates.find((chain) => chain.problemObject === 'trafficLight') || candidates[0]
    return candidates.find((chain) => chain.problemObject === 'crosswalkSign') || candidates[0]
  }
  if (themeKeys.includes('basketball') && /\bflat\b/.test(problemText)) {
    return candidates.find((chain) => chain.problemState === 'flat') || candidates[0]
  }
  if (themeKeys.includes('villain') && /\bvault|locked\b/.test(problemText)) {
    return candidates.find((chain) => chain.problemObject === 'vaultDoor') || candidates[0]
  }
  if (themeKeys.includes('villain') && /\bsecret plan|confusing|symbols?\b/.test(problemText)) {
    return candidates.find((chain) => chain.problemObject === 'secretPlan') || candidates[0]
  }
  const exactGoal = candidates.find((chain) =>
    chain.goals?.some((chainGoal) => goalText.includes(normalize(chainGoal))))
  if (exactGoal && !/\bgate|blocked\b/.test(problemText)) return exactGoal
  if (exactGoal && /\bgate|blocked\b/.test(problemText)) {
    return candidates.find((chain) => chain.problemObject === 'castleGate') || exactGoal
  }
  return candidates[0] || null
}
