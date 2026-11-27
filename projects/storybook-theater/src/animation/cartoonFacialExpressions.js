const ACTION_EXPRESSION_ARCS = {
  search: ['neutral', 'curious', 'focused', 'hopeful', 'smile'],
  find: ['curious', 'focused', 'surprised', 'proud', 'smile'],
  give: ['warm', 'focused', 'kind', 'happy', 'smile'],
  feed: ['warm', 'focused', 'kind', 'happy', 'smile'],
  fix: ['concerned', 'focused', 'effort', 'proud', 'smile'],
  clean: ['concerned', 'focused', 'effort', 'satisfied', 'smile'],
  open: ['curious', 'focused', 'surprised', 'excited', 'smile'],
  build: ['focused', 'effort', 'surprised', 'creative', 'proud'],
  pull: ['concerned', 'effort', 'effort', 'relieved', 'smile'],
  carry: ['focused', 'effort', 'proud', 'relieved', 'smile'],
  read: ['curious', 'focused', 'thoughtful', 'understanding', 'smile'],
  help: ['concerned', 'warm', 'focused', 'relieved', 'smile'],
  rescue: ['brave', 'focused', 'effort', 'relieved', 'proud'],
  protect: ['brave', 'focused', 'steady', 'relieved', 'safe'],
  dance: ['happy', 'excited', 'happy', 'laugh', 'smile'],
  score: ['focused', 'effort', 'surprised', 'excited', 'proud'],
  celebrate: ['happy', 'excited', 'laugh', 'proud', 'smile'],
}

const FEELING_TO_EXPRESSION = {
  happy: 'smile',
  proud: 'proud',
  brave: 'brave',
  kind: 'warm',
  safe: 'safe',
  excited: 'excited',
  calm: 'calm',
  caring: 'warm',
  glad: 'smile',
  creative: 'creative',
}

export function expressionArcForScene(actionType = 'help', feeling = 'happy') {
  const arc = ACTION_EXPRESSION_ARCS[actionType] || ACTION_EXPRESSION_ARCS.help
  return {
    setup: arc[0],
    action: arc[1],
    change: arc[2],
    reaction: arc[3],
    payoff: FEELING_TO_EXPRESSION[feeling] || arc[4] || 'smile',
  }
}

export function expressionForPhase(actionType = 'help', phase = 'setup', feeling = 'happy') {
  return expressionArcForScene(actionType, feeling)[phase] || 'neutral'
}
