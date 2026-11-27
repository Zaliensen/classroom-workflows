// All names and situations in these tests are fictional fixtures.
export const sampleBlueprint = {
  student_name: 'Reader',
  theme: 'Lava Land',
  setting: 'cooled lava table',
  fun_goal: 'scoop a warm lava sample',
  playful_problem: 'the bucket rim drooped from the warm lava',
  why_problem_matters: 'Reader could not carry the sample until the bucket stayed cool',
  helper_name: 'Murray',
  helper_role: 'Murray the geologist',
  helper_gift: 'gold bucket',
  helper_idea: 'Murray the geologist brought a shiny gold bucket and shared one safe idea',
  child_strategy: 'Gold Bucket',
  child_strategy_action: 'sets the warm sample inside the gold bucket',
  visible_change: 'the bucket stayed cool and strong',
  ending_promise: 'Reader carries the lava sample to the safe science table',
  ending_tone: 'glowy and excited',
  ending_feeling: 'glowy and excited',
  problem_object: 'bucket',
  problem_state: 'melting at the rim',
  solved_state: 'cool and strong',
  theme_flavor: 'glowy, rocky, warm, safe science',
  card_labels: {
    setting: 'Lava Table',
    goal: 'Lava Sample',
    problem: 'Droopy Bucket',
    helper: 'Murray',
    strategy: 'Gold Bucket',
    ending: 'Sample Show',
  },
}

export const sampleStoryPlan = {
  storyBlueprint: sampleBlueprint,
  themeIdentity: {
    themeId: 'lava-land',
    themeFamily: 'volcano',
  },
  hero: {
    actorKey: 'student',
    renderMode: 'humanCostume',
  },
  setting: {
    label: 'cooled lava table',
    backgroundKey: 'lava-land-cooled-table',
  },
  helper: {
    label: 'Murray the geologist',
  },
  problem: {
    objectKey: 'lava-bucket',
    objectLabel: 'bucket',
    state: 'melting at the rim',
    chainId: 'lava-land-gold-bucket-test',
  },
  attempt: {
    actionKey: 'gold-bucket',
    label: 'Gold Bucket',
  },
  scene: {
    backgroundKey: 'lava-land-cooled-table',
    propKey: 'lava-bucket',
    actionType: 'gold-bucket',
  },
}

export function sampleAuthorResponse({ provider = 'mock', model = 'mock-picture-book' } = {}) {
  return {
    title: "Reader's Lava Land Sample Adventure",
    provider,
    model,
    qualityNotes: ['Uses locked Lava Land ingredients and keeps Reader as the hero.'],
    pages: [
      {
        role: 'title',
        text: "Reader's Lava Land Sample Adventure.",
        narrationText: "Reader's Lava Land Sample Adventure.",
        imagePromptSeed: 'Reader at a cooled lava table with Murray nearby',
        animationCue: 'intro',
      },
      {
        role: 'hero_intro',
        text: 'Reader tiptoed into Lava Land with careful feet. Warm orange rocks glowed beside him.',
        narrationText: 'Reader tiptoed into Lava Land with careful feet. Warm orange rocks glowed beside him.',
        imagePromptSeed: 'Reader entering Lava Land safely',
        animationCue: 'hero',
      },
      {
        role: 'fun_place',
        text: "The cooled lava table shimmered red and gold. Murray's science flags marked the safe spot.",
        narrationText: "The cooled lava table shimmered red and gold. Murray's science flags marked the safe spot.",
        imagePromptSeed: 'cooled lava table with safe science flags',
        animationCue: 'setting',
      },
      {
        role: 'clear_goal',
        text: 'Reader wanted to scoop a warm lava sample at the cooled lava table.',
        narrationText: 'Reader wanted to scoop a warm lava sample at the cooled lava table.',
        imagePromptSeed: 'Reader looking at a warm lava sample',
        animationCue: 'goal',
      },
      {
        role: 'silly_problem',
        text: 'But the bucket rim drooped from the warm lava, so Reader could not scoop the warm sample yet.',
        narrationText: 'But the bucket rim drooped from the warm lava, so Reader could not scoop the warm sample yet.',
        imagePromptSeed: 'droopy bucket near warm lava sample',
        animationCue: 'noticeProblem',
      },
      {
        role: 'problem_stakes',
        text: 'The sample needed a cup that stayed cool. The little bucket wiggled and sagged on the table.',
        narrationText: 'The sample needed a cup that stayed cool. The little bucket wiggled and sagged on the table.',
        imagePromptSeed: 'bucket sagging on cooled table',
        animationCue: 'think',
      },
      {
        role: 'helper_idea',
        text: 'Murray the geologist brought a shiny gold bucket. He shared one safe idea for warm rocks.',
        narrationText: 'Murray the geologist brought a shiny gold bucket. He shared one safe idea for warm rocks.',
        imagePromptSeed: 'Murray geologist holding gold bucket',
        animationCue: 'help',
      },
      {
        role: 'child_action',
        text: 'Reader set the warm sample inside the gold bucket. He held it steady with two careful hands.',
        narrationText: 'Reader set the warm sample inside the gold bucket. He held it steady with two careful hands.',
        imagePromptSeed: 'Reader using gold bucket for warm sample',
        animationCue: 'gold-bucket',
      },
      {
        role: 'big_change',
        text: 'At last, the bucket stayed cool and strong. The warm lava sat still inside.',
        narrationText: 'At last, the bucket stayed cool and strong. The warm lava sat still inside.',
        imagePromptSeed: 'gold bucket cool and strong with sample',
        animationCue: 'change',
      },
      {
        role: 'goal_works',
        text: 'Reader started his lava sample show. The safe sample glowed on the cooled lava table.',
        narrationText: 'Reader started his lava sample show. The safe sample glowed on the cooled lava table.',
        imagePromptSeed: 'lava sample show on cooled table',
        animationCue: 'solution',
      },
      {
        role: 'happy_ending',
        text: 'Reader could share the lava sample because the bucket stayed cool and strong. The Lava Land table shined like a little sunset.',
        narrationText: 'Reader could share the lava sample because the bucket stayed cool and strong. The Lava Land table shined like a little sunset.',
        imagePromptSeed: 'Reader sharing safe lava sample with Murray',
        animationCue: 'celebrate',
      },
      {
        role: 'read_again',
        text: 'The bucket stayed cool. Reader smiled at the lava sample again.',
        narrationText: 'The bucket stayed cool. Reader smiled at the lava sample again.',
        imagePromptSeed: 'cool bucket and glowing sample',
        animationCue: 'celebrate',
      },
    ],
  }
}
