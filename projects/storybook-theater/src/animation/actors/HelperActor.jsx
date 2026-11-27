import React from 'react'
import CartoonActor from './CartoonActor'
import { costumeKeyForRole } from './costumeRegistry'

export default function HelperActor({ helper = {}, frame = {} }) {
  const roleText = `${helper.role || ''} ${helper.label || ''} ${helper.costume || ''}`
  const costume = helper.costume && helper.costume !== 'schoolBackpack'
    ? helper.costume
    : costumeKeyForRole(roleText, 'schoolBackpack')
  return (
    <CartoonActor
      label={helper.role || helper.label || 'helper'}
      costume={costume}
      pose={frame.helperPose || helper.action || 'clap'}
      expression={frame.helperExpression || helper.emotionEnd || 'happy'}
      helper
      mirror
      className="cartoon-theater__helper-actor"
    />
  )
}
