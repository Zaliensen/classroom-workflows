export const HUMAN_QA_PERSONAS = [
  {
    id: 'teacherReviewer',
    label: 'Teacher reviewer',
    focus: ['clarity', 'storyCoherence', 'visualQuality'],
    description: 'Checks whether the screen makes sense, instructions are clear, choices are appropriate, and the story is coherent.',
  },
  {
    id: 'touchMotorNeeds',
    label: 'Student with severe motor needs using Touch',
    focus: ['accessibility', 'safety', 'engagement'],
    description: 'Checks card size, target size, simple flow, and accidental/confusing controls.',
  },
  {
    id: 'eyeGazeStudent',
    label: 'Student using Eye Gaze',
    focus: ['accessibility', 'safety', 'modeConsistency'],
    description: 'Checks dwell timing, prompt gating, large gaze regions, feedback, wobble, and tracking loss.',
  },
  {
    id: 'emergentReader',
    label: 'Emergent reader',
    focus: ['clarity', 'partsOfSpeech', 'visualQuality'],
    description: 'Checks that language is readable, not cluttered, and word choices match parts of speech.',
  },
  {
    id: 'aacUser',
    label: 'AAC user',
    focus: ['audioSupport', 'accessibility', 'safety'],
    description: 'Checks that audio cues, visual cues, and choice confirmation are predictable.',
  },
  {
    id: 'animationReviewer',
    label: 'Animation reviewer',
    focus: ['animationSync', 'visualQuality', 'storyCoherence'],
    description: 'Checks that animation matches sentence, character, object, background, and action.',
  },
  {
    id: 'storyEditor',
    label: 'Story editor',
    focus: ['storyCoherence', 'clarity', 'modeConsistency'],
    description: 'Checks that every story makes sense from beginning to end.',
  },
  {
    id: 'sensoryReviewer',
    label: 'Sensory reviewer',
    focus: ['engagement', 'audioSupport', 'safety'],
    description: 'Checks sound, motion, celebratory effects, and whether the screen is engaging without being chaotic.',
  },
]

export function personaById(id) {
  return HUMAN_QA_PERSONAS.find((persona) => persona.id === id)
}

