export function stageLayoutForScene(sceneScript = {}, actionTimeline = []) {
  const beat = sceneScript.beat || 'story'
  const propFocus = ['problem', 'climaxAction'].includes(beat) || ['find', 'fix', 'wrap', 'solve', 'count', 'flyKite'].includes(sceneScript.actionType)
  const helperVisible = Boolean(sceneScript.visibleCharacters?.helper)
  const companionVisible = Boolean(sceneScript.visibleCharacters?.companion)
  const frameCount = actionTimeline.length

  return {
    student: {
      slot: helperVisible ? 'leftActor' : 'centerActor',
      x: helperVisible ? 22 : 28,
      y: 0,
      scale: propFocus ? 1 : 1.05,
    },
    helper: {
      slot: 'rightActor',
      x: 70,
      y: 0,
      scale: helperVisible ? 1 : 0,
    },
    companion: {
      slot: 'midRight',
      x: 58,
      y: 4,
      scale: companionVisible ? 0.85 : 0,
    },
    prop: {
      slot: propFocus ? 'centerProp' : 'rightProp',
      x: propFocus ? 48 : 56,
      y: propFocus ? 2 : 0,
      scale: propFocus ? 1.12 : 1,
    },
    camera: actionTimeline.map((frame) => frame.camera || 'wide'),
    frameCount,
  }
}
