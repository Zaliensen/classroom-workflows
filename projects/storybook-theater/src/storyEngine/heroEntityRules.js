const ANIMAL_HEROES = {
  fox: 'fox',
  owl: 'owl',
  deer: 'deer',
  bunny: 'bunny',
  rabbit: 'bunny',
  dog: 'dog',
  puppy: 'dog',
  bird: 'bird',
}

export function resolveHeroEntity(hero = {}) {
  const label = String(hero?.label || hero || '').trim()
  const text = label.toLowerCase()
  const animalKey = Object.keys(ANIMAL_HEROES).find((key) => new RegExp(`\\b${key}\\b`, 'i').test(text))
  if (animalKey) {
    return {
      entityType: 'animal',
      actorKey: ANIMAL_HEROES[animalKey],
      renderMode: 'animalHero',
      costumeKey: null,
    }
  }
  if (/\brobot\b/i.test(text)) {
    return {
      entityType: 'robot',
      actorKey: 'robot',
      renderMode: 'robotHero',
      costumeKey: 'robotSuit',
    }
  }
  return {
    entityType: 'humanRole',
    actorKey: 'student',
    renderMode: 'humanCostume',
    costumeKey: hero?.costumeKey || hero?.costume || null,
  }
}

export function animalHeroNeedsActor(hero = {}) {
  return resolveHeroEntity(hero).entityType === 'animal'
}
