import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MIN_GAZE_TARGET_SIZE, useGazeTargetContext } from './GazeTargetProvider'

function getViewportSize() {
  if (typeof window === 'undefined') return { width: 0, height: 0 }

  return {
    width: window.innerWidth || document.documentElement.clientWidth || 0,
    height: window.innerHeight || document.documentElement.clientHeight || 0,
  }
}

function expandRect(rect, minimumSize) {
  const width = Math.max(rect.width, minimumSize)
  const height = Math.max(rect.height, minimumSize)
  const growX = (width - rect.width) / 2
  const growY = (height - rect.height) / 2

  return {
    left: rect.left - growX,
    top: rect.top - growY,
    right: rect.right + growX,
    bottom: rect.bottom + growY,
    width,
    height,
  }
}

function rectToRegion(id, element, config = {}) {
  const { width: viewportWidth, height: viewportHeight } = getViewportSize()
  if (!element || !viewportWidth || !viewportHeight) return null

  const rect = element.getBoundingClientRect()
  if (!rect.width || !rect.height) return null

  const expandedRect = expandRect(rect, config.minimumGazeSize || MIN_GAZE_TARGET_SIZE)

  return {
    id,
    label: config.label || id,
    variant: config.variant || 'choice',
    selected: Boolean(config.selected),
    disabled: Boolean(config.disabled),
    x1: expandedRect.left / viewportWidth,
    y1: expandedRect.top / viewportHeight,
    x2: expandedRect.right / viewportWidth,
    y2: expandedRect.bottom / viewportHeight,
    center: {
      x: (expandedRect.left + expandedRect.width / 2) / viewportWidth,
      y: (expandedRect.top + expandedRect.height / 2) / viewportHeight,
    },
    width: expandedRect.width / viewportWidth,
    height: expandedRect.height / viewportHeight,
    element,
  }
}

export function useGazeTargetRegions(targets = [], options = {}) {
  const provider = useGazeTargetContext()
  const targetRefs = useRef(new Map())
  const [localRegions, setLocalRegions] = useState({})
  const targetList = useMemo(() => targets.filter(Boolean), [targets])

  const setTargetRef = useCallback((id) => (node) => {
    if (!id) return
    if (node) targetRefs.current.set(id, node)
    else targetRefs.current.delete(id)
  }, [])

  const refreshRegions = useCallback(() => {
    if (provider && !options.forceLocal) {
      return provider.refreshTargetRegions()
    }

    const nextRegions = {}
    targetList.forEach((target) => {
      if (!target?.id || target.disabled) return
      const region = rectToRegion(target.id, targetRefs.current.get(target.id), target)
      if (region) nextRegions[target.id] = region
    })

    setLocalRegions(nextRegions)
    return nextRegions
  }, [options.forceLocal, provider, targetList])

  useEffect(() => {
    if (!provider || options.forceLocal) return undefined

    const cleanups = targetList.map((target) => provider.registerTarget(target.id, {
      get current() {
        return targetRefs.current.get(target.id) || null
      },
    }, target))

    return () => cleanups.forEach((cleanup) => cleanup())
  }, [options.forceLocal, provider, targetList])

  useEffect(() => {
    refreshRegions()
  }, [refreshRegions])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    window.addEventListener('resize', refreshRegions)
    window.addEventListener('scroll', refreshRegions, true)

    return () => {
      window.removeEventListener('resize', refreshRegions)
      window.removeEventListener('scroll', refreshRegions, true)
    }
  }, [refreshRegions])

  return {
    regions: provider && !options.forceLocal ? provider.regions : localRegions,
    refreshRegions,
    setTargetRef,
  }
}

export default useGazeTargetRegions
