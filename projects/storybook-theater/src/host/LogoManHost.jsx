import React from 'react'
import { normalizeLogoManExpression } from './logoManExpressions'
import { normalizeLogoManGesture } from './logoManGestures'
import './logoManEngagement.css'
import './logoManMotion.css'

function getMouthPath(expression) {
  if (expression === 'surprised') return <ellipse cx="78" cy="94" rx="10" ry="13" fill="#5b2b35" />
  if (expression === 'thinking' || expression === 'gentleConcern') return <path d="M61 95 Q78 89 95 95" fill="none" stroke="#5b2b35" strokeWidth="5" strokeLinecap="round" />
  if (expression === 'listening') return <path d="M61 93 Q78 104 95 93" fill="none" stroke="#5b2b35" strokeWidth="5" strokeLinecap="round" />
  return <path d="M58 91 Q78 111 98 91" fill="none" stroke="#5b2b35" strokeWidth="6" strokeLinecap="round" />
}

function getEyebrows(expression) {
  const concerned = expression === 'gentleConcern' || expression === 'thinking'
  const excited = expression === 'excited' || expression === 'surprised'
  return (
    <>
      <path
        d={concerned ? 'M48 53 Q57 48 67 52' : excited ? 'M47 49 Q57 42 68 47' : 'M48 51 Q57 48 67 51'}
        fill="none"
        stroke="#5b2b35"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d={concerned ? 'M89 52 Q99 48 108 53' : excited ? 'M88 47 Q99 42 110 49' : 'M89 51 Q99 48 108 51'}
        fill="none"
        stroke="#5b2b35"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  )
}

