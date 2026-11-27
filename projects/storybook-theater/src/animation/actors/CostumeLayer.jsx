import React from 'react'
import { costumeForKey } from '../costumes/costumeRegistry'

function Hat({ type, colors }) {
  if (type === 'none') return null
  if (type === 'crown') return <path d="M46 20 L54 4 L66 18 L78 4 L86 20 L82 27 H50 Z" fill={colors.secondary} stroke="#20314b" strokeWidth="4" />
  if (type === 'ears') return <g><path d="M54 14 C48 -10 62 -14 64 16" fill={colors.secondary} stroke="#20314b" strokeWidth="4" /><path d="M76 14 C82 -10 68 -14 66 16" fill={colors.secondary} stroke="#20314b" strokeWidth="4" /></g>
  if (type === 'chef') return <g><circle cx="54" cy="18" r="12" fill="#fff" stroke="#20314b" strokeWidth="4" /><circle cx="68" cy="12" r="14" fill="#fff" stroke="#20314b" strokeWidth="4" /><circle cx="82" cy="18" r="12" fill="#fff" stroke="#20314b" strokeWidth="4" /></g>
  if (type === 'bubble') return <circle cx="66" cy="38" r="34" fill="rgba(255,255,255,0.42)" stroke="#20314b" strokeWidth="4" />
  if (type === 'pirate') return <path d="M38 24 Q66 0 94 24 Q82 14 66 17 Q50 14 38 24" fill={colors.primary} stroke="#20314b" strokeWidth="4" />
  if (type === 'captain') return <g><path d="M38 22 Q66 4 94 22 L88 32 Q66 25 44 32 Z" fill="#f4f9ff" stroke="#20314b" strokeWidth="4" /><path d="M58 18 H76" stroke={colors.accent} strokeWidth="5" strokeLinecap="round" /></g>
  if (type === 'party') return <g><path d="M52 20 L68 -10 L84 20 Z" fill={colors.secondary} stroke="#20314b" strokeWidth="4" /><circle cx="68" cy="-10" r="5" fill={colors.accent} stroke="#20314b" strokeWidth="2" /></g>
  if (type === 'fireHelmet') return <g><path d="M36 29 C42 5 90 5 96 29 H36 Z" fill={colors.primary} stroke="#20314b" strokeWidth="4" /><rect x="60" y="8" width="14" height="22" rx="4" fill={colors.secondary} stroke="#20314b" strokeWidth="3" /><path d="M32 30 H100" stroke="#20314b" strokeWidth="6" strokeLinecap="round" /></g>
  if (type === 'policeCap') return <g><path d="M38 24 Q66 6 94 24 L88 34 Q66 28 44 34 Z" fill={colors.primary} stroke="#20314b" strokeWidth="4" /><path d="M64 18 L70 26 L60 26 Z" fill={colors.accent} stroke="#20314b" strokeWidth="2" /></g>
  if (type === 'wizard') return <g><path d="M48 22 L68 -18 L90 22 Z" fill={colors.primary} stroke="#20314b" strokeWidth="4" /><path d="M60 2 l5 9 l10 1 l-8 6 l2 10 l-9 -5 l-9 5 l2 -10 l-8 -6 l10 -1 Z" fill={colors.secondary} stroke="#20314b" strokeWidth="2" /></g>
  if (type === 'knightHelmet') return <g><path d="M40 20 C46 2 86 2 92 20 V34 H40 Z" fill={colors.primary} stroke="#20314b" strokeWidth="4" /><path d="M54 22 H82 M60 30 H78" stroke="#20314b" strokeWidth="4" /></g>
  if (type === 'visor') return <g><path d="M42 24 Q66 12 90 24 L86 34 H46 Z" fill={colors.secondary} stroke="#20314b" strokeWidth="4" /><path d="M54 27 H78" stroke={colors.accent} strokeWidth="4" strokeLinecap="round" /></g>
  if (type === 'pom') return <g><path d="M40 24 Q66 4 92 24 L88 34 Q66 26 44 34 Z" fill={colors.primary} stroke="#20314b" strokeWidth="4" /><circle cx="66" cy="6" r="7" fill="#fff" stroke="#20314b" strokeWidth="3" /></g>
  if (type === 'sunHat' || type === 'brim' || type === 'ranger') return <g><path d="M34 30 Q66 10 98 30" fill="none" stroke="#20314b" strokeWidth="8" strokeLinecap="round" /><path d="M42 26 Q66 6 90 26 L86 36 Q66 29 46 36 Z" fill={colors.secondary} stroke="#20314b" strokeWidth="4" />{type === 'ranger' && <path d="M62 21 l5 -8 l5 8" fill="none" stroke={colors.accent} strokeWidth="3" />}</g>
  if (type === 'springHat') return <g><path d="M40 26 Q66 8 92 26 L88 35 Q66 28 44 35 Z" fill={colors.secondary} stroke="#20314b" strokeWidth="4" /><circle cx="54" cy="24" r="5" fill="#ff8cc6" /><circle cx="80" cy="24" r="5" fill="#86e3ce" /></g>
  if (type === 'starHeadband') return <g><path d="M42 27 Q66 16 90 27" fill="none" stroke={colors.secondary} strokeWidth="5" strokeLinecap="round" /><path d="M66 6 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1 Z" fill={colors.accent} stroke="#20314b" strokeWidth="2" /></g>
  if (type === 'headphones') return <g><path d="M42 31 C42 4 90 4 90 31" fill="none" stroke="#20314b" strokeWidth="5" /><rect x="34" y="27" width="14" height="20" rx="6" fill={colors.secondary} stroke="#20314b" strokeWidth="3" /><rect x="84" y="27" width="14" height="20" rx="6" fill={colors.secondary} stroke="#20314b" strokeWidth="3" /></g>
  return <path d="M40 22 Q66 6 92 22 L88 32 Q66 24 44 32 Z" fill={colors.secondary} stroke="#20314b" strokeWidth="4" />
}

