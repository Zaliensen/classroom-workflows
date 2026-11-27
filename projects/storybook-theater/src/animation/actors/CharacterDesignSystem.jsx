import React from 'react'
import CartoonActor from './CartoonActor'
import { actorAppearance, CLOTHING_COLORS, HAIR_COLORS, HAIR_STYLES, SKIN_TONES } from './actorPalettes'
import { costumeKeyForRole } from './costumeRegistry'

export const CHARACTER_DESIGN_TOKENS = {
  skinTones: SKIN_TONES,
  hairColors: HAIR_COLORS,
  hairStyles: HAIR_STYLES,
  clothingColors: CLOTHING_COLORS,
  defaultExpression: 'happy',
}

export function characterDesignForActor({ name = 'Student', role = 'story helper', helper = false } = {}) {
  return {
    appearance: actorAppearance(name, helper),
    costume: costumeKeyForRole(role, helper ? 'schoolBackpack' : 'explorerHat'),
    expression: 'happy',
  }
}

export default function CharacterDesignSystem({ name = 'Student', role = 'story helper', helper = false, pose = 'proud' }) {
  const design = characterDesignForActor({ name, role, helper })
  return (
    <CartoonActor
      label={name}
      costume={design.costume}
      pose={pose}
      expression={design.expression}
      helper={helper}
    />
  )
}
