export const STORY_AUTHOR_RESPONSE_ROLES = [
  'title',
  'hero_intro',
  'fun_place',
  'clear_goal',
  'silly_problem',
  'problem_stakes',
  'helper_idea',
  'child_action',
  'big_change',
  'goal_works',
  'happy_ending',
  'read_again',
]

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function compactBlueprint(blueprint = {}) {
  return {
    student_name: clean(blueprint.student_name),
    theme: clean(blueprint.theme),
    setting: clean(blueprint.setting),
    fun_goal: clean(blueprint.fun_goal),
    playful_problem: clean(blueprint.playful_problem),
    why_problem_matters: clean(blueprint.why_problem_matters),
    helper_name: clean(blueprint.helper_name),
    helper_role: clean(blueprint.helper_role),
    helper_idea: clean(blueprint.helper_idea),
    child_strategy: clean(blueprint.child_strategy),
    child_strategy_action: clean(blueprint.child_strategy_action),
    visible_change: clean(blueprint.visible_change),
    ending_promise: clean(blueprint.ending_promise),
    ending_tone: clean(blueprint.ending_tone),
    ending_feeling: clean(blueprint.ending_feeling),
    problem_object: clean(blueprint.problem_object),
    problem_state: clean(blueprint.problem_state),
    solved_state: clean(blueprint.solved_state),
    theme_flavor: clean(blueprint.theme_flavor),
    card_labels: blueprint.card_labels || {},
  }
}

export function buildStoryAuthorPrompt(blueprint = {}, options = {}) {
  const childName = clean(blueprint.student_name || 'Student')
  const repairNotes = Array.isArray(options.repairNotes) ? options.repairNotes.filter(Boolean) : []
  const repairNoteLines = repairNotes.map((note, index) => `Note ${index + 1}. ${note}`)
  return [
    'You are a preschool picture book author for children ages 3 to 5.',
    'Write a real tiny children story, not a summary of story parts.',
    '',
    'LOCKED STORY BLUEPRINT:',
    JSON.stringify(compactBlueprint(blueprint), null, 2),
    '',
    'CAUSE AND EFFECT PROOF:',
    `Because ${childName} meets "${clean(blueprint.playful_problem)}", ${childName} chooses "${clean(blueprint.child_strategy_action || blueprint.child_strategy)}", which makes "${clean(blueprint.visible_change)}", so "${clean(blueprint.ending_promise)}".`,
    '',
    'SENSEMAKING PASS BEFORE WRITING:',
    'Before you write pages, silently ask: how do I make these choices become one good preschool story?',
    'Cards are story promises, not sentence fragments. Use their meaning, not their exact wording, when exact wording would make the story dull or strange.',
    'If an ingredient sounds awkward or too literal, make the smallest theme-native reinterpretation that keeps the child-facing choice recognizable.',
    'Example: do not write library page flowers growing from books. Turn the meaning into loose bookmarks, picture pages, puppets, rhyme cards, or another library object already implied by the blueprint.',
    'If the cause and effect proof sounds weak, repair the logic in your prose before writing the pages and explain the repair briefly in qualityNotes.',
    '',
    'AUTHOR FREEDOM:',
    'You may write fresh original prose that feels like a tiny picture book.',
    'You may add small fitting details from the selected theme, setting, and tone.',
    'You may add warm rhythm, gentle surprise, friendly reactions, and natural rhyme when it helps.',
    'You may reword the selected card labels so the story sounds smooth and alive.',
    'You may take real creative liberties to connect the ingredients, make the scenes lively, and avoid template repetition.',
    'You may add tiny bridging actions, reactions, and sensory details when they help the story feel like a book.',
    '',
    'FREEDOM LIMITS:',
    'Rule 1. Keep the selected story jobs: theme, setting, goal, problem, helper, child action, visible change, ending result, and animation cue.',
    'Rule 2. You may repair impossible literal wording, but do not swap to a different story job or ignore a student choice.',
    'Rule 3. Do not invent a new main helper, main problem, main action, vehicle, costume, animal, snack, magical item, or celebration prop.',
    'Rule 4. Small sensory details are allowed only when they belong to the selected theme and do not solve the story by themselves.',
    'Rule 5. The helper may give an idea, but the child must do the important action.',
    '',
    'HARD RULES:',
    `Rule 1. ${childName} is always the hero.`,
    'Rule 2. Include every selected ingredient in meaning: theme, setting, goal, problem, helper, child action, visible change, and ending result.',
    'Rule 3. Do not make instruments or objects sing, talk, or act alive unless the blueprint clearly says the theme is magical.',
    'Rule 4. Use warm picture book language with concrete things a young child can picture.',
    'Rule 5. Each page text must be one or two simple sentences.',
    'Rule 6. Each sentence should be short enough to read aloud to a preschooler.',
    'Rule 7. Do not use dash punctuation or hyphen marks anywhere in title, page text, or narrationText.',
    'Rule 8. Do not write long asides. Use a new simple sentence instead.',
    'Rule 9. No worksheet narration. Do not write "the problem was", "stepped in as the hero", "felt proud because", or repeated "was ready" or "now could" lines.',
    'Rule 10. Rhyme is allowed only if it sounds natural and clear.',
    'Rule 11. Every page must feel like the next page of a story, not a report about the blueprint.',
    'Rule 12. Do not overuse sorting, finding, retrieving, fixing, or opening. Make the child action feel like saving the day in this specific theme.',
    'Rule 13. The story should have a little excitement, surprise, or playful motion before the happy ending.',
    '',
    'PAGE JOBS:',
    'title page: child name plus theme adventure only.',
    'hero intro page: begin the real story with the child in the theme.',
    'fun place page: show the selected setting with concrete picture book detail.',
    'clear goal page: say what the child wants to do.',
    'silly problem page: show the selected problem in a visible way.',
    'problem stakes page: explain why this problem blocks the goal.',
    'helper idea page: the selected helper gives one useful idea, not the solution alone.',
    'child action page: the child performs the selected action.',
    'big change page: show the visible change caused by that action.',
    'goal works page: show the original goal working now.',
    'happy ending page: show the happy result happened because of the child action and visible change. Use because, so, after, or thanks to.',
    'read again page: close gently without adding a new object or new action.',
    '',
    'PAGE ROLES IN ORDER:',
    STORY_AUTHOR_RESPONSE_ROLES.join(', '),
    '',
    'Return ONLY strict JSON. No markdown. No commentary.',
    'JSON shape:',
    JSON.stringify({
      title: `${childName}'s Story`,
      provider: options.provider || '',
      model: options.model || '',
      qualityNotes: [],
      pages: STORY_AUTHOR_RESPONSE_ROLES.map((role) => ({
        role,
        text: 'One or two simple picture book sentences.',
        narrationText: 'Same text for read aloud.',
        imagePromptSeed: 'Short visual seed using only blueprint objects.',
        animationCue: role,
      })),
    }, null, 2),
    repairNotes.length ? ['', 'REPAIR THESE ISSUES FROM THE LAST DRAFT:', ...repairNoteLines].join('\n') : '',
  ].filter(Boolean).join('\n')
}

export function buildStoryAuthorMessages(blueprint = {}, options = {}) {
  return [
    {
      role: 'system',
      content: 'You write JSON only preschool picture books from locked story blueprints. You protect child agency, simple cause and effect, and concrete picture book scenes.',
    },
    {
      role: 'user',
      content: buildStoryAuthorPrompt(blueprint, options),
    },
  ]
}
