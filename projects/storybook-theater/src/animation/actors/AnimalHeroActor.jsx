import React from 'react'

const animalColors = {
  fox: { body: '#e77832', belly: '#fff2d0', dark: '#20314b', tail: '#f09a52' },
  owl: { body: '#9b6339', belly: '#fff2d0', dark: '#20314b', tail: '#9b6339' },
  deer: { body: '#b87945', belly: '#fff2d0', dark: '#20314b', tail: '#d59a68' },
  bunny: { body: '#f4d7df', belly: '#fff7f0', dark: '#20314b', tail: '#ffffff' },
  dog: { body: '#c9824b', belly: '#fff2d0', dark: '#20314b', tail: '#c9824b' },
  bird: { body: '#7aa7e8', belly: '#fff2d0', dark: '#20314b', tail: '#5a7ed8' },
}

export default function AnimalHeroActor({ actorKey = 'fox', label = 'Student', frame = {} }) {
  const colors = animalColors[actorKey] || animalColors.fox
  const pose = frame.studentPose || 'idle'
  const lean = /search|look|reach/i.test(pose) ? -5 : /celebrate|proud|happy/i.test(pose) ? 4 : 0
  return (
    <div
      className={`cartoon-actor cartoon-actor--animal cartoon-actor--animal-${actorKey}`}
      data-actor-render-mode="animalHero"
      data-actor-key={actorKey}
      aria-label={label}
    >
      <svg viewBox="0 0 140 150" className="cartoon-actor__svg" aria-hidden="true">
        <ellipse cx="68" cy="141" rx="42" ry="8" fill="rgba(32,49,75,0.18)" />
        <g transform={`rotate(${lean} 70 82)`}>
          {actorKey === 'fox' && <path d="M36 92 C12 88 14 126 46 116 C58 112 58 98 36 92 Z" fill={colors.tail} stroke={colors.dark} strokeWidth="5" />}
          <ellipse cx="72" cy="92" rx="36" ry="42" fill={colors.body} stroke={colors.dark} strokeWidth="5" />
          <ellipse cx="76" cy="103" rx="20" ry="24" fill={colors.belly} opacity="0.92" />
          <path d="M52 128 L44 144 M92 128 L100 144" stroke={colors.dark} strokeWidth="8" strokeLinecap="round" />
          <path d="M48 96 Q28 108 30 126 M96 96 Q116 108 114 126" stroke={colors.dark} strokeWidth="8" strokeLinecap="round" fill="none" />
          <circle cx="72" cy="48" r="30" fill={colors.body} stroke={colors.dark} strokeWidth="5" />
          {actorKey === 'fox' && <>
            <path d="M48 28 L42 4 L64 22 Z" fill={colors.body} stroke={colors.dark} strokeWidth="5" />
            <path d="M96 28 L104 4 L80 22 Z" fill={colors.body} stroke={colors.dark} strokeWidth="5" />
            <path d="M62 54 Q72 66 84 54 L78 74 H68 Z" fill={colors.belly} stroke={colors.dark} strokeWidth="4" />
          </>}
          {actorKey === 'owl' && <>
            <path d="M48 28 L54 10 L64 28 M82 28 L94 10 L98 30" fill={colors.body} stroke={colors.dark} strokeWidth="5" />
            <circle cx="60" cy="44" r="13" fill="#fff" stroke={colors.dark} strokeWidth="4" />
            <circle cx="84" cy="44" r="13" fill="#fff" stroke={colors.dark} strokeWidth="4" />
          </>}
          {actorKey === 'deer' && <>
            <path d="M52 24 C42 10 44 4 34 2 M92 24 C102 10 100 4 110 2" stroke={colors.dark} strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M50 30 L42 12 L62 22 Z M94 30 L104 12 L82 22 Z" fill={colors.body} stroke={colors.dark} strokeWidth="4" />
          </>}
          {!['fox', 'owl', 'deer'].includes(actorKey) && <>
            <path d="M50 30 L44 10 L62 22 Z M94 30 L102 10 L82 22 Z" fill={colors.body} stroke={colors.dark} strokeWidth="4" />
          </>}
          <circle cx="62" cy="44" r="5" fill={colors.dark} />
          <circle cx="84" cy="44" r="5" fill={colors.dark} />
          <path d="M72 54 q8 10 18 0" fill="none" stroke={colors.dark} strokeWidth="4" strokeLinecap="round" />
        </g>
      </svg>
      <span className="cartoon-actor__label">{label}</span>
    </div>
  )
}
