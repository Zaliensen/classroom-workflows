import React from 'react'

export default function StorybookTextPanel({ sentence = '', beat = '', compact = false }) {
  if (!sentence) return null
  return (
    <div
      style={{
        padding: compact ? '8px 10px' : '12px 16px',
        borderTop: '3px solid #20314b',
        background: '#fffdf7',
        color: '#20314b',
        fontSize: compact ? 14 : 18,
        fontWeight: 800,
        lineHeight: 1.25,
      }}
      data-storybook-text-beat={beat}
    >
      {sentence}
    </div>
  )
}
