import React from 'react'

export default function ActionEffect({ effect = 'spark', actionFamily = 'help' }) {
  return (
    <div className={`cartoon-action-effect cartoon-action-effect--${effect} cartoon-action-effect--action-${actionFamily}`} aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  )
}
