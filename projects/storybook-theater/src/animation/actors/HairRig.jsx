import React from 'react'

export default function HairRig({ style = 'sidePart', color = '#3a241b', helper = false }) {
  if (style === 'short') {
    return <g><path d="M38 31 Q48 10 66 14 Q84 10 96 31 Q82 22 66 24 Q50 22 38 31 Z" fill={color} /><path d="M43 32 Q50 24 57 32 M61 26 Q68 18 75 27 M79 32 Q86 24 92 33" stroke="#20314b" strokeWidth="2" strokeLinecap="round" opacity="0.28" /></g>
  }
  if (style === 'puffs') {
    return <g><circle cx="40" cy="35" r="13" fill={color} /><circle cx="92" cy="35" r="13" fill={color} /><path d="M40 29 Q52 8 66 16 Q80 8 92 29 Q80 21 66 23 Q52 21 40 29" fill={color} /></g>
  }
  if (style === 'bun') {
    return <g><circle cx={helper ? 90 : 42} cy="34" r="12" fill={color} /><path d="M39 30 Q50 8 66 16 Q82 8 94 30 Q80 20 66 23 Q52 20 39 30" fill={color} /></g>
  }
  if (style === 'ponytail') {
    return <g><path d="M39 30 Q50 8 66 16 Q82 8 94 30 Q80 20 66 23 Q52 20 39 30" fill={color} /><path d="M90 38 C108 50 102 74 88 76" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" /></g>
  }
  if (style === 'braids') {
    return <g><path d="M39 30 Q50 8 66 16 Q82 8 94 30 Q80 20 66 23 Q52 20 39 30" fill={color} /><path d="M42 40 L34 58 L42 76" stroke={color} strokeWidth="8" strokeLinecap="round" fill="none" /><path d="M90 40 L98 58 L90 76" stroke={color} strokeWidth="8" strokeLinecap="round" fill="none" /></g>
  }
  if (style === 'curly') {
    return <g>{[42, 52, 62, 72, 82, 92].map((cx) => <circle key={cx} cx={cx} cy={cx % 2 ? 23 : 28} r="9" fill={color} />)}</g>
  }
  if (style === 'straight') {
    return <g><path d="M38 28 Q50 8 66 14 Q84 8 96 30 V52 Q86 39 66 39 Q48 39 38 52 Z" fill={color} /></g>
  }
  if (style === 'wavy') {
    return <g><path d="M37 30 C44 8 58 15 66 12 C76 8 88 12 96 31 V56 C88 43 80 50 72 40 C62 52 52 42 42 56 Z" fill={color} /><path d="M46 30 C54 20 60 34 68 24 C76 18 82 32 90 25" fill="none" stroke="#20314b" strokeWidth="2" opacity="0.25" /></g>
  }
  return <g><path d="M39 29 Q50 10 66 15 Q82 10 93 29 Q82 22 66 23 Q50 22 39 29" fill={color} /><path d="M42 38 C34 54 42 68 52 72" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" /></g>
}
