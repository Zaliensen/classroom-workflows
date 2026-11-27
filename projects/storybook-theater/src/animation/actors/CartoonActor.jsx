import React from 'react'
import BodyRig from './BodyRig'
import FaceRig from './FaceRig'
import HairRig from './HairRig'
import { actorAppearance } from './actorPalettes'

function armPath(side, pose) {
  const left = side === 'left'
  const neutral = left ? 'M43 75 Q26 88 26 110' : 'M89 75 Q108 88 108 110'
  const reach = left ? 'M43 75 Q28 69 14 58' : 'M89 75 Q108 66 122 54'
  const point = left ? 'M43 75 Q31 64 20 50' : 'M89 75 Q108 62 130 54'
  const up = left ? 'M43 75 Q30 48 38 24' : 'M89 75 Q102 48 94 24'
  const pointUp = left ? 'M43 75 Q34 50 44 24' : 'M89 75 Q103 42 118 20'
  const fix = left ? 'M43 75 Q44 96 32 112' : 'M89 75 Q82 96 94 114'
  const fixHigh = left ? 'M43 75 Q34 66 28 46' : 'M89 75 Q102 68 112 46'
  const searchLeft = left ? 'M43 75 Q30 62 12 68' : 'M89 75 Q98 82 106 98'
  const searchRight = left ? 'M43 75 Q36 84 26 100' : 'M89 75 Q106 62 126 68'
  const wrapLeft = left ? 'M43 75 Q28 84 20 100' : 'M89 75 Q84 92 64 98'
  const wrapRight = left ? 'M43 75 Q56 92 72 98' : 'M89 75 Q106 84 114 100'
  const shield = left ? 'M43 75 Q22 78 18 98' : 'M89 75 Q112 78 118 98'
  const thinking = left ? 'M43 75 Q42 58 52 49' : 'M89 75 Q98 72 104 88'
  if (['reach', 'give', 'giveObject', 'feed', 'open', 'hold', 'holdObject', 'presentObject', 'handObject'].includes(pose)) return left ? neutral : reach
  if (['point', 'notice', 'worried', 'lookAround'].includes(pose)) return left ? neutral : point
  if (pose === 'searchLeft') return searchLeft
  if (pose === 'searchRight') return searchRight
  if (pose === 'crouchReach') return left ? reach : neutral
  if (['pointUp', 'lookUp', 'count', 'countOne', 'countTwo', 'countThree'].includes(pose)) return left ? neutral : pointUp
  if (['thinking', 'think'].includes(pose)) return left ? thinking : neutral
  if (['celebrate', 'proud', 'cheer', 'happy', 'dance', 'score'].includes(pose)) return up
  if (['fixHigh'].includes(pose)) return fixHigh
  if (['wrapLeft'].includes(pose)) return wrapLeft
  if (['wrapRight'].includes(pose)) return wrapRight
  if (['fix', 'fixLow', 'kneelFix', 'clean', 'build', 'read', 'wrapGift', 'placeObject'].includes(pose)) return fix
  if (['shield', 'protect', 'rescue'].includes(pose)) return shield
  if (['pull', 'push', 'carry'].includes(pose)) return left ? reach : neutral
  return neutral
}

function legPath(side, pose) {
  const left = side === 'left'
  if (['walk', 'search', 'searchLeft', 'searchRight', 'lookAround', 'dance', 'score'].includes(pose)) return left ? 'M56 104 L44 138' : 'M78 104 L94 138'
  if (['kneel', 'kneelFix', 'fix', 'fixLow', 'fixHigh', 'clean', 'build', 'read', 'thinking', 'think', 'wrapGift', 'wrapLeft', 'wrapRight', 'crouchReach', 'placeObject'].includes(pose)) return left ? 'M56 104 L50 130' : 'M78 104 L96 124'
  return left ? 'M56 104 L52 138' : 'M78 104 L84 138'
}

