import React from 'react'

export default function StorybookEffects({ phase = 'open', actionKey = '', frame = {} }) {
  const effectKey = frame.effectKey || ''
  const showSpark = ['spark', 'reveal', 'resolved', 'heart', 'safe', 'celebrate', 'bow'].includes(phase)
    || ['sparkles', 'softSparkles', 'shine', 'lightBeam'].includes(effectKey)
    || actionKey === 'celebrate'
  const showQuestion = ['worry', 'notice', 'inspect', 'search'].includes(phase)
    || ['questionMark', 'gentleConcern'].includes(effectKey)
    || actionKey === 'noticeProblem'
  const showHeart = ['heart', 'hearts'].includes(effectKey)
  const showMotion = ['dustPuff', 'motionLines', 'waterShine'].includes(effectKey)
  if (!showSpark && !showQuestion && !showHeart && !showMotion) return null
  return (
    <svg viewBox="0 0 800 300" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      {showSpark && (
        <g fill="#ffe16d" stroke="#20314b" strokeWidth="2" opacity="0.92">
          <path d="M185 62 l7 15 l16 3 l-12 11 l3 16 l-14 -8 l-14 8 l3 -16 l-12 -11 l16 -3 Z" />
          <path d="M585 72 l6 13 l14 2 l-10 10 l2 14 l-12 -7 l-12 7 l2 -14 l-10 -10 l14 -2 Z" />
          <circle cx="650" cy="132" r="7" />
          <circle cx="135" cy="132" r="6" />
        </g>
      )}
      {showQuestion && (
        <g fill="#ffffff" stroke="#20314b" strokeWidth="4" fontFamily="Arial, sans-serif" fontWeight="900">
          <text x="575" y="90" fontSize="54">?</text>
          <text x="628" y="116" fontSize="34">?</text>
        </g>
      )}
      {showHeart && (
        <g fill="#ff7aa8" stroke="#20314b" strokeWidth="3" opacity="0.9">
          <path d="M624 92 C604 68 566 78 570 112 C574 142 624 166 624 166 C624 166 674 142 678 112 C682 78 644 68 624 92 Z" />
          <path d="M196 116 C184 100 160 108 164 130 C168 150 196 164 196 164 C196 164 224 150 228 130 C232 108 208 100 196 116 Z" />
        </g>
      )}
      {showMotion && (
        <g fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity="0.86">
          <path d="M188 198 C242 170 298 170 352 198" />
          <path d="M460 194 C510 166 568 166 622 194" />
        </g>
      )}
    </svg>
  )
}
