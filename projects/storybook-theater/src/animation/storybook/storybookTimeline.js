import { storybookChoreographyFor } from './storybookChoreographyRegistry.js'

export {
  describeStorybookChoreography,
  listStorybookChainIntents,
  listStorybookChoreographyIntents,
  pageBeatFromIndex,
  storybookChoreographyFor,
} from './storybookChoreographyRegistry.js'

export function storybookTimelineFor({ storyPlan = {}, beat = 'story', actionKey = '', mode = 'finalPlayback' } = {}) {
  return storybookChoreographyFor({ storyPlan, beat, actionKey, mode })
}