function handPoint(side, pose) {
  const left = side === 'left'
  const neutral = left ? { x: 26, y: 110 } : { x: 108, y: 110 }
  const reach = left ? { x: 14, y: 58 } : { x: 122, y: 54 }
  const point = left ? { x: 20, y: 50 } : { x: 130, y: 54 }
  const up = left ? { x: 38, y: 24 } : { x: 94, y: 24 }
  const pointUp = left ? { x: 44, y: 24 } : { x: 118, y: 20 }
  const fix = left ? { x: 32, y: 112 } : { x: 94, y: 114 }
  const fixHigh = left ? { x: 28, y: 46 } : { x: 112, y: 46 }
  const searchLeft = left ? { x: 12, y: 68 } : { x: 106, y: 98 }
  const searchRight = left ? { x: 26, y: 100 } : { x: 126, y: 68 }
  const wrapLeft = left ? { x: 20, y: 100 } : { x: 64, y: 98 }
  const wrapRight = left ? { x: 72, y: 98 } : { x: 114, y: 100 }
  const shield = left ? { x: 18, y: 98 } : { x: 118, y: 98 }
  const thinking = left ? { x: 52, y: 49 } : { x: 104, y: 88 }
  if (['reach', 'give', 'giveObject', 'feed', 'open', 'hold', 'holdObject', 'presentObject', 'handObject'].includes(pose)) return left ? neutral : reach
  if (['point', 'notice', 'worried', 'lookAround'].includes(pose)) return left ? neutral : point
  if (pose === 'searchLeft') return searchLeft
  if (pose === 'searchRight') return searchRight
  if (pose === 'crouchReach') return left ? reach : neutral
  if (['pointUp', 'lookUp', 'count', 'countOne', 'countTwo', 'countThree', 'flyKite', 'holdString'].includes(pose)) return left ? neutral : pointUp
  if (['thinking', 'think'].includes(pose)) return left ? thinking : neutral
  if (['celebrate', 'proud', 'cheer', 'happy', 'dance', 'score'].includes(pose)) return up
  if (pose === 'fixHigh') return fixHigh
  if (pose === 'wrapLeft') return wrapLeft
  if (pose === 'wrapRight') return wrapRight
  if (['fix', 'fixLow', 'kneelFix', 'clean', 'build', 'read', 'wrapGift', 'placeObject'].includes(pose)) return fix
  if (['shield', 'protect', 'rescue'].includes(pose)) return shield
  if (['pull', 'push', 'carry'].includes(pose)) return left ? reach : neutral
  return neutral
}

function footPoint(side, pose) {
  const left = side === 'left'
  if (['walk', 'search', 'searchLeft', 'searchRight', 'lookAround', 'dance', 'score'].includes(pose)) {
    return left ? { x: 44, y: 138, angle: -14 } : { x: 94, y: 138, angle: 14 }
  }
  if (['kneel', 'kneelFix', 'fix', 'fixLow', 'fixHigh', 'clean', 'build', 'read', 'thinking', 'think', 'wrapGift', 'wrapLeft', 'wrapRight', 'crouchReach', 'placeObject'].includes(pose)) {
    return left ? { x: 50, y: 130, angle: -8 } : { x: 96, y: 124, angle: 18 }
  }
  return left ? { x: 52, y: 138, angle: -7 } : { x: 84, y: 138, angle: 8 }
}

function bodyTransformForPose(pose) {
  if (['reach', 'give', 'giveObject', 'feed', 'presentObject', 'flyKite', 'holdString'].includes(pose)) return 'translate(4 -2) rotate(2 66 104)'
  if (['searchLeft', 'pull', 'shield', 'protect'].includes(pose)) return 'translate(-4 0) rotate(-4 66 104)'
  if (['searchRight', 'push'].includes(pose)) return 'translate(4 0) rotate(4 66 104)'
  if (['fix', 'fixLow', 'kneelFix', 'wrapLeft', 'wrapRight', 'placeObject', 'crouchReach'].includes(pose)) return 'translate(0 7) rotate(-3 66 104)'
  if (['celebrate', 'proud', 'happy', 'dance', 'score'].includes(pose)) return 'translate(0 -6)'
  return ''
}

export default function CartoonActor({
  label = 'actor',
  costume = 'explorerHat',
  pose = 'idle',
  expression = 'neutral',
  helper = false,
  mirror = false,
  className = '',
}) {
  const bodyCostume = helper ? (costume || 'schoolBackpack') : costume
  const appearance = actorAppearance(label, helper)
  const skin = appearance.skin
  const hair = appearance.hair
  const faceExpression = expression === 'neutral' ? 'happy' : expression
  return (
    <div
      className={`cartoon-actor cartoon-actor--${pose} ${mirror ? 'cartoon-actor--mirror' : ''} ${helper ? 'cartoon-actor--helper' : 'cartoon-actor--student'} ${className}`}
      data-pose={pose}
      data-expression={faceExpression}
      data-hair-style={appearance.hairStyle}
      data-skin-tone={appearance.skinTone}
      data-costume={bodyCostume}
      aria-label={label}
    >
      <svg viewBox="0 0 140 150" className="cartoon-actor__svg" aria-hidden="true">
        <ellipse cx="68" cy="141" rx="42" ry="8" fill="rgba(32,49,75,0.18)" />
        <g className="cartoon-actor__body" transform={bodyTransformForPose(pose)}>
          <BodyRig
            costume={bodyCostume}
            skin={skin}
            shirt={appearance.shirt}
            shoe={appearance.shoe}
            legLeft={legPath('left', pose)}
            legRight={legPath('right', pose)}
            armLeft={armPath('left', pose)}
            armRight={armPath('right', pose)}
            leftHand={handPoint('left', pose)}
            rightHand={handPoint('right', pose)}
            leftFoot={footPoint('left', pose)}
            rightFoot={footPoint('right', pose)}
          />
        </g>
        <g className="cartoon-actor__head">
          <circle cx="66" cy="39" r="29" fill={skin} stroke="#20314b" strokeWidth="5" />
          <circle cx="56" cy="29" r="9" fill="#fff" opacity="0.16" />
          <HairRig style={appearance.hairStyle} color={hair} helper={helper} />
          <FaceRig expression={faceExpression} />
        </g>
      </svg>
      <span className="cartoon-actor__label">{label}</span>
    </div>
  )
}
