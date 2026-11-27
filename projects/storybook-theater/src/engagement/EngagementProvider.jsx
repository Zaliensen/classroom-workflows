import React, { createContext, useContext, useMemo, useState } from 'react'
import { DEFAULT_ENGAGEMENT_SETTINGS, resolveEngagementSettings } from './engagementSettings'

const EngagementContext = createContext({
  settings: DEFAULT_ENGAGEMENT_SETTINGS,
  updateSettings: () => {},
})

export function EngagementProvider({ children, initialSettings = {} }) {
  const [overrides, setOverrides] = useState(initialSettings)
  const settings = useMemo(() => resolveEngagementSettings(overrides), [overrides])
  const value = useMemo(() => ({
    settings,
    updateSettings: (patch) => setOverrides((current) => ({ ...current, ...patch })),
  }), [settings])

  return (
    <EngagementContext.Provider value={value}>
      {children}
    </EngagementContext.Provider>
  )
}

export function useEngagement() {
  return useContext(EngagementContext)
}