function Badge({ type, colors }) {
  if (type === 'telescope') return <g><path d="M74 92 L94 84 L98 94 L78 102 Z" fill={colors.accent} stroke="#20314b" strokeWidth="2" /><path d="M84 101 L80 112 M90 99 L96 112" stroke="#20314b" strokeWidth="2" /></g>
  if (type === 'spoon') return <g><path d="M84 87 C92 82 100 90 94 98 L82 112" fill="none" stroke={colors.accent} strokeWidth="5" strokeLinecap="round" /><circle cx="86" cy="92" r="5" fill={colors.accent} stroke="#20314b" strokeWidth="2" /></g>
  if (type === 'hose') return <path d="M80 92 C92 82 104 92 94 104 C88 110 100 113 106 106" fill="none" stroke={colors.accent} strokeWidth="5" strokeLinecap="round" />
  if (type === 'star') return <path d="M84 84 l5 10 l11 1 l-8 7 l3 11 l-10 -6 l-10 6 l3 -11 l-8 -7 l11 -1 Z" fill={colors.accent} stroke="#20314b" strokeWidth="2" />
  if (type === 'compass') return <g><circle cx="86" cy="96" r="11" fill={colors.accent} stroke="#20314b" strokeWidth="3" /><path d="M84 90 L91 98 L82 102 Z" fill={colors.primary} /></g>
  if (type === 'puzzle') return <path d="M78 88 H88 q0 -8 7 -8 q7 0 7 8 h8 v18 H78 Z" fill={colors.accent} stroke="#20314b" strokeWidth="2" />
  if (type === 'music') return <path d="M84 84 V104 Q78 100 74 105 Q70 110 76 113 Q86 116 90 106 V90 L102 86" fill="none" stroke={colors.accent} strokeWidth="4" strokeLinecap="round" />
  if (type === 'egg') return <ellipse cx="86" cy="98" rx="10" ry="14" fill={colors.accent} stroke="#20314b" strokeWidth="3" />
  return <circle cx="84" cy="96" r="10" fill={colors.secondary} stroke="#20314b" strokeWidth="3" />
}

function TorsoDetails({ colors }) {
  if (colors.torso === 'apron') {
    return <g><path d="M50 72 H82 L88 118 Q66 130 44 118 Z" fill="#fff" stroke="#20314b" strokeWidth="3" /><path d="M56 92 H76" stroke={colors.primary} strokeWidth="4" strokeLinecap="round" /></g>
  }
  if (colors.torso === 'cape') {
    return <path d="M39 72 Q26 92 34 124 Q66 140 98 124 Q106 92 93 72" fill={colors.accent} stroke="#20314b" strokeWidth="3" opacity="0.9" />
  }
  if (colors.torso === 'coat' || colors.torso === 'jacket') {
    return <g><path d="M52 74 L66 126 L80 74" stroke={colors.secondary} strokeWidth="5" strokeLinecap="round" /><path d="M49 94 H84" stroke={colors.secondary} strokeWidth="4" strokeLinecap="round" /></g>
  }
  if (colors.torso === 'jersey') {
    return <text x="66" y="102" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="20" fontWeight="900" fill={colors.secondary} stroke="#20314b" strokeWidth="1">7</text>
  }
  if (colors.torso === 'tech') {
    return <g><path d="M50 82 H82 M56 96 H76 M60 110 H72" stroke={colors.secondary} strokeWidth="4" strokeLinecap="round" /><circle cx="52" cy="106" r="4" fill={colors.accent} /></g>
  }
  if (colors.torso === 'robe') {
    return <path d="M50 80 l6 10 l10 1 l-8 7 l3 10 l-9 -5 l-9 5 l3 -10 l-8 -7 l10 -1 Z" fill={colors.secondary} stroke="#20314b" strokeWidth="2" />
  }
  if (colors.torso === 'sash' || colors.torso === 'stageJacket') {
    return <path d="M48 76 L88 114" stroke={colors.secondary} strokeWidth="8" strokeLinecap="round" />
  }
  if (colors.torso === 'trailVest') {
    return <path d="M50 82 H82 M52 102 H64 M70 102 H82" stroke={colors.secondary} strokeWidth="4" strokeLinecap="round" />
  }
  return <path d="M53 78 H79" stroke={colors.secondary} strokeWidth="8" strokeLinecap="round" />
}

export default function CostumeLayer({ costume = 'explorerHat', shirt = '#3f7ee8' }) {
  const colors = costumeForKey(costume)
  return (
    <g
      className={`cartoon-costume cartoon-costume--${costume}`}
      data-costume-role={colors.role}
      data-costume-accessory={colors.accessory}
    >
      <Hat type={colors.hat} colors={colors} />
      <path d="M42 70 Q66 52 90 70 L98 115 Q66 132 34 115 Z" fill={shirt} stroke="#20314b" strokeWidth="6" />
      <path d="M46 70 Q66 54 86 70 L94 112 Q66 126 38 112 Z" fill={colors.primary} stroke="#20314b" strokeWidth="4" />
      <TorsoDetails colors={colors} />
      <Badge type={colors.badge} colors={colors} />
    </g>
  )
}
