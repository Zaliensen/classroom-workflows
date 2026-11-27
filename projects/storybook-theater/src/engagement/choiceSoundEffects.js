import { playSoundEffect } from '../utils/soundEffects'

const dwellMilestones = new Set()

export function resetChoiceSoundDwellMilestones() {
  dwellMilestones.clear()
}

export function playChoiceSound(type, options = {}) {
  return playSoundEffect(type, options)
}

export function playDwellMilestoneSounds(progress = 0, options = {}) {
  if (progress <= 0.02) {
    dwellMilestones.clear()
    return
  }
  if (progress >= 0.18 && !dwellMilestones.has('start')) {
    dwellMilestones.add('start')
    playChoiceSound('dwellStart', options)
  }
  if (progress >= 0.5 && !dwellMilestones.has('halfway')) {
    dwellMilestones.add('halfway')
    playChoiceSound('dwellHalfway', options)
  }
  if (progress >= 0.82 && !dwellMilestones.has('almost')) {
    dwellMilestones.add('almost')
    playChoiceSound('dwellAlmostDone', options)
  }
}
