import { DEFAULT_ENGAGEMENT_SETTINGS, DWELL_OPTIONS, SELECTION_PROFILES } from './engagementSettings.js'
import { LOGOMAN_EXPRESSIONS } from '../host/logoManExpressions.js'
import { LOGOMAN_GESTURES } from '../host/logoManGestures.js'
import { CHOICE_PRESENTATION_STATES } from './choicePresentationMachine.js'

export function validateEngagementConfig() {
  const errors = []
  if (!LOGOMAN_EXPRESSIONS.includes('encouraging')) errors.push('LogoMan encouraging expression is missing.')
  if (!LOGOMAN_GESTURES.includes('listenPose')) errors.push('LogoMan listenPose gesture is missing.')
  if (!CHOICE_PRESENTATION_STATES.includes('readyToChoose')) errors.push('Choice presentation readyToChoose state is missing.')
  if (!SELECTION_PROFILES.accessible || SELECTION_PROFILES.accessible.dwellSeconds !== 1.35) errors.push('Accessible dwell profile must default to 1.35 seconds.')
  if (!SELECTION_PROFILES.veryAccessible || SELECTION_PROFILES.veryAccessible.dwellSeconds !== 1.0) errors.push('Very accessible dwell profile must default to 1.0 seconds.')
  if (![0.8, 1.0, 1.2, 1.35, 1.6, 2.0, 2.5].every((value) => DWELL_OPTIONS.includes(value))) errors.push('Teacher dwell options are incomplete.')
  if (DEFAULT_ENGAGEMENT_SETTINGS.eyeGazeActivation !== 'afterPromptOnly') errors.push('Eye Gaze must default to afterPromptOnly.')
  return { ok: errors.length === 0, errors }
}
