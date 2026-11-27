import React from 'react'

export default function CaptionStrip({ sentence = '', beat = '' }) {
  if (!sentence) return null
  return (
    <div className="cartoon-caption-strip" aria-live="polite">
      <strong>{beat}</strong>
      <span>{sentence}</span>
    </div>
  )
}
