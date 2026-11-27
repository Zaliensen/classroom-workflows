import React from 'react'

const PALETTES = {
  community: ['#9ed7ff', '#f7fbff', '#5bb778', '#2f6f4e'],
  crosswalk: ['#a9dcff', '#f8fbff', '#4c5564', '#ffd24d'],
  castle: ['#c9d0ff', '#eef0ff', '#6b6f96', '#7f4f8b'],
  rescue: ['#bfe8ff', '#fff8e8', '#5aa36f', '#ef4d45'],
  forest: ['#bfeccf', '#f5ffe9', '#3f9f62', '#27643f'],
  space: ['#1c2a54', '#384d8c', '#f5d76e', '#d9e7ff'],
  volcano: ['#ffc9a8', '#ffe7c7', '#5b4b55', '#ff6b35'],
  ocean: ['#92ddff', '#dff8ff', '#1f9bbd', '#f0d28a'],
  pirate: ['#9bdcff', '#fff1c8', '#1f7d8c', '#7a4a2a'],
  farm: ['#bcebd1', '#fff6d7', '#68a848', '#b56b36'],
  dinosaur: ['#c9eaa4', '#fff4cc', '#6aa35d', '#8f6c41'],
  holiday: ['#bfe7ff', '#fff7f0', '#2f8f6a', '#d34f5b'],
  school: ['#bce1ff', '#fff9de', '#5888c8', '#d39c3f'],
  library: ['#d9c5ff', '#fff8e6', '#8560a8', '#9a6a3f'],
  playground: ['#ace5ff', '#fff2cc', '#5fb878', '#ee7d52'],
  storybook: ['#cbe7ff', '#fff7df', '#69a875', '#7e6ad6'],
}

function Hills({ fill }) {
  return (
    <>
      <path d="M0 190 C90 145 170 160 250 190 C330 220 430 150 520 188 C610 225 690 165 800 198 L800 300 L0 300 Z" fill={fill} opacity="0.9" />
      <path d="M0 218 C120 180 230 210 330 205 C470 198 555 168 800 216 L800 300 L0 300 Z" fill="#ffffff" opacity="0.25" />
    </>
  )
}

function ThemeDetails({ backgroundKey, colors }) {
  if (backgroundKey === 'space') {
    return (
      <g>
        {[[95, 55], [180, 92], [445, 54], [650, 90], [720, 40]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" fill={colors[2]} />)}
        <circle cx="610" cy="82" r="34" fill="#dfe8ff" />
        <circle cx="594" cy="70" r="6" fill="#b9c8ef" opacity="0.65" />
      </g>
    )
  }
  if (backgroundKey === 'castle') {
    return <path d="M510 108 h130 v112 h-130 Z M530 78 h30 v30 h-30 Z M590 78 h30 v30 h-30 Z" fill={colors[2]} opacity="0.9" />
  }
  if (backgroundKey === 'crosswalk') {
    return <g><rect x="0" y="215" width="800" height="85" fill={colors[2]} /><path d="M170 225 h64 l-34 75 h-64 Z M278 225 h64 l-34 75 h-64 Z M386 225 h64 l-34 75 h-64 Z" fill="#fff" opacity="0.9" /></g>
  }
  if (backgroundKey === 'ocean' || backgroundKey === 'pirate') {
    return <path d="M0 214 C80 198 155 230 240 214 C330 196 420 228 510 214 C620 196 690 228 800 210 L800 300 L0 300 Z" fill={colors[2]} opacity="0.82" />
  }
  if (backgroundKey === 'volcano') {
    return <g><path d="M500 220 L590 72 L690 220 Z" fill={colors[2]} /><path d="M575 96 L590 72 L607 99 Q591 111 575 96 Z" fill={colors[3]} /></g>
  }
  if (backgroundKey === 'holiday') {
    return <g><circle cx="88" cy="72" r="16" fill="#fff" opacity="0.85" /><circle cx="132" cy="92" r="12" fill="#fff" opacity="0.75" /><path d="M635 210 l34 -75 l34 75 Z" fill={colors[2]} /><circle cx="669" cy="165" r="5" fill={colors[3]} /></g>
  }
  return <Hills fill={colors[2]} />
}

export default function StorybookBackground({ backgroundKey = 'storybook' }) {
  const colors = PALETTES[backgroundKey] || PALETTES.storybook
  return (
    <svg viewBox="0 0 800 300" role="img" aria-label={`${backgroundKey} background`} style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id={`storybook-sky-${backgroundKey}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={colors[0]} />
          <stop offset="100%" stopColor={colors[1]} />
        </linearGradient>
      </defs>
      <rect width="800" height="300" fill={`url(#storybook-sky-${backgroundKey})`} />
      <circle cx="92" cy="68" r="34" fill="#ffe98a" opacity="0.9" />
      <ThemeDetails backgroundKey={backgroundKey} colors={colors} />
      <rect x="0" y="248" width="800" height="52" fill={colors[3]} opacity="0.22" />
    </svg>
  )
}