export default function LogoManHost({
  state = 'intro',
  expression = 'happy',
  gesture = 'wave',
  message = '',
  side = null,
  compact = false,
  quiet = false,
  placement = 'inline',
  ariaLabel = 'LogoMan story host',
  selectionActive = false,
  dwellProgress = 0,
  gazeState = 'idle',
  targetId = null,
  softLost = false,
  energyLevel = 0.5,
  reducedMotion = false,
}) {
  const safeExpression = normalizeLogoManExpression(expression)
  const safeGesture = normalizeLogoManGesture(gesture)
  const showBubble = message && !quiet
  const safeDwellProgress = Math.max(0, Math.min(1, Number(dwellProgress) || 0))
  const dwellRingCircumference = 515

  return (
    <div
      className={[
        'logoman-host',
        `logoman-host--${placement}`,
        compact ? 'logoman-host--compact' : '',
        selectionActive ? 'logoman-host--selection-active' : '',
        softLost ? 'logoman-host--soft-lost' : '',
        reducedMotion ? 'logoman-host--reduced-motion' : '',
        showBubble ? 'logoman-host--with-bubble' : '',
      ].filter(Boolean).join(' ')}
      data-host-layer="true"
      data-host-state={state}
      data-host-expression={safeExpression}
      data-host-gesture={safeGesture}
      data-host-side={side || 'center'}
      data-selection-active={selectionActive ? 'true' : 'false'}
      data-dwell-progress={safeDwellProgress.toFixed(2)}
      data-gaze-state={gazeState}
      data-target-id={targetId || ''}
      data-energy-level={Math.max(0, Math.min(1, Number(energyLevel) || 0)).toFixed(2)}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      data-host-quiet={quiet ? 'true' : 'false'}
      aria-label={ariaLabel}
      style={{
        '--dwell': safeDwellProgress.toFixed(2),
        '--dwell-offset': (dwellRingCircumference * (1 - safeDwellProgress)).toFixed(2),
      }}
    >
      <svg className="logoman-host__svg" viewBox="0 0 180 190" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="logomanBody" x1="0" x2="1">
            <stop offset="0" stopColor="#5fc4ff" />
            <stop offset="1" stopColor="#7ee38a" />
          </linearGradient>
        </defs>
        <circle className="logoman-host__dwell-track" cx="90" cy="96" r="82" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="6" />
        <circle className="logoman-host__dwell-progress" cx="90" cy="96" r="82" fill="none" stroke="#ffe66d" strokeWidth="7" strokeLinecap="round" pathLength="515" />
        <ellipse className="logoman-host__shadow" cx="90" cy="176" rx="55" ry="10" fill="rgba(24, 45, 84, 0.18)" />
        <g className="logoman-host__confetti" aria-hidden="true">
          <circle className="logoman-host__confetti-dot logoman-host__confetti-dot--one" cx="48" cy="40" r="5" fill="#f65f7c" />
          <circle className="logoman-host__confetti-dot logoman-host__confetti-dot--two" cx="138" cy="48" r="5" fill="#21a8f3" />
          <circle className="logoman-host__confetti-dot logoman-host__confetti-dot--three" cx="126" cy="26" r="4" fill="#f5cf35" />
        </g>
        <g className="logoman-host__thought" aria-hidden="true">
          <circle className="logoman-host__thought-dot logoman-host__thought-dot--small" cx="124" cy="30" r="4" fill="#fff8d8" stroke="#1f3b6f" strokeWidth="2" />
          <circle className="logoman-host__thought-dot logoman-host__thought-dot--medium" cx="136" cy="18" r="7" fill="#fff8d8" stroke="#1f3b6f" strokeWidth="2" />
          <circle className="logoman-host__thought-dot logoman-host__thought-dot--large" cx="154" cy="18" r="11" fill="#fff8d8" stroke="#1f3b6f" strokeWidth="2" />
        </g>
        <path className="logoman-host__arm logoman-host__arm--left" d="M55 116 Q29 127 24 152" fill="none" stroke="#f4a56f" strokeWidth="17" strokeLinecap="round" />
        <path className="logoman-host__arm logoman-host__arm--right" d="M124 116 Q152 126 157 151" fill="none" stroke="#f4a56f" strokeWidth="17" strokeLinecap="round" />
        <circle className="logoman-host__hand logoman-host__hand--left" cx="23" cy="154" r="12" fill="#ffd5b8" />
        <circle className="logoman-host__hand logoman-host__hand--right" cx="158" cy="153" r="12" fill="#ffd5b8" />
        <path className="logoman-host__body" d="M55 106 Q90 85 125 106 L133 158 Q90 180 47 158 Z" fill="url(#logomanBody)" stroke="#1f3b6f" strokeWidth="5" />
        <path className="logoman-host__chest" d="M69 111 Q90 124 111 111" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="7" strokeLinecap="round" />
        <rect x="66" y="93" width="48" height="25" rx="13" fill="#ffd5b8" stroke="#1f3b6f" strokeWidth="4" />
        <g className="logoman-host__head-group">
          <circle className="logoman-host__head" cx="88" cy="62" r="48" fill="#ffd5b8" stroke="#1f3b6f" strokeWidth="5" />
          <path className="logoman-host__hair" d="M45 57 Q47 25 78 19 Q114 7 132 39 Q139 57 131 70 Q111 50 90 53 Q66 55 45 57 Z" fill="#5a3425" />
          <circle cx="62" cy="84" r="9" fill="#ffb7a7" opacity="0.72" />
          <circle cx="113" cy="84" r="9" fill="#ffb7a7" opacity="0.72" />
          {getEyebrows(safeExpression)}
          <ellipse cx="59" cy="67" rx="10" ry="13" fill="#fff" />
          <ellipse cx="101" cy="67" rx="10" ry="13" fill="#fff" />
          <g className="logoman-host__pupil-group">
            <circle className="logoman-host__pupil logoman-host__pupil--left" cx="60" cy="69" r="5" fill="#1f3b6f" />
            <circle className="logoman-host__pupil logoman-host__pupil--right" cx="102" cy="69" r="5" fill="#1f3b6f" />
            <circle className="logoman-host__eye-shine logoman-host__eye-shine--left" cx="57" cy="65" r="2" fill="#fff" />
            <circle className="logoman-host__eye-shine logoman-host__eye-shine--right" cx="99" cy="65" r="2" fill="#fff" />
          </g>
          {getMouthPath(safeExpression)}
        </g>
        <path d="M55 152 L44 175" stroke="#315ea8" strokeWidth="13" strokeLinecap="round" />
        <path d="M125 152 L136 175" stroke="#315ea8" strokeWidth="13" strokeLinecap="round" />
        <ellipse cx="41" cy="177" rx="17" ry="8" fill="#263860" />
        <ellipse cx="139" cy="177" rx="17" ry="8" fill="#263860" />
      </svg>
      {showBubble && (
        <div className="logoman-host__bubble" role="status" aria-live="polite">
          {message}
        </div>
      )}
    </div>
  )
}
