export const LOGOMAN_GESTURES = [
  'wave',
  'lookLeft',
  'lookRight',
  'pointLeft',
  'pointRight',
  'clap',
  'bounce',
  'nod',
  'think',
  'celebrate',
  'presentChoice',
  'listenPose',
  'storyPose',
]

export function normalizeLogoManGesture(gesture = 'wave') {
  return LOGOMAN_GESTURES.includes(gesture) ? gesture : 'wave'
}
