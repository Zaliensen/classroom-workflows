import React, { useLayoutEffect, useRef, useState } from 'react'
import { choiceCardClassForState } from './choiceCardEffects'
import './choiceCardMotion.css'

function safeAnimationKey(option = {}) {
  return String(option.choiceAnimation || option.animation || 'idle').replace(/[^a-z0-9-]/gi, '') || 'idle'
}

export default function ChoiceCardTheater({
  side,
  option,
  onClick,
  highlighted = false,
  progress = 0,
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
  const labelRef = useRef(null)
  const animationKey = safeAnimationKey(option)
  const label = String(option?.label || '')
  const labelLength = label.length
  const labelWordCount = label.trim().split(/\s+/).filter(Boolean).length
  const labelSize =
    labelLength > 78 ? 28
      : labelLength > 62 ? 32
        : labelLength > 46 ? 36
          : labelLength > 30 || labelWordCount > 4 ? 40
            : labelLength > 18 ? 46
              : 54
  const symbolWidth = labelLength > 46 || labelWordCount > 5 ? 'min(74%, 340px)' : 'min(82%, 430px)'
  const [labelFitSize, setLabelFitSize] = useState(labelSize)
  const cardClassName = `${choiceCardClassForState({
    side,
    highlighted,
    activeChoiceSide,
    selected,
    confirmed,
    disabled,
    shouldCalmMotion,
  })} choice-card--animation-${animationKey}`
  const ringProgress = Math.max(0, Math.min(1, progress))
  const circumference = 2 * Math.PI * 45

  useLayoutEffect(() => {
    const node = labelRef.current
    if (!node) return undefined

    function fitLabelToOneLine() {
      const styles = window.getComputedStyle(node)
      const availableWidth = node.clientWidth - 4
      const ruler = document.createElement('span')
      ruler.textContent = node.textContent || ''
      ruler.style.position = 'absolute'
      ruler.style.left = '-9999px'
      ruler.style.top = '0'
      ruler.style.visibility = 'hidden'
      ruler.style.whiteSpace = 'nowrap'
      ruler.style.fontFamily = styles.fontFamily
      ruler.style.fontSize = `${labelSize}px`
      ruler.style.fontStyle = styles.fontStyle
      ruler.style.fontWeight = styles.fontWeight
      ruler.style.letterSpacing = styles.letterSpacing
      ruler.style.textTransform = styles.textTransform
      document.body.appendChild(ruler)
      const naturalWidthAtBase = ruler.getBoundingClientRect().width
        + Number.parseFloat(styles.paddingLeft || 0)
        + Number.parseFloat(styles.paddingRight || 0)
      document.body.removeChild(ruler)
      const minimumSize = window.innerWidth < 700 ? 15 : 16
      const nextSize = naturalWidthAtBase > availableWidth && availableWidth > 0
        ? Math.max(minimumSize, Math.floor((labelSize * availableWidth) / naturalWidthAtBase))
        : labelSize

      setLabelFitSize(previous => Math.abs(previous - nextSize) > 0.5 ? nextSize : previous)
    }

    fitLabelToOneLine()

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', fitLabelToOneLine)
      return () => window.removeEventListener('resize', fitLabelToOneLine)
    }

    const observer = new ResizeObserver(fitLabelToOneLine)
    observer.observe(node)
    return () => observer.disconnect()
  }, [label, labelSize])

  return (
    <button
      type="button"
      className={cardClassName}
      onClick={onClick}
      disabled={disabled}
      aria-disabled={disabled}
      aria-label={`${side} choice, ${option?.label || 'choice'}`}
      data-choice-card-theater="true"
      data-choice-side={side}
      data-choice-disabled={disabled ? 'true' : 'false'}
      data-gaze-target={gazeTarget === side ? 'true' : 'false'}
      data-near-target={isNearTarget ? 'true' : 'false'}
      data-dwell-paused={isDwellPaused ? 'true' : 'false'}
      data-selection-ready={selectionReady ? 'true' : 'false'}
      data-label-length={labelLength > 46 ? 'long' : labelLength > 30 ? 'medium' : 'short'}
      style={{
        '--tracking-quality': trackingQuality?.score ?? trackingQuality ?? 1,
        '--choice-label-size': `${labelSize}px`,
        '--choice-label-fit-size': `${labelFitSize}px`,
        '--choice-symbol-width': symbolWidth,
      }}
    >
      <span className="choice-card-theater__glow" aria-hidden="true" />
      <span className={`choice-card-theater__symbol choice-card__symbol--animation-${animationKey}`} aria-hidden="true">
        {option?.image || ''}
      </span>
      <span ref={labelRef} className="choice-card-theater__label">{label}</span>
      <svg className="choice-card-theater__progress" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="45" />
        <circle
          cx="50"
          cy="50"
          r="45"
          style={{ strokeDasharray: circumference, strokeDashoffset: circumference * (1 - ringProgress) }}
        />
      </svg>
      {confirmed && (
        <span className="choice-card-theater__burst" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      )}
    </button>
  )
}
