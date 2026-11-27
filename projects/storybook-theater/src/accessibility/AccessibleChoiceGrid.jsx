import { useMemo } from 'react'
import AccessibleChoiceCard from './AccessibleChoiceCard'
import { useGazeTargetRegions } from './useGazeTargetRegions'

function optionId(option, index, idPrefix) {
  return option.id || option.key || `${idPrefix}-${index}`
}

export default function AccessibleChoiceGrid({
  id = 'accessible-choice-grid',
  options = [],
  children,
  columns = 'auto-fit',
  minColumnWidth = 160,
  gap = 16,
  variant = 'choice',
  selectedId = null,
  disabled = false,
  promptReady = true,
  dwellTargetId = null,
  dwellProgress = 0,
  onSelect,
  renderOption,
  className = '',
  style,
  role = 'listbox',
  ariaLabel = 'Choices',
  exposeRegions = false,
}) {
  const targetConfigs = useMemo(() => options.map((option, index) => {
    const optionIdValue = optionId(option, index, id)

    return {
      id: optionIdValue,
      label: option.label || option.title || String(option.children || optionIdValue),
      variant: option.variant || variant,
      selected: selectedId === optionIdValue,
      disabled: disabled || option.disabled || (!promptReady && option.disabledUntilPrompt !== false),
      minimumGazeSize: option.minimumGazeSize,
    }
  }), [disabled, id, options, promptReady, selectedId, variant])

  const { regions, refreshRegions, setTargetRef } = useGazeTargetRegions(targetConfigs)
  const exposedRegions = useMemo(() => Object.fromEntries(
    Object.entries(regions).map(([regionId, region]) => [regionId, {
      id: region.id,
      label: region.label,
      variant: region.variant,
      selected: region.selected,
      disabled: region.disabled,
      x1: region.x1,
      y1: region.y1,
      x2: region.x2,
      y2: region.y2,
      center: region.center,
      width: region.width,
      height: region.height,
    }]),
  ), [regions])

  const gridTemplateColumns = columns === 'auto-fit'
    ? `repeat(auto-fit, minmax(${minColumnWidth}px, 1fr))`
    : columns

  const renderedOptions = options.map((option, index) => {
    const optionIdValue = optionId(option, index, id)
    const optionDisabled = disabled || option.disabled || (!promptReady && option.disabledUntilPrompt !== false)
    const card = renderOption ? renderOption(option, {
      id: optionIdValue,
      selected: selectedId === optionIdValue,
      disabled: optionDisabled,
      dwellProgress: dwellTargetId === optionIdValue ? dwellProgress : 0,
    }) : option.children || option.label || option.title

    return (
      <AccessibleChoiceCard
        key={optionIdValue}
        ref={setTargetRef(optionIdValue)}
        id={optionIdValue}
        label={option.label || option.title}
        variant={option.variant || variant}
        selected={selectedId === optionIdValue}
        disabled={optionDisabled}
        promptReady={promptReady || option.disabledUntilPrompt === false}
        dwellProgress={dwellTargetId === optionIdValue ? dwellProgress : 0}
        minimumTouchSize={option.minimumTouchSize}
        minimumGazeSize={option.minimumGazeSize}
        onSelect={() => onSelect?.(option, optionIdValue)}
        role="option"
        registerGazeTarget={false}
      >
        {card}
      </AccessibleChoiceCard>
    )
  })

  return (
    <div
      className={['accessible-choice-grid', className].filter(Boolean).join(' ')}
      role={role}
      aria-label={ariaLabel}
      data-accessible-choice-grid="true"
      data-prompt-ready={promptReady ? 'true' : 'false'}
      data-target-regions={exposeRegions ? JSON.stringify(exposedRegions) : undefined}
      style={{
        display: 'grid',
        gap,
        gridTemplateColumns,
        width: '100%',
        ...style,
      }}
      onPointerEnter={refreshRegions}
      onFocus={refreshRegions}
    >
      {options.length ? renderedOptions : children}
    </div>
  )
}

export { AccessibleChoiceGrid }
