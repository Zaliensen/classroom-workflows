export const ACTOR_REGISTRY = {
  student: { entityType: 'humanRole', renderMode: 'humanCostume' },
  fox: { entityType: 'animal', renderMode: 'animalHero' },
  owl: { entityType: 'animal', renderMode: 'animalHero' },
  deer: { entityType: 'animal', renderMode: 'animalHero' },
  bunny: { entityType: 'animal', renderMode: 'animalHero' },
  dog: { entityType: 'animal', renderMode: 'animalHero' },
  bird: { entityType: 'animal', renderMode: 'animalHero' },
  robot: { entityType: 'robot', renderMode: 'robotHero' },
}

export function getActorPlan(actorKey = 'student') {
  return ACTOR_REGISTRY[actorKey] || ACTOR_REGISTRY.student
}
