import React from 'react'
import CartoonActor from './CartoonActor'
import AnimalHeroActor from './AnimalHeroActor'
import { costumeKeyForRole } from './costumeRegistry'

export default function StudentActor({ student = {}, frame = {} }) {
  if (student.renderMode === 'animalHero' || student.entityType === 'animal') {
    return (
      <AnimalHeroActor
        actorKey={student.actorKey || 'fox'}
        label={student.name || 'Student'}
        frame={frame}
      />
    )
  }
  const pose = frame.studentPose || student.poseEnd || 'idle'
  const expressionByPose = {
    notice: 'curious',
    lookAround: 'curious',
    worried: 'worried',
    think: 'focused',
    thinking: 'focused',
    search: 'focused',
    searchLeft: 'focused',
    searchRight: 'focused',
    crouchReach: 'focused',
    holdObject: 'happy',
    presentObject: 'proud',
    fix: 'focused',
    fixLow: 'focused',
    fixHigh: 'focused',
    kneelFix: 'focused',
    lookUp: 'curious',
    pointUp: 'focused',
    count: 'focused',
    wrapGift: 'focused',
    wrapLeft: 'focused',
    wrapRight: 'focused',
    placeObject: 'focused',
    countOne: 'focused',
    countTwo: 'focused',
    countThree: 'focused',
    happy: 'happy',
    curious: 'curious',
    proud: 'proud',
    celebrate: 'excited',
  }
  const roleText = `${student.role || ''} ${student.costume || ''}`
  const costume = student.costume && !['explorerHat', 'schoolBackpack'].includes(student.costume)
    ? student.costume
    : costumeKeyForRole(roleText, student.costume || 'explorerHat')
  return (
    <CartoonActor
      label={student.name || 'Student'}
      costume={costume}
      pose={pose}
      expression={frame.studentExpression || expressionByPose[pose] || student.emotionEnd || 'happy'}
      className="cartoon-theater__student-actor"
    />
  )
}
