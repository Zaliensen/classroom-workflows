/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

export const MIN_TOUCH_TARGET_SIZE = 72
export const MIN_GAZE_TARGET_SIZE = 96

const GazeTargetContext = createContext(null)

function normalizeRect(rect, viewportWidth, viewportHeight) {
  if (!rect || !viewportWidth || !viewportHeight) return null

  return {
    x1: rect.left / viewportWidth,
    y1: rect.top / viewportHeight,
    x2: rect.right / viewportWidth,
    y2: rect.bottom / viewportHeight,
    center: {
      x: (rect.left + rect.width / 2) / viewportWidth,
      y: (rect.top + rect.height / 2) / viewportHeight,
    },
    width: rect.width / viewportWidth,
    height: rect.height / viewportHeight,
  }
}

function expandRect(rect, minimumSize) {
  if (!rect || !minimumSize) return rect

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

export function GazeTargetProvider({ children }) {
  const targetRefs = useRef(new Map())
  const [regions, setRegions] = useState({})

  const refreshTargetRegions = useCallback(() => {
    if (typeof window === 'undefined') return {}

    const viewportWidth = window.innerWidth || document.documentElement.clientWidth
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight
    const nextRegions = {}

    targetRefs.current.forEach((config, id) => {
      const element = config.ref.current
      if (!element || config.disabled) return

      const rect = element.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const minimumSize = config.minimumGazeSize || MIN_GAZE_TARGET_SIZE
      const expandedRect = expandRect(rect, minimumSize)
      const normalized = normalizeRect(expandedRect, viewportWidth, viewportHeight)

      if (normalized) {
        nextRegions[id] = {
          ...normalized,
          id,
          label: config.label || id,
          variant: config.variant || 'choice',
          selected: Boolean(config.selected),
          disabled: Boolean(config.disabled),
          element,
        }
      }
    })

    setRegions(nextRegions)
    return nextRegions
  }, [])

  const registerTarget = useCallback((id, ref, config = {}) => {
    if (!id || !ref) return () => {}

    targetRefs.current.set(id, { ...config, ref })
    refreshTargetRegions()

    return () => {
      targetRefs.current.delete(id)
      refreshTargetRegions()
    }
  }, [refreshTargetRegions])

  const updateTarget = useCallback((id, config = {}) => {
    const current = targetRefs.current.get(id)
    if (!current) return

    targetRefs.current.set(id, { ...current, ...config })
    refreshTargetRegions()
  }, [refreshTargetRegions])

  const value = useMemo(() => ({
    regions,
    registerTarget,
    updateTarget,
    refreshTargetRegions,
  }), [refreshTargetRegions, regions, registerTarget, updateTarget])

  return (
    <GazeTargetContext.Provider value={value}>
      {children}
    </GazeTargetContext.Provider>
  )
}

export function useGazeTargetContext() {
  return useContext(GazeTargetContext)
}
