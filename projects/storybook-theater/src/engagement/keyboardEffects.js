export const KEY_EFFECT_COOLDOWN_MS = 150
export const MAX_KEY_EFFECTS = 8

const SAFE_STORY_KEYS = new Set([
  ' ',
  'Enter',
  'Backspace',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
])

export function shouldIgnoreKeyboardEvent(event, { teacherPanelOpen = false } = {}) {
  const target = event?.target
  if (teacherPanelOpen) return true
  if (!target) return false
  const tagName = String(target.tagName || '').toLowerCase()
  if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') return true
  if (target.isContentEditable) return true
  const role = target.getAttribute?.('role')
  if (role === 'textbox' || role === 'combobox' || role === 'spinbutton') return true
  if (target.closest?.('[data-teacher-panel="true"], .teacher-panel')) return true
  const interactiveTarget = target.closest?.('button, a, [role="button"], [data-keyboard-safety-ignore="true"]')
  if (interactiveTarget && (event?.key === 'Tab' || event?.key === 'Enter' || event?.key === ' ' || !isUnsafeStoryKey(event))) {
    return true
  }
  return false
}

export function isUnsafeStoryKey(event) {
  const key = event?.key || ''
  if (/^F([1-9]|1[0-2])$/.test(key)) return true
  if (event?.altKey && (key === 'ArrowLeft' || key === 'ArrowRight')) return true
  if (event?.metaKey || event?.ctrlKey) return true
  if (key === 'Escape' || key === 'Tab') return true
  if (key === 'Home' || key === 'End' || key === 'PageUp' || key === 'PageDown') return true
  return false
}

export function isHarmlessStoryKey(event) {
  const key = event?.key || ''
  if (SAFE_STORY_KEYS.has(key)) return true
  return key.length === 1 && /^[a-z0-9]$/i.test(key)
}

export function keyboardEffectForKey(event) {
  const key = event?.key || ''
  if (/^F/.test(key)) return 'keyLogoManPeek'
  if (event?.metaKey || event?.ctrlKey || event?.altKey || key === 'Escape' || key === 'Tab') return 'keyShield'
  if (key === 'Enter' || key === ' ') return 'keyStarPop'
  if (key.startsWith('Arrow')) return 'keyBounce'
  if (/\d/.test(key)) return 'keyBubble'
  return 'keySparkle'
}

export function handleKeyboardSafetyEvent(event, options = {}) {
  if (shouldIgnoreKeyboardEvent(event, options)) {
    return { ignored: true, prevented: false, stopped: false, effect: null }
  }

  const unsafe = isUnsafeStoryKey(event)
  const harmless = isHarmlessStoryKey(event)
  // After the name screen, every stray key becomes safe feedback instead of app
  // navigation. Browsers reserve a few system shortcuts, but this catches the
  // disruptive keys we can intercept and keeps random key mashing harmless.
  event.preventDefault?.()
  event.stopPropagation?.()
  return {
    ignored: false,
    prevented: true,
    stopped: true,
    effect: keyboardEffectForKey(event),
    unsafe,
    harmless,
  }
}
