import React from 'react'
import ChoiceCardTheater from '../engagement/ChoiceCardTheater'

export default function ChoiceCard({
  side,
  option,
  onClick,
  highlighted,
  countdown,
  progress,
  disabled = false,
  activeChoiceSide = null,
  selected = false,
  confirmed = false,
  shouldCalmMotion = false,
  gazeTarget = null,
  trackingQuality = null,
  isNearTarget = false,
  isDwellPaused = false,
  selectionReady = true,
}) {
  if (option) {
    return (
      <ChoiceCardTheater
        side={side}
        option={option}
        onClick={onClick}
        highlighted={highlighted}
        progress={progress}
        disabled={disabled}
        activeChoiceSide={activeChoiceSide}
        selected={selected}
        confirmed={confirmed}
        shouldCalmMotion={shouldCalmMotion}
        gazeTarget={gazeTarget}
        trackingQuality={trackingQuality}
        isNearTarget={isNearTarget}
        isDwellPaused={isDwellPaused}
        selectionReady={selectionReady}
      />
    )
  }

  return (
    <div
      className="choice-card"
      onClick={onClick}
      role="button"
      aria-disabled={disabled}
      aria-label={`${side}-choice`}
      style={{
        flex: '1 1 0',
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 360,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: highlighted ? '#e6f2ff' : '#fff',
        borderRadius: 16,
        border: highlighted ? '6px solid #0a84ff' : '6px solid transparent',
        boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
        fontSize: 56,
        userSelect: 'none',
        touchAction: 'manipulation',
        position: 'relative',
        opacity: disabled ? 0.55 : 1,
        filter: disabled ? 'grayscale(0.25)' : 'none',
        pointerEvents: disabled ? 'none' : 'auto',
      }}
    >
      <div style={{ fontSize: 'clamp(36px, 4.2vw, 64px)', marginTop: 16, fontWeight: 800, textTransform: 'capitalize', textAlign: 'center', lineHeight: 1.08, padding: '0 12px' }}>Choice</div>
      {countdown > 0 && (
        <div style={{position:'absolute',marginTop:260,fontSize:28,color:'#0a84ff'}}>{Math.ceil(countdown)}</div>
      )}
      {progress > 0 && (
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: `${Math.max(progress * 100, 4)}%`,
          height: 20,
          background: '#0a84ff',
          borderRadius: '0 0 16px 16px'
        }}></div>
      )}
    </div>
  )
}
