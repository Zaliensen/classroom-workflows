import React from 'react'
import { backgroundForStage } from './backgrounds/backgroundRegistry'
import StageBackgroundAssets from './backgrounds/StageBackgroundAssets'
import { themeStyleForTheater } from './themeStyles'

export default function StageBackground({ stage = 'cityStreet', themeFamily = 'community' }) {
  const background = backgroundForStage(stage)
  const colors = themeStyleForTheater(themeFamily || background.family)
  return (
    <div
      className={`cartoon-theater__background cartoon-theater__background--${stage}`}
      data-background-key={stage}
      data-set-piece={background.set}
      aria-hidden="true"
    >
      <StageBackgroundAssets background={background} colors={colors} />
    </div>
  )
}
