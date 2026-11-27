export const LOGOMAN_EXPRESSIONS = [
  'happy',
  'curious',
  'thinking',
  'excited',
  'proud',
  'surprised',
  'gentleConcern',
  'encouraging',
  'listening',
]

export function normalizeLogoManExpression(expression = 'happy') {
  return LOGOMAN_EXPRESSIONS.includes(expression) ? expression : 'happy'
}
