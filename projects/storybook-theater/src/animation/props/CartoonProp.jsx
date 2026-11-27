import React from 'react'
import { propStateFromScene } from './propStates'
import { propTypeFromLabel } from './propRegistry'
import { normalizeSceneEntity } from '../sceneEntityNormalizer'

function shapeFor(type, state) {
  const stroke = '#20314b'
  if (type === 'kite') {
    const kiteFill = state === 'missing' ? '#d8dee9' : state === 'tangled' ? '#ffb3d5' : '#ff6b6b'
    return (
      <g>
        <path d="M60 16 L98 52 L60 88 L24 52 Z" fill={kiteFill} stroke={stroke} strokeWidth="6" />
        <path d="M60 16 V88 M24 52 H98" stroke="#fff7d6" strokeWidth="5" strokeLinecap="round" />
        <path d="M60 88 C56 104 42 104 42 116 C42 126 58 122 62 114 C66 104 80 108 82 94" fill="none" stroke={state === 'flying' || state === 'rising' ? '#20314b' : '#9fb3c8'} strokeWidth="5" strokeLinecap="round" />
        <path d="M38 110 l-8 9 l12 3 M66 111 l-4 12 l13 -2" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" />
        {state === 'flying' && <path d="M12 38 C28 28 42 32 52 24 M84 20 C98 12 110 20 116 12" stroke="#86e3ce" strokeWidth="5" fill="none" strokeLinecap="round" />}
        {state === 'tangled' && <path d="M34 104 C54 84 72 124 92 100" stroke="#e94b3c" strokeWidth="5" fill="none" strokeLinecap="round" />}
      </g>
    )
  }
  if (type === 'rope') {
    return (
      <g>
        <path d="M32 64 C22 32 72 24 82 54 C94 88 36 100 30 68 C24 40 68 38 72 60 C78 82 44 84 42 66" fill="none" stroke="#c68b42" strokeWidth="16" strokeLinecap="round" />
        <path d="M32 64 C22 32 72 24 82 54 C94 88 36 100 30 68 C24 40 68 38 72 60 C78 82 44 84 42 66" fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
        {(state === 'pulling' || state === 'used') && <path d="M82 54 C98 54 108 70 112 88" fill="none" stroke="#c68b42" strokeWidth="12" strokeLinecap="round" />}
        {state === 'tangled' && <path d="M28 92 C52 60 72 110 96 78" fill="none" stroke="#e94b3c" strokeWidth="5" strokeLinecap="round" />}
      </g>
    )
  }
  if (type === 'stars') {
    const stars = [
      [28, 28, 7], [58, 20, 5], [88, 34, 7], [42, 62, 6], [78, 72, 5], [104, 58, 6],
    ]
    return (
      <g>
        <rect x="12" y="12" width="96" height="78" rx="16" fill="#1d2447" stroke={stroke} strokeWidth="5" />
        {stars.map(([cx, cy, size], index) => (
          <path
            key={`${cx}-${cy}`}
            d={`M${cx} ${cy - size} L${cx + size * 0.28} ${cy - size * 0.28} L${cx + size} ${cy} L${cx + size * 0.28} ${cy + size * 0.28} L${cx} ${cy + size} L${cx - size * 0.28} ${cy + size * 0.28} L${cx - size} ${cy} L${cx - size * 0.28} ${cy - size * 0.28} Z`}
            fill={state === 'fewStars' && index > 2 ? '#5c668a' : '#ffe36e'}
            stroke={state === 'countingStars' || state === 'countedStars' || state === 'sparklingStars' ? '#ffffff' : stroke}
            strokeWidth="2"
          />
        ))}
        {state === 'countedStars' && <path d="M22 100 H98" stroke="#86e3ce" strokeWidth="6" strokeLinecap="round" />}
      </g>
    )
  }
  if (type === 'telescope') {
    return (
      <g>
        <path d="M30 54 L84 34 L92 54 L38 74 Z" fill={state === 'broken' ? '#9fb3c8' : '#7aa7e8'} stroke={stroke} strokeWidth="6" />
        <circle cx="88" cy="44" r="13" fill="#86e3ce" stroke={stroke} strokeWidth="5" />
        <path d="M54 70 L42 102 M62 67 L76 104 M54 70 L70 70" stroke={stroke} strokeWidth="7" strokeLinecap="round" />
        {state === 'broken' && <path d="M48 42 L58 52 L50 55 L62 68" stroke="#e94b3c" strokeWidth="5" fill="none" strokeLinecap="round" />}
        {state === 'fixed' && <path d="M96 20 L102 32 L116 34 L106 44 L108 58 L96 51 L84 58 L86 44 L76 34 L90 32 Z" fill="#ffe36e" stroke={stroke} strokeWidth="3" />}
      </g>
    )
  }
  if (type === 'ball') return <g><circle cx="55" cy="54" r="30" fill="#f08a24" stroke={stroke} strokeWidth="6" /><path d="M30 54 H80 M55 24 C43 38 43 70 55 84 M55 24 C67 38 67 70 55 84" stroke={stroke} strokeWidth="4" fill="none" /></g>
  if (['soccerBall', 'basketball', 'baseball'].includes(type)) return <g><circle cx="60" cy="62" r="34" fill={type === 'soccerBall' ? '#f7fbff' : type === 'baseball' ? '#fff7f0' : '#f08a24'} stroke={stroke} strokeWidth="6" />{type === 'soccerBall' && <path d="M60 44 l12 9 l-5 15 h-14 l-5 -15 Z M28 60 L48 53 M92 60 L72 53 M42 88 L54 68 M78 88 L66 68" stroke={stroke} strokeWidth="4" fill="none" />}{type === 'basketball' && <path d="M28 62 H92 M60 28 C44 46 44 78 60 96 M60 28 C76 46 76 78 60 96" stroke={stroke} strokeWidth="4" fill="none" />}{type === 'baseball' && <path d="M42 38 C54 56 54 74 42 90 M78 38 C66 56 66 74 78 90" stroke="#e94b3c" strokeWidth="4" fill="none" />}</g>
  if (type === 'toy') return <g><rect x="28" y="56" width="38" height="34" rx="8" fill={state === 'missing' ? '#d8dee9' : '#86e3ce'} stroke={stroke} strokeWidth="6" /><rect x="66" y="42" width="32" height="48" rx="8" fill="#ffd166" stroke={stroke} strokeWidth="6" /><circle cx="42" cy="98" r="7" fill="#ff6b6b" stroke={stroke} strokeWidth="4" /><circle cx="84" cy="98" r="7" fill="#ff6b6b" stroke={stroke} strokeWidth="4" /><path d="M38 50 H54 M74 36 H90" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></g>
  if (type === 'wrappingPaper') return <g><rect x="24" y="46" width="74" height="44" rx="8" fill={state === 'missing' ? '#d8dee9' : '#ff8cc6'} stroke={stroke} strokeWidth="6" /><path d="M38 50 L82 88 M56 46 L96 82 M28 78 L56 50" stroke="#ffe36e" strokeWidth="5" strokeLinecap="round" /><circle cx="98" cy="48" r="17" fill="#fff7d6" stroke={stroke} strokeWidth="5" /></g>
  if (type === 'gift' || type === 'present') return <g><rect x="28" y="48" width="70" height="54" rx="8" fill={state === 'wrapped' || state === 'given' ? '#ff6b6b' : state === 'partlyWrapped' || state === 'almostWrapped' ? '#ffb3d5' : '#ffd166'} stroke={stroke} strokeWidth="6" /><path d="M63 48 V102 M28 72 H98" stroke={state === 'wrapped' || state === 'given' ? '#ffe36e' : '#20314b'} strokeWidth="6" /><path d="M48 48 C34 30 58 27 63 48 C70 27 94 30 78 48" fill="#ffe36e" stroke={stroke} strokeWidth="5" />{['partlyWrapped', 'almostWrapped'].includes(state) && <path d="M24 88 C48 72 76 72 104 88" stroke="#ff8cc6" strokeWidth="8" fill="none" strokeLinecap="round" />}</g>
  if (type === 'answerCard') return <g><rect x="26" y="30" width="76" height="70" rx="10" fill={state === 'hidden' || state === 'missingAnswer' ? '#d8dee9' : '#fff'} stroke={stroke} strokeWidth="6" /><path d="M48 58 q13 -18 28 -4 q10 12 -9 25" stroke={state === 'answerRevealed' || state === 'revealed' || state === 'found' ? '#2f9e44' : stroke} strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="66" cy="88" r="5" fill={state === 'answerRevealed' || state === 'revealed' || state === 'found' ? '#2f9e44' : stroke} /></g>
  if (type === 'questionCard') return <g><rect x="26" y="30" width="76" height="70" rx="10" fill="#fff7d6" stroke={stroke} strokeWidth="6" /><path d="M52 54 q14 -18 28 -2 q9 13 -10 24" stroke={stroke} strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="68" cy="88" r="5" fill={stroke} /></g>
  if (type === 'puzzlePiece') return <g><path d="M28 42 H54 q0 -16 14 -16 q14 0 14 16 h28 v28 q-16 0 -16 14 q0 14 16 14 v14 H28 V86 q16 0 16 -14 q0 -14 -16 -14 Z" fill={state === 'solved' ? '#86e3ce' : '#ffd166'} stroke={stroke} strokeWidth="6" /></g>
  if (type === 'puzzleBoard') return <g><rect x="20" y="30" width="84" height="72" rx="12" fill="#fff7d6" stroke={stroke} strokeWidth="6" /><path d="M30 48 H56 q0 -12 10 -12 q10 0 10 12 h18 V74 q-12 0 -12 10 q0 10 12 10 H30 V70 q12 0 12 -11 q0 -11 -12 -11 Z" fill={state === 'solved' ? '#86e3ce' : '#ffd166'} stroke={stroke} strokeWidth="4" />{state !== 'solved' && <circle cx="86" cy="42" r="7" fill="#ff6b6b" />}</g>
  if (type === 'clueCard') return <g><rect x="26" y="34" width="76" height="64" rx="10" fill={state === 'hidden' ? '#d8dee9' : '#c9f7ff'} stroke={stroke} strokeWidth="6" /><path d="M48 66 H82 M48 80 H72" stroke={stroke} strokeWidth="5" strokeLinecap="round" /><path d="M84 42 l6 12 l13 2 l-10 8 l3 13 l-12 -7 l-12 7 l3 -13 l-10 -8 l13 -2 Z" fill="#ffe36e" stroke={stroke} strokeWidth="3" /></g>
  if (type === 'magicSeed') return <g><path d="M60 92 C46 78 42 58 58 36 C78 54 78 78 60 92 Z" fill={state === 'dry' ? '#c68b42' : '#58c78a'} stroke={stroke} strokeWidth="6" /><path d="M60 76 C70 54 88 48 100 42 C96 62 82 78 60 86" fill={state === 'glowing' || state === 'found' ? '#86e3ce' : '#7abf6a'} stroke={stroke} strokeWidth="5" />{state === 'hidden' && <path d="M22 88 C42 66 72 68 104 86 C84 104 44 106 22 88 Z" fill="#b87945" stroke={stroke} strokeWidth="5" />}{state === 'dry' && <path d="M34 102 H96" stroke="#c68b42" strokeWidth="8" strokeLinecap="round" />}{state === 'glowing' && <path d="M60 18 L66 34 L84 34 L70 45 L76 62 L60 52 L44 62 L50 45 L36 34 L54 34 Z" fill="#ffe36e" stroke={stroke} strokeWidth="3" />}</g>
  if (type === 'mossyLog') return <g><rect x="20" y="54" width="88" height="34" rx="16" fill="#8b5a3c" stroke={stroke} strokeWidth="6" transform={state === 'blocking' ? 'rotate(-8 64 72)' : ''} /><circle cx="36" cy="70" r="12" fill="#c99a6b" stroke={stroke} strokeWidth="4" /><path d="M48 60 H96 M48 76 H88" stroke="#5a3a28" strokeWidth="4" strokeLinecap="round" /><path d="M34 50 C48 36 70 44 82 34" stroke="#58c78a" strokeWidth="8" fill="none" strokeLinecap="round" />{state === 'clear' && <path d="M26 104 C52 90 78 90 104 104" stroke="#d0a06a" strokeWidth="8" fill="none" strokeLinecap="round" />}</g>
  if (type === 'forestLantern') return <g><path d="M44 46 H80 L88 96 H36 Z" fill={state === 'dim' || state === 'dark' ? '#9fb3c8' : '#ffe36e'} stroke={stroke} strokeWidth="6" /><path d="M48 46 C48 24 76 24 76 46" fill="none" stroke={stroke} strokeWidth="6" /><path d="M56 60 H72 V88 H56 Z" fill={state === 'bright' || state === 'lit' ? '#fff7b0' : '#52627a'} stroke={stroke} strokeWidth="4" />{(state === 'bright' || state === 'lit') && <path d="M26 58 L12 50 M98 58 L112 50 M62 20 V6" stroke="#ffe36e" strokeWidth="6" strokeLinecap="round" />}</g>
  if (type === 'berryPail') return <g><path d="M32 50 H92 L82 98 H42 Z" fill={state === 'empty' ? '#d9e5ed' : '#7aa7e8'} stroke={stroke} strokeWidth="6" transform={state === 'spilled' || state === 'tippedOver' ? 'rotate(-14 62 74)' : ''} /><path d="M42 50 C42 22 82 22 82 50" fill="none" stroke={stroke} strokeWidth="6" />{state !== 'empty' && [48, 62, 76, 90].map((cx, index) => <circle key={cx} cx={cx} cy={state === 'spilled' || state === 'tippedOver' ? 98 + index % 2 * 8 : 62 + index % 2 * 8} r="6" fill="#7c5cff" stroke={stroke} strokeWidth="3" />)}</g>
  if (type === 'map') return <g><path d="M22 30 L48 22 L74 32 L98 24 L98 78 L72 88 L46 78 L22 86 Z" fill="#fff2a8" stroke={stroke} strokeWidth="5" /><path d="M48 22 V78 M74 32 V88 M34 54 C52 44 66 70 88 56" stroke={stroke} strokeWidth="3" fill="none" /></g>
  if (type === 'treasureMap') return <g><path d="M22 30 L48 22 L74 32 L98 24 L98 78 L72 88 L46 78 L22 86 Z" fill="#fff2a8" stroke={stroke} strokeWidth="5" /><path d="M48 22 V78 M74 32 V88 M36 60 C52 42 70 74 90 50" stroke={stroke} strokeWidth="3" fill="none" /><path d="M78 62 l10 10 M88 62 l-10 10" stroke="#e94b3c" strokeWidth="5" strokeLinecap="round" /></g>
  if (type === 'key') return <g><circle cx="40" cy="54" r="14" fill="#ffe36e" stroke={stroke} strokeWidth="6" /><path d="M54 54 H96 M78 54 V68 M90 54 V64" stroke={stroke} strokeWidth="8" strokeLinecap="round" /></g>
  if (type === 'compass') return <g><circle cx="60" cy="62" r="34" fill="#fff2a8" stroke={stroke} strokeWidth="6" /><path d="M60 34 V90 M32 62 H88" stroke="#9fb3c8" strokeWidth="4" /><path d="M54 68 L74 40 L66 74 L46 86 Z" fill="#e94b3c" stroke={stroke} strokeWidth="4" /><circle cx="60" cy="62" r="5" fill={stroke} /></g>
  if (type === 'radio') return <g><rect x="30" y="34" width="56" height="58" rx="9" fill="#2454a6" stroke={stroke} strokeWidth="6" /><path d="M76 34 L94 12" stroke={stroke} strokeWidth="5" /><circle cx="48" cy="56" r="8" fill="#86e3ce" stroke={stroke} strokeWidth="4" /><path d="M42 78 H74" stroke="#fff" strokeWidth="5" /></g>
  if (type === 'hose') return <g><path d="M24 70 C34 28 82 28 72 62 C64 92 112 92 102 50" fill="none" stroke="#58c78a" strokeWidth="16" strokeLinecap="round" /><path d="M24 70 C34 28 82 28 72 62 C64 92 112 92 102 50" fill="none" stroke={stroke} strokeWidth="6" strokeLinecap="round" /></g>
  if (type === 'robot') return <g><rect x="32" y="34" width="62" height="58" rx="10" fill={state === 'active' || state === 'happy' ? '#86e3ce' : '#9fb3c8'} stroke={stroke} strokeWidth="6" /><circle cx="52" cy="58" r="5" fill={stroke} /><circle cx="74" cy="58" r="5" fill={stroke} /><path d="M52 76 Q63 84 74 76" stroke={stroke} strokeWidth="4" fill="none" /></g>
  if (type === 'basket') return <g><path d="M28 52 H92 L82 92 H38 Z" fill="#c47d45" stroke={stroke} strokeWidth="6" /><path d="M38 52 C38 20 82 20 82 52" fill="none" stroke={stroke} strokeWidth="6" /></g>
  if (type === 'carrot') return <g><path d="M46 40 C70 42 84 54 92 80 C72 96 48 98 30 84 C34 62 38 48 46 40 Z" fill="#f08a24" stroke={stroke} strokeWidth="6" /><path d="M46 40 C38 22 56 26 58 42 C62 22 80 26 68 46" fill="#4caf6a" stroke={stroke} strokeWidth="5" /><path d="M46 64 H76 M42 78 H84" stroke="#ffe36e" strokeWidth="4" strokeLinecap="round" /></g>
  if (type === 'egg') return <g><ellipse cx="60" cy="62" rx="34" ry="44" fill="#fff7d6" stroke={stroke} strokeWidth="6" /><path d="M32 58 C44 48 52 70 64 58 C76 46 84 70 96 58" stroke="#ff8cc6" strokeWidth="5" fill="none" /><circle cx="50" cy="78" r="5" fill="#86e3ce" /><circle cx="74" cy="76" r="5" fill="#ffd166" /></g>
  if (type === 'treatTray') return <g><rect x="24" y="72" width="84" height="24" rx="10" fill="#d9e5ed" stroke={stroke} strokeWidth="6" />{[42, 62, 82].map((cx) => <circle key={cx} cx={cx} cy="62" r="12" fill="#ffd166" stroke={stroke} strokeWidth="4" />)}</g>
  if (type === 'book' || type === 'storyBook') return <g><path d="M24 34 H55 Q64 34 64 43 V88 Q54 80 24 88 Z" fill={type === 'storyBook' ? '#8a5cf6' : '#4361ee'} stroke={stroke} strokeWidth="5" /><path d="M64 43 Q64 34 73 34 H104 V88 Q74 80 64 88 Z" fill="#ffd166" stroke={stroke} strokeWidth="5" />{type === 'storyBook' && <path d="M42 58 H54 M76 58 H92" stroke="#fff" strokeWidth="4" />}</g>
  if (['sign', 'streetSign', 'crosswalkSign'].includes(type)) return <g><path d="M60 82 V110" stroke={stroke} strokeWidth="8" strokeLinecap="round" /><rect x="24" y="36" width="76" height="44" rx="8" fill={state === 'broken' || state === 'fallen' ? '#ffd166' : '#86e3ce'} stroke={stroke} strokeWidth="6" />{type === 'crosswalkSign' && <path d="M44 58 H80 M52 48 L66 68 M70 48 L56 68" stroke={stroke} strokeWidth="4" strokeLinecap="round" />}{type === 'streetSign' && <path d="M38 58 H86" stroke={stroke} strokeWidth="5" strokeLinecap="round" />}{(state === 'broken' || state === 'fallen') && <path d="M50 38 L62 56 L56 58 L72 78" stroke="#e94b3c" strokeWidth="5" fill="none" strokeLinecap="round" />}</g>
  if (type === 'bridge') return <g><path d="M18 78 Q58 38 102 78" fill="none" stroke="#8b5a3c" strokeWidth="16" /><path d="M24 78 H98" stroke={stroke} strokeWidth="6" /><path d="M34 68 V92 M55 55 V92 M78 62 V92" stroke={stroke} strokeWidth="5" /></g>
  if (type === 'door') return <g><path d="M36 26 H88 V96 H36 Z" fill={state === 'open' ? '#ffe36e' : '#8b5a3c'} stroke={stroke} strokeWidth="6" /><circle cx="76" cy="62" r="4" fill={stroke} /></g>
  if (type === 'nest') return <g><path d="M24 74 C36 38 88 38 104 74 C98 104 30 104 24 74 Z" fill="#c47d45" stroke={stroke} strokeWidth="6" /><path d="M34 76 C48 64 70 64 92 76" fill="none" stroke="#8b5a3c" strokeWidth="6" /><ellipse cx="54" cy="66" rx="10" ry="14" fill="#fff7d6" stroke={stroke} strokeWidth="3" /><ellipse cx="72" cy="66" rx="10" ry="14" fill="#dce9ff" stroke={stroke} strokeWidth="3" /></g>
  if (type === 'foodBowl') return <g><path d="M28 62 H98 L86 98 H40 Z" fill="#7aa7e8" stroke={stroke} strokeWidth="6" /><circle cx="50" cy="56" r="8" fill="#ffd166" /><circle cx="68" cy="54" r="8" fill="#ffd166" /><circle cx="84" cy="58" r="8" fill="#ffd166" /></g>
  if (type === 'waterJug') return <g><path d="M44 36 H78 L88 96 H34 Z" fill={state === 'empty' ? '#d8dee9' : '#8ee8ff'} stroke={stroke} strokeWidth="6" /><path d="M78 50 C104 48 104 82 86 82" fill="none" stroke={stroke} strokeWidth="6" /><path d="M54 24 H80" stroke={stroke} strokeWidth="7" strokeLinecap="round" /></g>
  if (type === 'ladder') return <g><path d="M34 20 L28 104 M86 20 L92 104 M32 42 H88 M30 64 H90 M28 86 H92" stroke={state === 'stuck' ? '#c47d45' : stroke} strokeWidth="7" strokeLinecap="round" /></g>
  if (type === 'trafficCone') return <g><path d="M60 28 L92 98 H28 Z" fill="#f08a24" stroke={stroke} strokeWidth="6" /><path d="M44 64 H76 M36 82 H84" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><rect x="24" y="96" width="72" height="14" rx="6" fill="#f08a24" stroke={stroke} strokeWidth="5" /></g>
  if (type === 'streetLight') return <g><path d="M58 94 V34 H92" stroke={stroke} strokeWidth="8" strokeLinecap="round" /><circle cx="96" cy="34" r="14" fill={state === 'lit' ? '#ffe36e' : '#9fb3c8'} stroke={stroke} strokeWidth="5" /></g>
  if (type === 'rocket') return <g><path d="M58 16 C84 42 84 72 58 98 C32 72 32 42 58 16 Z" fill="#f4f9ff" stroke={stroke} strokeWidth="6" /><circle cx="58" cy="52" r="11" fill="#86e3ce" stroke={stroke} strokeWidth="4" /><path d="M46 94 L34 112 M70 94 L82 112" stroke="#e94b3c" strokeWidth="8" /></g>
  if (type === 'moon') return <g><circle cx="62" cy="60" r="36" fill="#f4f1cf" stroke={stroke} strokeWidth="6" /><circle cx="50" cy="48" r="6" fill="#d8d1a8" /><circle cx="72" cy="66" r="8" fill="#d8d1a8" /><circle cx="48" cy="76" r="5" fill="#d8d1a8" /></g>
  if (type === 'planet') return <g><circle cx="62" cy="62" r="34" fill="#8ee8ff" stroke={stroke} strokeWidth="6" /><path d="M22 70 C46 46 82 44 108 54 C86 78 50 84 22 70 Z" fill="none" stroke="#ffe36e" strokeWidth="8" strokeLinecap="round" /></g>
  if (type === 'cake') return <g><rect x="30" y="62" width="76" height="36" rx="8" fill="#ffd166" stroke={stroke} strokeWidth="6" /><path d="M34 66 C48 82 62 48 78 66 C88 78 96 64 104 66" stroke="#ff8cc6" strokeWidth="8" fill="none" /><path d="M50 54 V36 M68 54 V36 M86 54 V36" stroke={stroke} strokeWidth="4" /><circle cx="50" cy="34" r="5" fill="#ffe36e" /><circle cx="68" cy="34" r="5" fill="#ffe36e" /><circle cx="86" cy="34" r="5" fill="#ffe36e" /></g>
  if (type === 'recipe') return <g><rect x="30" y="26" width="66" height="78" rx="9" fill="#fff7d6" stroke={stroke} strokeWidth="6" /><path d="M45 48 H82 M45 64 H82 M45 80 H70" stroke={stroke} strokeWidth="4" strokeLinecap="round" /><circle cx="82" cy="84" r="10" fill="#ff8cc6" stroke={stroke} strokeWidth="3" /></g>
  if (type === 'spoon') return <g><ellipse cx="50" cy="42" rx="16" ry="22" fill="#d9e5ed" stroke={stroke} strokeWidth="6" /><path d="M58 62 L92 100" stroke="#d9e5ed" strokeWidth="14" strokeLinecap="round" /><path d="M58 62 L92 100" stroke={stroke} strokeWidth="5" strokeLinecap="round" /></g>
  if (type === 'crown') return <g><path d="M24 80 L34 34 L56 66 L76 28 L98 66 L108 34 L114 80 Z" fill="#ffe36e" stroke={stroke} strokeWidth="6" /><circle cx="56" cy="66" r="6" fill="#ff8cc6" /><circle cx="78" cy="58" r="6" fill="#86e3ce" /></g>
  if (type === 'whistle') return <g><path d="M36 54 H82 Q100 54 100 72 Q100 90 82 90 H36 Z" fill="#ffd166" stroke={stroke} strokeWidth="6" /><circle cx="80" cy="72" r="9" fill="#fff7d6" stroke={stroke} strokeWidth="4" /><path d="M36 54 L24 42" stroke={stroke} strokeWidth="6" strokeLinecap="round" /></g>
  if (type === 'pencil') return <g><path d="M26 88 L78 36 L96 54 L44 106 Z" fill="#ffd166" stroke={stroke} strokeWidth="6" /><path d="M78 36 L90 24 L108 42 L96 54 Z" fill="#ff8cc6" stroke={stroke} strokeWidth="5" /><path d="M26 88 L18 116 L44 106" fill="#f4c46b" stroke={stroke} strokeWidth="5" /></g>
  if (type === 'microphone') return <g><rect x="48" y="22" width="30" height="48" rx="14" fill="#9fb3c8" stroke={stroke} strokeWidth="6" /><path d="M34 58 C36 86 90 86 92 58 M63 86 V106 M44 106 H82" stroke={stroke} strokeWidth="6" fill="none" strokeLinecap="round" /></g>
  if (type === 'drum') return <g><ellipse cx="62" cy="44" rx="38" ry="16" fill="#ffd166" stroke={stroke} strokeWidth="6" /><path d="M24 44 V88 C38 106 86 106 100 88 V44" fill="#ff6b6b" stroke={stroke} strokeWidth="6" /><path d="M34 24 L86 74 M88 24 L36 74" stroke={stroke} strokeWidth="5" strokeLinecap="round" /></g>
  if (type === 'musicNoteCard') return <g><rect x="26" y="30" width="76" height="70" rx="10" fill="#c9f7ff" stroke={stroke} strokeWidth="6" /><path d="M72 44 V78 Q64 72 56 78 Q48 84 56 90 Q68 96 78 82 V50 L92 46" stroke={stroke} strokeWidth="6" fill="none" strokeLinecap="round" /></g>
  if (['helmet', 'badge'].includes(type)) return type === 'helmet'
    ? <g><path d="M28 70 C30 34 92 30 98 70 H28 Z" fill="#ff6b6b" stroke={stroke} strokeWidth="6" /><path d="M24 72 H104" stroke={stroke} strokeWidth="8" strokeLinecap="round" /><rect x="56" y="30" width="14" height="26" rx="4" fill="#ffe36e" stroke={stroke} strokeWidth="4" /></g>
    : <g><path d="M62 20 L98 38 V66 C98 86 78 100 62 108 C46 100 26 86 26 66 V38 Z" fill="#ffe36e" stroke={stroke} strokeWidth="6" /><path d="M48 62 H76 M62 48 V78" stroke={stroke} strokeWidth="5" strokeLinecap="round" /></g>
  return <g><rect x="28" y="36" width="68" height="56" rx="12" fill="#ffe36e" stroke={stroke} strokeWidth="6" /><path d="M42 64 H82" stroke={stroke} strokeWidth="5" /></g>
}

