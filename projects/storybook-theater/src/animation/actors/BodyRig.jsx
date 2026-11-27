import React from 'react'
import CostumeLayer from './CostumeLayer'

export default function BodyRig({
  costume = 'explorerHat',
  legLeft = '',
  legRight = '',
  armLeft = '',
  armRight = '',
  skin = '#f8c9a8',
  shirt = '#3f7ee8',
  shoe = '#20314b',
  leftHand = { x: 26, y: 110 },
  rightHand = { x: 108, y: 110 },
  leftFoot = { x: 52, y: 138, angle: -6 },
  rightFoot = { x: 84, y: 138, angle: 8 },
}) {
  return (
    <>
      <path className="cartoon-actor__leg cartoon-actor__leg--left" d={legLeft} fill="none" stroke="#20314b" strokeWidth="15" strokeLinecap="round" />
      <path className="cartoon-actor__leg cartoon-actor__leg--right" d={legRight} fill="none" stroke="#20314b" strokeWidth="15" strokeLinecap="round" />
      <path className="cartoon-actor__leg-fill cartoon-actor__leg-fill--left" d={legLeft} fill="none" stroke="#42516d" strokeWidth="10" strokeLinecap="round" />
      <path className="cartoon-actor__leg-fill cartoon-actor__leg-fill--right" d={legRight} fill="none" stroke="#42516d" strokeWidth="10" strokeLinecap="round" />
      <ellipse cx={leftFoot.x} cy={leftFoot.y} rx="15" ry="7" fill={shoe} stroke="#20314b" strokeWidth="4" transform={`rotate(${leftFoot.angle} ${leftFoot.x} ${leftFoot.y})`} />
      <ellipse cx={rightFoot.x} cy={rightFoot.y} rx="15" ry="7" fill={shoe} stroke="#20314b" strokeWidth="4" transform={`rotate(${rightFoot.angle} ${rightFoot.x} ${rightFoot.y})`} />
      <rect x="54" y="58" width="24" height="17" rx="8" fill={skin} stroke="#20314b" strokeWidth="4" />
      <CostumeLayer costume={costume} shirt={shirt} />
      <path className="cartoon-actor__arm-outline cartoon-actor__arm-outline--left" d={armLeft} fill="none" stroke="#20314b" strokeWidth="14" strokeLinecap="round" />
      <path className="cartoon-actor__arm-outline cartoon-actor__arm-outline--right" d={armRight} fill="none" stroke="#20314b" strokeWidth="14" strokeLinecap="round" />
      <path className="cartoon-actor__arm-fill cartoon-actor__arm-fill--left" d={armLeft} fill="none" stroke={skin} strokeWidth="9" strokeLinecap="round" />
      <path className="cartoon-actor__arm-fill cartoon-actor__arm-fill--right" d={armRight} fill="none" stroke={skin} strokeWidth="9" strokeLinecap="round" />
      <g className="cartoon-actor__hand cartoon-actor__hand--left">
        <circle cx={leftHand.x} cy={leftHand.y} r="8" fill={skin} stroke="#20314b" strokeWidth="4" />
        <circle cx={leftHand.x - 4} cy={leftHand.y + 1} r="3" fill={skin} stroke="#20314b" strokeWidth="2" />
      </g>
      <g className="cartoon-actor__hand cartoon-actor__hand--right">
        <circle cx={rightHand.x} cy={rightHand.y} r="8" fill={skin} stroke="#20314b" strokeWidth="4" />
        <circle cx={rightHand.x + 4} cy={rightHand.y + 1} r="3" fill={skin} stroke="#20314b" strokeWidth="2" />
      </g>
    </>
  )
}
