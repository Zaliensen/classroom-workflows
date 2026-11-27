import React from 'react'

function companionType(label = '') {
  const text = String(label || '').toLowerCase()
  if (/\bbunny|rabbit\b/.test(text)) return 'bunny'
  if (/\bdeer\b/.test(text)) return 'deer'
  if (/\bpuppy|dog\b/.test(text)) return 'puppy'
  if (/\bkitten|cat\b/.test(text)) return 'kitten'
  if (/\bbird|owl\b/.test(text)) return 'bird'
  if (/\bpenguin\b/.test(text)) return 'penguin'
  if (/\bcamel\b/.test(text)) return 'camel'
  if (/\bdragon\b/.test(text)) return 'dragon'
  if (/\brobot\b/.test(text)) return 'robot'
  if (/\bteam|class\b/.test(text)) return 'team'
  return 'friend'
}

function facePath(mood) {
  if (['worried', 'hungry', 'sad', 'stuck'].includes(mood)) return 'M43 69 Q55 61 67 69'
  if (mood === 'surprised') return 'M51 68 Q55 76 59 68 Q55 62 51 68'
  return 'M42 64 Q55 78 68 64'
}

function Ears({ type }) {
  if (type === 'bunny') return <g><path d="M40 31 C28 0 48 -8 56 29" fill="#fff7d6" stroke="#20314b" strokeWidth="5" /><path d="M72 29 C80 -8 100 0 88 31" fill="#fff7d6" stroke="#20314b" strokeWidth="5" /></g>
  if (type === 'deer') return <g><path d="M38 31 L20 14 M78 31 L96 14 M28 18 L22 6 M88 18 L94 6" stroke="#8b5a3c" strokeWidth="5" strokeLinecap="round" /><path d="M38 34 L22 28 L34 48 Z" fill="#d99a6c" stroke="#20314b" strokeWidth="4" /><path d="M72 34 L88 28 L76 48 Z" fill="#d99a6c" stroke="#20314b" strokeWidth="4" /></g>
  if (type === 'kitten' || type === 'puppy') return <g><path d="M34 34 L22 17 L44 25 Z" fill={type === 'kitten' ? '#ffd166' : '#c47d45'} stroke="#20314b" strokeWidth="4" /><path d="M76 25 L98 17 L86 34 Z" fill={type === 'kitten' ? '#ffd166' : '#c47d45'} stroke="#20314b" strokeWidth="4" /></g>
  if (type === 'dragon') return <g><path d="M38 32 L26 14 L50 25 Z" fill="#7bd389" stroke="#20314b" strokeWidth="4" /><path d="M72 25 L96 14 L84 32 Z" fill="#7bd389" stroke="#20314b" strokeWidth="4" /><path d="M54 20 l6 -12 l6 12" fill="none" stroke="#20314b" strokeWidth="4" /></g>
  if (type === 'penguin') return <path d="M36 34 Q55 18 74 34" fill="none" stroke="#20314b" strokeWidth="9" strokeLinecap="round" />
  return null
}

export default function CompanionActor({ companion = null, frame = {} }) {
  if (!companion) return null
  const mood = frame.companionPose || companion.emotionEnd || 'happy'
  const type = companion.type || companionType(companion.label)
  const bodyFill = {
    bunny: '#fff7d6',
    deer: '#d99a6c',
    puppy: '#c47d45',
    kitten: '#ffd166',
    bird: '#86e3ce',
    penguin: '#20314b',
    camel: '#d98a2b',
    dragon: '#7bd389',
    robot: '#9fb3c8',
    team: '#86e3ce',
    friend: '#f4c46b',
  }[type] || '#f4c46b'
  const bellyFill = type === 'penguin' ? '#fff' : type === 'robot' ? '#86e3ce' : 'rgba(255,255,255,0.45)'
  return (
    <div className={`cartoon-companion cartoon-companion--${type} cartoon-companion--${mood}`} data-companion-type={type} data-companion-mood={mood} aria-label={companion.label || 'companion'}>
      <svg viewBox="0 0 110 110" aria-hidden="true">
        <ellipse cx="55" cy="98" rx="34" ry="7" fill="rgba(32,49,75,0.16)" />
        <Ears type={type} />
        {type === 'bird' && <path d="M26 58 Q8 48 24 78" fill="#86e3ce" stroke="#20314b" strokeWidth="5" />}
        {type === 'dragon' && <path d="M82 65 Q104 52 96 85" fill="#7bd389" stroke="#20314b" strokeWidth="5" />}
        <circle cx="55" cy="56" r="34" fill={bodyFill} stroke="#20314b" strokeWidth="5" />
        {type !== 'robot' && <ellipse cx="55" cy="70" rx="21" ry="16" fill={bellyFill} opacity="0.95" />}
        {type === 'robot' && <rect x="34" y="36" width="42" height="45" rx="9" fill={bodyFill} stroke="#20314b" strokeWidth="5" />}
        {type === 'bird' && <path d="M55 52 L68 58 L55 64 Z" fill="#ffd166" stroke="#20314b" strokeWidth="3" />}
        {type === 'camel' && <path d="M38 30 C46 16 62 16 70 30" fill="none" stroke="#d98a2b" strokeWidth="10" strokeLinecap="round" />}
        {type === 'team' && <g opacity="0.75"><circle cx="31" cy="65" r="15" fill="#ff8cc6" stroke="#20314b" strokeWidth="4" /><circle cx="80" cy="65" r="15" fill="#7aa7e8" stroke="#20314b" strokeWidth="4" /></g>}
        <circle cx="43" cy="50" r="4" fill="#20314b" />
        <circle cx="67" cy="50" r="4" fill="#20314b" />
        <circle cx="45" cy="48" r="1.2" fill="#fff" />
        <circle cx="69" cy="48" r="1.2" fill="#fff" />
        <path d={facePath(mood)} fill="none" stroke="#20314b" strokeWidth="4" strokeLinecap="round" />
        {['happy', 'safe', 'excited', 'celebrating'].includes(mood) && <path d="M28 76 Q12 70 12 56 M82 76 Q98 70 98 56" fill="none" stroke="#20314b" strokeWidth="5" strokeLinecap="round" />}
        {mood === 'stuck' && <path d="M22 84 H88" stroke="#e94b3c" strokeWidth="5" strokeLinecap="round" />}
      </svg>
    </div>
  )
}
