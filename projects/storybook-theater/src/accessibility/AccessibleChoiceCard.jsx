import { forwardRef, useEffect, useMemo, useRef } from 'react'
import { MIN_GAZE_TARGET_SIZE, MIN_TOUCH_TARGET_SIZE, useGazeTargetContext } from './GazeTargetProvider'

const VARIANT_LABELS = {
  theme: 'Theme',
  hero: 'Hero',
  setting: 'Setting',
  goal: 'Goal',
  word: 'Word',
  check: 'Check',
  final: 'Final',
  choice: 'Choice',
}

function mergeRefs(...refs) {
  return (node) => {
    refs.forEach((ref) => {
      if (!ref) return
      if (typeof ref === 'function') ref(node)
      else ref.current = node
    })
  }
}

function clampProgress(progress) {
  if (!Number.isFinite(progress)) return 0
  return Math.max(0, Math.min(1, progress))
}

function activationLabel({ disabled, promptReady, disabledLabel, children, label }) {
  if (disabled) return disabledLabel || 'Unavailable'
  if (!promptReady) return 'Available after the prompt'
  return label || (typeof children === 'string' ? children : 'Choice')
}

export const AccessibleChoiceCard = forwardRef(function AccessibleChoiceCard({
  id,
  label,
  children,
  variant = 'choice',
  selected = false,
  highlighted = false,
  disabled = false,
  promptReady = true,
  disabledLabel,
  dwellProgress = 0,
  showDwellRing = true,
  minimumTouchSize = MIN_TOUCH_TARGET_SIZE,
  minimumGazeSize = MIN_GAZE_TARGET_SIZE,
  className = '',
  style,
  onSelect,
  onClick,
  onFocus,
  onBlur,
  role = 'button',
  type = 'button',
  ariaLabel,
  tabIndex,
  registerGazeTarget = true,
  gazeTargetId,
  ...rest
}, forwardedRef) {
  const localRef = useRef(null)
  const provider = useGazeTargetContext()
  const targetId = gazeTargetId || id
  const gated = disabled || !promptReady
  const progress = clampProgress(dwellProgress)
  const resolvedLabel = activationLabel({ disabled, promptReady, disabledLabel, children, label })

  useEffect(() => {
    if (!provider || !registerGazeTarget || !targetId) return undefined

    return provider.registerTarget(targetId, localRef, {
      label: label || resolvedLabel,
      variant,
      selected,
      disabled: gated,
      minimumGazeSize,
    })
  }, [gated, label, minimumGazeSize, provider, registerGazeTarget, resolvedLabel, selected, targetId, variant])

  useEffect(() => {
    if (!provider || !registerGazeTarget || !targetId) return

    provider.updateTarget(targetId, {
      label: label || resolvedLabel,
      variant,
      selected,
      disabled: gated,
      minimumGazeSize,
    })
  }, [gated, label, minimumGazeSize, provider, registerGazeTarget, resolvedLabel, selected, targetId, variant])

  const cardStyle = useMemo(() => ({
    '--accessible-choice-dwell-progress': progress,
    alignItems: 'center',
    appearance: 'none',
    background: selected ? '#163f6d' : highlighted ? '#f3fbff' : '#ffffff',
    border: selected ? '3px solid #0b5cad' : highlighted ? '3px solid #36a3dc' : '2px solid #d7e3ec',
    borderRadius: 8,
    boxShadow: highlighted || selected ? '0 0 0 6px rgba(54, 163, 220, 0.18)' : '0 2px 10px rgba(24, 43, 62, 0.10)',
    color: selected ? '#ffffff' : '#153047',
    cursor: gated ? 'not-allowed' : 'pointer',
    display: 'inline-flex',
    font: 'inherit',
    fontWeight: 800,
    justifyContent: 'center',
    minHeight: minimumTouchSize,
    minWidth: minimumTouchSize,
    opacity: disabled ? 0.52 : promptReady ? 1 : 0.72,
    padding: '14px 18px',
    position: 'relative',
    textAlign: 'center',
    touchAction: 'manipulation',
    userSelect: 'none',
    ...style,
  }), [disabled, gated, highlighted, minimumTouchSize, progress, promptReady, selected, style])

  const handleClick = (event) => {
    if (gated) {
      event.preventDefault()
      return
    }

    onClick?.(event)
    onSelect?.(id, event)
  }

  const Component = rest.href ? 'a' : 'button'

  return (
    <Component
      {...rest}
      ref={mergeRefs(localRef, forwardedRef)}
      id={id}
      type={Component === 'button' ? type : undefined}
      role={role}
      className={['accessible-choice-card', className].filter(Boolean).join(' ')}
      style={cardStyle}
      aria-label={ariaLabel || resolvedLabel}
      aria-pressed={role === 'button' ? Boolean(selected) : undefined}
      aria-selected={role === 'option' ? Boolean(selected) : undefined}
      aria-disabled={gated}
      data-accessible-target="true"
      data-gaze-target-id={targetId}
      data-gaze-target-variant={variant}
      data-selected={selected ? 'true' : 'false'}
      data-disabled={gated ? 'true' : 'false'}
      data-prompt-ready={promptReady ? 'true' : 'false'}
      tabIndex={gated ? -1 : tabIndex}
      onClick={handleClick}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {showDwellRing && (
        <span
          aria-hidden="true"
          className="accessible-choice-card__dwell-ring"
          style={{
            background: `conic-gradient(#1c7ed6 ${progress * 360}deg, rgba(28, 126, 214, 0.14) 0deg)`,
            borderRadius: 'inherit',
            inset: -6,
            mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            maskComposite: 'exclude',
            padding: 4,
            pointerEvents: 'none',
            position: 'absolute',
            WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
            WebkitMaskComposite: 'xor',
          }}
        />
      )}
      <span style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </span>
      {!promptReady && !disabled && (
        <span
          aria-hidden="true"
          style={{
            bottom: 6,
            fontSize: 12,
            fontWeight: 700,
            left: 10,
            opacity: 0.72,
            position: 'absolute',
            right: 10,
          }}
        >
          Wait for prompt
        </span>
      )}
      <span className="sr-only">
        {VARIANT_LABELS[variant] || VARIANT_LABELS.choice}
        {selected ? ', selected' : ''}
      </span>
    </Component>
  )
})

export default AccessibleChoiceCard
