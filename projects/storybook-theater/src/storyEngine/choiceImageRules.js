const PROBLEM_IMAGE_RULES = [
  [/magicSeed.*hidden|hidden.*magicSeed/i, '🌱🍂'],
  [/magicSeed.*dry|dry.*magicSeed/i, '🌱💧'],
  [/mossyLog|log.*blocking/i, '🪵'],
  [/forestLantern|lantern.*dim/i, '🏮'],
  [/berryPail.*empty|empty.*berry/i, '🪣'],
  [/berryPail.*spilled|berryPail.*tipped/i, '🫐'],
  [/group.*lost|lost.*group/i, '👥'],
  [/rescueRadio|radio/i, '📻'],
  [/firstAidKit|first aid/i, '🧰'],
  [/gift/i, '🎁'],
  [/basketball/i, '🏀'],
  [/crosswalkSign|sign/i, '🪧'],
  [/safetyCone|cone/i, '🔺'],
  [/trafficLight|light/i, '🚦'],
]

export function getImageForProblemChoice(choice = {}) {
  const text = [
    choice.problemObjectKey,
    choice.problemObjectLabel,
    choice.problemState,
    choice.problemSentence,
    choice.chainId,
  ].filter(Boolean).join(' ')
  const match = PROBLEM_IMAGE_RULES.find(([pattern]) => pattern.test(text))
  return match?.[1] || '⚠️'
}
