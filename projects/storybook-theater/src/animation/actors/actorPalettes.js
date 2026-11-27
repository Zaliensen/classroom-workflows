export const SKIN_TONES = {
  light: '#f8c9a8',
  medium: '#d99a6c',
  tan: '#b97952',
  brown: '#8f5a3b',
  dark: '#5b3527',
}

export const HAIR_COLORS = {
  black: '#171312',
  darkBrown: '#332017',
  brown: '#5b3524',
  blonde: '#d7a54f',
  auburn: '#8f3f2c',
}

export const CLOTHING_COLORS = {
  green: '#35a853',
  blue: '#3f7ee8',
  pink: '#e85fa3',
  purple: '#7d5fff',
  orange: '#f08a24',
  red: '#e94b3c',
  yellow: '#ffd166',
}

export const HAIR_STYLES = [
  'short',
  'curly',
  'braids',
  'ponytail',
  'puffs',
  'bun',
  'sidePart',
  'straight',
  'wavy',
]

function hash(value = '') {
  return String(value || 'student').split('').reduce((total, char, index) => (
    total + char.charCodeAt(0) * (index + 3)
  ), 17)
}

function pick(list, seed, offset = 0) {
  return list[Math.abs(seed + offset) % list.length]
}

export function actorAppearance(seed = 'Student', helper = false) {
  const baseSeed = hash(`${seed}-${helper ? 'helper-design' : 'student-design'}`)
  const skinKeys = Object.keys(SKIN_TONES)
  const hairKeys = Object.keys(HAIR_COLORS)
  const shirtKeys = Object.keys(CLOTHING_COLORS)
  return {
    skinTone: pick(skinKeys, baseSeed),
    skin: SKIN_TONES[pick(skinKeys, baseSeed)],
    hairColor: pick(hairKeys, baseSeed, helper ? 5 : 2),
    hair: HAIR_COLORS[pick(hairKeys, baseSeed, helper ? 5 : 2)],
    shirtColor: pick(shirtKeys, baseSeed, helper ? 7 : 4),
    shirt: CLOTHING_COLORS[pick(shirtKeys, baseSeed, helper ? 7 : 4)],
    hairStyle: pick(HAIR_STYLES, baseSeed, helper ? 6 : 1),
    shoe: helper ? '#35425e' : '#20314b',
  }
}
