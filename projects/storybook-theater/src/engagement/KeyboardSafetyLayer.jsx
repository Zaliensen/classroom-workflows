import React, { useEffect, useRef, useState } from 'react'
import { getHostPhrase } from '../host/hostLanguage'
import {
  handleKeyboardSafetyEvent,
  KEY_EFFECT_COOLDOWN_MS,
  MAX_KEY_EFFECTS,
} from './keyboardEffects'
import './keyboardSafety.css'

function randomEffectPosition() {
  const left = 10 + Math.random() * 80
  const top = Math.random() > 0.5 ? 8 + Math.random() * 18 : 74 + Math.random() * 14
  return { left, top }
}

export default function KeyboardSafetyLayer({
  active = false,
  enabled = true,
  teacherPanelOpen = false,
  keyboardEffects = 'visualOnly',
  soundEnabled = false,
  keyboardEffectsSoundEnabled = false,
}) {
  const [effects, setEffects] = useState([])
  const [busyMessage, setBusyMessage] = useState(false)
  const lastEffectAtRef = useRef(0)
  const burstCountRef = useRef(0)

  useEffect(() => {
    if (!active || !enabled) return undefined

    const handleKeyDown = (event) => {
      const result = handleKeyboardSafetyEvent(event, { teacherPanelOpen })
      if (!result.effect) return
      if (keyboardEffects === 'off') return

      const now = performance.now()
      if (now - lastEffectAtRef.current < KEY_EFFECT_COOLDOWN_MS) {
        burstCountRef.current += 1
        if (burstCountRef.current > 8) {
          setBusyMessage(true)
          window.setTimeout(() => setBusyMessage(false), 900)
        }
        return
      }

      lastEffectAtRef.current = now
      burstCountRef.current = 0
      const position = randomEffectPosition()
      const effect = {
        id: `${now}-${Math.random().toString(16).slice(2)}`,
        type: result.effect,
        left: position.left,
        top: position.top,
      }
      setEffects((items) => [...items.slice(-(MAX_KEY_EFFECTS - 1)), effect])
      window.setTimeout(() => {
        setEffects((items) => items.filter((item) => item.id !== effect.id))
      }, 900)

      if (keyboardEffects === 'visualAndSound' && soundEnabled && keyboardEffectsSoundEnabled) {
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext
          if (AudioContextClass) {
            const context = new AudioContextClass()
            const oscillator = context.createOscillator()
            const gain = context.createGain()
            oscillator.frequency.value = 520
            oscillator.type = 'triangle'
            gain.gain.value = 0.02
            oscillator.connect(gain)
            gain.connect(context.destination)
            oscillator.start()
            oscillator.stop(context.currentTime + 0.06)
            oscillator.addEventListener('ended', () => context.close().catch(() => {}))
          }
        } catch {
          // Sound rewards are optional and should never interrupt the story.
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown, { capture: true })
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true })
  }, [active, enabled, keyboardEffects, keyboardEffectsSoundEnabled, soundEnabled, teacherPanelOpen])

  if (!active || !enabled || keyboardEffects === 'off') return null

  return (
    <div className="keyboard-safety-layer" data-keyboard-safety-layer="true" aria-hidden="true">
      {effects.map((effect) => (
        <span
          key={effect.id}
          className={`keyboard-safety-effect keyboard-safety-effect--${effect.type}`}
          style={{ left: `${effect.left}%`, top: `${effect.top}%` }}
        />
      ))}
      {busyMessage && (
        <div className="keyboard-safety-busy">
          {getHostPhrase('busyFingers', 'simple')}
        </div>
      )}
    </div>
  )
}
