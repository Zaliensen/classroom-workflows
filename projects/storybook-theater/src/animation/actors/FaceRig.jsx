import React from 'react'

export default function FaceRig({ expression = 'neutral' }) {
  const worried = expression === 'worried'
  const happy = ['happy', 'proud', 'excited', 'relieved', 'kind', 'neutral'].includes(expression)
  const focused = ['focused', 'thinking'].includes(expression)
  const curious = expression === 'curious'
  const surprised = expression === 'surprised'
  const mouth = worried
    ? 'M53 50 Q66 43 79 50'
    : surprised
      ? 'M61 49 Q66 59 71 49 Q66 43 61 49'
      : focused
        ? 'M56 53 Q66 57 76 53'
      : happy
        ? 'M52 47 Q66 62 80 47'
        : 'M56 52 Q66 56 76 52'
  const browLeft = worried
    ? 'M49 31 L61 27'
    : focused
      ? 'M49 29 Q56 27 63 30'
      : curious
        ? 'M49 29 Q56 24 63 29'
        : 'M49 30 Q56 26 63 30'
  const browRight = worried
    ? 'M71 27 L83 31'
    : focused
      ? 'M71 30 Q78 27 85 29'
      : curious
        ? 'M71 29 Q78 24 85 29'
        : 'M71 30 Q78 26 85 30'
  const pupilLift = surprised ? -1 : focused ? 1 : 0

  return (
    <g className={`cartoon-face cartoon-face--${expression}`}>
      <path d={browLeft} stroke="#20314b" strokeWidth="4" strokeLinecap="round" />
      <path d={browRight} stroke="#20314b" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="57" cy="39" rx="7" ry={surprised ? 8 : 7} fill="#fff" stroke="#20314b" strokeWidth="3" />
      <ellipse cx="76" cy="39" rx="7" ry={surprised ? 8 : 7} fill="#fff" stroke="#20314b" strokeWidth="3" />
      <circle cx={curious ? 59 : 57} cy={39 + pupilLift} r={surprised ? 3.8 : 3.3} fill="#20314b" />
      <circle cx={curious ? 78 : 76} cy={39 + pupilLift} r={surprised ? 3.8 : 3.3} fill="#20314b" />
      <circle cx={curious ? 60 : 58} cy={37 + pupilLift} r="1.2" fill="#fff" />
      <circle cx={curious ? 79 : 77} cy={37 + pupilLift} r="1.2" fill="#fff" />
      <path d={mouth} fill="none" stroke="#20314b" strokeWidth="4" strokeLinecap="round" />
      <circle cx="47" cy="46" r="4.5" fill="#ff9e9e" opacity={worried ? 0.35 : 0.65} />
      <circle cx="86" cy="46" r="4.5" fill="#ff9e9e" opacity={worried ? 0.35 : 0.65} />
      {expression === 'thinking' && <path d="M84 18 q12 -8 16 2 q4 9 -8 13" fill="none" stroke="#20314b" strokeWidth="3" strokeLinecap="round" opacity="0.35" />}
    </g>
  )
}
