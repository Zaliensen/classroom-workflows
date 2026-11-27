export const DWELL_OPTIONS = [0.8, 1.0, 1.2, 1.35, 1.6, 2.0, 2.5]

export const SELECTION_PROFILES = {
  standard: {
    trackingProfile: 'standard',
    dwellSeconds: 2.0,
    holdGraceSeconds: 0.25,
    holdDecayRate: 0.45,
    targetMargin: 0.10,
  },
  accessible: {
    trackingProfile: 'accessible',
    dwellSeconds: 1.35,
    holdGraceSeconds: 0.50,
    holdDecayRate: 0.20,
    targetMargin: 0.24,
  },
  veryAccessible: {
    trackingProfile: 'veryAccessible',
    dwellSeconds: 1.0,
    holdGraceSeconds: 0.65,
    holdDecayRate: 0.15,
    targetMargin: 0.28,
  },
}

export const CHOICE_REWARD_DURATIONS = {
  short: 900,
  normal: 1100,
  long: 1400,
}

export const DEFAULT_ENGAGEMENT_SETTINGS = {
  engagementMode: 'standard',
  motionLevel: 'medium',
  soundEffects: 'soft',
  hostTalk: 'standard',
  hostLanguageMode: 'simple',
  choicePresentation: 'normal',
  keyboardEffects: 'visualOnly',
  eyeGazeActivation: 'afterPromptOnly',
  selectionProfile: 'accessible',
  dwellSeconds: SELECTION_PROFILES.accessible.dwellSeconds,
  lookRewardsEnabled: true,
  soundLookRewardsEnabled: false,
  holdGraceSeconds: SELECTION_PROFILES.accessible.holdGraceSeconds,
  holdDecayRate: SELECTION_PROFILES.accessible.holdDecayRate,
  targetMargin: SELECTION_PROFILES.accessible.targetMargin,
  choiceRewardDuration: 'short',
}

export function getSelectionProfile(profile = DEFAULT_ENGAGEMENT_SETTINGS.selectionProfile) {
  return SELECTION_PROFILES[profile] || SELECTION_PROFILES.accessible
}

export function resolveEngagementSettings(overrides = {}) {
  const selectionProfile = overrides.selectionProfile || DEFAULT_ENGAGEMENT_SETTINGS.selectionProfile
  const profile = getSelectionProfile(selectionProfile)
  const dwellSeconds = Number.isFinite(overrides.dwellSeconds)
    ? overrides.dwellSeconds
    : profile.dwellSeconds

  return {
    ...DEFAULT_ENGAGEMENT_SETTINGS,
    ...profile,
    ...overrides,
    selectionProfile,
    trackingProfile: overrides.trackingProfile || profile.trackingProfile,
    dwellSeconds,
    choiceRewardMs: CHOICE_REWARD_DURATIONS[overrides.choiceRewardDuration || DEFAULT_ENGAGEMENT_SETTINGS.choiceRewardDuration]
      || CHOICE_REWARD_DURATIONS.short,
  }
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
