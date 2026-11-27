import React from 'react'

export default function SceneEffects({ actionFamily = 'help', frame = {} }) {
  const effect = frame.effect || 'none'
  if (effect === 'none') return null
  return (
    <div
      className={`cartoon-scene-effects cartoon-scene-effects--${effect} cartoon-scene-effects--action-${actionFamily}`}
      aria-hidden="true"
    >
      <span />
      <span />
      <span />
      <span />
    </div>
  )
}