export default function CartoonProp({ prop = {}, frame = {} }) {
  if (!prop || prop.visible === false || !prop.type) return null
  const type = prop.type || propTypeFromLabel(prop.label)
  const state = propStateFromScene(prop, frame)
  const normalized = normalizeSceneEntity({ label: prop.label || type, key: type }, type)
  const label = normalized?.label || type
  return (
    <div className={`cartoon-theater-prop cartoon-theater-prop--${type} cartoon-theater-prop--${state}`} aria-label={`${label} ${state}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        {shapeFor(type, state)}
        {['missing', 'hidden'].includes(state) && <circle cx="98" cy="24" r="12" fill="#fff" stroke="#20314b" strokeWidth="4" />}
        {['broken', 'fallen'].includes(state) && <path d="M40 20 L56 44 L48 44 L70 82" stroke="#e94b3c" strokeWidth="6" fill="none" strokeLinecap="round" />}
        {['found', 'fixed', 'ready', 'active', 'open', 'clean', 'clear'].includes(state) && <path d="M90 22 L98 38 L116 40 L102 52 L106 70 L90 60 L74 70 L78 52 L64 40 L82 38 Z" fill="#ffe36e" stroke="#20314b" strokeWidth="3" />}
      </svg>
      <span>{label}</span>
    </div>
  )
}
