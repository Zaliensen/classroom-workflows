import React, { useEffect, useMemo, useState } from 'react'
import { speakNow } from '../utils/speech'
import StoryCartoonScene from '../animation/StoryCartoonScene'
import LogoManHost from '../host/LogoManHost'
import { sceneFromLevel3Sentence } from '../animation/storySceneMapper'
import {
  buildLevel3CoherentBundle as buildStructuredLevel3CoherentBundle,
  isSafeConcreteObject,
  resolveLevel3SubTheme,
  structuredStateFromLevel3Memory,
  validateLevel3StructuredState,
} from '../storyEngine/level3StructuredData'
import {
  buildAuthoritativeStoryContext,
  getAttemptPromptForAuthoritativeContext,
  repairAuthoritativeStoryContext,
} from '../storyEngine/storyContextAuthority'
import { repairStudentVisibleText } from '../storyEngine/storyContextReplacementRules'

const THREAD_PACKS = {
  forest: [
    {
      id: 'forest-bridge',
      wearables: ['tiny explorer hat', 'green backpack', 'ranger hat'],
      settings: ['jungle path', 'leafy trail'],
      helpers: ['forest ranger', 'wise owl', 'leaf helper'],
      storyObjects: ['food basket', 'trail map'],
      goalPhrase: 'cross the bridge',
      problemObject: 'bridge',
      emotionalHook: 'A hungry deer was waiting across the creek.',
      careSubject: 'hungry deer',
      carePlace: 'creek',
      careReason: 'the deer could eat',
      problem: 'The bridge was blocked.',
      attemptPhrase: 'clear the bridge',
      attempt: '{name} and the {helper} cleared the bridge.',
      climaxPhrase: 'the bridge opened',
      climax: 'At last, the bridge opened.',
      solutionPhrase: 'cross the bridge',
      solution: 'Now {name} could cross the bridge.',
      rewardMoment: 'The deer ate the food and gave a happy little hop.',
      feelings: ['proud', 'happy', 'brave'],
    },
    {
      id: 'forest-trail',
      wearables: ['green backpack', 'ranger hat', 'trail badge'],
      settings: ['forest path', 'leafy trail'],
      helpers: ['wise owl', 'forest ranger', 'park helper'],
      storyObjects: ['leaf stepping stones', 'leaf map'],
      goalPhrase: 'reach the treehouse',
      problemObject: 'leaf stepping stones',
      emotionalHook: 'The treehouse was waiting at the end of the trail.',
      careSubject: 'treehouse',
      carePlace: 'trail',
      careReason: 'they could reach the treehouse',
      problem: 'The leaf stepping stones wobbled in a silly zigzag.',
      attemptPhrase: 'line up the leaves',
      attempt: '{name} and the {helper} lined up the leaves.',
      climaxPhrase: 'the leaf stones stood steady',
      climax: 'At last, the leaf stones stood steady by the tree.',
      solutionPhrase: 'reach the treehouse',
      solution: 'Now {name} could reach the treehouse.',
      rewardMoment: 'The treehouse door opened for a cozy rest.',
      feelings: ['proud', 'safe', 'happy'],
    },
    {
      id: 'forest-box',
      wearables: ['tiny explorer hat', 'green backpack', 'trail badge'],
      settings: ['jungle path', 'leafy trail'],
      helpers: ['forest ranger', 'forest friend', 'wise owl'],
      storyObjects: ['small box', 'big leaf'],
      goalPhrase: 'open the box',
      problemObject: 'box lid',
      emotionalHook: 'A tiny box was waiting under a big leaf.',
      careSubject: 'tiny box',
      carePlace: 'big leaf',
      careReason: 'they could see what was inside',
      problem: 'The box lid was stuck under curly leaf vines.',
      attemptPhrase: 'brush the vines',
      attempt: '{name} and the {helper} brushed the vines from the lid.',
      climaxPhrase: 'the lid popped open',
      climax: 'At last, the lid popped open with a tiny click.',
      solutionPhrase: 'open the box',
      solution: 'Now {name} could open the box.',
      rewardMoment: 'Inside the box was a small shiny bell.',
      feelings: ['brave', 'proud', 'happy'],
    },
    {
      id: 'forest-animal',
      wearables: ['ranger hat', 'green backpack', 'soft scarf'],
      settings: ['quiet creek', 'forest path'],
      helpers: ['gentle deer', 'forest friend', 'wise owl'],
      storyObjects: ['soft blanket', 'leaf basket'],
      goalPhrase: 'help the animal',
      problemObject: 'animal',
      emotionalHook: 'A small animal was stuck near the creek.',
      careSubject: 'small animal',
      carePlace: 'creek',
      careReason: 'the animal could get home',
      problem: 'The animal was stuck.',
      attemptPhrase: 'move the branch',
      attempt: '{name} and the {helper} moved the branch.',
      climaxPhrase: 'the animal got free',
      climax: 'At last, the animal got free.',
      solutionPhrase: 'help the animal get home',
      solution: 'Now {name} could help the animal get home.',
      rewardMoment: 'The animal ran home and looked safe.',
      feelings: ['kind', 'proud', 'happy'],
    },
    {
      id: 'forest-nest',
      wearables: ['ranger hat', 'green backpack', 'nature badge'],
      settings: ['tall tree', 'forest canopy'],
      helpers: ['wise owl', 'bird friend', 'forest ranger'],
      storyObjects: ['twigs', 'soft grass'],
      goalPhrase: 'build a new nest',
      problemObject: 'nest',
      emotionalHook: 'A baby bird needed a safe place to rest.',
      careSubject: 'baby bird',
      carePlace: 'tall tree',
      careReason: 'the bird could have a cozy home',
      problem: 'The nest fell apart.',
      attemptPhrase: 'build it back together',
      attempt: '{name} and the {helper} built the nest back together.',
      climaxPhrase: 'the nest was strong again',
      climax: 'At last, the nest was strong and cozy again.',
      solutionPhrase: 'help the bird rest',
      solution: 'Now {name} could help the bird rest safely.',
      rewardMoment: 'The baby bird chirped happily and fell asleep.',
      feelings: ['kind', 'proud', 'caring'],
    },
  ],
  castle: [
    {
      id: 'castle-key',
      wearables: ['knight helmet', 'royal cape', 'brave badge'],
      settings: ['castle courtyard', 'stone tower'],
      helpers: ['castle guard', 'kind knight', 'royal helper'],
      storyObjects: ['small shield', 'tower door'],
      goalPhrase: 'help a friend in the tower',
      problemObject: 'tower door',
      emotionalHook: 'A friend was waiting inside the tower.',
      careSubject: 'friend',
      carePlace: 'tower',
      careReason: 'the friend could come out',
      problem: 'The tower door stuck with a wobbly shield handle.',
      attemptPhrase: 'steady the shield',
      attempt: '{name} and the {helper} steadied the shield handle.',
      climaxPhrase: 'the tower door opened',
      climax: 'At last, the tower door opened with a cozy creak.',
      solutionPhrase: 'open the door and help the friend',
      solution: 'Now {name} could open the door and help the friend.',
      rewardMoment: 'The friend came out and smiled.',
      feelings: ['proud', 'happy', 'brave'],
    },
    {
      id: 'castle-gate',
      wearables: ['royal cape', 'guard hat', 'brave badge'],
      settings: ['garden gate', 'royal hall'],
      helpers: ['kind knight', 'castle guard', 'castle friend'],
      storyObjects: ['gate handle', 'small shield'],
      goalPhrase: 'reach the garden',
      problemObject: 'gate',
      emotionalHook: 'The royal flowers needed water.',
      careSubject: 'royal flowers',
      carePlace: 'garden gate',
      careReason: 'the flowers could get water',
      problem: 'The gate was stuck.',
      attemptPhrase: 'fix the gate',
      attempt: '{name} and the {helper} fixed the gate.',
      climaxPhrase: 'the gate opened',
      climax: 'At last, the gate opened.',
      solutionPhrase: 'reach the garden',
      solution: 'Now {name} could reach the garden.',
      rewardMoment: 'The flowers stood tall and bright.',
      feelings: ['proud', 'glad', 'brave'],
    },
  ],
  party: [
    {
      id: 'party-gift',
      wearables: ['party hat', 'shiny birthday badge', 'funny bow'],
      settings: ['party room', 'gift table'],
      helpers: ['party helper', 'birthday helper', 'party friend'],
      storyObjects: ['birthday card', 'gift bag'],
      goalPhrase: 'find the gift',
      problemObject: 'gift',
      emotionalHook: 'A friend was waiting for a birthday surprise.',
      careSubject: 'friend',
      carePlace: 'gift table',
      careReason: 'the friend could open the surprise',
      problem: 'The gift was not on the table.',
      attemptPhrase: 'look under the balloons',
      attempt: '{name} and the {helper} looked under the balloons.',
      climaxPhrase: 'they found the gift',
      climax: 'At last, they found the gift.',
      solutionPhrase: 'give the gift',
      solution: 'Now {name} could give the gift.',
      rewardMoment: 'The friend opened it and laughed.',
      feelings: ['happy', 'excited', 'proud'],
    },
    {
      id: 'party-cake',
      wearables: ['party hat', 'sparkly badge', 'birthday crown'],
      settings: ['party room', 'birthday table'],
      helpers: ['party friend', 'birthday helper', 'party helper'],
      storyObjects: ['cupcake tray', 'napkin'],
      goalPhrase: 'share the cake',
      problemObject: 'cake',
      emotionalHook: 'Everyone was ready for a sweet treat.',
      careSubject: 'everyone',
      carePlace: 'birthday table',
      careReason: 'everyone could eat together',
      problem: 'The cake fell on the table.',
      attemptPhrase: 'clean the table',
      attempt: '{name} and the {helper} cleaned the table.',
      climaxPhrase: 'the table was clean',
      climax: 'At last, the table was clean.',
      solutionPhrase: 'share the treats',
      solution: 'Now {name} could share the treats.',
      rewardMoment: 'Everyone ate a treat and clapped.',
      feelings: ['happy', 'proud', 'excited'],
    },
    {
      id: 'party-decorations',
      wearables: ['party hat', 'festive badge', 'rainbow scarf'],
      settings: ['party room', 'decoration corner'],
      helpers: ['party helper', 'friend', 'party buddy'],
      storyObjects: ['streamers', 'balloon pump'],
      goalPhrase: 'decorate the party room',
      problemObject: 'party room',
      emotionalHook: 'The party needed to look bright and fun.',
      careSubject: 'party guests',
      carePlace: 'party room',
      careReason: 'the room could look beautiful',
      problem: 'The room looked plain and empty.',
      attemptPhrase: 'add colors and balloons',
      attempt: '{name} and the {helper} added colors and balloons.',
      climaxPhrase: 'the room looked amazing',
      climax: 'At last, the room looked amazing and happy.',
      solutionPhrase: 'celebrate the party',
      solution: 'Now {name} could celebrate in the beautiful room.',
      rewardMoment: 'Everyone clapped when they walked in.',
      feelings: ['happy', 'proud', 'excited'],
    },
  ],
  sports: [
    {
      id: 'sports-ball',
      wearables: ['team jersey', 'baseball cap', 'running shoes'],
      settings: ['soccer field', 'team bench'],
      helpers: ['coach', 'teammate', 'team captain'],
      storyObjects: ['team flag', 'score card'],
      goalPhrase: 'play the game',
      problemObject: 'ball',
      emotionalHook: 'The team was waiting to start the game.',
      careSubject: 'team',
      carePlace: 'soccer field',
      careReason: 'the game could start',
      problem: 'The ball was missing.',
      attemptPhrase: 'look for the ball',
      attempt: '{name} and the {helper} looked for the ball.',
      climaxPhrase: 'they found the ball',
      climax: 'At last, they found the ball under the bench.',
      solutionPhrase: 'play the game',
      solution: 'Now {name} could play the game.',
      rewardMoment: 'The team cheered and ran onto the field.',
      feelings: ['proud', 'happy', 'excited'],
    },
    {
      id: 'sports-goal',
      wearables: ['team jersey', 'running shoes', 'coach badge'],
      settings: ['gym floor', 'soccer field'],
      helpers: ['coach', 'teammate', 'goal helper'],
      storyObjects: ['whistle', 'score card'],
      goalPhrase: 'score a goal',
      problemObject: 'goal',
      emotionalHook: 'The team needed one more goal.',
      careSubject: 'team',
      carePlace: 'soccer field',
      careReason: 'the team could finish the game',
      problem: 'The goal was blocked.',
      attemptPhrase: 'clear the goal',
      attempt: '{name} and the {helper} cleared the goal.',
      climaxPhrase: 'the goal was open',
      climax: 'At last, the goal was open.',
      solutionPhrase: 'score a goal',
      solution: 'Now {name} could score a goal.',
      rewardMoment: 'The team jumped and cheered.',
      feelings: ['proud', 'brave', 'happy'],
    },
  ],
  food: [
    {
      id: 'food-spill',
      wearables: ['chef apron', 'chef hat', 'baker badge'],
      settings: ['busy kitchen', 'snack table'],
      helpers: ['little chef', 'kitchen helper', 'baker'],
      storyObjects: ['spoon', 'recipe card'],
      goalPhrase: 'make a snack',
      problemObject: 'bowl',
      emotionalHook: 'A hungry friend was waiting for a tasty snack.',
      careSubject: 'hungry friend',
      carePlace: 'snack table',
      careReason: 'the friend could eat',
      problem: 'The bowl spilled on the floor.',
      attemptPhrase: 'clean the mess',
      attempt: '{name} and the {helper} cleaned the mess.',
      climaxPhrase: 'the floor was clean',
      climax: 'At last, the floor was clean.',
      solutionPhrase: 'make the snack',
      solution: 'Now {name} could make the snack.',
      rewardMoment: 'The friend tasted the snack and smiled.',
      feelings: ['proud', 'happy', 'glad'],
    },
    {
      id: 'food-recipe',
      wearables: ['chef hat', 'apron', 'helper scarf'],
      settings: ['bakery counter', 'busy kitchen'],
      helpers: ['baker', 'kitchen helper', 'taste tester'],
      storyObjects: ['mixing spoon', 'cake pan'],
      goalPhrase: 'finish the recipe',
      problemObject: 'recipe',
      emotionalHook: 'The cake needed the last step.',
      careSubject: 'cake',
      carePlace: 'bakery counter',
      careReason: 'the cake could bake',
      problem: 'The recipe was missing.',
      attemptPhrase: 'look for the recipe',
      attempt: '{name} and the {helper} looked for the recipe.',
      climaxPhrase: 'they found the recipe',
      climax: 'At last, they found the recipe on the counter.',
      solutionPhrase: 'finish the recipe',
      solution: 'Now {name} could finish the recipe.',
      rewardMoment: 'The cake smelled warm and sweet.',
      feelings: ['happy', 'proud', 'excited'],
    },
  ],
  snow: [
    {
      id: 'snow-sled',
      wearables: ['warm coat', 'winter hat', 'snow boots'],
      settings: ['snowy hill', 'winter village'],
      helpers: ['sled buddy', 'snow helper', 'penguin friend'],
      storyObjects: ['mitten', 'snow shovel'],
      goalPhrase: 'ride the sled',
      problemObject: 'sled',
      emotionalHook: 'The snowy hill was ready for a fun ride.',
      careSubject: 'sled ride',
      carePlace: 'snowy hill',
      careReason: 'the ride could begin',
      problem: 'The sled was stuck.',
      attemptPhrase: 'pull the sled',
      attempt: '{name} and the {helper} pulled the sled.',
      climaxPhrase: 'the sled slid free',
      climax: 'At last, the sled slid free.',
      solutionPhrase: 'ride the sled',
      solution: 'Now {name} could ride the sled.',
      rewardMoment: 'The sled zoomed softly down the hill.',
      feelings: ['happy', 'proud', 'excited'],
    },
    {
      id: 'snow-mitten',
      wearables: ['warm coat', 'soft scarf', 'winter hat'],
      settings: ['ice path', 'snow fort'],
      helpers: ['penguin friend', 'ice ranger', 'snow helper'],
      storyObjects: ['snowball', 'sled'],
      goalPhrase: 'stay warm',
      problemObject: 'mitten',
      emotionalHook: 'The cold wind was blowing on the ice path.',
      careSubject: 'cold hands',
      carePlace: 'ice path',
      careReason: 'hands could stay warm',
      problem: 'The mitten was missing.',
      attemptPhrase: 'look for the mitten',
      attempt: '{name} and the {helper} looked for the mitten.',
      climaxPhrase: 'they found the mitten',
      climax: 'At last, they found the mitten in the snow.',
      solutionPhrase: 'stay warm',
      solution: 'Now {name} could stay warm.',
      rewardMoment: 'The warm mitten made the cold day feel better.',
      feelings: ['safe', 'happy', 'proud'],
    },
    {
      id: 'snow-snowman',
      wearables: ['winter hat', 'warm coat', 'snowflake badge'],
      settings: ['snowy field', 'winter garden'],
      helpers: ['snow buddy', 'penguin friend', 'winter helper'],
      storyObjects: ['coal', 'carrot', 'sticks'],
      goalPhrase: 'build a snowman',
      problemObject: 'snowman',
      emotionalHook: 'The snow was perfect for building.',
      careSubject: 'snowman',
      carePlace: 'snowy field',
      careReason: 'the snowman could come to life',
      problem: 'The snowman kept falling apart.',
      attemptPhrase: 'pack the snow tight',
      attempt: '{name} and the {helper} packed the snow very tight.',
      climaxPhrase: 'the snowman stood strong',
      climax: 'At last, the snowman stood strong and tall.',
      solutionPhrase: 'add the face',
      solution: 'Now {name} could add the happy face.',
      rewardMoment: 'The snowman smiled at everyone in the village.',
      feelings: ['proud', 'happy', 'creative'],
    },
  ],
  pirate: [
    {
      id: 'pirate-map',
      wearables: ['pirate hat', 'captain badge', 'sea boots'],
      settings: ['wooden ship', 'pirate cove'],
      helpers: ['pirate captain', 'ship friend', 'sailor'],
      storyObjects: ['treasure chest', 'ship rope'],
      goalPhrase: 'find the treasure',
      problemObject: 'map',
      emotionalHook: 'The treasure chest was waiting on the beach.',
      careSubject: 'treasure chest',
      carePlace: 'treasure beach',
      careReason: 'the treasure could be found',
      problem: 'The map was missing.',
      attemptPhrase: 'look for the map',
      attempt: '{name} and the {helper} looked for the map.',
      climaxPhrase: 'they found the map',
      climax: 'At last, they found the map by the ship.',
      solutionPhrase: 'find the treasure',
      solution: 'Now {name} could find the treasure.',
      rewardMoment: 'The treasure chest opened with a bright shine.',
      feelings: ['proud', 'happy', 'brave'],
    },
    {
      id: 'pirate-rope',
      wearables: ['sailor scarf', 'pirate hat', 'sea boots'],
      settings: ['quiet dock', 'wooden ship'],
      helpers: ['sailor', 'ship friend', 'pirate captain'],
      storyObjects: ['shell', 'treasure chest'],
      goalPhrase: 'raise the sail',
      problemObject: 'ship rope',
      emotionalHook: 'The ship was ready to sail.',
      careSubject: 'ship',
      carePlace: 'quiet dock',
      careReason: 'the ship could move',
      problem: 'The ship rope was stuck.',
      attemptPhrase: 'pull the ship rope',
      attempt: '{name} and the {helper} pulled the ship rope.',
      climaxPhrase: 'the rope came loose',
      climax: 'At last, the rope came loose.',
      solutionPhrase: 'raise the sail',
      solution: 'Now {name} could raise the sail.',
      rewardMoment: 'The sail lifted and the ship rocked gently.',
      feelings: ['brave', 'proud', 'happy'],
    },
  ],
  space: [
    {
      id: 'space-rocket',
      wearables: ['space helmet', 'astronaut helmet', 'space badge'],
      settings: ['rocket room', 'space station'],
      helpers: ['friendly robot', 'rocket captain', 'space helper'],
      storyObjects: ['tool kit', 'signal light'],
      goalPhrase: 'fix the rocket',
      problemObject: 'rocket',
      emotionalHook: 'The robot needed the rocket to fly home.',
      careSubject: 'robot',
      carePlace: 'rocket room',
      careReason: 'the robot could fly home',
      problem: 'The rocket was broken.',
      attemptPhrase: 'fix the rocket',
      attempt: '{name} and the {helper} fixed the rocket.',
      climaxPhrase: 'the rocket lights turned on',
      climax: 'At last, the rocket lights turned on.',
      solutionPhrase: 'fly the rocket',
      solution: 'Now {name} could fly the rocket.',
      rewardMoment: 'The robot beeped a happy thank you.',
      feelings: ['proud', 'brave', 'excited'],
    },
    {
      id: 'space-map',
      wearables: ['astronaut helmet', 'silver backpack', 'rocket gloves'],
      settings: ['star deck', 'moon base'],
      helpers: ['star buddy', 'friendly robot', 'space helper'],
      storyObjects: ['moon rock', 'rocket key'],
      goalPhrase: 'reach the moon base',
      problemObject: 'star map',
      emotionalHook: 'The moon base lights were blinking far away.',
      careSubject: 'moon base',
      carePlace: 'star deck',
      careReason: 'the lights could be fixed',
      problem: 'The star map was missing.',
      attemptPhrase: 'look for the star map',
      attempt: '{name} and the {helper} looked for the star map.',
      climaxPhrase: 'they found the star map',
      climax: 'At last, they found the star map near the rocket.',
      solutionPhrase: 'follow the star map',
      solution: 'Now {name} could follow the star map.',
      rewardMoment: 'The moon base lights glowed bright again.',
      feelings: ['happy', 'proud', 'safe'],
    },
  ],
  school: [
    {
      id: 'school-book',
      wearables: ['backpack', 'reader badge', 'class helper badge'],
      settings: ['classroom rug', 'library rug'],
      helpers: ['teacher', 'reading buddy', 'class helper'],
      storyObjects: ['bookmark', 'pencil'],
      goalPhrase: 'read the book',
      problemObject: 'book',
      emotionalHook: 'The class was waiting for story time.',
      careSubject: 'class',
      carePlace: 'classroom rug',
      careReason: 'story time could start',
      problem: 'The book was missing.',
      attemptPhrase: 'look for the book',
      attempt: '{name} and the {helper} looked for the book.',
      climaxPhrase: 'they found the book',
      climax: 'At last, they found the book on the rug.',
      solutionPhrase: 'read the book',
      solution: 'Now {name} could read the book.',
      rewardMoment: 'The class listened and smiled at the story.',
      feelings: ['proud', 'happy', 'glad'],
    },
    {
      id: 'school-project',
      wearables: ['art smock', 'backpack', 'class helper badge'],
      settings: ['art corner', 'science table'],
      helpers: ['class helper', 'teacher', 'science friend'],
      storyObjects: ['paintbrush', 'paper'],
      goalPhrase: 'finish the project',
      problemObject: 'pencil',
      emotionalHook: 'The project was almost ready to share.',
      careSubject: 'project',
      carePlace: 'science table',
      careReason: 'the class could see it',
      problem: 'The pencil broke.',
      attemptPhrase: 'fix the pencil',
      attempt: '{name} and the {helper} fixed the pencil.',
      climaxPhrase: 'the pencil worked again',
      climax: 'At last, the pencil worked again.',
      solutionPhrase: 'finish the project',
      solution: 'Now {name} could finish the project.',
      rewardMoment: 'The class clapped for the finished project.',
      feelings: ['proud', 'happy', 'excited'],
    },
    {
      id: 'school-performance',
      wearables: ['sparkly crown', 'backpack', 'shy badge'],
      settings: ['school stage', 'assembly hall'],
      helpers: ['teacher', 'brave friend', 'stage helper'],
      storyObjects: ['script', 'spotlight'],
      goalPhrase: 'do the class play',
      problemObject: 'actor',
      emotionalHook: 'The class was ready to put on a show.',
      careSubject: 'shy friend',
      carePlace: 'school stage',
      careReason: 'the friend could feel brave',
      problem: 'The shy friend was too nervous to perform.',
      attemptPhrase: 'give encouragement',
      attempt: '{name} and the {helper} gave lots of encouragement.',
      climaxPhrase: 'the friend felt brave',
      climax: 'At last, the friend felt brave and ready.',
      solutionPhrase: 'do the play together',
      solution: 'Now {name} could do the play with their friend.',
      rewardMoment: 'The audience clapped and cheered loudly.',
      feelings: ['brave', 'happy', 'proud'],
    },
  ],
  community: [
    {
      id: 'community-sign',
      wearables: ['helper badge', 'safety vest', 'crossing guard hat'],
      settings: ['busy street', 'town square'],
      helpers: ['neighbor', 'crossing guard', 'rescue helper'],
      storyObjects: ['safety cones', 'bell'],
      goalPhrase: 'start the helper parade',
      problemObject: 'safety cones',
      emotionalHook: 'Neighbors needed a safe way to cross.',
      careSubject: 'neighbors',
      carePlace: 'busy street',
      careReason: 'neighbors could cross safely',
      problem: 'The safety cones tipped into a wobbly tower.',
      attemptPhrase: 'stand the cones',
      attempt: '{name} and the {helper} stood the cones in a bright line.',
      climaxPhrase: 'the cones stood up again',
      climax: 'At last, the cones stood up again.',
      solutionPhrase: 'start the helper parade',
      solution: 'Now {name} could start the helper parade.',
      rewardMoment: 'The neighbors crossed with happy waves.',
      feelings: ['proud', 'safe', 'happy'],
    },
    {
      id: 'community-playground',
      wearables: ['helper badge', 'safety vest', 'park ranger hat'],
      settings: ['community park', 'playground'],
      helpers: ['park helper', 'neighbor', 'park ranger'],
      storyObjects: ['paint brush', 'sandbox'],
      goalPhrase: 'paint the playground',
      problemObject: 'playground',
      emotionalHook: 'The children wanted a colorful place to play.',
      careSubject: 'children',
      carePlace: 'community park',
      careReason: 'they could play in a bright, fun space',
      problem: 'The playground needed fresh paint.',
      attemptPhrase: 'paint it together',
      attempt: '{name} and the {helper} painted the playground.',
      climaxPhrase: 'the colors looked beautiful',
      climax: 'At last, the bright colors looked beautiful.',
      solutionPhrase: 'celebrate the new playground',
      solution: 'Now {name} could celebrate the new playground.',
      rewardMoment: 'The children ran and played and laughed.',
      feelings: ['happy', 'proud', 'excited'],
    },
  ],
}

const THEME_ALIASES = {
  animal: 'animal',
  airplane: 'community',
  alienplanet: 'space',
  arctic: 'snow',
  arcade: 'sports',
  art: 'school',
  airport: 'community',
  band: 'party',
  baseball: 'sports',
  basketball: 'sports',
  birthday: 'party',
  birdworld: 'animal',
  boat: 'pirate',
  bugworld: 'animal',
  cave: 'castle',
  candy: 'food',
  car: 'community',
  castlegarden: 'castle',
  circus: 'party',
  city: 'community',
  cloudcity: 'community',
  construction: 'community',
  cyberworld: 'space',
  dance: 'party',
  day: 'snow',
  desert: 'desert',
  dinosaur: 'animal',
  dream: 'party',
  farm: 'animal',
  fairy: 'castle',
  firestation: 'community',
  food: 'food',
  future: 'space',
  explorer: 'community',
  garden: 'community',
  halloween: 'party',
  hospital: 'community',
  icecream: 'food',
  icekingdom: 'snow',
  iceworld: 'snow',
  ice: 'snow',
  island: 'pirate',
  jungle: 'animal',
  knight: 'castle',
  lab: 'school',
  lavaland: 'desert',
  library: 'school',
  night: 'castle',
  party: 'party',
  park: 'community',
  petworld: 'animal',
  pizza: 'food',
  police: 'community',
  rainbow: 'party',
  rain: 'snow',
  rescuemission: 'community',
  helpermission: 'community',
  magic: 'castle',
  magicforest: 'castle',
  magicschool: 'castle',
  museum: 'school',
  music: 'party',
  ocean: 'pirate',
  park: 'community',
  pirate: 'pirate',
  robot: 'space',
  robotfactory: 'space',
  school: 'school',
  shadow: 'castle',
  sky: 'snow',
  snow: 'snow',
  soccer: 'sports',
  space: 'space',
  spacebattle: 'space',
  spaceschool: 'space',
  sports: 'sports',
  superhero: 'community',
  timetravel: 'space',
  toy: 'party',
  toystore: 'party',
  train: 'community',
  trainstation: 'community',
  transport: 'community',
  travel: 'community',
  treasurehunt: 'pirate',
  underseacastle: 'pirate',
  underwatercity: 'pirate',
  villain: 'castle',
  videogame: 'sports',
  volcano: 'desert',
  weather: 'snow',
  wizardtower: 'castle',
  zoo: 'animal',
}

THREAD_PACKS.animal = THREAD_PACKS.animal || [
  {
    id: 'animal-puppy',
    wearables: ['zookeeper hat', 'helper badge', 'care vest'],
    settings: ['puppy park', 'animal yard'],
    helpers: ['zookeeper', 'animal doctor', 'puppy friend'],
    storyObjects: ['food bowl', 'soft mat'],
    goalPhrase: 'feed the puppy',
    problemObject: 'food bowl',
    emotionalHook: 'A hungry puppy was waiting by the bowl.',
    careSubject: 'puppy',
    carePlace: 'puppy park',
    careReason: 'the puppy could eat',
    problem: 'The bowl was empty.',
    attemptPhrase: 'fill the bowl',
    climaxPhrase: 'the bowl was full',
    solutionPhrase: 'feed the puppy',
    rewardMoment: 'The puppy ate and wagged.',
    feelings: ['happy', 'proud', 'kind'],
  },
  {
    id: 'animal-nest',
    wearables: ['zookeeper hat', 'soft scarf', 'helper badge'],
    settings: ['bird tree', 'zoo path'],
    helpers: ['bird helper', 'zookeeper', 'animal doctor'],
    storyObjects: ['nest', 'bird branch'],
    goalPhrase: 'find the nest',
    problemObject: 'nest',
    emotionalHook: 'A small bird needed a safe nest.',
    careSubject: 'bird',
    carePlace: 'bird tree',
    careReason: 'the bird could rest',
    problem: 'The nest was missing.',
    attemptPhrase: 'look for the nest',
    climaxPhrase: 'they found the nest',
    solutionPhrase: 'help the bird rest',
    rewardMoment: 'The bird sang softly.',
    feelings: ['safe', 'happy', 'proud'],
  },
]

THREAD_PACKS.desert = THREAD_PACKS.desert || [
  {
    id: 'desert-water',
    wearables: ['sun hat', 'trail scarf', 'water pack'],
    settings: ['sand dune', 'quiet oasis'],
    helpers: ['oasis helper', 'camel friend', 'cactus scout'],
    storyObjects: ['water jug', 'cactus shade'],
    goalPhrase: 'find water',
    problemObject: 'water',
    emotionalHook: 'A thirsty camel was waiting near the dune.',
    careSubject: 'camel',
    carePlace: 'sand dune',
    careReason: 'the camel could drink',
    problem: 'The water was missing.',
    attemptPhrase: 'look for water',
    climaxPhrase: 'they found cool water',
    solutionPhrase: 'bring water to the camel',
    rewardMoment: 'The camel drank and rested.',
    feelings: ['happy', 'kind', 'proud'],
  },
  {
    id: 'desert-cart',
    wearables: ['sun hat', 'desert badge', 'trail scarf'],
    settings: ['desert camp', 'cactus trail'],
    helpers: ['camel friend', 'oasis helper', 'cactus scout'],
    storyObjects: ['cart', 'camp mat'],
    goalPhrase: 'fix the cart',
    problemObject: 'cart',
    emotionalHook: 'A friend needed the cart at camp.',
    careSubject: 'friend',
    carePlace: 'desert camp',
    careReason: 'the camp could get supplies',
    problem: 'The cart was stuck.',
    attemptPhrase: 'pull the cart',
    climaxPhrase: 'the cart rolled free',
    solutionPhrase: 'bring supplies to camp',
    rewardMoment: 'The friend smiled in the shade.',
    feelings: ['brave', 'happy', 'proud'],
  },
]

if (THREAD_PACKS.community.length < 4) {
  THREAD_PACKS.community.push(
    {
      id: 'community-garden',
      wearables: ['helper badge', 'bright safety vest', 'guard hat'],
      settings: ['town square', 'park path'],
      helpers: ['neighbor', 'rescue helper', 'crossing guard'],
      storyObjects: ['water can', 'garden sign'],
      goalPhrase: 'water the garden',
      problemObject: 'water can',
      emotionalHook: 'The community garden was dry.',
      careSubject: 'garden',
      carePlace: 'town square',
      careReason: 'the flowers could grow',
      problem: 'The water can was missing.',
      attemptPhrase: 'look for the water can',
      climaxPhrase: 'they found the water can',
      solutionPhrase: 'water the garden',
      rewardMoment: 'The flowers stood tall.',
      feelings: ['proud', 'happy', 'helpful'],
    },
    {
      id: 'community-library',
      wearables: ['helper badge', 'doctor badge', 'safety vest'],
      settings: ['town square', 'helper station'],
      helpers: ['neighbor', 'doctor', 'rescue helper'],
      storyObjects: ['library book', 'little bell'],
      goalPhrase: 'return the book',
      problemObject: 'book',
      emotionalHook: 'A neighbor was waiting for story time.',
      careSubject: 'neighbor',
      carePlace: 'town square',
      careReason: 'story time could start',
      problem: 'The book was missing.',
      attemptPhrase: 'look for the book',
      climaxPhrase: 'they found the book',
      solutionPhrase: 'return the book',
      rewardMoment: 'The neighbor read and smiled.',
      feelings: ['happy', 'proud', 'kind'],
    },
    {
      id: 'community-bench',
      wearables: ['bright safety vest', 'helper badge', 'guard hat'],
      settings: ['park path', 'town bench'],
      helpers: ['rescue helper', 'neighbor', 'crossing guard'],
      storyObjects: ['toolbox', 'town bench'],
      goalPhrase: 'fix the bench',
      problemObject: 'bench',
      emotionalHook: 'Neighbors needed a safe place to sit.',
      careSubject: 'neighbors',
      carePlace: 'town bench',
      careReason: 'neighbors could rest',
      problem: 'The bench was broken.',
      attemptPhrase: 'fix the bench',
      climaxPhrase: 'the bench was safe',
      solutionPhrase: 'help neighbors rest',
      rewardMoment: 'The neighbors sat and waved.',
      feelings: ['safe', 'happy', 'proud'],
    },
  )
}

const THEME_FLAVOR = {
  forest: {
    wearables: ['leaf crown', 'muddy explorer hat', 'rainbow trail badge'],
    settings: ['mossy log', 'flower patch', 'wiggly vine path'],
    storyObjects: ['giant leaf', 'tiny acorn basket', 'wobbly walking stick'],
  },
  castle: {
    wearables: ['sparkly crown', 'tiny royal cape', 'shiny guard hat'],
    settings: ['castle steps', 'royal garden', 'tower rug'],
    storyObjects: ['jingly bell', 'small shield', 'golden cup'],
  },
  party: {
    wearables: ['funny bow', 'sparkly party hat', 'rainbow birthday badge'],
    settings: ['balloon corner', 'cake table', 'music rug'],
    storyObjects: ['silly balloon', 'tiny cupcake', 'party horn'],
  },
  sports: {
    wearables: ['lucky jersey', 'bouncy team cap', 'shiny running shoes'],
    settings: ['goal line', 'cheering bench', 'warm-up spot'],
    storyObjects: ['tiny trophy', 'team flag', 'silly whistle'],
  },
  food: {
    wearables: ['sprinkle apron', 'tiny chef hat', 'cookie badge'],
    settings: ['mixing counter', 'cookie tray', 'snack corner'],
    storyObjects: ['wobbly spoon', 'tiny cupcake', 'apple hat'],
  },
  snow: {
    wearables: ['fluffy scarf', 'pom-pom hat', 'blue snow boots'],
    settings: ['snowy log', 'snowflake spot', 'sled path'],
    storyObjects: ['snowball stack', 'fuzzy mitten', 'tiny snow shovel'],
  },
  pirate: {
    wearables: ['striped sailor scarf', 'tiny pirate hat', 'shiny captain badge'],
    settings: ['shell pile', 'wooden plank', 'flag corner'],
    storyObjects: ['jingle shell', 'tiny treasure cup', 'jingly ship bell'],
  },
  space: {
    wearables: ['bubble helmet', 'silver space badge', 'rocket gloves'],
    settings: ['button wall', 'moon rug', 'star window'],
    storyObjects: ['blinking button', 'moon pebble', 'tiny star sticker'],
  },
  school: {
    wearables: ['reader badge', 'paint smock', 'pencil crown'],
    settings: ['story rug', 'marker table', 'book basket'],
    storyObjects: ['silly bookmark', 'tiny pencil', 'rainbow paper'],
  },
  community: {
    wearables: ['helper badge', 'bright safety vest', 'crossing guard hat'],
    settings: ['corner sign', 'town bench', 'helper station'],
    storyObjects: ['little bell', 'orange cone', 'tool sticker'],
  },
  animal: {
    wearables: ['zookeeper hat', 'helper badge', 'care vest', 'soft work gloves'],
    settings: ['food bowl corner', 'soft play mat', 'cozy puppy bed', 'bird perch area'],
    storyObjects: ['little food scoop', 'soft brush', 'tiny name tag', 'animal blanket'],
  },
  desert: {
    wearables: ['wide sun hat', 'cool trail scarf', 'water pack', 'desert explorer badge'],
    settings: ['shady cactus spot', 'cool oasis edge', 'desert camp mat', 'sand dune top'],
    storyObjects: ['little water jug', 'desert trail map', 'cactus fan', 'camp lantern'],
  },
}

const ROLE_META = {
  wearable: { label: 'Thing to wear', partOfSpeech: 'noun' },
  setting: { label: 'Place', partOfSpeech: 'place' },
  storyObject: { label: 'Story thing', partOfSpeech: 'noun' },
  hookSubject: { label: 'Who needs care', partOfSpeech: 'helper' },
  carePlace: { label: 'Place', partOfSpeech: 'place' },
  goalPhrase: { label: 'Goal action', partOfSpeech: 'verb' },
  careReason: { label: 'Why it matters', partOfSpeech: 'verb' },
  problemPhrase: { label: 'Problem', partOfSpeech: 'verb' },
  problemObject: { label: 'Problem thing', partOfSpeech: 'noun' },
  helper: { label: 'Helper', partOfSpeech: 'helper' },
  attemptPhrase: { label: 'Action', partOfSpeech: 'verb' },
  climaxPhrase: { label: 'Big moment', partOfSpeech: 'verb' },
  solutionPhrase: { label: 'Solution', partOfSpeech: 'verb' },
  rewardMoment: { label: 'Happy result', partOfSpeech: 'verb' },
  feeling: { label: 'Feeling', partOfSpeech: 'feeling' },
}

const QUESTION_TERMS = {
  place: ['place', 'where', 'starts', 'celebrate'],
  wearable: ['wear', 'thing', 'noun'],
  setting: ['place', 'where'],
  storyObject: ['thing', 'object', 'noun'],
  hookSubject: ['who', 'helper', 'care'],
  carePlace: ['place', 'where'],
  goalPhrase: ['goal', 'action', 'verb'],
  careReason: ['why', 'matters'],
  problemPhrase: ['problem'],
  problemObject: ['problem', 'thing', 'object'],
  helper: ['helper', 'who'],
  caredAbout: ['who', 'person', 'animal'],
  characterAdjective: ['character', 'describing', 'word'],
  wearableAdjective: ['wearable', 'describing', 'word', 'wear'],
  objectAdjective: ['object', 'describing', 'word'],
  needObject: ['needed', 'need', 'what', 'thing'],
  goalVerb: ['action', 'verb'],
  goalObject: ['goal', 'object'],
  problemWord: ['problem', 'word'],
  actionVerb: ['action', 'verb'],
  actionObject: ['object', 'help'],
  resultObject: ['ready', 'object', 'changed', 'what'],
  resultWord: ['result', 'word', 'how', 'changed', 'looks', 'like'],
  placeObject: ['where', 'place'],
  rewardVerb: ['action', 'verb', 'does', 'did'],
  attemptPhrase: ['action', 'verb'],
  climaxPhrase: ['big moment', 'moment', 'action'],
  solutionPhrase: ['solution', 'action'],
  rewardMoment: ['happy result', 'result'],
  feeling: ['feeling', 'feels', 'felt', 'how'],
}

const CORE_LIBRARY = {
  forest: {
    background: 'forest',
    places: ['forest clearing', 'mossy log', 'quiet creek', 'flower patch'],
    placeObjects: ['big leaf', 'mossy log', 'tree stump', 'flower pot'],
    wearables: ['backpack', 'explorer hat', 'trail badge', 'leaf crown'],
    wearableAdjectives: ['green', 'small', 'muddy', 'bright', 'tiny', 'leafy'],
    characterAdjectives: ['kind', 'hungry', 'sleepy', 'brave', 'happy', 'gentle'],
    objectAdjectives: ['lost', 'small', 'shiny', 'soft', 'round', 'safe'],
    adjectives: ['green', 'small', 'hungry', 'kind', 'happy', 'brave'],
    helpers: ['wise owl', 'forest ranger', 'gentle deer', 'park helper'],
    cores: [
      ['feedDeer', '🦌 🍎 ❤️', 'deer', 'food', 'feed', 'food', 'missing', 'owl', 'found', 'found', 'ate', 'happy'],
      ['helpBunny', '🐰 🥕 🤝', 'bunny', 'carrot', 'help', 'carrot', 'gone', 'owl', 'found', 'found', 'hopped', 'happy'],
      ['fixNest', '🪺 🐦 🛠️', 'bird', 'nest', 'fix', 'nest', 'broken', 'owl', 'fixed', 'safe', 'rested', 'kind'],
      ['findAcorn', '🌰 🔎 🐿️', 'squirrel', 'acorn', 'find', 'acorn', 'lost', 'ranger', 'found', 'found', 'nibbled', 'happy'],
      ['helpTurtle', '🐢 🍃 🤝', 'turtle', 'path', 'help', 'path', 'blocked', 'guide', 'cleared', 'open', 'walked', 'proud'],
      ['plantSeed', '🌱 🪴 😊', 'seed', 'soil', 'plant', 'soil', 'dry', 'ranger', 'watered', 'wet', 'grew', 'proud'],
    ],
  },
  party: {
    background: 'party',
    places: ['party room', 'birthday table', 'dance floor', 'balloon corner'],
    placeObjects: ['cake table', 'balloon chair', 'gift box', 'music rug'],
    wearables: ['party hat', 'birthday badge', 'funny bow', 'sparkly crown'],
    wearableAdjectives: ['shiny', 'colorful', 'sparkly', 'tiny', 'bright', 'striped'],
    characterAdjectives: ['silly', 'happy', 'kind', 'excited', 'brave', 'sleepy'],
    objectAdjectives: ['lost', 'small', 'shiny', 'round', 'soft', 'colorful'],
    adjectives: ['shiny', 'silly', 'happy', 'colorful', 'kind', 'tiny'],
    helpers: ['party helper', 'birthday friend', 'music helper', 'cake helper'],
    cores: [
      ['shareCake', '🎂 🍽️ 😊', 'friend', 'cake', 'share', 'cake', 'spilled', 'helper', 'cleaned', 'clean', 'laughed', 'happy'],
      ['findBalloon', '🎈 🔎 😄', 'friend', 'balloon', 'find', 'balloon', 'gone', 'helper', 'found', 'found', 'laughed', 'excited'],
      ['giveGift', '🎁 👧 ❤️', 'friend', 'gift', 'give', 'gift', 'missing', 'helper', 'found', 'found', 'clapped', 'happy'],
      ['playMusic', '🎵 💃 🎉', 'friend', 'music', 'play', 'speaker', 'quiet', 'music helper', 'fixed', 'loud', 'danced', 'excited'],
      ['helpDance', '💃 🤝 😊', 'friend', 'dance', 'help', 'shoe', 'stuck', 'helper', 'fixed', 'ready', 'danced', 'proud'],
      ['cleanJuice', '🧃 🧽 🙂', 'friend', 'juice', 'clean', 'juice', 'spilled', 'helper', 'cleaned', 'clean', 'smiled', 'proud'],
    ],
  },
  sports: {
    background: 'sports',
    places: ['soccer field', 'team bench', 'gym floor', 'goal line'],
    placeObjects: ['team bench', 'goal net', 'score table', 'field cone'],
    wearables: ['jersey', 'team cap', 'running shoes', 'coach badge'],
    wearableAdjectives: ['lucky', 'fast', 'bright', 'small', 'striped', 'bouncy'],
    characterAdjectives: ['kind', 'tired', 'brave', 'happy', 'fast', 'proud'],
    objectAdjectives: ['lost', 'round', 'shiny', 'heavy', 'small', 'safe'],
    adjectives: ['lucky', 'fast', 'kind', 'tired', 'brave', 'bouncy'],
    helpers: ['kind coach', 'teammate', 'team captain', 'goal helper'],
    cores: [
      ['findBall', '⚽ 🔎 🏃', 'teammate', 'ball', 'find', 'ball', 'missing', 'coach', 'found', 'found', 'played', 'happy'],
      ['helpTeammate', '🤝 🏃 😊', 'teammate', 'help', 'help', 'shoe', 'loose', 'coach', 'fixed', 'ready', 'played', 'proud'],
      ['scoreGoal', '🥅 ⚽ 🎉', 'team', 'goal', 'score', 'goal', 'blocked', 'coach', 'cleared', 'open', 'cheered', 'proud'],
      ['fixWhistle', '📣 🛠️ 🏁', 'team', 'whistle', 'fix', 'whistle', 'broken', 'coach', 'fixed', 'ready', 'started', 'happy'],
      ['startGame', '🏁 ⚽ 🙂', 'team', 'game', 'start', 'scorecard', 'lost', 'captain', 'found', 'found', 'played', 'excited'],
      ['cheerTeam', '📣 🏃 🎉', 'team', 'cheer', 'cheer', 'flag', 'missing', 'teammate', 'found', 'found', 'cheered', 'happy'],
    ],
  },
  castle: {
    background: 'castle',
    places: ['castle courtyard', 'stone tower', 'garden gate', 'royal hall'],
    placeObjects: ['tower steps', 'garden gate', 'stone bench', 'royal rug'],
    wearables: ['knight helmet', 'cape', 'badge', 'guard hat'],
    wearableAdjectives: ['shiny', 'small', 'golden', 'bright', 'royal', 'tiny'],
    characterAdjectives: ['kind', 'brave', 'friendly', 'happy', 'gentle', 'tiny'],
    objectAdjectives: ['lost', 'shiny', 'heavy', 'golden', 'small', 'safe'],
    adjectives: ['brave', 'shiny', 'kind', 'royal', 'small', 'golden'],
    helpers: ['castle guard', 'kind knight', 'royal helper', 'friendly dragon'],
    cores: [
      ['helpDragon', '🐉 🏰 🤝', 'dragon', 'water bowl', 'fill', 'water bowl', 'empty', 'guard', 'filled', 'full', 'smiled', 'proud'],
      ['steadyCrown', '👑 🔎 🙂', 'friend', 'crown', 'wear', 'crown', 'wobbly', 'knight', 'steadied', 'steady', 'clapped', 'happy'],
      ['openGate', '🚪 🗝️ 🌸', 'friend', 'gate', 'open', 'gate', 'stuck', 'guard', 'fixed', 'open', 'entered', 'brave'],
      ['helpFriend', '🗼 👧 🚪', 'friend', 'tower door', 'help', 'tower door', 'stuck', 'knight', 'opened', 'open', 'smiled', 'proud'],
      ['fixFlag', '🚩 🛠️ 🏰', 'friend', 'flag', 'fix', 'flag', 'fallen', 'helper', 'fixed', 'high', 'waved', 'proud'],
      ['shareFeast', '🍽️ 👑 😊', 'friend', 'feast plate', 'share', 'feast plate', 'empty', 'helper', 'filled', 'full', 'ate', 'happy'],
    ],
  },
  food: {
    background: 'food',
    places: ['busy kitchen', 'snack table', 'bakery counter', 'mixing counter'],
    placeObjects: ['mixing bowl', 'cookie tray', 'snack plate', 'kitchen towel'],
    wearables: ['chef apron', 'chef hat', 'baker badge', 'helper scarf'],
    wearableAdjectives: ['clean', 'tiny', 'bright', 'striped', 'warm', 'small'],
    characterAdjectives: ['kind', 'hungry', 'happy', 'sleepy', 'excited', 'gentle'],
    objectAdjectives: ['yummy', 'sweet', 'warm', 'sticky', 'round', 'small'],
    adjectives: ['yummy', 'sweet', 'warm', 'tiny', 'kind', 'sticky'],
    helpers: ['little chef', 'kitchen helper', 'baker', 'taste tester'],
    cores: [
      ['makeSnack', '🍎 🥣 😋', 'friend', 'snack', 'make', 'bowl', 'spilled', 'chef', 'cleaned', 'clean', 'ate', 'happy'],
      ['findSpoon', '🥄 🔎 🥣', 'friend', 'spoon', 'find', 'spoon', 'missing', 'helper', 'found', 'found', 'mixed', 'proud'],
      ['mixBatter', '🥣 🍰 👩‍🍳', 'baker', 'batter', 'mix', 'bowl', 'stuck', 'baker', 'stirred', 'smooth', 'baked', 'excited'],
      ['shareCookie', '🍪 🤝 😊', 'friend', 'cookie', 'share', 'cookie', 'broken', 'helper', 'fixed', 'ready', 'smiled', 'happy'],
      ['cleanSpill', '🧃 🧽 🙂', 'friend', 'table', 'clean', 'juice', 'spilled', 'helper', 'cleaned', 'clean', 'smiled', 'proud'],
      ['helpFriend', '🥪 👧 ❤️', 'friend', 'sandwich', 'help', 'bread', 'missing', 'chef', 'found', 'found', 'ate', 'kind'],
    ],
  },
  space: {
    background: 'space',
    places: ['rocket room', 'space station', 'moon base', 'star deck'],
    placeObjects: ['control panel', 'moon rock', 'star window', 'rocket seat'],
    wearables: ['space helmet', 'astronaut badge', 'silver backpack', 'rocket gloves'],
    wearableAdjectives: ['shiny', 'silver', 'bright', 'tiny', 'round', 'glowing'],
    characterAdjectives: ['kind', 'brave', 'happy', 'sleepy', 'friendly', 'excited'],
    objectAdjectives: ['glowing', 'round', 'bumpy', 'bright', 'small', 'safe'],
    adjectives: ['shiny', 'glowing', 'brave', 'round', 'tiny', 'bright'],
    helpers: ['friendly robot', 'rocket captain', 'space helper', 'star buddy'],
    cores: [
      ['fixRocket', '🚀 🤖 🛠️', 'robot', 'rocket', 'fix', 'rocket', 'broken', 'robot', 'fixed', 'ready', 'beeped', 'proud'],
      ['helpRobot', '🤖 🔋 ❤️', 'robot', 'battery', 'help', 'battery', 'missing', 'captain', 'found', 'found', 'rolled', 'happy'],
      ['findStar', '⭐ 🔎 🌙', 'robot', 'star', 'find', 'star', 'lost', 'buddy', 'found', 'bright', 'glowed', 'excited'],
      ['turnLight', '💡 🚀 😊', 'robot', 'light', 'turn on', 'light', 'dark', 'helper', 'fixed', 'bright', 'blinked', 'proud'],
      ['reachMoon', '🌙 🚀 🧭', 'friend', 'moon', 'reach', 'map', 'missing', 'captain', 'found', 'found', 'landed', 'brave'],
      ['findHelmet', '🪖 🔎 👩‍🚀', 'astronaut', 'helmet', 'find', 'helmet', 'missing', 'robot', 'found', 'safe', 'smiled', 'happy'],
    ],
  },
  school: {
    background: 'school',
    places: ['classroom rug', 'library rug', 'art corner', 'science table'],
    placeObjects: ['book basket', 'marker table', 'reading rug', 'art shelf'],
    wearables: ['backpack', 'reader badge', 'art smock', 'class badge'],
    wearableAdjectives: ['bright', 'new', 'colorful', 'small', 'clean', 'striped'],
    characterAdjectives: ['kind', 'quiet', 'happy', 'brave', 'excited', 'proud'],
    objectAdjectives: ['lost', 'small', 'colorful', 'new', 'neat', 'safe'],
    adjectives: ['bright', 'quiet', 'kind', 'new', 'colorful', 'small'],
    helpers: ['teacher', 'reading buddy', 'class helper', 'science friend'],
    cores: [
      ['findBook', '📚 🔎 😊', 'class', 'book', 'find', 'book', 'missing', 'teacher', 'found', 'found', 'listened', 'happy'],
      ['helpClass', '🏫 🤝 🙂', 'class', 'help', 'help', 'paper', 'messy', 'helper', 'cleaned', 'neat', 'clapped', 'proud'],
      ['readStory', '📖 👂 😊', 'class', 'story', 'read', 'book', 'closed', 'buddy', 'opened', 'open', 'listened', 'happy'],
      ['fixPencil', '✏️ 🛠️ ✅', 'friend', 'pencil', 'fix', 'pencil', 'broken', 'teacher', 'fixed', 'ready', 'wrote', 'proud'],
      ['sharePaper', '📄 🤝 🙂', 'friend', 'paper', 'share', 'paper', 'missing', 'helper', 'found', 'found', 'drew', 'happy'],
      ['finishProject', '🎨 ✅ 👏', 'class', 'project', 'finish', 'paint', 'spilled', 'teacher', 'cleaned', 'clean', 'clapped', 'excited'],
    ],
  },
  snow: {
    background: 'snow',
    places: ['snowy hill', 'ice path', 'winter village', 'snow fort'],
    placeObjects: ['snow pile', 'ice bench', 'sled path', 'snowy log'],
    wearables: ['warm coat', 'winter hat', 'soft scarf', 'snow boots'],
    wearableAdjectives: ['warm', 'blue', 'fluffy', 'tiny', 'bright', 'soft'],
    characterAdjectives: ['kind', 'cold', 'happy', 'brave', 'sleepy', 'gentle'],
    objectAdjectives: ['lost', 'cold', 'soft', 'round', 'warm', 'safe'],
    adjectives: ['cold', 'fluffy', 'warm', 'blue', 'tiny', 'brave'],
    helpers: ['snow helper', 'penguin friend', 'sled buddy', 'ice ranger'],
    cores: [
      ['findMitten', '🧤 🔎 ❄️', 'friend', 'mitten', 'find', 'mitten', 'missing', 'penguin', 'found', 'found', 'waved', 'happy'],
      ['helpPenguin', '🐧 🧣 ❤️', 'penguin', 'scarf', 'help', 'scarf', 'gone', 'helper', 'found', 'warm', 'slid', 'proud'],
      ['pullSled', '🛷 💪 😊', 'friend', 'sled', 'pull', 'sled', 'stuck', 'buddy', 'pulled', 'free', 'rode', 'excited'],
      ['buildFort', '☃️ 🧱 🎉', 'friend', 'fort', 'build', 'snow', 'loose', 'helper', 'packed', 'strong', 'played', 'proud'],
      ['clearSnow', '❄️ 🧹 🏠', 'friend', 'path', 'clear', 'path', 'blocked', 'ranger', 'cleared', 'open', 'walked', 'happy'],
      ['shareScarf', '🧣 🤝 🙂', 'friend', 'scarf', 'share', 'scarf', 'lost', 'helper', 'found', 'warm', 'smiled', 'kind'],
    ],
  },
  pirate: {
    background: 'pirate',
    places: ['wooden ship', 'pirate cove', 'treasure beach', 'quiet dock'],
    placeObjects: ['treasure chest', 'wooden plank', 'shell pile', 'ship deck'],
    wearables: ['pirate hat', 'captain badge', 'sailor scarf', 'sea boots'],
    wearableAdjectives: ['striped', 'shiny', 'golden', 'tiny', 'salty', 'bright'],
    characterAdjectives: ['brave', 'kind', 'happy', 'friendly', 'silly', 'proud'],
    objectAdjectives: ['wet', 'shiny', 'golden', 'heavy', 'small', 'safe'],
    adjectives: ['shiny', 'salty', 'brave', 'golden', 'tiny', 'striped'],
    helpers: ['pirate captain', 'ship friend', 'sailor', 'parrot pal'],
    cores: [
      ['readTreasure', '💰 🗺️ 😊', 'captain', 'treasure map', 'read', 'map', 'wet', 'sailor', 'dried', 'clear', 'cheered', 'proud'],
      ['helpCaptain', '🏴‍☠️ 🤝 ⚓', 'captain', 'rope', 'help', 'rope', 'stuck', 'sailor', 'pulled', 'free', 'sailed', 'happy'],
      ['fixRope', '🪢 🛠️ ⛵', 'ship', 'rope', 'fix', 'rope', 'broken', 'captain', 'fixed', 'strong', 'sailed', 'brave'],
      ['readMap', '🗺️ 🔍 💰', 'captain', 'map', 'read', 'map', 'wet', 'parrot', 'dried', 'clear', 'pointed', 'proud'],
      ['openChest', '📦 🗝️ ✨', 'captain', 'chest', 'open', 'chest lid', 'stuck', 'sailor', 'pulled', 'open', 'opened', 'excited'],
      ['saveParrot', '🦜 🤝 🌊', 'parrot', 'perch', 'save', 'perch', 'broken', 'captain', 'fixed', 'safe', 'sang', 'happy'],
    ],
  },
  animal: {
    background: 'animal',
    places: ['animal yard', 'puppy park', 'bird tree', 'zoo path'],
    placeObjects: ['food bowl', 'soft mat', 'bird branch', 'puppy bed'],
    wearables: ['zookeeper hat', 'helper badge', 'soft scarf', 'care vest'],
    wearableAdjectives: ['clean', 'small', 'bright', 'soft', 'tiny', 'blue'],
    characterAdjectives: ['soft', 'gentle', 'sleepy', 'happy', 'tiny', 'kind'],
    objectAdjectives: ['lost', 'small', 'soft', 'round', 'clean', 'safe'],
    adjectives: ['soft', 'gentle', 'sleepy', 'happy', 'tiny', 'kind'],
    helpers: ['zookeeper', 'animal doctor', 'puppy friend', 'bird helper'],
    cores: [
      ['feedPuppy', '🐶 🥣 😊', 'puppy', 'food', 'feed', 'bowl', 'empty', 'zookeeper', 'filled', 'full', 'wagged', 'happy'],
      ['findNest', '🐦 🪺 🔎', 'bird', 'nest', 'find', 'nest', 'missing', 'bird helper', 'found', 'safe', 'sang', 'proud'],
      ['brushDog', '🐕 🪮 🙂', 'dog', 'brush', 'brush', 'brush', 'lost', 'doctor', 'found', 'found', 'wagged', 'happy'],
      ['helpKitten', '🐱 🤝 🧶', 'kitten', 'toy', 'help', 'toy', 'stuck', 'friend', 'pulled', 'free', 'played', 'kind'],
      ['cleanBowl', '🥣 🧽 🐶', 'puppy', 'bowl', 'clean', 'bowl', 'messy', 'zookeeper', 'cleaned', 'clean', 'ate', 'proud'],
      ['saveBird', '🐦 🌳 ❤️', 'bird', 'wing', 'save', 'wing', 'hurt', 'doctor', 'fixed', 'safe', 'flew', 'happy'],
    ],
  },
  community: {
    background: 'community',
    places: ['busy street', 'town square', 'rescue station', 'park path'],
    placeObjects: ['corner sign', 'town bench', 'orange cone', 'toolbox'],
    wearables: ['helper badge', 'safety vest', 'doctor badge', 'guard hat'],
    wearableAdjectives: ['bright', 'safe', 'new', 'small', 'clean', 'helpful'],
    characterAdjectives: ['kind', 'helpful', 'happy', 'safe', 'brave', 'gentle'],
    objectAdjectives: ['fallen', 'heavy', 'lost', 'quiet', 'bright', 'safe'],
    adjectives: ['safe', 'bright', 'kind', 'helpful', 'new', 'big'],
    helpers: ['neighbor', 'crossing guard', 'rescue helper', 'doctor'],
    cores: [
      ['fixSign', '🚧 🛠️ 🙂', 'neighbor', 'sign', 'fix', 'sign', 'fallen', 'guard', 'fixed', 'standing', 'crossed', 'proud'],
      ['helpNeighbor', '🏘️ 🤝 😊', 'neighbor', 'box', 'help', 'box', 'heavy', 'helper', 'carried', 'safe', 'smiled', 'happy'],
      ['findBadge', '🏅 🔎 🚒', 'helper', 'badge', 'find', 'badge', 'missing', 'neighbor', 'found', 'found', 'waved', 'proud'],
      ['carryTools', '🧰 💪 🛠️', 'neighbor', 'toolbox', 'carry', 'toolbox', 'lost', 'helper', 'found', 'found', 'fixed', 'happy'],
      ['makeStreetSafe', '🚦 🛡️ 😊', 'neighbor', 'street', 'make', 'cone', 'missing', 'guard', 'placed', 'safe', 'crossed', 'proud'],
      ['shareBell', '🔔 🤝 🙂', 'neighbor', 'bell', 'share', 'bell', 'quiet', 'helper', 'rang', 'loud', 'smiled', 'happy'],
    ],
  },
  desert: {
    background: 'desert',
    places: ['sand dune', 'quiet oasis', 'cactus trail', 'desert camp'],
    placeObjects: ['cactus shade', 'sand hill', 'water jug', 'camp mat'],
    wearables: ['sun hat', 'trail scarf', 'water pack', 'desert badge'],
    wearableAdjectives: ['bright', 'small', 'golden', 'cool', 'striped', 'dry'],
    characterAdjectives: ['kind', 'hot', 'brave', 'tired', 'happy', 'gentle'],
    objectAdjectives: ['empty', 'cool', 'full', 'lost', 'small', 'safe'],
    adjectives: ['hot', 'brave', 'dry', 'kind', 'golden', 'small'],
    helpers: ['oasis helper', 'camel friend', 'cactus scout', 'sand artist'],
    cores: [
      ['findWater', '🏜️ 💧 🐪', 'camel', 'water', 'find', 'water', 'missing', 'guide', 'found', 'cool', 'drank', 'happy'],
      ['helpCamel', '🐪 🤝 ☀️', 'camel', 'shade', 'help', 'shade', 'gone', 'guide', 'found', 'safe', 'rested', 'kind'],
      ['followTrail', '🌵 🧭 👣', 'friend', 'trail', 'follow', 'trail', 'lost', 'scout', 'found', 'clear', 'walked', 'proud'],
      ['bringWater', '💧 ⛺ 😊', 'friend', 'water', 'bring', 'jug', 'empty', 'helper', 'filled', 'full', 'smiled', 'happy'],
      ['fixCart', '🛞 🛠️ 🏜️', 'friend', 'cart', 'fix', 'cart', 'stuck', 'camel', 'pulled', 'free', 'rolled', 'brave'],
      ['findShade', '☀️ 🌵 🙂', 'friend', 'shade', 'find', 'shade', 'far', 'guide', 'found', 'cool', 'rested', 'happy'],
    ],
  },
}

THREAD_PACKS.holiday = THREAD_PACKS.holiday || [
  {
    id: 'easter-carrot',
    wearables: ['bunny badge', 'spring hat', 'basket badge'],
    settings: ['spring garden', 'egg hunt field', 'bunny trail'],
    helpers: ['Easter bunny', 'egg hunt helper', 'basket helper'],
    storyObjects: ['carrot', 'basket', 'egg', 'flower pot'],
    goalPhrase: 'find the carrot',
    problemObject: 'carrot',
    emotionalHook: 'A hungry bunny needed a carrot.',
    careSubject: 'bunny',
    carePlace: 'spring garden',
    careReason: 'the bunny could eat',
    problem: 'The carrot was missing.',
    attemptPhrase: 'look for the carrot',
    climaxPhrase: 'they found the carrot',
    solutionPhrase: 'give the carrot',
    rewardMoment: 'The bunny nibbled and hopped happily.',
    feelings: ['happy', 'proud', 'kind'],
  },
]

CORE_LIBRARY.holiday = CORE_LIBRARY.holiday || {
  background: 'party',
  places: ['egg hunt field', 'spring garden', 'bunny trail', 'basket table'],
  placeObjects: ['basket', 'egg table', 'flower pot', 'bunny trail'],
  wearables: ['bunny badge', 'spring hat', 'basket badge', 'flower crown'],
  wearableAdjectives: ['spring', 'colorful', 'soft', 'bright', 'tiny', 'happy'],
  characterAdjectives: ['happy', 'kind', 'gentle', 'ready', 'excited', 'silly'],
  objectAdjectives: ['wobbly', 'colorful', 'small', 'soft', 'bright', 'safe'],
  adjectives: ['spring', 'colorful', 'hungry', 'kind', 'happy', 'bright'],
  helpers: ['Easter bunny', 'spring helper', 'egg hunt friend', 'basket helper'],
  cores: [
    ['findCarrot', '🐰 🥕 🌸', 'bunny', 'carrot', 'find', 'carrot', 'missing', 'egg hunt helper', 'looked for', 'found', 'nibbled', 'happy', 'found'],
    ['fillBasket', '🧺 🥚 🎉', 'friend', 'egg', 'find', 'egg', 'missing', 'basket helper', 'looked for', 'found', 'smiled', 'happy', 'found'],
  ],
}

CORE_LIBRARY.fireStation = CORE_LIBRARY.fireStation || {
  background: 'community',
  places: ['fire station', 'fire truck', 'ladder spot', 'rescue room'],
  placeObjects: ['fire truck', 'ladder', 'station door', 'gear locker'],
  wearables: ['safety helmet', 'fire badge', 'red vest', 'helper badge'],
  wearableAdjectives: ['red', 'bright', 'safe', 'strong', 'clean', 'helpful'],
  characterAdjectives: ['brave', 'safe', 'helpful', 'kind', 'ready', 'happy'],
  objectAdjectives: ['stuck', 'wobbly', 'safe', 'ready', 'strong', 'bright'],
  adjectives: ['red', 'brave', 'safe', 'helpful', 'bright', 'ready'],
  helpers: ['firefighter', 'fire captain', 'rescue dog', 'station captain'],
  cores: [
    ['findHose', '🚒 💧 🧯', 'firefighter', 'hose', 'find', 'hose', 'missing', 'fire captain', 'looked for', 'found', 'smiled', 'safe', 'found'],
    ['fixAlarm', '🚨 🔧 🚒', 'firefighter', 'alarm', 'fix', 'alarm', 'broken', 'station captain', 'fixed', 'ready', 'waved', 'safe', 'fixed'],
  ],
}

CORE_LIBRARY.police = CORE_LIBRARY.police || {
  background: 'community',
  places: ['safety station', 'crosswalk', 'patrol desk', 'safety corner'],
  placeObjects: ['patrol desk', 'patrol car', 'crosswalk', 'safety station'],
  wearables: ['helper badge', 'safety vest', 'officer hat', 'blue badge'],
  wearableAdjectives: ['blue', 'safe', 'bright', 'helpful', 'clean', 'small'],
  characterAdjectives: ['kind', 'safe', 'helpful', 'brave', 'ready', 'happy'],
  objectAdjectives: ['quiet', 'wobbly', 'safe', 'ready', 'small', 'bright'],
  adjectives: ['blue', 'safe', 'kind', 'helpful', 'bright', 'ready'],
  helpers: ['safety officer', 'radio helper', 'safety helper', 'crosswalk helper'],
  cores: [
    ['findRadio', '👮 📻 🚓', 'officer', 'radio', 'find', 'radio', 'missing', 'police helper', 'looked for', 'found', 'waved', 'safe', 'found'],
    ['findBadge', '🏅 🔎 🚓', 'officer', 'badge', 'find', 'badge', 'missing', 'safety helper', 'looked for', 'found', 'smiled', 'proud', 'found'],
  ],
}

CORE_LIBRARY.treasureHunt = CORE_LIBRARY.treasureHunt || {
  background: 'pirate',
  places: ['treasure show stage', 'ship deck', 'pirate cove', 'sandy beach'],
  placeObjects: ['ship deck', 'treasure chest', 'captain table', 'sandy beach'],
  wearables: ['captain badge', 'pirate hat', 'sea boots', 'sailor scarf'],
  wearableAdjectives: ['shiny', 'golden', 'striped', 'bright', 'tiny', 'brave'],
  characterAdjectives: ['brave', 'happy', 'kind', 'friendly', 'excited', 'silly'],
  objectAdjectives: ['stuck', 'wobbly', 'safe', 'clear', 'golden', 'bright'],
  adjectives: ['shiny', 'golden', 'brave', 'happy', 'striped', 'bright'],
  helpers: ['ship captain', 'treasure helper', 'sailor', 'chest helper'],
  cores: [
    ['readTreasureMap', '🗺️ 💰 ⛵', 'captain', 'treasure map', 'read', 'treasure map', 'wet', 'ship captain', 'dried', 'clear', 'cheered', 'excited', 'fixed'],
    ['openChest', '🗝️ 📦 ✨', 'captain', 'chest lid', 'open', 'chest lid', 'stuck', 'treasure helper', 'pulled', 'open', 'smiled', 'proud', 'opened'],
  ],
}

CORE_LIBRARY.robotFactory = CORE_LIBRARY.robotFactory || {
  background: 'space',
  places: ['robot factory', 'charging station', 'control room', 'button wall'],
  placeObjects: ['charging station', 'control panel', 'button wall', 'robot bay'],
  wearables: ['tech badge', 'space helmet', 'silver backpack', 'robot gloves'],
  wearableAdjectives: ['tech', 'silver', 'bright', 'shiny', 'small', 'glowing'],
  characterAdjectives: ['friendly', 'brave', 'happy', 'sleepy', 'helpful', 'ready'],
  objectAdjectives: ['dim', 'wobbly', 'bright', 'safe', 'ready', 'glowing'],
  adjectives: ['tech', 'silver', 'friendly', 'bright', 'shiny', 'ready'],
  helpers: ['tech helper', 'friendly robot', 'robot engineer', 'space helper'],
  cores: [
    ['findBattery', '🤖 🔋 🛠️', 'robot', 'battery', 'find', 'battery', 'missing', 'tech helper', 'looked for', 'found', 'beeped', 'happy', 'found'],
    ['fixPanel', '🤖 🎛️ ✨', 'robot', 'control panel', 'fix', 'control panel', 'broken', 'robot engineer', 'fixed', 'ready', 'beeped', 'happy', 'fixed'],
  ],
}

THEME_FLAVOR.holiday = THEME_FLAVOR.holiday || {
  wearables: ['bunny badge', 'spring hat', 'basket badge'],
  settings: ['spring garden', 'egg hunt field', 'bunny trail'],
  storyObjects: ['egg', 'basket', 'carrot', 'flower pot'],
}

const EXTRA_CORE_SEEDS = {
  forest: [
    ['helpFox', '🦊 🍇 ❤️', 'fox', 'berries', 'find', 'berries', 'scattered', 'ranger', 'gathered', 'collected', 'ate', 'happy', 'found'],
    ['fixBridge', '🌉 🐢 🛠️', 'deer', 'bridge', 'fix', 'bridge', 'broken', 'owl', 'fixed', 'strong', 'crossed', 'proud', 'fixed'],
    ['helpHedgehog', '🦔 🍄 🤝', 'hedgehog', 'mushroom', 'find', 'mushroom', 'missing', 'gentle deer', 'looked for', 'found', 'munched', 'happy', 'found'],
    ['findHome', '🐿️ 🏠 🔎', 'squirrel', 'home', 'find', 'tree hole', 'missing', 'forest ranger', 'looked for', 'found', 'moved in', 'safe', 'found'],
    ['lightFireflies', '🌟 🦌 🌙', 'deer', 'firefly light', 'turn on', 'firefly jar', 'empty', 'wise owl', 'opened', 'bright', 'danced', 'brave', 'fixed'],
    ['calmBunnyTrail', '🍃 🐇 😊', 'bunny', 'quiet path', 'help', 'leaf pile', 'blocked', 'forest ranger', 'cleared', 'open', 'hopped', 'safe', 'cleared'],
    ['raiseTinyFlag', '🚩 🐿️ 🌳', 'squirrel', 'trail flag', 'raise', 'flag pole', 'fallen', 'forest ranger', 'lifted', 'high', 'cheered', 'proud', 'fixed'],
    ['makePondSparkle', '💧 🐢 ✨', 'turtle', 'pond', 'clean', 'pond water', 'muddy', 'gentle deer', 'cleaned', 'clear', 'splashed', 'happy', 'cleared'],
  ],
  party: [
    ['findBanner', '🎈 🔎 🎉', 'friend', 'banner', 'find', 'banner', 'missing', 'party helper', 'looked for', 'found', 'cheered', 'happy', 'found'],
    ['fixSpeaker', '🎵 🛠️ 💃', 'friend', 'music', 'fix', 'speaker', 'quiet', 'music helper', 'fixed', 'loud', 'danced', 'excited', 'fixed'],
    ['shareTreats', '🧁 🧽 😊', 'friend', 'treats', 'share', 'treat tray', 'messy', 'cake helper', 'cleaned up', 'ready', 'clapped', 'proud', 'cleared'],
    ['findHat', '🥳 🔎 🙂', 'friend', 'party hat', 'find', 'party hat', 'lost', 'birthday friend', 'searched for', 'found', 'laughed', 'glad', 'found'],
    ['startParade', '🥁 🎉 🙂', 'friend', 'parade', 'start', 'drum', 'missing', 'music helper', 'found', 'ready', 'marched', 'excited', 'found'],
    ['saveCakeTower', '🎂 🧁 😮', 'friend', 'cake tower', 'save', 'cake tower', 'fallen', 'cake helper', 'fixed', 'strong', 'clapped', 'proud', 'fixed'],
    ['brightenLights', '💡 🎈 ✨', 'friend', 'party lights', 'turn on', 'party lights', 'dark', 'party helper', 'fixed', 'bright', 'danced', 'happy', 'fixed'],
    ['openDanceFloor', '💃 🕺 🎵', 'friend', 'dance floor', 'clear', 'dance floor', 'too crowded', 'party helper', 'cleared', 'open', 'twirled', 'glad', 'cleared'],
  ],
  sports: [
    ['findJersey', '👕 🔎 🏃', 'teammate', 'jersey', 'find', 'jersey', 'missing', 'coach', 'looked for', 'found', 'played', 'happy', 'found'],
    ['fixNet', '🥅 🛠️ ⚽', 'team', 'net', 'fix', 'goal net', 'broken', 'goal helper', 'fixed', 'strong', 'cheered', 'proud', 'fixed'],
    ['helpGoalie', '🧤 🔎 🥅', 'goalie', 'gloves', 'find', 'gloves', 'lost', 'team captain', 'searched for', 'found', 'waved', 'safe', 'found'],
    ['startRace', '🏁 👟 😊', 'runner', 'race', 'start', 'shoe', 'stuck', 'coach', 'loosened', 'free', 'ran', 'excited', 'freed'],
    ['wakeSleepyTeam', '📣 🏃 ☀️', 'team', 'cheer', 'start', 'team flag', 'missing', 'coach', 'found', 'ready', 'played', 'excited', 'found', 'cheer'],
    ['drySlipperyCourt', '🏀 🧽 ✅', 'team', 'court', 'clean', 'gym floor', 'slippery', 'teammate', 'cleaned', 'safe', 'played', 'proud', 'cleared'],
    ['fixScoreboardGlow', '🏆 💡 ⚽', 'team', 'scoreboard', 'fix', 'scoreboard', 'dark', 'team captain', 'fixed', 'bright', 'cheered', 'happy', 'fixed'],
    ['steadyWobblyCone', '🏁 🚧 🙂', 'runner', 'race path', 'fix', 'field cone', 'fallen', 'coach', 'fixed', 'strong', 'ran', 'safe', 'fixed'],
  ],
  castle: [
    ['findShield', '🛡️ 🔎 🏰', 'knight', 'shield', 'find', 'shield', 'missing', 'castle guard', 'looked for', 'found', 'smiled', 'proud', 'found'],
    ['helpPrincess', '👑 🔎 😊', 'princess', 'crown', 'help', 'crown', 'lost', 'kind knight', 'searched for', 'found', 'clapped', 'happy', 'found'],
    ['fixDrawbridge', '🌉 🛠️ 🏰', 'friend', 'drawbridge', 'fix', 'drawbridge', 'stuck', 'royal helper', 'fixed', 'open', 'entered', 'brave', 'fixed'],
    ['lightTorch', '🔥 🛠️ 🏰', 'friend', 'torch', 'fix', 'torch', 'dark', 'castle guard', 'fixed', 'bright', 'waved', 'safe', 'fixed'],
    ['calmTinyDragon', '🐉 🌧️ ❤️', 'dragon', 'brave song', 'help', 'thunder cloud', 'blocked', 'kind knight', 'sang', 'clear', 'smiled', 'brave', 'cleared', 'cloud'],
    ['wakeCastleBells', '🔔 🏰 🎶', 'friend', 'bell song', 'ring', 'bell rope', 'missing', 'royal helper', 'found', 'ready', 'danced', 'happy', 'found', 'bell song'],
    ['fixRoyalGarden', '🌸 👑 💧', 'friend', 'flowers', 'water', 'garden soil', 'dry', 'castle guard', 'watered', 'ready', 'clapped', 'proud', 'completed', 'flowers'],
    ['openCloudyTower', '☁️ 🗼 ✨', 'friend', 'tower window', 'open', 'tower window', 'foggy', 'kind knight', 'wiped', 'clear', 'waved', 'safe', 'cleared'],
  ],
  food: [
    ['bakeLoaf', '🍞 🥣 😊', 'baker', 'bread', 'bake', 'recipe', 'missing', 'kitchen helper', 'found', 'ready', 'smiled', 'proud', 'found', 'bread'],
    ['findSugar', '🧁 🔎 🍰', 'baker', 'sugar', 'find', 'sugar', 'missing', 'taste tester', 'looked for', 'found', 'baked', 'happy', 'found'],
    ['fixOven', '🔥 🛠️ 🍪', 'chef', 'oven', 'fix', 'oven', 'broken', 'baker', 'fixed', 'working', 'clapped', 'glad', 'fixed'],
    ['pourJuice', '🧃 🧽 🙂', 'friend', 'juice', 'share', 'cup', 'spilled', 'little chef', 'cleaned up', 'clean', 'smiled', 'happy', 'cleared'],
    ['coolSoup', '🍲 🌬️ 🙂', 'friend', 'soup', 'help', 'soup spoon', 'missing', 'little chef', 'found', 'ready', 'ate', 'happy', 'found', 'soup'],
    ['fluffPancakes', '🥞 🥣 ✨', 'friend', 'pancakes', 'make', 'pancake batter', 'spilled', 'baker', 'stirred', 'ready', 'clapped', 'proud', 'completed', 'pancakes'],
    ['rescueSnackTrain', '🚂 🍪 😄', 'friend', 'snack train', 'fix', 'snack train', 'stuck', 'kitchen helper', 'fixed', 'ready', 'laughed', 'excited', 'fixed'],
    ['brightenFruitBowl', '🍓 🥣 🌈', 'friend', 'fruit bowl', 'make', 'fruit bowl', 'empty', 'taste tester', 'filled', 'full', 'smiled', 'happy', 'completed', 'fruit bowl'],
  ],
  space: [
    ['chargeStation', '🔋 🛠️ 🤖', 'robot', 'battery', 'charge', 'charging station', 'broken', 'space helper', 'fixed', 'working', 'beeped', 'happy', 'fixed'],
    ['findAntenna', '📡 🔎 🚀', 'robot', 'antenna', 'find', 'antenna', 'missing', 'rocket captain', 'searched for', 'found', 'blinked', 'proud', 'found'],
    ['fixAirlock', '🚪 🛠️ 🌙', 'astronaut', 'airlock', 'fix', 'airlock', 'stuck', 'friendly robot', 'fixed', 'open', 'waved', 'safe', 'fixed'],
    ['guideLanding', '🚀 🧭 🌙', 'friend', 'landing', 'guide', 'control panel', 'dark', 'star buddy', 'fixed', 'bright', 'landed', 'brave', 'fixed'],
    ['wakeSleepyMoon', '🌙 😴 🚀', 'robot', 'moon lights', 'turn on', 'moon lights', 'dark', 'star buddy', 'fixed', 'bright', 'beeped', 'happy', 'fixed'],
    ['untangleStarTrail', '⭐ 🧶 🛰️', 'astronaut', 'star trail', 'fix', 'star trail', 'tangled', 'space helper', 'untangled', 'clear', 'flew', 'proud', 'cleared'],
    ['boostTinySignal', '📡 🤖 ✨', 'robot', 'signal', 'fix', 'signal light', 'broken', 'rocket captain', 'fixed', 'bright', 'blinked', 'safe', 'fixed'],
    ['steadyMoonCart', '🌙 🛞 🙂', 'friend', 'moon cart', 'fix', 'moon cart', 'stuck', 'friendly robot', 'fixed', 'free', 'rolled', 'brave', 'freed'],
  ],
  school: [
    ['findCrayons', '🖍️ 🔎 🎨', 'friend', 'crayons', 'find', 'crayons', 'missing', 'class helper', 'looked for', 'found', 'drew', 'happy', 'found'],
    ['fixProjector', '📽️ 🛠️ 📚', 'class', 'projector', 'fix', 'projector', 'broken', 'teacher', 'fixed', 'working', 'listened', 'proud', 'fixed'],
    ['helpNewFriend', '🙂 🔎 📘', 'friend', 'bookmark', 'help', 'bookmark', 'lost', 'reading buddy', 'searched for', 'found', 'smiled', 'safe', 'found'],
    ['collectLeaves', '🍂 ✅ 🔬', 'class', 'leaves', 'collect', 'leaf pile', 'scattered', 'science friend', 'gathered', 'ready', 'clapped', 'excited', 'completed', 'leaves'],
    ['wakeStoryRug', '📖 ✨ 🙂', 'class', 'story time', 'start', 'story book', 'missing', 'teacher', 'found', 'ready', 'listened', 'happy', 'found', 'story time'],
    ['calmStageLights', '🎭 💡 😊', 'friend', 'class play', 'help', 'spotlight', 'broken', 'stage helper', 'fixed', 'safe', 'smiled', 'brave', 'fixed'],
    ['sortScienceTable', '🔬 🧪 ✅', 'class', 'experiment', 'clean', 'science notes', 'scattered', 'science friend', 'gathered', 'ready', 'clapped', 'proud', 'completed', 'experiment'],
    ['liftArtBanner', '🎨 🚩 ✨', 'friend', 'art show', 'raise', 'art banner', 'fallen', 'class helper', 'lifted', 'high', 'drew', 'excited', 'fixed'],
  ],
  snow: [
    ['findSnowshoes', '🥾 🔎 ❄️', 'friend', 'snowshoes', 'find', 'snowshoes', 'missing', 'ice ranger', 'looked for', 'found', 'walked', 'safe', 'found'],
    ['buildSnowman', '☃️ ✅ 😊', 'friend', 'snowman', 'build', 'snow pile', 'loose', 'snow helper', 'packed', 'strong', 'played', 'proud', 'completed', 'snowman'],
    ['fixIcePath', '🧊 🛠️ 👣', 'friend', 'path', 'fix', 'ice path', 'slippery', 'penguin friend', 'fixed', 'safe', 'slid', 'happy', 'fixed'],
    ['findHotCocoa', '☕ 🔎 🧣', 'friend', 'cocoa', 'find', 'cocoa', 'missing', 'sled buddy', 'searched for', 'found', 'smiled', 'warm', 'found'],
    ['warmTinyCabin', '🏠 ❄️ 🔥', 'friend', 'warm cabin', 'warm', 'cabin door', 'stuck', 'snow helper', 'opened', 'warm', 'rested', 'safe', 'opened', 'cabin'],
    ['brightenSnowPath', '❄️ 💡 👣', 'friend', 'snow path', 'light', 'lantern', 'missing', 'ice ranger', 'found', 'bright', 'walked', 'happy', 'found', 'snow path'],
    ['freeSledParade', '🛷 🎉 ❄️', 'friend', 'sled parade', 'start', 'sled line', 'too crowded', 'sled buddy', 'cleared', 'open', 'rode', 'excited', 'cleared'],
    ['saveSnowCastle', '🏰 ❄️ 🙂', 'friend', 'snow castle', 'save', 'snow castle', 'fallen', 'penguin friend', 'packed', 'strong', 'played', 'proud', 'completed', 'snow castle'],
  ],
  pirate: [
    ['findCompass', '🧭 🔎 ⛵', 'captain', 'compass', 'find', 'compass', 'missing', 'sailor', 'looked for', 'found', 'pointed', 'proud', 'found'],
    ['fixAnchor', '⚓ 💪 🏴‍☠️', 'ship', 'anchor', 'fix', 'anchor', 'stuck', 'pirate captain', 'pulled', 'free', 'sailed', 'brave', 'freed'],
    ['findFlag', '🚩 🔎 ⛵', 'ship', 'flag', 'find', 'flag', 'lost', 'ship friend', 'searched for', 'found', 'waved', 'happy', 'found'],
    ['rescueCrate', '📦 💪 🌊', 'captain', 'crate', 'rescue', 'crate', 'stuck', 'sailor', 'pulled', 'free', 'cheered', 'safe', 'freed'],
    ['lightTreasureCave', '💎 🕯️ 🏴‍☠️', 'captain', 'treasure cave', 'light', 'cave lantern', 'missing', 'sailor', 'found', 'bright', 'cheered', 'brave', 'found', 'treasure cave'],
    ['untangleSail', '⛵ 🧶 🌊', 'ship', 'sail', 'fix', 'sail rope', 'tangled', 'pirate captain', 'untangled', 'ready', 'sailed', 'proud', 'fixed'],
    ['calmWavyDock', '🌊 ⚓ 🙂', 'captain', 'dock', 'make', 'dock plank', 'broken', 'ship friend', 'fixed', 'safe', 'waved', 'happy', 'fixed'],
    ['wakeQuietShells', '🐚 🎶 ✨', 'parrot', 'shell song', 'start', 'jingle shell', 'missing', 'sailor', 'found', 'ready', 'played', 'excited', 'found', 'shell song'],
  ],
  animal: [
    ['helpRabbit', '🐰 🥕 ❤️', 'rabbit', 'carrot', 'find', 'carrot', 'missing', 'zookeeper', 'looked for', 'found', 'nibbled', 'happy', 'found'],
    ['healWing', '🐦 🩹 ❤️', 'bird', 'wing', 'help', 'wing', 'hurt', 'animal doctor', 'fixed', 'safe', 'flew', 'proud', 'fixed'],
    ['cleanHabitat', '🧽 🐶 😊', 'puppy', 'bed', 'clean', 'puppy bed', 'messy', 'puppy friend', 'cleaned up', 'clean', 'wagged', 'glad', 'cleared'],
    ['feedKitten', '🐱 🥣 😊', 'kitten', 'food', 'feed', 'food bowl', 'empty', 'animal doctor', 'filled', 'full', 'purred', 'happy', 'completed', 'food bowl'],
    ['wakeSleepyPuppy', '🐶 💤 🎾', 'puppy', 'play time', 'start', 'puppy toy', 'lost', 'puppy friend', 'found', 'ready', 'wagged', 'happy', 'found', 'play time'],
    ['coolHotHabitat', '🐱 ☀️ 💧', 'kitten', 'cool mat', 'help', 'animal yard', 'blocked', 'zookeeper', 'cleared', 'cool', 'rested', 'safe', 'cleared', 'animal yard'],
    ['untangleBirdRibbon', '🐦 🎀 ❤️', 'bird', 'ribbon', 'help', 'ribbon', 'tangled', 'bird helper', 'untangled', 'free', 'sang', 'proud', 'freed'],
    ['brightenAnimalParade', '🐕 🏅 🎉', 'dog', 'parade', 'start', 'animal banner', 'missing', 'animal doctor', 'found', 'colorful', 'wagged', 'excited', 'found', 'parade'],
  ],
  community: [
    ['fixFountain', '⛲ 🛠️ 😊', 'neighbor', 'fountain', 'fix', 'fountain', 'broken', 'rescue helper', 'fixed', 'working', 'smiled', 'proud', 'fixed'],
    ['helpElderNeighbor', '🏘️ 🤝 📦', 'neighbor', 'box', 'help', 'box', 'heavy', 'helper', 'carried', 'safe', 'waved', 'kind', 'completed'],
    ['fixStreetLight', '💡 🛠️ 🌃', 'neighbor', 'light', 'fix', 'street light', 'dark', 'crossing guard', 'fixed', 'bright', 'crossed', 'safe', 'fixed'],
    ['plantTree', '🌳 🪴 😊', 'neighbor', 'tree', 'plant', 'soil', 'dry', 'doctor', 'watered', 'ready', 'smiled', 'happy', 'completed', 'tree'],
    ['openKindnessParade', '🎉 🏘️ 🚧', 'neighbor', 'parade', 'start', 'town square', 'blocked', 'crossing guard', 'cleared', 'open', 'waved', 'happy', 'cleared'],
    ['quietNoisyBell', '🔔 🙂 🏘️', 'neighbor', 'quiet rest', 'help', 'little bell', 'broken', 'rescue helper', 'fixed', 'quiet', 'smiled', 'kind', 'fixed'],
    ['paintPlainMural', '🎨 🏙️ ✨', 'neighbor', 'mural', 'paint', 'paint cans', 'missing', 'neighbor', 'found', 'colorful', 'clapped', 'proud', 'found', 'mural'],
    ['raiseParkKite', '🪁 🌳 😊', 'children', 'kite day', 'raise', 'park kite', 'stuck', 'park ranger', 'lifted', 'high', 'played', 'excited', 'freed'],
  ],
  desert: [
    ['fillOasisCup', '🏜️ 💧 🐪', 'camel', 'oasis cup', 'fill', 'water cup', 'empty', 'oasis helper', 'filled', 'full', 'drank', 'happy', 'filled'],
    ['buildShelter', '⛺ ✅ ☀️', 'friend', 'shelter', 'build', 'camp mat', 'loose', 'cactus scout', 'built', 'ready', 'rested', 'safe', 'completed', 'shelter'],
    ['fillCanteen', '💧 ✅ 🥾', 'friend', 'water', 'fill', 'canteen', 'empty', 'oasis helper', 'filled', 'full', 'smiled', 'glad', 'completed', 'canteen'],
    ['findCactusShade', '🌵 🔎 🙂', 'camel', 'shade', 'find', 'cactus shade', 'far', 'camel friend', 'searched for', 'found', 'rested', 'cool', 'found'],
    ['coolHotSand', '🏜️ ☀️ 💧', 'camel', 'cool stones', 'make', 'sand stones', 'warm', 'oasis helper', 'placed', 'cool', 'walked', 'safe', 'cooled', 'stones'],
    ['wakeSleepyOasis', '💧 😴 🌵', 'friend', 'oasis fountain', 'fix', 'oasis fountain', 'empty', 'oasis helper', 'filled', 'full', 'smiled', 'happy', 'completed', 'oasis fountain'],
    ['untangleCamelBells', '🐪 🔔 🙂', 'camel', 'bell song', 'fix', 'camel bells', 'tangled', 'camel friend', 'untangled', 'ready', 'danced', 'proud', 'fixed'],
    ['brightenCampLantern', '⛺ 🏮 ✨', 'friend', 'camp light', 'light', 'camp lantern', 'missing', 'cactus scout', 'found', 'bright', 'rested', 'brave', 'found', 'camp light'],
  ],
}

Object.entries(EXTRA_CORE_SEEDS).forEach(([family, seeds]) => {
  if (!CORE_LIBRARY[family]) return
  const existingIds = new Set(CORE_LIBRARY[family].cores.map((core) => normalizeCoreInput(core).id))
  seeds.forEach((seed) => {
    if (!existingIds.has(seed[0])) CORE_LIBRARY[family].cores.push(seed)
  })
})

function titleCaseName(value) {
  const clean = String(value || '').trim()
  if (!clean) return 'Student'
  return clean
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

const FOREST_THEME_PATTERN = /\b(forest|jungle|rainforest|garden|nature|park|mountain|safari|explorer)\b/i

function themeAliasFor(value) {
  const clean = String(value || '').trim().toLowerCase()
  return THEME_ALIASES[clean]
}

function themeDebugInput(round, storyContext = {}) {
  const theme = storyContext.theme || {}
  return {
    roundTheme: round?.theme,
    roundSelectedThemeLabel: round?.selectedThemeLabel,
    roundResolvedFamilyKey: round?.resolvedFamilyKey,
    storyThemeId: theme.id,
    storyThemeTheme: theme.theme,
    storyThemeLabel: theme.label,
    storyThemeTags: theme.tags || [],
  }
}

export function resolveThemeFamily(round, storyContext = {}) {
  const theme = storyContext.theme || {}
  const structuredResolution = resolveLevel3SubTheme({
    id: theme.id || round?.theme,
    theme: theme.theme,
    label: theme.label || round?.selectedThemeLabel,
    resolvedFamilyKey: storyContext.level3StoryState?.seed?.resolvedThemeFamily || round?.resolvedFamilyKey,
  })
  if (structuredResolution.subThemeId === 'easter') return 'holiday'
  if (structuredResolution.subThemeId === 'fireStation') return 'fireStation'
  if (structuredResolution.subThemeId === 'police') return 'police'
  if (structuredResolution.subThemeId === 'treasureHunt') return 'treasureHunt'
  if (structuredResolution.subThemeId === 'robotFactory') return 'robotFactory'
  if (structuredResolution.themeFlavorPack?.themeFamily) return structuredResolution.themeFlavorPack.themeFamily
  const explicitAlias = themeAliasFor(theme.id)
    || themeAliasFor(theme.theme)
    || themeAliasFor(round?.theme)
    || themeAliasFor(round?.resolvedFamilyKey)
  if (explicitAlias && CORE_LIBRARY[explicitAlias]) return explicitAlias
  const text = [
    round?.selectedThemeLabel,
    round?.theme,
    round?.resolvedFamilyKey,
    theme.id,
    theme.label,
    ...(theme.tags || []),
  ].filter(Boolean).join(' ').toLowerCase()

  if (/\b(party|birthday|holiday|halloween|christmas|easter|music|song|dance|band|circus)\b/.test(text)) return 'party'
  if (/\b(food|pizza|kitchen|snack|bakery|candy|fruit|ice cream)\b/.test(text)) return 'food'
  if (/\b(sport|sports|soccer|basketball|baseball|stadium|field|court|race|team|game|arcade|video game)\b/.test(text)) return 'sports'
  if (/\b(castle|knight|dragon|magic|wizard|fairy)\b/.test(text)) return 'castle'
  if (/\b(desert|oasis|canyon|dune)\b/.test(text)) return 'desert'
  if (/\b(snow|ice|arctic|winter|cold|weather|rain|storm|cloud|sun)\b/.test(text)) return 'snow'
  if (/\b(pirate|treasure|ship|cove|harbor|ocean|sea|reef|boat|underwater)\b/.test(text)) return 'pirate'
  if (/\b(school|class|book|library|teacher|lab|science|museum|art|paint|canvas)\b/.test(text)) return 'school'
  if (/\b(space|star|moon|planet|rocket|robot|future|cyber|alien)\b/.test(text)) return 'space'
  if (/\b(hospital|fire|police|rescue|village|community|neighbor|street|town|train|airport|car|construction)\b/.test(text)) return 'community'
  if (/\b(zoo|animal|puppy|dog|cat|kitten|bird|pet|bug|dinosaur|farm|jungle)\b/.test(text)) return 'animal'
  if (/\b(garden|park|explorer|adventure)\b/.test(text)) return 'community'
  if (/\b(forest|rainforest|nature|mountain|safari)\b/.test(text)) return 'forest'
  if (!text.trim()) {
    console.error('[Level3Theme] No selected theme input found; using development adventure fallback.', themeDebugInput(round, storyContext))
    return 'community'
  }
  const fallbackFamily = CORE_LIBRARY[themeAliasFor(theme.id)] ? themeAliasFor(theme.id) : 'forest'
  if (fallbackFamily === 'forest' && !FOREST_THEME_PATTERN.test(text)) {
    console.error('[Level3Theme] Theme resolved to forest from non-forest input. Using community development fallback.', {
      selectedThemeInput: themeDebugInput(round, storyContext),
      inputText: text,
      resolvedFamily: fallbackFamily,
    })
    return 'community'
  }
  return fallbackFamily
}

function getThemeFamily(round, storyContext = {}) {
  return resolveThemeFamily(round, storyContext)
}

function getThreads(round, storyContext) {
  const family = resolveThemeFamily(round, storyContext)
  return THREAD_PACKS[family] || THREAD_PACKS.forest
}

function getThemeFlavor(round, storyContext) {
  return THEME_FLAVOR[resolveThemeFamily(round, storyContext)] || THEME_FLAVOR.forest
}

function getLevel3ThemeFamily(round, storyContext = {}) {
  return resolveThemeFamily(round, storyContext)
}

const EXPLICIT_CLIMAX_TYPES = {
  feedDeer: 'found', helpBunny: 'found', fixNest: 'fixed',
  findAcorn: 'found', helpTurtle: 'cleared', plantSeed: 'completed',
  helpFox: 'found', fixBridge: 'fixed', helpHedgehog: 'found', findHome: 'found',
  shareCake: 'cleared', findBalloon: 'found', giveGift: 'found',
  playMusic: 'fixed', helpDance: 'freed', cleanJuice: 'cleared',
  findBanner: 'found', fixSpeaker: 'fixed', shareTreats: 'cleared', findHat: 'found',
  findBall: 'found', helpTeammate: 'fixed', scoreGoal: 'cleared',
  fixWhistle: 'fixed', startGame: 'found', cheerTeam: 'found',
  findJersey: 'found', fixNet: 'fixed', helpGoalie: 'found', startRace: 'freed',
  helpDragon: 'fixed', steadyCrown: 'fixed', openGate: 'opened',
  helpFriend: 'opened', fixFlag: 'fixed', shareFeast: 'fixed',
  findShield: 'found', helpPrincess: 'found', fixDrawbridge: 'fixed', lightTorch: 'fixed',
  makeSnack: 'cleared', findSpoon: 'found', mixBatter: 'completed',
  shareCookie: 'fixed', cleanSpill: 'cleared', helpFriendFood: 'found',
  bakeLoaf: 'completed', findSugar: 'found', fixOven: 'fixed', pourJuice: 'cleared',
  fixRocket: 'fixed', helpRobot: 'found', findStar: 'found',
  turnLight: 'fixed', reachMoon: 'found', findHelmet: 'found',
  chargeStation: 'fixed', findAntenna: 'found', fixAirlock: 'fixed', guideLanding: 'fixed',
  findBook: 'found', helpClass: 'cleared', readStory: 'opened',
  fixPencil: 'fixed', sharePaper: 'found', finishProject: 'completed',
  findCrayons: 'found', fixProjector: 'fixed', helpNewFriend: 'found', collectLeaves: 'completed',
  findMitten: 'found', helpPenguin: 'found', pullSled: 'freed',
  buildFort: 'completed', clearSnow: 'cleared', shareScarf: 'found',
  findSnowshoes: 'found', buildSnowman: 'completed', fixIcePath: 'fixed', findHotCocoa: 'found',
  readTreasure: 'fixed', helpCaptain: 'freed', fixRope: 'fixed',
  readMap: 'fixed', openChest: 'opened', saveParrot: 'fixed',
  findCompass: 'found', fixAnchor: 'freed', findFlag: 'found', rescueCrate: 'freed',
  feedPuppy: 'completed', findNest: 'found', brushDog: 'found',
  helpKitten: 'freed', cleanBowl: 'cleared', saveBird: 'fixed',
  helpRabbit: 'found', healWing: 'fixed', cleanHabitat: 'cleared', feedKitten: 'completed',
  fixSign: 'fixed', helpNeighbor: 'completed', findBadge: 'found',
  carryTools: 'found', makeStreetSafe: 'cleared', shareBell: 'fixed',
  fixFountain: 'fixed', helpElderNeighbor: 'completed', fixStreetLight: 'fixed', plantTree: 'completed',
  findWater: 'found', helpCamel: 'found', followTrail: 'found',
  bringWater: 'completed', fixCart: 'freed', findShade: 'found',
  findOasis: 'found', buildShelter: 'completed', fillCanteen: 'completed', findCactusShade: 'found',
}

const RESULT_WORD_ALTERNATIVES = {
  found: ['ready', 'safe', 'bright', 'open', 'clean'],
  freed: ['free', 'loose', 'safe', 'ready', 'clear'],
  opened: ['open', 'unlocked', 'wide open', 'ready', 'bright'],
  cleared: ['clear', 'open', 'easy to pass', 'all clear', 'wide open'],
  completed: ['ready', 'strong', 'smooth', 'full', 'safe'],
  fixed: ['fixed', 'working', 'ready', 'strong', 'safe'],
}

const PROBLEM_WORD_ALTERNATIVES = {
  missing: ['stuck', 'sleepy', 'wobbly', 'blocked', 'empty'],
  gone: ['stuck', 'sleepy', 'wobbly', 'blocked', 'empty'],
  lost: ['stuck', 'sleepy', 'wobbly', 'blocked', 'empty'],
  broken: ['broken', 'fallen', 'stuck', 'loose', 'blocked'],
  stuck: ['stuck', 'blocked', 'heavy', 'loose', 'closed'],
  blocked: ['blocked', 'stuck', 'closed', 'messy', 'fallen'],
  spilled: ['spilled', 'messy', 'wet', 'fallen', 'empty'],
  empty: ['empty', 'stuck', 'sleepy', 'spilled', 'messy'],
  quiet: ['quiet', 'broken', 'stuck', 'closed', 'loose'],
  wet: ['wet', 'spilled', 'messy', 'loose', 'fallen'],
  dry: ['dry', 'empty', 'messy', 'broken', 'stuck'],
  far: ['far', 'stuck', 'sleepy', 'wobbly', 'blocked'],
  heavy: ['heavy', 'stuck', 'blocked', 'fallen', 'loose'],
  messy: ['messy', 'spilled', 'blocked', 'fallen', 'wobbly'],
  hurt: ['hurt', 'stuck', 'fallen', 'broken', 'loose'],
  loose: ['loose', 'stuck', 'broken', 'fallen', 'blocked'],
  closed: ['closed', 'stuck', 'blocked', 'broken', 'loose'],
  fallen: ['fallen', 'broken', 'loose', 'blocked', 'stuck'],
  scattered: ['messy', 'wobbly', 'sleepy', 'spilled', 'stuck'],
  'not ready': ['empty', 'messy', 'dry', 'loose', 'stuck'],
  slippery: ['wet', 'loose', 'blocked', 'stuck', 'messy'],
  dark: ['dark', 'too dim', 'shadowy', 'not bright', 'hard to see'],
  foggy: ['foggy', 'cloudy', 'too dim', 'hard to see', 'not clear'],
  muddy: ['muddy', 'messy', 'cloudy', 'not clear', 'too splashy'],
  tangled: ['tangled', 'twisted', 'loopy', 'messy', 'not ready'],
  'too bright': ['too bright', 'glary', 'shiny', 'hard to see', 'too much'],
  'too cold': ['too cold', 'chilly', 'frosty', 'not warm', 'icy'],
  'too crowded': ['too crowded', 'busy', 'full', 'packed', 'not open'],
  'too crumbly': ['too crumbly', 'loose', 'soft', 'not strong', 'falling apart'],
  'too dim': ['too dim', 'dark', 'shadowy', 'not bright', 'hard to see'],
  'too dry': ['too dry', 'dry', 'thirsty', 'empty', 'not ready'],
  'too faint': ['too faint', 'too quiet', 'weak', 'not clear', 'hard to hear'],
  'too flat': ['too flat', 'not fluffy', 'not ready', 'soft', 'plain'],
  'too high': ['too high', 'far', 'hard to reach', 'not ready', 'stuck'],
  'too hot': ['too hot', 'warm', 'steamy', 'hard to touch', 'not cool'],
  'too loud': ['too loud', 'noisy', 'boomy', 'not quiet', 'too much'],
  'too low': ['too low', 'low', 'not high', 'hard to see', 'not ready'],
  'too messy': ['too messy', 'messy', 'scattered', 'not neat', 'spilled'],
  'too noisy': ['too noisy', 'loud', 'rustly', 'not quiet', 'busy'],
  'too plain': ['too plain', 'plain', 'not colorful', 'not bright', 'not ready'],
  'too quiet': ['too quiet', 'quiet', 'silent', 'hard to hear', 'not loud'],
  'too sleepy': ['too sleepy', 'sleepy', 'slow', 'tired', 'not ready'],
  'too slow': ['too slow', 'slow', 'not ready', 'stuck', 'sleepy'],
  'too wobbly': ['too wobbly', 'wobbly', 'loose', 'not steady', 'not safe'],
}

function preschoolProblemWord(problemWord = '', objectLabel = '') {
  const word = String(problemWord || '').toLowerCase().trim()
  if (!/\b(?:missing|lost|gone|found|hidden)\b/.test(word)) return problemWord || 'stuck'
  const object = String(objectLabel || '').toLowerCase()
  if (/\b(light|lamp|lantern|star|flag|button|signal)\b/.test(object)) return 'sleepy'
  if (/\b(radio|bell|whistle|drum|speaker|song|music)\b/.test(object)) return 'quiet'
  if (/\b(ball|wheel|wagon|cart|train|sled|rocket|boat)\b/.test(object)) return 'stuck'
  if (/\b(cake|juice|food|paint|water|soup|bowl|basket)\b/.test(object)) return 'messy'
  if (/\b(sign|banner|cone|nest|hat|helmet|paper)\b/.test(object)) return 'wobbly'
  return 'stuck'
}

function preschoolGoalVerb(goalVerb = '', objectLabel = '') {
  const verb = String(goalVerb || '').toLowerCase().trim()
  if (!/\b(?:find|look|search|follow)\b/.test(verb)) return goalVerb || 'help'
  const object = String(objectLabel || '').toLowerCase()
  if (/\b(chest|door|gate|box)\b/.test(object)) return 'open'
  if (/\b(path|trail|map|route|bridge)\b/.test(object)) return 'open'
  if (/\b(ball|wheel|cart|sled)\b/.test(object)) return 'roll'
  if (/\b(food|carrot|water|cake|snack|cookie|sandwich)\b/.test(object)) return 'share'
  if (/\b(book|story|paper)\b/.test(object)) return 'read'
  if (/\b(flag|banner|bell|drum|light|button|radio|star)\b/.test(object)) return 'tap'
  return 'tap'
}

function preschoolActionVerb(actionVerb = '', problemWord = '', objectLabel = '') {
  const text = String(actionVerb || '').toLowerCase().trim()
  if (!/\b(?:looked for|look|searched|search|found|find|tracked|hunted)\b/.test(text)) return actionVerb || 'tapped'
  const word = String(problemWord || '').toLowerCase()
  const object = String(objectLabel || '').toLowerCase()
  if (/\b(messy|spilled|wet)\b/.test(word)) return 'cleaned'
  if (/\b(blocked|closed)\b/.test(word) || /\b(door|gate|chest|box)\b/.test(object)) return 'opened'
  if (/\b(stuck|heavy)\b/.test(word)) return 'pulled'
  if (/\b(quiet|radio|bell|whistle|drum|speaker|song|music)\b/.test(`${word} ${object}`)) return 'tapped'
  if (/\b(flag|banner|star|paper|paint)\b/.test(object)) return 'painted'
  return 'tapped'
}

function pastActionVerb(verb = '') {
  const clean = String(verb || '').trim().toLowerCase()
  const irregular = {
    build: 'built',
    built: 'built',
    carry: 'carried',
    carried: 'carried',
    clap: 'clapped',
    clapped: 'clapped',
    clean: 'cleaned',
    cleaned: 'cleaned',
    'clean up': 'cleaned up',
    'cleaned up': 'cleaned up',
    clear: 'cleared',
    cleared: 'cleared',
    feed: 'fed',
    fed: 'fed',
    fix: 'fixed',
    fixed: 'fixed',
    fill: 'filled',
    filled: 'filled',
    gather: 'gathered',
    gathered: 'gathered',
    guide: 'guided',
    guided: 'guided',
    help: 'helped',
    helped: 'helped',
    lift: 'lifted',
    lifted: 'lifted',
    make: 'made',
    made: 'made',
    move: 'moved',
    moved: 'moved',
    open: 'opened',
    opened: 'opened',
    pack: 'packed',
    packed: 'packed',
    paint: 'painted',
    painted: 'painted',
    patch: 'patched',
    patched: 'patched',
    pick: 'picked',
    picked: 'picked',
    'pick up': 'picked up',
    'picked up': 'picked up',
    point: 'pointed',
    pointed: 'pointed',
    place: 'placed',
    placed: 'placed',
    plant: 'planted',
    planted: 'planted',
    pull: 'pulled',
    pulled: 'pulled',
    roll: 'rolled',
    rolled: 'rolled',
    set: 'set',
    share: 'shared',
    shared: 'shared',
    sing: 'sang',
    sang: 'sang',
    smooth: 'smoothed',
    smoothed: 'smoothed',
    sort: 'sorted',
    sorted: 'sorted',
    stir: 'stirred',
    stirred: 'stirred',
    sweep: 'swept',
    swept: 'swept',
    tap: 'tapped',
    tapped: 'tapped',
    tighten: 'tightened',
    tightened: 'tightened',
    'turn on': 'turned on',
    'turned on': 'turned on',
    water: 'watered',
    watered: 'watered',
    wave: 'waved',
    waved: 'waved',
  }
  if (irregular[clean]) return irregular[clean]
  if (/\bed$/.test(clean)) return clean
  if (/e$/.test(clean)) return `${clean}d`
  return `${clean}ed`
}

function preschoolResultWord(resultWord = '') {
  const word = String(resultWord || '').toLowerCase().trim()
  if (/\b(?:found|back|here|nearby|missing|lost|gone)\b/.test(word)) return 'ready'
  return resultWord || 'ready'
}

function preschoolClimaxType(type = '') {
  return type === 'found' ? 'fixed' : type
}

function normalizeCoreInput(coreInput) {
  if (!Array.isArray(coreInput)) return {
    ...coreInput,
    goalVerb: preschoolGoalVerb(coreInput?.goalVerb, coreInput?.needObject),
    problemWord: preschoolProblemWord(coreInput?.problemWord, coreInput?.problemObject),
    actionVerb: preschoolActionVerb(coreInput?.actionVerb, coreInput?.problemWord, coreInput?.problemObject),
    resultWord: preschoolResultWord(coreInput?.resultWord),
    climaxType: preschoolClimaxType(coreInput?.climaxType),
  }
  const [id, cue, caredAbout, needObject, goalVerb, problemObject, problemWord, helper, actionVerb, resultWord, rewardVerb, feeling, climaxType, narrativeObject, problemAlternatives, actionAlternatives, rewardVerbAlternatives, feelingAlternatives] = coreInput
  const safeProblemWord = preschoolProblemWord(problemWord, problemObject)
  return {
    id,
    cue,
    companion: caredAbout,
    needObject,
    goalVerb: preschoolGoalVerb(goalVerb, needObject),
    problemObject,
    problemWord: safeProblemWord,
    helper,
    actionVerb: preschoolActionVerb(actionVerb, safeProblemWord, problemObject),
    resultWord: preschoolResultWord(resultWord),
    rewardVerb,
    feeling,
    climaxType: preschoolClimaxType(climaxType),
    narrativeObject,
    problemAlternatives: problemAlternatives?.map((word) => preschoolProblemWord(word, problemObject)),
    actionAlternatives: actionAlternatives?.map((word) => preschoolActionVerb(word, safeProblemWord, problemObject)),
    rewardVerbAlternatives,
    feelingAlternatives,
  }
}

function problemAlternativesFor(problemWord) {
  return PROBLEM_WORD_ALTERNATIVES[String(problemWord || '').toLowerCase()]
    || [problemWord, 'stuck', 'blocked', 'empty', 'wobbly'].filter(Boolean)
}

function actionAlternativesFor(actionVerb, climaxType) {
  const visibleAction = String(actionVerb || '')
    .replace(/\bsearched for\b/g, 'tapped')
    .replace(/\bhunted for\b/g, 'tapped')
    .replace(/\btracked down\b/g, 'tapped')
    .replace(/\bfound\b/g, 'tapped')
    .replace(/\bfind\b/g, 'tap')
    .replace(/\blooked for\b/g, 'tapped')
    .replace(/\bgathered\b/g, 'picked up')
    .replace(/\bcollected\b/g, 'picked up')
    .replace(/\brepaired\b/g, 'fixed')
    .replace(/\bmended\b/g, 'fixed')
    .replace(/\bpatched up\b/g, 'fixed')
    .replace(/\bloosened\b/g, 'pulled')
    .replace(/\bbuilt\b/g, 'packed')
    .replace(/\bprepared\b/g, 'stirred')
  const typed = ({
    found: ['tapped', 'painted', 'rolled', 'moved', 'carried'],
    freed: ['pulled', 'moved', 'opened', 'cleared', 'carried'],
    opened: ['opened', 'fixed', 'moved', 'pulled', 'turned on'],
    cleared: ['cleared', 'cleaned', 'moved', 'picked up', 'opened'],
    completed: ['watered', 'filled', 'packed', 'stirred', 'cleaned'],
    fixed: ['fixed', 'cleaned', 'opened', 'moved', 'made'],
  })[climaxType] || ['helped', 'fixed', 'tapped', 'moved', 'made ready']
  return uniqueList([visibleAction, ...typed].filter(Boolean))
}

function rewardVerbAlternativesFor(rewardVerb, caredAbout) {
  const livingReward = /\b(deer|bunny|bird|squirrel|turtle|fox|hedgehog|puppy|dog|kitten|camel|penguin|dragon|friend|team|class|neighbor|robot|astronaut|captain|parrot|baker|chef)\b/i.test(caredAbout)
  const visibleReward = String(rewardVerb || '')
    .replace(/\bmunched\b/g, 'nibbled')
    .replace(/\bmoved in\b/g, 'smiled')
    .replace(/\bcrossed\b/g, 'walked')
    .replace(/\bran\b/g, 'played')
    .replace(/\bpurred\b/g, 'smiled')
  return uniqueList([
    visibleReward,
    ...(livingReward ? ['smiled', 'cheered', 'clapped', 'waved', 'laughed'] : ['worked', 'opened', 'glowed', 'stood ready', 'looked bright']),
  ].filter(Boolean))
}

function climaxVerbFor(resultWord = '', problemWord = '', actionVerb = '') {
  const text = `${resultWord} ${problemWord} ${actionVerb}`.toLowerCase()
  if (/\b(open|opened|closed|blocked|gate|door|chest|box)\b/.test(text)) return 'opened'
  if (/\b(glow|glowed|bright|dim|light|lamp|signal)\b/.test(text)) return 'glowed'
  if (/\b(roll|rolled|wheel|cart|ball|sled)\b/.test(text)) return 'rolled'
  if (/\b(clear|cleared|messy|spilled|wet)\b/.test(text)) return 'cleared'
  if (/\b(stuck|heavy|loose|free|freed)\b/.test(text)) return 'loosened'
  if (/\b(quiet|sound|bell|drum|radio|whistle|music)\b/.test(text)) return 'answered'
  if (/\b(full|filled|water|food|snack|carrot)\b/.test(text)) return 'filled'
  return 'settled'
}

export function buildCoherentCoreBundle(core = {}, selectedChoices = {}) {
  const structured = buildStructuredLevel3CoherentBundle(core.themeFamily, core.subThemeId, core.id, {
    studentName: core.studentName,
    selectedThemeId: core.themeId,
    core: {
      careSubject: selectedChoices.caredAbout?.label || core.caredAbout || core.companion,
      careAdjective: selectedChoices.adjective?.label || core.companionAdjective,
      needObject: selectedChoices.needObject?.label || core.needObject || core.companionNeed,
      goalVerb: selectedChoices.goalVerb?.label || core.goalVerb,
      goalObject: selectedChoices.goalObject?.label || core.goalObject || core.needObject,
      problemObject: selectedChoices.problemObject?.label || core.problemObject || core.needObject,
      problemState: selectedChoices.problemWord?.label || core.problemWord,
      helper: selectedChoices.helper?.label || core.helper || core.helpers?.[0] || core.helperOptions?.[0],
      attemptVerb: selectedChoices.actionVerb?.label || core.actionVerb,
      climaxVerb: selectedChoices.climaxVerb?.label || core.climaxVerb || climaxVerbFor(core.resultWord, core.problemWord, core.actionVerb),
      climaxPlace: selectedChoices.place?.label || selectedChoices.placeObject?.label || core.climaxPlace || core.places?.[0] || core.placeObjects?.[0],
      rewardVerb: selectedChoices.rewardVerb?.label || core.rewardVerb,
      rewardFeeling: selectedChoices.feeling?.label || selectedChoices.rewardFeeling?.label || core.rewardFeeling || core.feeling,
      endingFeeling: selectedChoices.feeling?.label || core.feeling,
    },
  })
  if (!structured.ok && import.meta.env?.DEV && typeof window !== 'undefined') {
    console.error('[Level3Structured] Raw coherent bundle failed before repair.', {
      coreId: core.id,
      errors: structured.errors,
      rawCore: core,
      selectedChoices,
    })
  }
  const careSubject = selectedChoices.caredAbout?.label || core.caredAbout || core.companion
  const needObject = selectedChoices.needObject?.label || core.needObject || core.companionNeed
  const goalVerb = preschoolGoalVerb(selectedChoices.goalVerb?.label || core.goalVerb || 'help', needObject)
  const goalObject = selectedChoices.goalObject?.label || core.goalObject || (goalVerb === 'help' ? careSubject : needObject)
  const problemObject = selectedChoices.problemObject?.label || core.problemObject || needObject || goalObject
  const problemWord = preschoolProblemWord(selectedChoices.problemWord?.label || core.problemWord || 'stuck', problemObject)
  const helper = selectedChoices.helper?.label || core.helper || core.helpers?.[0] || core.helperOptions?.[0] || 'story coach'
  const attemptVerb = preschoolActionVerb(selectedChoices.actionVerb?.label || core.actionVerb || 'tapped', problemWord, problemObject)
  const climaxVerb = selectedChoices.climaxVerb?.label || core.climaxVerb || climaxVerbFor(core.resultWord, problemWord, attemptVerb)
  const rewardSubject = selectedChoices.rewardSubject?.label || core.rewardSubject || careSubject
  const rewardVerb = selectedChoices.rewardVerb?.label || core.rewardVerb || 'smiled'
  const rewardFeeling = selectedChoices.feeling?.label || selectedChoices.rewardFeeling?.label || core.rewardFeeling || core.feeling || 'happy'

  return {
    coreId: core.id,
    themeFamily: core.themeFamily,
    careSubject,
    caredAbout: careSubject,
    careAdjective: selectedChoices.adjective?.label || core.companionAdjective || defaultHookAdjective(careSubject, needObject, problemWord),
    needObject,
    goalSubject: careSubject,
    goalVerb,
    goalObject,
    problemObject,
    problemWord,
    helper,
    attemptVerb,
    attemptObject: problemObject,
    climaxVerb,
    climaxObject: problemObject,
    rewardSubject,
    rewardVerb,
    rewardFeeling,
  }
}

function objectConnectedToNeedOrGoal(object, bundle = {}) {
  const clean = String(object || '').toLowerCase()
  if (!clean) return false
  return [bundle.needObject, bundle.goalObject, bundle.careSubject].some((item) => String(item || '').toLowerCase() === clean)
}

export function validateCoreBundle(bundle = {}) {
  const errors = []
  if (!bundle.careSubject) errors.push({ type: 'missing-care-subject', message: 'Bundle has no care subject.' })
  if (!bundle.needObject) errors.push({ type: 'missing-need-object', message: 'Bundle has no need object.' })
  if (!bundle.problemObject) errors.push({ type: 'missing-problem-object', message: 'Bundle has no problem object.' })
  ;[
    ['careSubject', bundle.careSubject],
    ['needObject', bundle.needObject],
    ['goalObject', bundle.goalObject],
    ['problemObject', bundle.problemObject],
    ['helper', bundle.helper],
    ['attemptObject', bundle.attemptObject],
    ['climaxObject', bundle.climaxObject],
    ['rewardSubject', bundle.rewardSubject],
  ].forEach(([field, value]) => {
    if (!isSafeConcreteObject(value, { studentName: bundle.studentName })) {
      errors.push({ type: 'unsafe-object-field', field, message: `Unsafe object field "${field}": "${value}".` })
    }
  })
  if (bundle.rewardSubject && bundle.careSubject && bundle.rewardSubject !== bundle.careSubject) {
    errors.push({ type: 'reward-subject-drift', message: `Reward subject "${bundle.rewardSubject}" differs from care subject "${bundle.careSubject}".` })
  }
  if (bundle.goalObject && !objectConnectedToNeedOrGoal(bundle.goalObject, bundle)) {
    errors.push({ type: 'goal-object-drift', message: `Goal object "${bundle.goalObject}" is not the care subject or need object.` })
  }
  if (bundle.problemObject && !objectConnectedToNeedOrGoal(bundle.problemObject, bundle)) {
    errors.push({ type: 'problem-object-drift', message: `Problem object "${bundle.problemObject}" does not block the need or goal.` })
  }
  if (bundle.attemptObject && bundle.problemObject && bundle.attemptObject !== bundle.problemObject) {
    errors.push({ type: 'attempt-object-drift', message: `Attempt object "${bundle.attemptObject}" differs from problem object "${bundle.problemObject}".` })
  }
  if (bundle.climaxObject && bundle.problemObject && bundle.climaxObject !== bundle.problemObject) {
    errors.push({ type: 'climax-object-drift', message: `Climax object "${bundle.climaxObject}" differs from problem object "${bundle.problemObject}".` })
  }
  return { ok: errors.length === 0, errors }
}

export function repairCoreBundle(bundle = {}) {
  if (!isSafeConcreteObject(bundle.needObject, { studentName: bundle.studentName })) {
    throw new Error(`Level 3 bundle is missing a concrete need object for ${bundle.subThemeId || bundle.themeFamily || 'theme'}; refusing to use fallback content.`)
  }
  if (!isSafeConcreteObject(bundle.careSubject, { studentName: bundle.studentName })) {
    throw new Error(`Level 3 bundle is missing a concrete care subject for ${bundle.subThemeId || bundle.themeFamily || 'theme'}; refusing to use fallback content.`)
  }
  if (!isSafeConcreteObject(bundle.helper, { studentName: bundle.studentName })) {
    throw new Error(`Level 3 bundle is missing a concrete helper for ${bundle.subThemeId || bundle.themeFamily || 'theme'}; refusing to use fallback content.`)
  }
  const safeNeedObject = bundle.needObject
  const safeCareSubject = bundle.careSubject
  const safeHelper = bundle.helper
  const rawProblemObject = objectConnectedToNeedOrGoal(bundle.problemObject, { ...bundle, needObject: safeNeedObject, careSubject: safeCareSubject })
    ? bundle.problemObject
    : safeNeedObject
  const problemObject = isSafeConcreteObject(rawProblemObject, { studentName: bundle.studentName }) ? rawProblemObject : safeNeedObject
  const safeProblemWord = preschoolProblemWord(bundle.problemWord, problemObject)
  const safeGoalVerb = preschoolGoalVerb(bundle.goalVerb, safeNeedObject)
  const safeAttemptVerb = preschoolActionVerb(bundle.attemptVerb || bundle.actionVerb, safeProblemWord, problemObject)
  return {
    ...bundle,
    careSubject: safeCareSubject,
    needObject: safeNeedObject,
    helper: safeHelper,
    rewardSubject: safeCareSubject,
    goalSubject: safeCareSubject,
    goalVerb: safeGoalVerb,
    goalObject: objectConnectedToNeedOrGoal(bundle.goalObject, { ...bundle, careSubject: safeCareSubject, needObject: safeNeedObject }) && isSafeConcreteObject(bundle.goalObject, { studentName: bundle.studentName }) ? bundle.goalObject : safeNeedObject,
    problemObject,
    problemWord: safeProblemWord,
    attemptVerb: safeAttemptVerb,
    attemptObject: problemObject,
    climaxObject: problemObject,
    resultWord: preschoolResultWord(bundle.resultWord),
  }
}

function parseStoryCoherenceFromLines(storyLines = []) {
  const lines = Array.isArray(storyLines) ? storyLines : []
  const cleanObject = (value) => String(value || '')
    .replace(/^(?:up|on)\s+(?:a|an|the)\s+/i, '')
    .replace(/^(?:up|on)\s+/i, '')
    .trim()
  const hookLine = lines.find((line) => /\bneeded\b/i.test(line)) || ''
  const goalLine = lines.find((line) => /\bwanted to\b/i.test(line)) || ''
  const problemLine = lines.find((line) => /^The\b.+\b(?:was|were)\b/i.test(line)) || ''
  const attemptLine = lines.find((line) => /\band the\b.+\b(tapped|clapped|sang|painted|rolled|built|fixed|cleaned|cleared|pulled|filled|carried|opened|watered|stirred|packed|guided|waved|shared)\b/i.test(line)) || ''
  const climaxLine = lines.find((line) => /\bmade the\b|\bfixed the\b|\bcleared the\b|\bfinished the\b|\bopened the\b|At last\b/i.test(line)) || ''
  const rewardLine = lines.find((line) => /^The\b.+\b(ate|drank|cheered|smiled|clapped|rested|sang|beeped|wagged|waved|hopped|played|listened|glowed|flew|rolled|danced|laughed|jumped)\b/i.test(line)) || ''
  const hook = hookLine.match(/\bA\s+(?:\w+\s+)?(.+?)\s+needed\s+(?:a|an|the)?\s*([^.!?]+?)(?:\s+near\b|[.!?]|$)/i)
  const goal = goalLine.match(/\bwanted to\s+(turn on|pick up|clean up|[a-z]+)\s+(?:a|an|the)?\s*([^.!?]+?)(?:\s+near\b|[.!?]|$)/i)
  const problem = problemLine.match(/^The\s+(.+?)\s+(?:was|were)\s+([^.!?]+?)(?:\s+near\b|[.!?]|$)/i)
  const attempt = attemptLine.match(/\b(?:tapped|clapped|sang|painted|rolled|built|fixed|cleaned|cleared|pulled|filled|carried|opened|watered|stirred|packed|guided|waved|shared)\s+(?:a|an|the)?\s*([^.!?]+?)(?:\s+near\b|[.!?]|$)/i)
  const climax = climaxLine.match(/\b(?:made|fixed|cleared|finished|opened)\s+(?:a|an|the)?\s*([^.!?]+?)(?:\s+near\b|[.!?]|$)/i)
  const reward = rewardLine.match(/^The\s+(.+?)\s+(?:ate|drank|cheered|smiled|clapped|rested|sang|beeped|wagged|waved|hopped|played|listened|glowed|flew|rolled|danced|laughed|jumped)\b/i)

  return {
    careSubject: hook?.[1]?.trim(),
    needObject: hook?.[2]?.trim(),
    goalVerb: goal?.[1]?.trim(),
    goalObject: cleanObject(goal?.[2]),
    problemObject: cleanObject(problem?.[1]),
    problemWord: problem?.[2]?.trim(),
    attemptObject: cleanObject(attempt?.[1]),
    climaxObject: cleanObject(climax?.[1]),
    rewardSubject: reward?.[1]?.trim(),
  }
}

export function validateStoryCoreCoherence(storyMemory = {}, storyLines = []) {
  const parsed = parseStoryCoherenceFromLines(storyLines)
  const sourceBundle = storyMemory.coherenceBundle || storyMemory.bundle || storyMemory
  const bundle = repairCoreBundle(buildCoherentCoreBundle({
    ...sourceBundle,
    caredAbout: sourceBundle.careSubject || sourceBundle.caredAbout || parsed.careSubject,
    needObject: sourceBundle.needObject || parsed.needObject,
    goalVerb: sourceBundle.goalVerb || parsed.goalVerb,
    goalObject: sourceBundle.goalObject || parsed.goalObject,
    problemObject: sourceBundle.problemObject || parsed.problemObject,
    problemWord: sourceBundle.problemWord || parsed.problemWord,
    actionObject: sourceBundle.actionObject || parsed.attemptObject,
    resultObject: sourceBundle.resultObject || parsed.climaxObject,
    rewardSubject: sourceBundle.rewardSubject || parsed.rewardSubject,
  }))
  const errors = [...validateCoreBundle(bundle).errors]
  const same = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase()
  const connected = (object) => same(object, bundle.careSubject) || same(object, bundle.needObject) || same(object, bundle.goalObject)

  if (parsed.careSubject && parsed.rewardSubject && !same(parsed.careSubject, parsed.rewardSubject)) {
    errors.push({ type: 'reward-subject-drift', message: `Hook subject "${parsed.careSubject}" but reward subject "${parsed.rewardSubject}".` })
  }
  if (parsed.goalObject && parsed.careSubject && parsed.needObject && !same(parsed.goalObject, parsed.careSubject) && !same(parsed.goalObject, parsed.needObject)) {
    errors.push({ type: 'goal-object-drift', message: `Goal object "${parsed.goalObject}" does not directly help "${parsed.careSubject}" or "${parsed.needObject}".` })
  }
  if (parsed.problemObject && !connected(parsed.problemObject)) {
    errors.push({ type: 'problem-object-drift', message: `Problem object "${parsed.problemObject}" is not connected to the hook or goal.` })
  }
  if (parsed.attemptObject && parsed.problemObject && !same(parsed.attemptObject, parsed.problemObject)) {
    errors.push({ type: 'attempt-object-drift', message: `Attempt object "${parsed.attemptObject}" differs from problem object "${parsed.problemObject}".` })
  }
  if (parsed.climaxObject && parsed.problemObject && !same(parsed.climaxObject, parsed.problemObject)) {
    errors.push({ type: 'climax-object-drift', message: `Climax object "${parsed.climaxObject}" differs from problem object "${parsed.problemObject}".` })
  }

  return {
    ok: errors.length === 0,
    errors,
    bundle,
    parsed,
  }
}

function coreFromTuple(tuple, family, pack, selectedThemeId = '') {
  const source = normalizeCoreInput(tuple)
  const {
    id,
    cue,
    companion: caredAbout,
    needObject,
    goalVerb,
    problemObject,
    problemWord,
    helper,
    actionVerb,
    resultWord,
    rewardVerb,
    feeling,
  } = source
  const goalObject = goalVerb === 'feed' || goalVerb === 'help' || goalVerb === 'save' || goalVerb === 'plant' ? caredAbout : needObject
  const climaxType = preschoolClimaxType(EXPLICIT_CLIMAX_TYPES[id] || source.climaxType || inferClimaxType({ goalVerb, actionVerb, resultWord, problemWord }))
  const narrativeObject = source.narrativeObject || (climaxType === 'completed' ? needObject : problemObject)
  const safeResultWord = safeResultWordForType(resultWord, climaxType)
  const resultWordAlternatives = uniqueList([safeResultWord, ...(source.resultWordAlternatives || RESULT_WORD_ALTERNATIVES[climaxType] || ['ready', 'safe', 'done'])])
  const core = {
    id: `${family}-${id}`,
    themeId: selectedThemeId || family,
    themeFamily: family,
    visualCue: cue,
    background: pack.background,
    companion: caredAbout,
    companionNeed: needObject,
    companionAdjective: defaultHookAdjective(caredAbout, needObject, problemWord),
    caredAbout,
    needObject,
    goalVerb,
    goalObject,
    problemObject,
    problemWord,
    problemAlternatives: uniqueList([...(source.problemAlternatives || problemAlternativesFor(problemWord))]),
    helper,
    helperOptions: uniqueList([helper, ...pack.helpers]),
    actionVerb,
    actionAlternatives: uniqueList([...(source.actionAlternatives || actionAlternativesFor(actionVerb, climaxType))]),
    narrativeObject,
    resultObject: narrativeObject,
    resultWord: safeResultWord,
    resultWordAlternatives,
    climaxVerb: climaxVerbFor(safeResultWord, problemWord, actionVerb),
    climaxType,
    climaxTemplate: climaxTemplateForType(climaxType),
    rewardVerb,
    rewardSubject: caredAbout,
    rewardVerbAlternatives: uniqueList([...(source.rewardVerbAlternatives || rewardVerbAlternativesFor(rewardVerb, caredAbout))]),
    rewardFeeling: feeling,
    feelingAlternatives: uniqueList([...(source.feelingAlternatives || [feeling, 'happy', 'proud', 'brave', 'kind', 'glad', 'safe'])]),
    feeling,
    places: pack.places,
    placeObjects: pack.placeObjects || pack.places,
    wearables: pack.wearables,
    adjectives: pack.adjectives,
    wearableAdjectives: pack.wearableAdjectives || pack.adjectives,
    characterAdjectives: pack.characterAdjectives || pack.adjectives,
    objectAdjectives: pack.objectAdjectives || pack.adjectives,
    helpers: uniqueList([helper, ...pack.helpers]),
    companionAlternatives: careSubjectOptions(family).filter((item) => item !== caredAbout),
    emotionalHooks: {
      setting: `${capitalizeFirst(withArticle(`${defaultHookAdjective(caredAbout, needObject, problemWord)} ${caredAbout}`))} needed ${withArticle(needObject)}.`,
      goal: `{name} wanted to ${goalVerb} the ${narrativeObject}.`,
      problem: `But the ${problemObject} was ${problemWord}.`,
      attempt: `{name} got an idea from the ${shortHelper(helper)}.`,
      climax: `At last, the ${narrativeObject} changed.`,
      solution: `The ${caredAbout} ${rewardVerb} and felt ${feeling}.`,
      ending: `{name} felt proud of the story {name} made.`,
    },
    fullStory: {
      hook: `${capitalizeFirst(withArticle(`${defaultHookAdjective(caredAbout, needObject, problemWord)} ${caredAbout}`))} needed ${withArticle(needObject)}.`,
      goal: `{name} wanted to ${goalVerb} the ${narrativeObject}.`,
      problem: `The ${problemObject} was ${problemWord}.`,
      attempt: `{name} ${pastActionVerb(actionVerb)} the ${problemObject} while the ${shortHelper(helper)} gave an idea.`,
      climax: fillTemplate(climaxTemplateForType(climaxType), { name: '{name}', resultObject: narrativeObject, resultWord: safeResultWord, placeObject: (pack.placeObjects || pack.places)[0] }),
      solution: `The ${caredAbout} ${rewardVerb} and felt ${feeling}.`,
    },
  }
  return {
    ...core,
    coherenceBundle: buildCoherentCoreBundle(core),
  }
}

function defaultHookAdjective(caredAbout, needObject, problemWord) {
  if (/\b(food|carrot|snack|cake|cookie|sandwich|water|juice|bread)\b/i.test(`${needObject} ${problemWord}`)) return 'hungry'
  if (/\b(scarf|mitten|coat|snow|ice)\b/i.test(`${needObject} ${problemWord}`)) return 'cold'
  if (/\b(team|teammate|player|friend|class)\b/i.test(caredAbout)) return 'kind'
  return 'gentle'
}

function inferClimaxType({ goalVerb, actionVerb, resultWord, problemWord }) {
  const text = `${goalVerb} ${actionVerb} ${resultWord} ${problemWord}`.toLowerCase()
  if (/\b(lost|missing|gone)\b/.test(text)) return 'fixed'
  if (/\bfound\b/.test(text)) return 'fixed'
  if (/\b(free|pulled|stuck)\b/.test(text)) return 'freed'
  if (/\b(open|opened|blocked|closed)\b/.test(text)) return 'opened'
  if (/\b(clear|cleared|standing|fallen|messy|spilled)\b/.test(text)) return 'cleared'
  return 'fixed'
}

function safeResultWordForType(resultWord, climaxType) {
  const clean = String(resultWord || '').toLowerCase()
  const replacements = {
    cleared: { cool: 'clear', quiet: 'clear', warm: 'clear' },
    opened: { warm: 'open' },
    fixed: { quiet: 'fixed', cool: 'ready', warm: 'ready' },
    freed: { high: 'free', cool: 'free', warm: 'free' },
    completed: { cool: 'ready', warm: 'ready', quiet: 'ready', high: 'ready' },
    found: { found: 'ready', back: 'ready', here: 'ready', nearby: 'ready' },
  }
  return preschoolResultWord(replacements[climaxType]?.[clean] || resultWord)
}

function climaxTemplateForType(type) {
  return ({
    found: '{name} got the {resultObject} {resultWord} near the {placeObject}.',
    freed: 'At last, {name} helped the {resultObject} get {resultWord}.',
    opened: '{name} opened the {resultObject}, and it was {resultWord} at last.',
    cleared: '{name} cleared the {resultObject}. It was {resultWord} at last.',
    completed: '{name} finished the {resultObject}. It was {resultWord} at last.',
    fixed: '{name} fixed the {resultObject}. It was {resultWord} again.',
  })[type] || '{name} fixed the {resultObject}. It was {resultWord} again.'
}

function getStoryCores(round, storyContext = {}) {
  const family = getLevel3ThemeFamily(round, storyContext)
  const pack = CORE_LIBRARY[family] || CORE_LIBRARY.forest
  const selectedThemeId = storyContext.theme?.id || storyContext.themeId || round.theme || family
  return pack.cores.map((core) => coreFromTuple(core, family, pack, selectedThemeId))
}

function getSelectedMemory(storyContext, key) {
  return getSelectedMadLib(storyContext, key)?.level3StoryMemory || {}
}

function getLevel3StoryMemory(name, round, storyContext = {}) {
  const beatMemories = {
    hero: getSelectedMemory(storyContext, 'Hero'),
    setting: getSelectedMemory(storyContext, 'Setting'),
    goal: getSelectedMemory(storyContext, 'Goal'),
    problem: getSelectedMemory(storyContext, 'Problem'),
    helper: getSelectedMemory(storyContext, 'Helper'),
    attempt: getSelectedMemory(storyContext, 'Attempt'),
    climax: getSelectedMemory(storyContext, 'Climax'),
    solution: getSelectedMemory(storyContext, 'Solution'),
    endingFeeling: getSelectedMemory(storyContext, 'EndingFeeling'),
  }
  const identityLocks = {
    caredAbout: beatMemories.setting?.caredAbout
      || beatMemories.goal?.caredAbout
      || beatMemories.attempt?.caredAbout
      || null,
    needObject: beatMemories.setting?.needObject
      || beatMemories.goal?.needObject
      || beatMemories.problem?.needObject
      || null,
    goalObject: beatMemories.goal?.goalObject
      || null,
    helper: beatMemories.helper?.helper
      || beatMemories.attempt?.helper
      || beatMemories.endingFeeling?.helper
      || storyContext.selectedHelper?.label
      || null,
    problemObject: beatMemories.problem?.problemObject
      || beatMemories.attempt?.actionObject
      || beatMemories.climax?.resultObject
      || null,
    rewardSubject: beatMemories.solution?.rewardSubject
      || beatMemories.solution?.caredAbout
      || null,
  }
  const flatMemory = {
    studentName: titleCaseName(name || storyContext.name),
    themeFamily: getLevel3ThemeFamily(round, storyContext),
    coreId: storyContext.lockedThreadId,
    ...beatMemories.hero,
    ...beatMemories.setting,
    ...beatMemories.goal,
    ...beatMemories.problem,
    ...beatMemories.helper,
    ...beatMemories.attempt,
    ...beatMemories.climax,
    ...beatMemories.solution,
    ...beatMemories.endingFeeling,
  }
  return {
    ...flatMemory,
    identityLocks,
    caredAbout: identityLocks.caredAbout || flatMemory.caredAbout,
    needObject: identityLocks.needObject || flatMemory.needObject,
    goalObject: identityLocks.goalObject || flatMemory.goalObject,
    helper: identityLocks.helper || flatMemory.helper,
    problemObject: identityLocks.problemObject || flatMemory.problemObject,
    rewardSubject: identityLocks.rewardSubject || flatMemory.rewardSubject || identityLocks.caredAbout || flatMemory.caredAbout,
  }
}

function chooseCore(cores, memory, shuffleIndex = 0) {
  return cores.find((core) => core.id === memory.coreId)
    || cores[Math.abs(shuffleIndex) % cores.length]
    || coreFromTuple(CORE_LIBRARY.forest.cores[0], 'forest', CORE_LIBRARY.forest)
}

function careSubjectOptions(family) {
  return ({
    forest: ['deer', 'bird', 'bunny', 'friend'],
    party: ['friend', 'birthday friend', 'party friend'],
    sports: ['teammate', 'team', 'player'],
    castle: ['friend', 'dragon', 'knight'],
    food: ['friend', 'baker', 'chef'],
    space: ['robot', 'astronaut', 'friend'],
    school: ['class', 'friend', 'teacher'],
    snow: ['friend', 'penguin', 'sled buddy'],
    pirate: ['captain', 'parrot', 'ship friend'],
    animal: ['puppy', 'bird', 'kitten', 'dog'],
    community: ['neighbor', 'helper', 'crossing guard'],
    desert: ['camel', 'friend', 'guide'],
  })[family] || ['friend']
}

function removeRepeatedStarters(options, blockedOptions) {
  const blockedStarters = new Set(
    (blockedOptions || [])
      .map((item) => String(item || '').trim().split(/\s+/)[0]?.toLowerCase())
      .filter(Boolean),
  )
  return (options || []).filter((item) => {
    const firstWord = String(item || '').trim().split(/\s+/)[0]?.toLowerCase()
    return !blockedStarters.has(firstWord)
  })
}

function dedupeLabels(items) {
  const seen = new Set()
  return (items || []).filter((item) => {
    const key = String(item || '').trim().toLowerCase()
    if (!key || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function dedupeWordBankByLabelAndRole(words) {
  const seenByBlank = {}
  return (words || []).filter((wordItem) => {
    const blankId = String(wordItem.blankId || wordItem.semanticRole || '').trim().toLowerCase()
    const labelKey = String(wordItem.label || '').trim().toLowerCase()
    if (!labelKey) return false
    if (!seenByBlank[blankId]) seenByBlank[blankId] = new Set()
    if (seenByBlank[blankId].has(labelKey)) return false
    seenByBlank[blankId].add(labelKey)
    return true
  })
}

const WORD_TAXONOMY_SEEDS = {
  animals: ['deer', 'bunny', 'bird', 'squirrel', 'turtle', 'dragon', 'penguin', 'puppy', 'dog', 'kitten', 'camel', 'parrot', 'fox', 'hedgehog', 'rabbit'],
  people: ['friend', 'teammate', 'team', 'player', 'class', 'children', 'runner', 'goalie', 'neighbor', 'helper', 'captain', 'astronaut', 'baker'],
  occupations: ['coach', 'chef', 'teacher', 'ranger', 'guide', 'guard', 'doctor', 'captain', 'sailor', 'zookeeper', 'scout'],
  wearables: ['hat', 'helmet', 'backpack', 'badge', 'crown', 'cape', 'shoes', 'boots', 'gloves', 'coat', 'scarf', 'jersey', 'apron', 'smock', 'vest', 'cap'],
  food: ['food', 'carrot', 'snack', 'cake', 'cookie', 'sandwich', 'bread', 'water', 'juice', 'batter', 'feast', 'berries', 'soup', 'pancakes', 'fruit'],
  places: ['room', 'station', 'base', 'field', 'bench', 'floor', 'line', 'courtyard', 'tower', 'hall', 'kitchen', 'table', 'counter', 'hill', 'path', 'village', 'fort', 'ship', 'cove', 'beach', 'dock', 'rug', 'corner', 'street', 'square', 'camp', 'oasis', 'dune', 'trail', 'creek', 'clearing', 'patch'],
  structures: ['bridge', 'gate', 'tower', 'fort', 'ship', 'station', 'base', 'bench', 'table', 'counter', 'path', 'street', 'nest', 'floor', 'court', 'dock', 'window', 'cabin', 'castle', 'cave', 'wall', 'fountain'],
  tools: ['key', 'map', 'spoon', 'pencil', 'brush', 'whistle', 'flag', 'rope', 'toolbox', 'tool kit', 'recipe', 'book', 'note', 'card', 'light', 'jar', 'pole', 'drum', 'speaker', 'lantern', 'bell', 'bells', 'signal', 'banner', 'kite'],
  readable: ['book', 'map', 'recipe', 'note', 'card', 'scorecard'],
  crossable: ['bridge', 'path', 'street', 'trail', 'creek', 'gate'],
  openable: ['gate', 'door', 'box', 'chest'],
  fixable: ['bridge', 'gate', 'nest', 'rocket', 'pencil', 'whistle', 'rope', 'flag', 'sign', 'cart', 'toy', 'bowl', 'shoe', 'speaker', 'helmet', 'perch', 'light', 'lantern', 'bell', 'bells', 'signal', 'scoreboard', 'cone', 'window', 'fountain', 'banner', 'kite'],
  movable: ['sled', 'ball', 'box', 'cart', 'rope', 'flag', 'mitten', 'scarf', 'spoon', 'key', 'map', 'book', 'gift', 'balloon', 'toy', 'shoe', 'cone', 'toolbox', 'banner', 'kite', 'drum', 'lantern', 'bell', 'jar'],
}

const CATEGORY_FLAGS = {
  animal: 'isAnimal',
  livingThing: 'isLivingThing',
  person: 'isPerson',
  occupation: 'isOccupation',
  wearable: 'isWearable',
  food: 'isFood',
  place: 'isPlace',
  structure: 'isStructure',
  tool: 'isTool',
  readable: 'isReadable',
  crossable: 'isCrossable',
  openable: 'isOpenable',
  fixable: 'isFixable',
  movable: 'isMovable',
  edible: 'isEdible',
  helper: 'isHelperCandidate',
  helperCandidate: 'isHelperCandidate',
}

const TAXONOMY_DEFAULTS = {
  semanticCategories: [],
  objectTypes: [],
  allowedActions: [],
  blockedActions: [],
  allowedProblemWords: [],
  blockedProblemWords: [],
  allowedAdjectives: [],
  isLivingThing: false,
  isPerson: false,
  isAnimal: false,
  isOccupation: false,
  isWearable: false,
  isFood: false,
  isPlace: false,
  isStructure: false,
  isTool: false,
  isReadable: false,
  isCrossable: false,
  isOpenable: false,
  isFixable: false,
  isMovable: false,
  isEdible: false,
  isHelperCandidate: false,
}

function taxonomyHas(label, bucket) {
  const clean = String(label || '').toLowerCase()
  return (WORD_TAXONOMY_SEEDS[bucket] || []).some((seed) => clean === seed || clean.includes(seed))
}

function uniqueList(items) {
  return [...new Set((items || []).filter(Boolean))]
}

export function classifyWord(wordInput = {}, partOfSpeechArg, semanticRoleArg, coreArg, extraArg = {}) {
  const source = typeof wordInput === 'string'
    ? { label: wordInput, partOfSpeech: partOfSpeechArg, semanticRole: semanticRoleArg, themeFamily: coreArg?.themeFamily, ...extraArg }
    : { ...wordInput }
  const label = String(source.label || source.text || '').trim()
  const clean = label.toLowerCase()
  const partOfSpeech = source.partOfSpeech || partOfSpeechArg || 'word'
  const semanticRole = source.semanticRole || semanticRoleArg || source.blankType || ''
  const objectType = source.objectType || ''
  const categories = new Set([semanticRole, objectType, ...(source.semanticCategories || []), ...(source.objectTypes || [])].filter(Boolean))
  const flags = { ...TAXONOMY_DEFAULTS }

  if (partOfSpeech === 'place' || semanticRole === 'place' || taxonomyHas(clean, 'places')) {
    categories.add('place')
    flags.isPlace = true
  }
  if (partOfSpeech === 'helper' || semanticRole === 'helper') {
    categories.add('helper')
    categories.add('person')
    flags.isHelperCandidate = true
    flags.isPerson = true
  }
  if (taxonomyHas(clean, 'animals') || objectType === 'livingThing') {
    categories.add('animal')
    categories.add('livingThing')
    flags.isAnimal = true
    flags.isLivingThing = true
  }
  if (taxonomyHas(clean, 'people') || taxonomyHas(clean, 'occupations')) {
    categories.add('person')
    categories.add('livingThing')
    flags.isPerson = true
    flags.isLivingThing = true
  }
  if (taxonomyHas(clean, 'occupations')) {
    categories.add('occupation')
    categories.add('helper')
    flags.isOccupation = true
    flags.isHelperCandidate = true
  }
  if (taxonomyHas(clean, 'wearables') || objectType === 'wearable' || semanticRole === 'wearable') {
    categories.add('wearable')
    flags.isWearable = true
  }
  if (taxonomyHas(clean, 'food') || objectType === 'neededObject' && /food|carrot|snack|cake|cookie|sandwich|water|juice|bread|feast/i.test(clean)) {
    categories.add('food')
    categories.add('edible')
    flags.isFood = true
    flags.isEdible = true
  }
  if (taxonomyHas(clean, 'structures') || objectType === 'placeObject') {
    categories.add('structure')
    flags.isStructure = true
  }
  if (taxonomyHas(clean, 'tools')) {
    categories.add('tool')
    flags.isTool = true
  }
  if (taxonomyHas(clean, 'readable')) {
    categories.add('readable')
    flags.isReadable = true
  }
  if (taxonomyHas(clean, 'crossable')) {
    categories.add('crossable')
    flags.isCrossable = true
  }
  if (taxonomyHas(clean, 'openable')) {
    categories.add('openable')
    flags.isOpenable = true
  }
  if (taxonomyHas(clean, 'fixable')) {
    categories.add('fixable')
    flags.isFixable = true
  }
  if (taxonomyHas(clean, 'movable')) {
    categories.add('movable')
    flags.isMovable = true
  }
  if (semanticRole === 'wearableAdjective') categories.add('wearableAdjective')
  if (semanticRole === 'characterAdjective') categories.add('characterAdjective')
  if (semanticRole === 'objectAdjective') categories.add('objectAdjective')
  if (semanticRole === 'problemWord') categories.add('problemWord')
  if (semanticRole === 'goalVerb' || semanticRole === 'actionVerb' || semanticRole === 'rewardVerb') categories.add('verb')
  if (semanticRole === 'feeling') categories.add('feeling')

  Object.entries(CATEGORY_FLAGS).forEach(([category, flag]) => {
    if (categories.has(category)) flags[flag] = true
  })

  let allowedActions = []
  let blockedActions = []
  let allowedProblemWords = []
  let blockedProblemWords = []
  let allowedAdjectives = []

  if (flags.isAnimal || flags.isPerson || flags.isLivingThing) {
    allowedActions.push('feed', 'help', 'tap', 'share', 'teach', 'calm', 'start', 'wake', 'warm', 'cool')
    blockedActions.push('wear', 'open', 'cross', 'fix')
    allowedProblemWords.push('hungry', 'stuck', 'tired', 'cold', 'sad', 'sleepy', 'too sleepy', 'too hot', 'too cold', 'too loud', 'too quiet')
    blockedProblemWords.push('broken')
    allowedAdjectives.push('characterAdjective')
  }
  if (flags.isWearable) {
    allowedActions.push('wear', 'tap', 'share')
    blockedActions.push('feed', 'eat', 'cross')
    allowedProblemWords.push('wet', 'stuck', 'tangled', 'too small', 'too plain', 'wobbly')
    blockedProblemWords.push('hungry')
    allowedAdjectives.push('wearableAdjective')
  }
  if (flags.isFood || flags.isEdible) {
    allowedActions.push('feed', 'eat', 'share', 'tap', 'make', 'clean', 'fix')
    blockedActions.push('wear', 'cross', 'open')
    allowedProblemWords.push('spilled', 'empty', 'broken', 'messy', 'too hot', 'too cold', 'too flat', 'too plain', 'not ready')
    allowedAdjectives.push('objectAdjective')
  }
  if (flags.isStructure || flags.isFixable || flags.isTool || flags.isMovable || flags.isReadable) {
    allowedActions.push('tap', 'fix', 'clean', 'clear', 'pull', 'carry', 'read', 'light', 'ring', 'raise', 'start', 'paint', 'sort', 'steady', 'open', 'build', 'roll', 'move', 'bounce', 'wave', 'pat')
    blockedActions.push('feed', 'eat', 'wear')
    allowedProblemWords.push('broken', 'stuck', 'blocked', 'wet', 'closed', 'dark', 'foggy', 'muddy', 'tangled', 'too bright', 'too crowded', 'too crumbly', 'too dim', 'too dry', 'too faint', 'too high', 'too loud', 'too low', 'too messy', 'too noisy', 'too plain', 'too quiet', 'too sleepy', 'too slow', 'too wobbly', 'wobbly', 'sleepy')
    blockedProblemWords.push('hungry')
    allowedAdjectives.push('objectAdjective')
  }
  if (flags.isCrossable) allowedActions.push('cross', 'clear')
  if (flags.isOpenable) allowedActions.push('open')
  if (flags.isFood || flags.isReadable || /\b(gift|toy|treat|present|paper)\b/i.test(clean)) allowedActions.push('share', 'give')
  if (semanticRole === 'goalVerb' || semanticRole === 'actionVerb' || semanticRole === 'rewardVerb') allowedActions.push(clean)

  return {
    ...source,
    label,
    text: source.text || label,
    partOfSpeech,
    semanticRole,
    objectType,
    ...TAXONOMY_DEFAULTS,
    ...flags,
    semanticCategories: uniqueList([...categories]),
    objectTypes: uniqueList([objectType, ...categories]),
    allowedActions: uniqueList([...(source.allowedActions || []), ...allowedActions]),
    blockedActions: uniqueList([...(source.blockedActions || []), ...blockedActions]),
    allowedProblemWords: uniqueList([...(source.allowedProblemWords || []), ...allowedProblemWords]),
    blockedProblemWords: uniqueList([...(source.blockedProblemWords || []), ...blockedProblemWords]),
    allowedAdjectives: uniqueList([...(source.allowedAdjectives || []), ...allowedAdjectives]),
  }
}

function readableRoleLabel(blankDefOrWord = {}) {
  const label = blankDefOrWord.blankLabel || blankDefOrWord.label || ''
  return String(label || 'story word').toLowerCase()
}

function defaultCharacterAdjective(core) {
  if (/\b(food|carrot|snack|sandwich|water)\b/i.test(`${core.needObject} ${core.problemObject}`)) return 'hungry'
  if (/\b(team|teammate|player)\b/i.test(core.caredAbout)) return 'tired'
  if (/\bclass|teacher\b/i.test(core.caredAbout)) return 'quiet'
  if (/\b(dragon|knight|captain|guard)\b/i.test(core.caredAbout)) return 'brave'
  if (/\b(kitten|puppy|bird|bunny|penguin|camel|turtle)\b/i.test(core.caredAbout)) return 'gentle'
  return core.characterAdjectives?.[0] || 'kind'
}

function shortHelper(helper = '') {
  const clean = String(helper).trim()
  return clean.split(/\s+/).slice(-1)[0] || clean || 'helper'
}

function word(text, partOfSpeech, semanticRole, core, extra = {}) {
  const taxonomy = classifyWord(text, partOfSpeech, semanticRole, core, extra)
  return {
    id: `${core.id}-${semanticRole}-${text}`,
    label: text,
    text,
    sentenceText: text,
    partOfSpeech,
    semanticRole,
    blankType: semanticRole,
    allowedRole: semanticRole,
    themeFamily: core.themeFamily,
    threadId: core.id,
    coreId: core.id,
    storyThread: core,
    canFillBlankIds: [],
    ...taxonomy,
    ...extra,
  }
}

function nounWord(text, role, core, objectType = 'thing') {
  return word(text, 'noun', role, core, { objectType })
}

function verbWord(text, role, core, actionType = text) {
  return word(text, 'verb', role, core, { actionType })
}

function optionWords(items, partOfSpeech, role, core, extra = {}) {
  return dedupeLabels(items).map((item) => word(item, partOfSpeech, role, core, extra))
}

const WEARABLE_PREFIX_WORDS = new Set([
  'blue',
  'bright',
  'bouncy',
  'clean',
  'colorful',
  'cool',
  'dry',
  'fluffy',
  'funny',
  'glowing',
  'golden',
  'green',
  'helpful',
  'leafy',
  'lucky',
  'muddy',
  'new',
  'rainbow',
  'royal',
  'salty',
  'shiny',
  'silver',
  'small',
  'soft',
  'sparkly',
  'striped',
  'tiny',
  'warm',
])

function wearableNounLabel(label = '') {
  const words = String(label || '').trim().split(/\s+/).filter(Boolean)
  while (words.length > 1 && WEARABLE_PREFIX_WORDS.has(words[0].toLowerCase())) {
    words.shift()
  }
  return words.join(' ')
}

function goalVerbAlternativesForCore(core) {
  return ({
    feed: ['feed', 'share', 'help'],
    help: ['help', 'tap', 'share'],
    find: ['tap', 'start', 'help'],
    fix: ['fix', 'tap', 'build'],
    share: ['share', 'give', 'carry'],
    clean: ['clean', 'sort', 'wipe'],
    build: ['build', 'stack', 'fix'],
    open: ['open', 'tap', 'pull'],
    read: ['read', 'tap', 'share'],
    make: ['make', 'stir', 'share'],
    score: ['score', 'kick', 'roll'],
    pull: ['pull', 'carry', 'roll'],
    bring: ['bring', 'carry', 'share'],
    plant: ['plant', 'water', 'pat'],
  })[normalizeAction(core?.goalVerb)] || [core?.goalVerb, 'tap', 'help'].filter(Boolean)
}

const MIN_CHOICES_PER_BLANK = 3

function blankDef(id, label, partOfSpeech, semanticRole, choices, extra = {}) {
  const choicePool = choices.map((choice) => ({ ...choice, canFillBlankIds: [...new Set([...(choice.canFillBlankIds || []), id])] }))
  if (import.meta.env?.DEV && choicePool.length < MIN_CHOICES_PER_BLANK) {
    console.warn(
      `[Level3] Blank "${id}" (${semanticRole}) has only ${choicePool.length} choice(s). Expand theme data - never use decoys.`,
    )
  }
  return {
    id,
    label,
    prompt: extra.prompt || `Pick ${label.toLowerCase()}.`,
    partOfSpeech,
    semanticRole,
    blankType: semanticRole,
    allowedRole: semanticRole,
    requiredCategories: extra.requiredCategories || [semanticRole],
    choicePool,
    choices: choicePool.slice(0, extra.visibleChoiceCount || 4),
    ...extra,
  }
}

function valueForMemory(memory, core, key) {
  return memory[key] || core[key]
}

function memoryPatchForBeat(beat, selections, core, studentName) {
  const coherentBundle = repairCoreBundle(buildCoherentCoreBundle(core, selections))
  const patch = {
    studentName,
    themeFamily: core.themeFamily,
    coreId: core.id,
    visualCue: core.visualCue,
    animation: core.animation,
    coherenceBundle: coherentBundle,
    structuredState: null,
    caredAbout: coherentBundle.careSubject,
    needObject: coherentBundle.needObject,
    goalSubject: coherentBundle.goalSubject,
    goalObject: coherentBundle.goalObject,
    problemObject: coherentBundle.problemObject,
    rewardSubject: coherentBundle.rewardSubject,
  }
  const value = (id) => selections[id]?.label
  if (beat === 'theme' || beat === 'hero') {
    patch.mainPlace = value('place') || core.places[0]
    patch.adjective = value('adjective') || core.adjectives[0]
    patch.wearable = value('wearable') || core.wearables[0]
  }
  if (beat === 'setting') {
    patch.caredAbout = coherentBundle.careSubject
    patch.needObject = coherentBundle.needObject
    patch.hookAdjective = value('adjective') || 'hungry'
  }
  if (beat === 'goal') {
    patch.goalVerb = coherentBundle.goalVerb
    patch.goalObject = coherentBundle.goalObject
  }
  if (beat === 'problem') {
    patch.problemObject = coherentBundle.problemObject
    patch.problemWord = coherentBundle.problemWord
    patch.problemType = patch.problemWord
  }
  if (beat === 'helper') {
    patch.helper = value('helper') || core.helper
    patch.helperAdjective = value('adjective') || 'kind'
  }
  if (beat === 'attempt') {
    patch.helper = value('helper') || core.helper
    patch.actionVerb = coherentBundle.attemptVerb
    patch.actionObject = coherentBundle.problemObject
  }
  if (beat === 'climaxAction') {
    patch.resultObject = coherentBundle.problemObject
    patch.resultWord = value('resultWord') || core.resultWord
    patch.mainPlace = value('place') || patch.mainPlace || core.places[0]
  }
  if (beat === 'solution') {
    patch.caredAbout = coherentBundle.careSubject
    patch.rewardSubject = coherentBundle.rewardSubject
    patch.rewardVerb = value('rewardVerb') || coherentBundle.rewardVerb
    patch.rewardFeeling = value('feeling') || coherentBundle.rewardFeeling
  }
  if (beat === 'endingFeeling') {
    patch.feeling = value('feeling') || core.feeling
    patch.helper = value('helper') || core.helper
  }
  patch.structuredState = structuredStateFromLevel3Memory({
    ...core,
    ...patch,
    problemWord: patch.problemWord || coherentBundle.problemWord,
    actionVerb: patch.actionVerb || coherentBundle.attemptVerb,
    rewardVerb: patch.rewardVerb || coherentBundle.rewardVerb,
    rewardFeeling: patch.rewardFeeling || coherentBundle.rewardFeeling,
  })
  const structuredValidation = validateLevel3StructuredState(patch.structuredState)
  if (!structuredValidation.ok && import.meta.env?.DEV && typeof window !== 'undefined') {
    console.error('[Level3Structured] Memory patch failed structured validation.', {
      beat,
      errors: structuredValidation.errors,
      patch,
    })
  }
  return patch
}

function buildLevel3SentenceFrame({ id, beat, question, template, blanks, cue, animation, memoryKeys = [], sentenceForSelections }) {
  return makeFrame({ id, beat, question, template, blanks, primaryBlank: blanks[0]?.id, sentenceForSelections, visualCue: cue, animation, memoryKeys })
}

function getSelectedMadLib(storyContext, key) {
  return storyContext?.[`selected${key}`]?.madLib
}

function getLockedThreadId(storyContext = {}) {
  return storyContext.lockedThreadId
    || getSelectedMadLib(storyContext, 'Hero')?.threadId
    || getSelectedMadLib(storyContext, 'Setting')?.threadId
    || getSelectedMadLib(storyContext, 'Goal')?.threadId
    || getSelectedMadLib(storyContext, 'Problem')?.threadId
    || getSelectedMadLib(storyContext, 'Helper')?.threadId
    || getSelectedMadLib(storyContext, 'Attempt')?.threadId
  }

function getSelectedThreadId(selections = {}) {
  return Object.values(selections).find((choice) => choice?.threadId)?.threadId
}

function getActiveThread(threads, storyContext, selections = {}, shuffleIndex = 0) {
  const threadId = getSelectedThreadId(selections) || getLockedThreadId(storyContext)
  return threads.find((thread) => thread.id === threadId) || threads[Math.abs(shuffleIndex) % threads.length]
}

export function createLevel3StoryThread({ theme, selectedChoices = {}, name = 'Student' } = {}) {
  const storyContext = {
    name,
    theme,
    selectedHero: selectedChoices.hero,
    selectedSetting: selectedChoices.setting,
    selectedGoal: selectedChoices.goal,
    selectedProblem: selectedChoices.problem,
    selectedHelper: selectedChoices.helper,
    selectedAttempt: selectedChoices.attempt,
    selectedClimax: selectedChoices.climaxAction,
    selectedSolution: selectedChoices.solution,
  }
  const round = { theme: theme?.id, selectedThemeLabel: theme?.label }
  const cores = getStoryCores(round, storyContext)
  const thread = chooseCore(cores, getLevel3StoryMemory(name, round, storyContext), 0)
  return {
    ...thread,
    themeFamily: thread.themeFamily,
    studentName: titleCaseName(name),
    wearable: thread.wearables[0],
    setting: thread.places[0],
    helper: thread.helper,
    goal: { action: thread.goalVerb, object: thread.goalObject, sentence: `${titleCaseName(name)} wanted to ${thread.goalVerb} the ${thread.goalObject}.` },
    problem: { object: thread.problemObject, sentence: `The ${thread.problemObject} was ${thread.problemWord}.`, tag: thread.id },
    attempt: { sentence: `${titleCaseName(name)} ${pastActionVerb(thread.actionVerb)} the ${thread.problemObject} while the ${thread.helper} gave an idea.` },
    climax: { sentence: `At last, ${titleCaseName(name)} made the ${thread.resultObject} ${thread.resultWord}.` },
    solution: { sentence: `Because ${titleCaseName(name)} helped, the ${thread.caredAbout} ${thread.rewardVerb} and felt ${thread.feeling}.` },
    feeling: thread.feeling,
  }
}

function rotate(items, shuffleIndex = 0, offset = 0) {
  if (!items?.length) return []
  return Array.from({ length: Math.min(4, items.length) }, (_, index) => items[(index + shuffleIndex + offset) % items.length])
}

function uniqueByLabel(choices) {
  const seen = new Set()
  return choices.filter((choice) => {
    const key = choice.label.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function makeChoice(label, blankType, thread, extra = {}) {
  const repairedLabel = repairStudentVisibleText(label, { themeFamily: thread?.themeFamily })
  return {
    id: `${thread.id}-${blankType}-${repairedLabel}`,
    label: repairedLabel,
    sentenceText: repairedLabel,
    blankType,
    allowedRole: blankType,
    semanticRole: blankType,
    threadId: thread.id,
    storyThread: thread,
    ...extra,
  }
}

function threadChoices(threads, blankType, reader, shuffleIndex, offset = 0, activeThread = null) {
  const sourceThreads = activeThread ? [activeThread] : rotate(threads, shuffleIndex, offset)
  return uniqueByLabel(sourceThreads.map((thread) => makeChoice(reader(thread), blankType, thread)))
}

function optionChoices(options, blankType, thread, shuffleIndex, offset = 0) {
  return uniqueByLabel(rotate(options, shuffleIndex, offset).map((label) => makeChoice(label, blankType, thread)))
}

function flavorChoices(threadOptions, flavorOptions, blankType, thread, shuffleIndex, offset = 0) {
  return optionChoices([...(threadOptions || []), ...(flavorOptions || [])], blankType, thread, shuffleIndex, offset)
}

function threadOrVariantChoices(threads, blankType, reader, variants, activeThread, shuffleIndex, offset = 0) {
  const choices = threadChoices(threads, blankType, reader, shuffleIndex, offset)
  return choices.length >= 2 ? choices : optionChoices(variants(activeThread), blankType, activeThread, shuffleIndex, offset)
}

function phraseVariants(base, variants = []) {
  return [...new Set([base, ...variants].filter(Boolean))]
}

function goalPhraseVariants(thread) {
  return phraseVariants(thread.goalPhrase, [
    `${thread.goalPhrase} today`,
    `${thread.goalPhrase} with care`,
    `${thread.goalPhrase} together`,
  ])
}

function careReasonVariants(thread) {
  return phraseVariants(thread.careReason, [
    `${thread.careSubject} could smile`,
    `${thread.careSubject} could feel safe`,
    `${thread.careSubject} could be helped`,
  ])
}

function carePlaceVariants(thread) {
  return phraseVariants(thread.carePlace, thread.settings)
}

function hookSubjectVariants(thread) {
  return phraseVariants(thread.careSubject, [
    thread.careSubject.includes('friend') ? 'friend' : 'someone special',
    thread.careSubject.includes('team') ? 'teammate' : thread.problemObject,
  ].filter((item) => item !== 'someone special'))
}

function problemObjectVariants(thread) {
  return phraseVariants(thread.problemObject, [
    `${thread.problemObject} problem`,
    `wobbly ${thread.problemObject}`,
    `stuck ${thread.problemObject}`,
  ])
}

function problemPhraseVariants(thread) {
  return phraseVariants(thread.problem?.replace(/[.!?]$/g, '').replace(/^The\b/, 'the'), [
    `${thread.problemObject} needed fixing`,
  ])
}

function attemptPhraseVariants(thread) {
  return phraseVariants(thread.attemptPhrase, [
    `carefully ${thread.attemptPhrase}`,
    `slowly ${thread.attemptPhrase}`,
    `kindly ${thread.attemptPhrase}`,
  ])
}

function climaxPhraseVariants(thread) {
  const againVariant = /\bagain\b/i.test(thread.climaxPhrase) ? null : `${thread.climaxPhrase} again`
  return phraseVariants(thread.climaxPhrase, [
    againVariant,
    `${thread.climaxPhrase} safely`,
    `${thread.climaxPhrase} at last`,
  ])
}

function solutionPhraseVariants(thread) {
  return phraseVariants(thread.solutionPhrase, [
    `${thread.solutionPhrase} safely`,
    `${thread.solutionPhrase} together`,
    `${thread.solutionPhrase} with a smile`,
  ])
}

function rewardMomentVariants(thread) {
  return phraseVariants(thread.rewardMoment, [
    'Everyone smiled at the happy ending.',
    'The helper smiled too.',
  ])
}

function articleFor(text) {
  if (!text) return ''
  if (/\b(shoes|boots|gloves)\b/i.test(text)) return ''
  if (/^(food|water|music|help|batter|soil|shade|snow|paint|juice|bread|trail mix|sand|mud|grass|ice|air|fur|wood|dirt|corn|rice)$/i.test(String(text).trim())) return ''
  return /^[aeiou]/i.test(text) ? 'an' : 'a'
}

function withArticle(text) {
  const article = articleFor(text)
  return article ? `${article} ${text}` : text
}

function capitalizeFirst(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : ''
}

function beVerbForSubject(text) {
  const clean = String(text || '').trim().toLowerCase()
  if (/\b(berries|leaves|treats|flowers|neighbors|hands|lights|tools|boots|gloves|shoes)\b/.test(clean)) return 'were'
  if (/s$/.test(clean) && !/\b(class|grass|dress)\b/.test(clean)) return 'were'
  return 'was'
}

function fillTemplate(template, values) {
  return String(template || '').replace(/\{([^}]+)\}/g, (_, key) => values[key] || '')
}

function blank(blankType, choices, overrides = {}) {
  const meta = ROLE_META[blankType] || { label: 'Story word', partOfSpeech: 'word' }
  return {
    id: blankType,
    label: meta.label,
    partOfSpeech: meta.partOfSpeech,
    blankType,
    allowedRole: blankType,
    semanticRole: blankType,
    choices,
    ...overrides,
  }
}

function makeFrame({ id, beat, question, template, blanks, primaryBlank = blanks[0]?.id, sentenceForSelections, visualCue, animation, memoryKeys }) {
  return { id, beat, question, template, blanks, primaryBlank, sentenceForSelections, visualCue, animation, memoryKeys }
}

function pickFrame(frames, shuffleIndex = 0) {
  return frames[Math.abs(shuffleIndex) % frames.length]
}

function getRawOptions(round) {
  return (round?.options?.length ? round.options : [round?.left, round?.right].filter(Boolean)).slice(0, 4)
}

function selectedChoiceFor(frame, selections, round, activeThread) {
  const primary = selections[frame.primaryBlank]
  const rawOptions = getRawOptions(round)
  const source = primary || Object.values(selections)[0]
  const storyThread = source?.storyThread || activeThread
  return {
    ...(rawOptions[0] || {}),
    id: source?.id || rawOptions[0]?.id || frame.id,
    label: source?.label || rawOptions[0]?.label || frame.id,
    lockedThreadId: storyThread?.id,
    madLib: {
      frame: frame.id,
      threadId: storyThread?.id,
      storyThread,
      selections,
    },
  }
}

function sentenceFromFrame(frame, selections = {}, activeThread, studentName) {
  if (frame.sentenceForSelections) return frame.sentenceForSelections(selections, activeThread, studentName)
  return frame.template.replace(/\{([^}]+)\}/g, (_, id) => selections[id]?.label || '______')
}

function displayPartOfSpeech(partOfSpeech = '') {
  const clean = String(partOfSpeech).toLowerCase()
  if (clean.includes('verb') || clean.includes('action')) return 'Verb'
  if (clean.includes('feeling')) return 'Feeling'
  if (clean.includes('helper') || clean.includes('person')) return 'Helper'
  if (clean.includes('place')) return 'Place'
  if (clean.includes('adjective')) return 'Adjective'
  if (clean.includes('noun')) return 'Noun'
  return 'Word'
}

function wordBankForFrame(frame, shuffleIndex = 0) {
  const words = dedupeWordBankByLabelAndRole(frame.blanks.flatMap((blankDef) => (blankDef.choicePool || blankDef.choices || []).map((choice) => ({
    ...choice,
    blankId: blankDef.id,
    blankLabel: blankDef.label,
    partOfSpeech: blankDef.partOfSpeech,
    partOfSpeechLabel: displayPartOfSpeech(blankDef.partOfSpeech),
    semanticRole: blankDef.semanticRole,
    allowedRole: blankDef.allowedRole,
  }))))
  if (!words.length) return []
  const offset = Math.abs(shuffleIndex) % words.length
  return [...words.slice(offset), ...words.slice(0, offset)]
}

function categoryMatches(wordItem, category) {
  if (!category) return true
  const flag = CATEGORY_FLAGS[category]
  return Boolean(
    wordItem.semanticCategories?.includes(category)
    || wordItem.objectTypes?.includes(category)
    || wordItem.semanticRole === category
    || wordItem.blankType === category
    || wordItem.objectType === category
    || (flag && wordItem[flag])
  )
}

function normalizeAction(value = '') {
  const clean = String(value).toLowerCase().replace(/\s+/g, ' ').trim()
  return clean
    .replace(/\blooked for\b/g, 'tap')
    .replace(/\bsearched for\b/g, 'tap')
    .replace(/\bhunted for\b/g, 'tap')
    .replace(/\btracked down\b/g, 'tap')
    .replace(/\bspotted\b/g, 'tap')
    .replace(/\bgathered\b/g, 'pick')
    .replace(/\bcollected\b/g, 'pick')
    .replace(/\bfound\b/g, 'tap')
    .replace(/\bfixed\b/g, 'fix')
    .replace(/\brepaired\b/g, 'fix')
    .replace(/\bmended\b/g, 'fix')
    .replace(/\bpatched up\b/g, 'fix')
    .replace(/\bcleaned\b/g, 'clean')
    .replace(/\bcleaned up\b/g, 'clean')
    .replace(/\bcleared\b/g, 'clear')
    .replace(/\bopened up\b/g, 'clear')
    .replace(/\bpulled\b/g, 'pull')
    .replace(/\btugged\b/g, 'pull')
    .replace(/\bloosened\b/g, 'pull')
    .replace(/\bunstuck\b/g, 'pull')
    .replace(/\bfreed\b/g, 'pull')
    .replace(/\bcarried\b/g, 'carry')
    .replace(/\bopened\b/g, 'open')
    .replace(/\bunlocked\b/g, 'open')
    .replace(/\bprepared\b/g, 'make')
    .replace(/\bbuilt\b/g, 'build')
    .replace(/\bfilled\b/g, 'fill')
    .replace(/\bwatered\b/g, 'water')
}

export function actionFitsObject(actionWord, objectWord) {
  if (!actionWord || !objectWord) return true
  const action = normalizeAction(actionWord.actionType === 'visibleAction' || actionWord.actionType === 'goal' ? actionWord.label : actionWord.actionType || actionWord.label)
  if (!action || !objectWord.allowedActions?.length) return true
  if (objectWord.blockedActions?.some((blocked) => action.includes(blocked))) return false
  return objectWord.allowedActions.some((allowed) => action.includes(allowed) || allowed.includes(action))
}

export function problemFitsObject(problemWord, objectWord) {
  if (!problemWord || !objectWord) return true
  const problem = normalizeAction(problemWord.problemType || problemWord.label)
  if (!problem || !objectWord.allowedProblemWords?.length) return true
  if (objectWord.blockedProblemWords?.includes(problem)) return false
  return objectWord.allowedProblemWords.includes(problem)
}

export function adjectiveFitsTarget(adjectiveWord, targetWord, targetCategory) {
  if (!adjectiveWord) return true
  if (targetWord?.allowedAdjectives?.length) return targetWord.allowedAdjectives.includes(adjectiveWord.semanticRole)
  if (targetCategory === 'wearable') return adjectiveWord.semanticRole === 'wearableAdjective'
  if (targetCategory === 'livingThing' || targetCategory === 'helper') return adjectiveWord.semanticRole === 'characterAdjective'
  if (targetCategory === 'object') return adjectiveWord.semanticRole === 'objectAdjective'
  return true
}

export function getCurrentBlank(frame, selections = {}, preferredIndex = 0) {
  if (!frame?.blanks?.length) return null
  const fromPreferred = frame.blanks.slice(preferredIndex).find((blankDef) => !selections[blankDef.id])
  return fromPreferred || frame.blanks.find((blankDef) => !selections[blankDef.id]) || null
}

export function advanceToNextBlank(frame, selections = {}, preferredIndex = 0) {
  const nextBlank = getCurrentBlank(frame, selections, preferredIndex)
  return nextBlank ? frame.blanks.findIndex((blankDef) => blankDef.id === nextBlank.id) : frame.blanks.length
}

export function isWordCompatibleWithBlank(wordItem, blankDef, storyMemory = {}) {
  if (!wordItem || !blankDef) return false
  if (displayPartOfSpeech(wordItem.partOfSpeech) !== displayPartOfSpeech(blankDef.partOfSpeech)) return false
  if (wordItem.allowedRole !== blankDef.allowedRole && wordItem.semanticRole !== blankDef.semanticRole) return false
  if (wordItem.canFillBlankIds?.length && !wordItem.canFillBlankIds.includes(blankDef.id)) return false
  if (wordItem.authorityContextChoice) return true
  const expectedTheme = storyMemory.themeFamily || storyMemory.storyThread?.themeFamily
  if (expectedTheme && wordItem.themeFamily && wordItem.themeFamily !== expectedTheme) return false
  const identityLocks = storyMemory.identityLocks || {}
  if (blankDef.semanticRole === 'caredAbout' && identityLocks.caredAbout && wordItem.label !== identityLocks.caredAbout) return false
  if (blankDef.semanticRole === 'helper' && identityLocks.helper && wordItem.label !== identityLocks.helper) return false
  if ((blankDef.semanticRole === 'problemObject' || blankDef.semanticRole === 'actionObject' || blankDef.semanticRole === 'resultObject') && identityLocks.problemObject && wordItem.label !== identityLocks.problemObject) return false
  if (blankDef.requiredCategories?.length && !blankDef.requiredCategories.every((category) => categoryMatches(wordItem, category))) return false
  if (blankDef.semanticRole === 'helper' && !(wordItem.isPerson || wordItem.isHelperCandidate)) return false
  if (blankDef.semanticRole === 'helper') {
    const adjective = storyMemory.selections?.adjective?.label
    const adjectiveWord = String(adjective || '').trim().split(/\s+/)[0]?.toLowerCase()
    const helperWord = String(wordItem.label || '').trim().split(/\s+/)[0]?.toLowerCase()
    if (adjectiveWord && helperWord && adjectiveWord === helperWord) return false
  }
  if (blankDef.semanticRole === 'wearable' && !wordItem.isWearable) return false
  if (blankDef.semanticRole === 'wearable') {
    const adjective = storyMemory.selections?.adjective?.label
    const adjectiveWord = String(adjective || '').trim().split(/\s+/)[0]?.toLowerCase()
    const wearableWord = String(wordItem.label || '').trim().split(/\s+/)[0]?.toLowerCase()
    if (adjectiveWord && wearableWord && adjectiveWord === wearableWord) return false
  }
  if (blankDef.semanticRole === 'characterAdjective' && wordItem.adjectiveType !== 'character') return false
  if (blankDef.semanticRole === 'wearableAdjective' && wordItem.adjectiveType !== 'wearable') return false
  if (blankDef.semanticRole === 'objectAdjective' && wordItem.adjectiveType !== 'object') return false
  if (blankDef.semanticRole === 'problemWord') {
    const objectWord = storyMemory.selections?.problemObject
      || storyMemory.problemObjectWord
      || (storyMemory.problemObject ? classifyWord(storyMemory.problemObject, 'noun', 'problemObject', storyMemory.storyThread || {}, { objectType: 'problemObject' }) : null)
      || (storyMemory.identityLocks?.problemObject ? classifyWord(storyMemory.identityLocks.problemObject, 'noun', 'problemObject', storyMemory.storyThread || {}, { objectType: 'problemObject' }) : null)
      || (storyMemory.storyThread?.problemObject ? classifyWord(storyMemory.storyThread.problemObject, 'noun', 'problemObject', storyMemory.storyThread, { objectType: 'problemObject' }) : null)
    if (objectWord && !problemFitsObject(wordItem, objectWord)) return false
  }
  if (blankDef.semanticRole === 'actionVerb' || blankDef.semanticRole === 'goalVerb') {
    const objectWord = storyMemory.selections?.actionObject
      || storyMemory.selections?.goalObject
      || storyMemory.actionObjectWord
      || storyMemory.goalObjectWord
      || (blankDef.semanticRole === 'actionVerb' && storyMemory.identityLocks?.problemObject
        ? classifyWord(storyMemory.identityLocks.problemObject, 'noun', 'actionObject', storyMemory.storyThread || {}, { objectType: 'problemObject' })
        : null)
      || (blankDef.semanticRole === 'actionVerb' && storyMemory.problemObject
        ? classifyWord(storyMemory.problemObject, 'noun', 'actionObject', storyMemory.storyThread || {}, { objectType: 'problemObject' })
        : null)
      || (blankDef.semanticRole === 'actionVerb' && storyMemory.storyThread?.problemObject
        ? classifyWord(storyMemory.storyThread.problemObject, 'noun', 'actionObject', storyMemory.storyThread, { objectType: 'problemObject' })
        : null)
      || (blankDef.semanticRole === 'goalVerb' && storyMemory.goalObject
        ? classifyWord(storyMemory.goalObject, 'noun', 'goalObject', storyMemory.storyThread || {}, { objectType: 'goalObject' })
        : null)
      || (blankDef.semanticRole === 'goalVerb' && storyMemory.storyThread?.goalObject
        ? classifyWord(storyMemory.storyThread.goalObject, 'noun', 'goalObject', storyMemory.storyThread, { objectType: 'goalObject' })
        : null)
    if (objectWord && !actionFitsObject(wordItem, objectWord)) return false
  }
  if (blankDef.semanticRole === 'actionObject' || blankDef.semanticRole === 'goalObject') {
    const actionWord = storyMemory.selections?.actionVerb
      || storyMemory.selections?.goalVerb
      || (blankDef.semanticRole === 'actionObject' && storyMemory.actionVerb
        ? classifyWord(storyMemory.actionVerb, 'verb', 'actionVerb', storyMemory.storyThread || {}, { actionType: 'visibleAction' })
        : null)
      || (blankDef.semanticRole === 'actionObject' && storyMemory.storyThread?.actionVerb
        ? classifyWord(storyMemory.storyThread.actionVerb, 'verb', 'actionVerb', storyMemory.storyThread, { actionType: 'visibleAction' })
        : null)
      || (blankDef.semanticRole === 'goalObject' && storyMemory.goalVerb
        ? classifyWord(storyMemory.goalVerb, 'verb', 'goalVerb', storyMemory.storyThread || {}, { actionType: 'goal' })
        : null)
      || (blankDef.semanticRole === 'goalObject' && storyMemory.storyThread?.goalVerb
        ? classifyWord(storyMemory.storyThread.goalVerb, 'verb', 'goalVerb', storyMemory.storyThread, { actionType: 'goal' })
        : null)
    if (actionWord && !actionFitsObject(actionWord, wordItem)) return false
  }
  if (blankDef.semanticRole === 'wearableAdjective') {
    const target = storyMemory.selections?.wearable
      || (storyMemory.wearable ? classifyWord(storyMemory.wearable, 'noun', 'wearable', storyMemory.storyThread || {}, { objectType: 'wearable' }) : null)
    if (target && !adjectiveFitsTarget(wordItem, target, 'wearable')) return false
  }
  if (blankDef.semanticRole === 'characterAdjective') {
    const target = storyMemory.selections?.caredAbout
      || storyMemory.selections?.helper
      || (storyMemory.identityLocks?.caredAbout ? classifyWord(storyMemory.identityLocks.caredAbout, 'noun', 'caredAbout', storyMemory.storyThread || {}, { objectType: 'livingThing' }) : null)
      || (storyMemory.identityLocks?.helper ? classifyWord(storyMemory.identityLocks.helper, 'helper', 'helper', storyMemory.storyThread || {}, { objectType: 'person' }) : null)
      || (storyMemory.caredAbout ? classifyWord(storyMemory.caredAbout, 'noun', 'caredAbout', storyMemory.storyThread || {}, { objectType: 'livingThing' }) : null)
      || (storyMemory.helper ? classifyWord(storyMemory.helper, 'helper', 'helper', storyMemory.storyThread || {}, { objectType: 'person' }) : null)
    if (target && !adjectiveFitsTarget(wordItem, target, 'livingThing')) return false
  }
  if ((blankDef.semanticRole === 'caredAbout' || blankDef.semanticRole === 'helper') && storyMemory.selections?.adjective) {
    const targetCategory = blankDef.semanticRole === 'helper' ? 'helper' : 'livingThing'
    if (!adjectiveFitsTarget(storyMemory.selections.adjective, wordItem, targetCategory)) return false
  }
  if (blankDef.semanticRole === 'wearable' && storyMemory.selections?.adjective && !adjectiveFitsTarget(storyMemory.selections.adjective, wordItem, 'wearable')) return false
  return true
}

export function getWordsForBlank(blankDef, storyMemory = {}) {
  return (blankDef?.choicePool || blankDef?.choices || []).filter((choice) => isWordCompatibleWithBlank(choice, blankDef, storyMemory))
}

export function getSequentialChoicesForBlank(frame, blankDef, storyMemory = {}, shuffleIndex = 0) {
  const selections = storyMemory.selections || {}
  const words = dedupeWordBankByLabelAndRole(getWordsForBlank(blankDef, { ...storyMemory, selections }).map((choice) => ({
    ...choice,
    blankId: blankDef.id,
    blankLabel: blankDef.label,
    partOfSpeech: blankDef.partOfSpeech,
    partOfSpeechLabel: displayPartOfSpeech(blankDef.partOfSpeech),
    semanticRole: blankDef.semanticRole,
    allowedRole: blankDef.allowedRole,
  })))
  if (!words.length) return []
  const offset = Math.abs(shuffleIndex) % words.length
  const rotated = [...words.slice(offset), ...words.slice(0, offset)]
  return rotated.slice(0, 6)
}

const THEME_WORD_EMOJI = {
  astronaut: '👩‍🚀',
  battery: '🔋',
  bowl: '🥣',
  deer: '🦌',
  bunny: '🐰',
  bird: '🐦',
  squirrel: '🐿️',
  turtle: '🐢',
  penguin: '🐧',
  puppy: '🐶',
  dog: '🐕',
  kitten: '🐱',
  camel: '🐪',
  dragon: '🐉',
  friend: '🙂',
  coach: '📣',
  teacher: '📚',
  chef: '👨‍🍳',
  food: '🍎',
  carrot: '🥕',
  cake: '🎂',
  cookie: '🍪',
  ball: '⚽',
  book: '📖',
  map: '🗺️',
  key: '🗝️',
  sled: '🛷',
  mitten: '🧤',
  scarf: '🧣',
  rocket: '🚀',
  robot: '🤖',
  star: '⭐',
  crown: '👑',
  flag: '🚩',
  treasure: '💰',
  rope: '🪢',
  bridge: '🌉',
  nest: '🪺',
  snow: '❄️',
  ice: '🧊',
  microphone: '🎤',
  moon: '🌙',
  oasis: '💧',
  speaker: '🔊',
  stage: '🎭',
  tower: '🗼',
}

const FAMILY_THEME_WORDS = {
  animal: ['puppy', 'kitten', 'dog', 'bird', 'food bowl', 'soft mat', 'zookeeper', 'nest', 'brush', 'care vest'],
  castle: ['knight', 'crown', 'key', 'tower', 'gate', 'dragon', 'shield', 'castle guard', 'royal hall', 'flag'],
  community: ['neighbor', 'sign', 'street', 'toolbox', 'safety vest', 'bell', 'town square', 'doctor', 'street light', 'tree'],
  desert: ['camel', 'water', 'cactus', 'oasis', 'sun hat', 'sand dune', 'water jug', 'trail scarf', 'desert camp', 'shade'],
  food: ['chef', 'snack', 'spoon', 'bowl', 'cake', 'cookie', 'chef hat', 'recipe', 'mixing spoon', 'bakery counter'],
  forest: ['deer', 'bunny', 'bird', 'nest', 'squirrel', 'acorn', 'turtle', 'path', 'seed', 'mossy log'],
  party: ['song', 'speaker', 'drum', 'dance stage', 'microphone', 'birthday cake', 'gift', 'balloon', 'party hat', 'treat tray'],
  pirate: ['captain', 'treasure', 'map', 'ship', 'rope', 'chest', 'sailor', 'shell', 'dock', 'pirate cove'],
  school: ['teacher', 'book', 'library rug', 'pencil', 'crayons', 'paper', 'classroom rug', 'science table', 'project', 'bookmark'],
  snow: ['penguin', 'sled', 'mitten', 'warm coat', 'snowy hill', 'ice path', 'scarf', 'snow boots', 'hot cocoa', 'snow fort'],
  space: ['robot', 'rocket', 'helmet', 'moon', 'star', 'battery', 'astronaut', 'space station', 'tool kit', 'star map'],
  sports: ['coach', 'ball', 'jersey', 'goal', 'whistle', 'team flag', 'soccer field', 'teammate', 'running shoes', 'score card'],
}

function emojiForThemeWord(label = '') {
  const clean = String(label).toLowerCase()
  const key = Object.keys(THEME_WORD_EMOJI).find((item) => clean === item || clean.includes(item))
  return key ? THEME_WORD_EMOJI[key] : '✨'
}

function themeWordResolverInput(themeInput = 'forest', storyContextArg = {}) {
  if (themeInput && typeof themeInput === 'object' && (themeInput.round || themeInput.storyContext)) {
    return {
      round: themeInput.round || {},
      storyContext: themeInput.storyContext || {},
    }
  }
  if (themeInput && typeof themeInput === 'object') {
    return {
      round: {
        theme: themeInput.id || themeInput.theme,
        selectedThemeLabel: themeInput.label,
        resolvedFamilyKey: themeInput.resolvedFamilyKey,
      },
      storyContext: { ...storyContextArg, theme: themeInput },
    }
  }
  const themeValue = String(themeInput || '').trim()
  return {
    round: {
      theme: themeValue,
      selectedThemeLabel: themeValue,
      resolvedFamilyKey: themeValue,
    },
    storyContext: storyContextArg,
  }
}

export function getWordsForTheme(themeInput = 'forest', shuffleIndex = 0, storyContextArg = {}) {
  const { round, storyContext } = themeWordResolverInput(themeInput, storyContextArg)
  const family = resolveThemeFamily(round, storyContext)
  const pack = CORE_LIBRARY[family] || CORE_LIBRARY.forest
  const threadPack = THREAD_PACKS[family] || []
  const flavor = THEME_FLAVOR[family] || {}
  const coreWords = pack.cores.flatMap((coreInput) => {
    const core = normalizeCoreInput(coreInput)
    return [core.companion, core.needObject, core.problemObject].filter(Boolean)
  })
  const threadWords = threadPack.flatMap((thread) => [
    ...(thread.wearables || []),
    ...(thread.settings || []),
    ...(thread.storyObjects || []),
  ])
  const packWords = [...pack.places, ...pack.wearables, ...(pack.placeObjects || [])]
  const flavorWords = [
    ...(flavor.wearables || []),
    ...(flavor.settings || []),
    ...(flavor.storyObjects || []),
  ]
  const labels = dedupeLabels([...(FAMILY_THEME_WORDS[family] || []), ...coreWords, ...packWords, ...threadWords, ...flavorWords])
  const offset = labels.length ? Math.abs(shuffleIndex) % labels.length : 0
  const rotated = [...labels.slice(offset), ...labels.slice(0, offset)]
  return rotated.slice(0, 6).map((label) => ({
    ...classifyWord(label, 'noun', 'themeWord', { themeFamily: family }, { objectType: 'themeWord' }),
    id: `${family}-theme-word-${String(label).replace(/\s+/g, '-')}`,
    label,
    partOfSpeech: 'noun',
    themeFamily: family,
    emoji: emojiForThemeWord(label),
  }))
}

function questionMatchesBlank(question, blankDef) {
  if (blankDef.allowContextQuestion) return true
  const text = String(question || '').toLowerCase()
  const terms = QUESTION_TERMS[blankDef.blankType] || [blankDef.label, blankDef.partOfSpeech]
  return terms.some((term) => text.includes(String(term).toLowerCase()))
}

export function validateMadLibScreen(screen, options = {}) {
  const frame = screen?.frame || screen
  const errors = []
  const blanks = frame?.blanks || []
  const templateBlanks = [...String(frame?.template || '').matchAll(/\{([^}]+)\}/g)].map((match) => match[1])
  const words = screen?.words || wordBankForFrame(frame || {}, 0)

  if (!frame?.template) errors.push({ type: 'missing-template', message: 'Screen has no sentence template.' })
  if (!templateBlanks.length) errors.push({ type: 'no-blanks', message: 'Sentence has no blanks.' })
  if (!options.accessibilityFallback && blanks.length < 1) errors.push({ type: 'too-few-blanks', message: 'Sentence has no blanks.' })
  if (blanks.length > 3) errors.push({ type: 'too-many-blanks', message: 'Sentence has more than three blanks.' })

  const wordLabelsByBlank = {}
  words.forEach((wordItem) => {
    const blankKey = String(wordItem.blankId || '').trim().toLowerCase()
    const labelKey = String(wordItem.label || '').trim().toLowerCase()
    if (!wordLabelsByBlank[blankKey]) wordLabelsByBlank[blankKey] = new Set()
    if (wordLabelsByBlank[blankKey].has(labelKey)) errors.push({ type: 'duplicate-word-card', message: `Word card "${wordItem.label}" appears more than once for blank "${blankKey}".` })
    wordLabelsByBlank[blankKey].add(labelKey)
  })

  blanks.forEach((blankDef) => {
    const visibleChoices = words.filter((wordItem) => wordItem.blankId === blankDef.id)
    if (!templateBlanks.includes(blankDef.id)) errors.push({ type: 'blank-not-in-template', message: `Blank "${blankDef.id}" is not in the sentence template.` })
    if (!blankDef.choices?.length) errors.push({ type: 'empty-choices', message: `Blank "${blankDef.id}" has no choices.` })
    if (!visibleChoices.length) errors.push({ type: 'empty-visible-choices', message: `Blank "${blankDef.id}" has no visible word-bank choices after dedupe.` })
    if (/^thing$/i.test(blankDef.label)) errors.push({ type: 'vague-blank-label', message: `Blank "${blankDef.id}" uses a vague label.` })
    if (!blankDef.allowedRole || !blankDef.blankType || !blankDef.semanticRole) errors.push({ type: 'missing-semantic-role', message: `Blank "${blankDef.id}" is missing semantic metadata.` })
    if (!blankDef.partOfSpeech) errors.push({ type: 'missing-part-of-speech', message: `Blank "${blankDef.id}" has no part of speech.` })
    if (!questionMatchesBlank(frame.question || screen?.question || '', blankDef)) errors.push({ type: 'question-mismatch', message: `Question does not clearly relate to "${blankDef.id}".` })
    blankDef.choices?.forEach((choice) => {
      if (choice.allowedRole !== blankDef.allowedRole) errors.push({ type: 'choice-role-mismatch', message: `Choice "${choice.label}" does not fit blank "${blankDef.id}".` })
      if (blankDef.semanticRole === 'wearableAdjective' && choice.adjectiveType !== 'wearable') errors.push({ type: 'adjective-category-mismatch', message: `Choice "${choice.label}" is not a wearable adjective.` })
      if (blankDef.semanticRole === 'characterAdjective' && choice.adjectiveType !== 'character') errors.push({ type: 'adjective-category-mismatch', message: `Choice "${choice.label}" is not a character adjective.` })
      if (blankDef.semanticRole === 'objectAdjective' && choice.adjectiveType !== 'object') errors.push({ type: 'adjective-category-mismatch', message: `Choice "${choice.label}" is not an object adjective.` })
      if (!choice.threadId) errors.push({ type: 'choice-missing-thread', message: `Choice "${choice.label}" is not attached to a locked story thread.` })
    })
  })

  words.forEach((word) => {
    if (!blanks.some((blankDef) => blankDef.id === word.blankId)) errors.push({ type: 'choice-without-blank', message: `Word "${word.label}" does not map to a sentence blank.` })
  })

  const selections = screen?.selections || null
  if (selections) {
    const sentence = sentenceFromFrame(frame, selections, screen?.storyThread, screen?.studentName || 'Student')
    blanks.forEach((blankDef) => {
      const selected = selections[blankDef.id]
      if (selected && !sentence.toLowerCase().includes(String(selected.label).toLowerCase().replace(/[.!?]$/g, ''))) {
        errors.push({ type: 'selected-word-hidden', message: `Selected word "${selected.label}" does not appear in the completed sentence.` })
      }
    })
  }

  const threadIds = new Set(words.map((word) => word.threadId).filter(Boolean))
  if (screen?.lockedThreadId && [...threadIds].some((threadId) => threadId !== screen.lockedThreadId)) errors.push({ type: 'thread-drift', message: 'Word bank includes choices outside the locked story thread.' })

  return {
    ok: errors.length === 0,
    errors,
  }
}

export function validateLevel3Screen(screen, options = {}) {
  const result = validateMadLibScreen(screen, options)
  const frame = screen?.frame || screen
  const words = screen?.words || wordBankForFrame(frame || {}, 0)
  const extraErrors = []
  words.forEach((wordItem) => {
    if (String(wordItem.label || '').trim().split(/\s+/).length > 4) {
      extraErrors.push({ type: 'phrase-chunk', message: `Word card "${wordItem.label}" is too long for Level 3 Mad Libs.` })
    }
  })
  if (frame?.animation?.verb) {
    const verbWords = words.filter((wordItem) => wordItem.partOfSpeech === 'verb')
    if (verbWords.length && !verbWords.some((wordItem) => wordItem.label === frame.animation.verb || wordItem.actionType === frame.animation.verb)) {
      extraErrors.push({ type: 'animation-mismatch', message: `Animation verb "${frame.animation.verb}" does not match a verb choice.` })
    }
  }
  return {
    ok: result.ok && extraErrors.length === 0,
    errors: [...result.errors, ...extraErrors],
  }
}

export function validateBlankChoice(choice, blankDef, storyContext = {}) {
  if (!choice || !blankDef) return false
  if (choice.allowedRole !== blankDef.allowedRole) return false
  if (displayPartOfSpeech(choice.partOfSpeech) !== displayPartOfSpeech(blankDef.partOfSpeech)) return false
  if (choice.canFillBlankIds?.length && !choice.canFillBlankIds.includes(blankDef.id)) return false
  if (!isWordCompatibleWithBlank(choice, blankDef, storyContext)) return false
  const lockedThreadId = getLockedThreadId(storyContext)
  if (lockedThreadId && choice.threadId !== lockedThreadId) return false
  return true
}

export function validateChoiceForBlank(choice, blankDef, storyContext = {}) {
  return validateBlankChoice(choice, blankDef, storyContext)
}

export function validateLevel3ThreadCoherence(frame, selections, storyContext = {}) {
  if (!frame?.blanks?.length) return false
  const selected = frame.blanks.map((blankDef) => selections[blankDef.id])
  if (selected.some((choice) => !choice)) return false
  const threadIds = new Set(selected.map((choice) => choice.threadId).filter(Boolean))
  if (threadIds.size !== 1) return false
  const lockedThreadId = getLockedThreadId(storyContext)
  if (lockedThreadId && !threadIds.has(lockedThreadId)) return false
  return selected.every((choice, index) => validateBlankChoice(choice, frame.blanks[index], storyContext))
}

export function validateFrameSelections(frame, selections, storyContext = {}) {
  return validateLevel3ThreadCoherence(frame, selections, storyContext)
}

function climaxFrameForCore({ beat, core, choicesFor, resultWord, resultObject, animationFor, helperDisplay = core.helper, studentName = 'Student' }) {
  const common = {
    beat,
    cue: `${core.visualCue} ✅`,
    animation: animationFor(resultWord, resultObject),
  }
  if (core.climaxType === 'found') {
    return buildLevel3SentenceFrame({
      ...common,
      id: `${beat}-climax-ready-${core.id}`,
      question: `Pick where the ${resultObject} became ready.`,
      template: `At last, ${studentName} got the ${resultObject} ready near the {placeObject}.`,
      blanks: [
        blankDef('placeObject', 'Where it was', 'noun', 'placeObject', choicesFor.placeObject, { prompt: 'Pick where it became ready.', requiredCategories: ['placeObject'] }),
      ],
      sentenceForSelections: (sel) => `At last, ${studentName} got the ${resultObject} ready near the ${sel.placeObject?.label || '______'}.`,
    })
  }
  if (core.climaxType === 'freed') {
    return buildLevel3SentenceFrame({
      ...common,
      id: `${beat}-climax-freed-${core.id}`,
      question: `Pick a word to show the ${resultObject} got free.`,
      template: `At last, ${studentName} helped the ${resultObject} get {resultWord}.`,
      blanks: [
        blankDef('resultWord', 'How it moved', 'adjective', 'resultWord', choicesFor.resultWord, { prompt: 'Pick a word to show what happened.', requiredCategories: ['resultWord'] }),
      ],
      sentenceForSelections: (sel) => `At last, ${studentName} helped the ${resultObject} get ${sel.resultWord?.label || '______'}.`,
    })
  }
  if (core.climaxType === 'opened') {
    return buildLevel3SentenceFrame({
      ...common,
      id: `${beat}-climax-opened-${core.id}`,
      question: `Pick a word to show what happened when the ${resultObject} opened.`,
      template: `${studentName} opened the ${resultObject}, and it was {resultWord} at last.`,
      blanks: [
        blankDef('resultWord', 'What happened', 'adjective', 'resultWord', choicesFor.resultWord, { prompt: 'Pick a word to describe it.', requiredCategories: ['resultWord'] }),
      ],
      sentenceForSelections: (sel) => `${studentName} opened the ${resultObject}, and it was ${sel.resultWord?.label || '______'} at last.`,
    })
  }
  if (core.climaxType === 'completed') {
    return buildLevel3SentenceFrame({
      ...common,
      id: `${beat}-climax-completed-${core.id}`,
      question: `Pick a word to show the ${resultObject} was finished.`,
      template: `${studentName} finished the ${resultObject} while the ${helperDisplay} gave an idea. It was {resultWord} at last.`,
      blanks: [
        blankDef('resultWord', 'How it turned out', 'adjective', 'resultWord', choicesFor.resultWord, { prompt: 'Pick a word to show how it turned out.', requiredCategories: ['resultWord'] }),
      ],
      sentenceForSelections: (sel) => `${studentName} finished the ${resultObject} while the ${helperDisplay} gave an idea. It was ${sel.resultWord?.label || '______'} at last.`,
    })
  }
  if (core.climaxType === 'cleared') {
    return buildLevel3SentenceFrame({
      ...common,
      id: `${beat}-climax-cleared-${core.id}`,
      question: `Pick a word to show the ${resultObject} was cleared.`,
      template: `${studentName} cleared the ${resultObject} while the ${helperDisplay} gave an idea. It was {resultWord} at last.`,
      blanks: [
        blankDef('resultWord', 'How it looks now', 'adjective', 'resultWord', choicesFor.resultWord, { prompt: 'Pick a word to describe it now.', requiredCategories: ['resultWord'] }),
      ],
      sentenceForSelections: (sel) => `${studentName} cleared the ${resultObject} while the ${helperDisplay} gave an idea. It was ${sel.resultWord?.label || '______'} at last.`,
    })
  }
  return buildLevel3SentenceFrame({
    ...common,
    id: `${beat}-climax-fixed-${core.id}`,
    question: `Pick a word to show the ${resultObject} was fixed.`,
    template: `${studentName} fixed the ${resultObject} while the ${helperDisplay} gave an idea. It was {resultWord} again.`,
    blanks: [
      blankDef('resultWord', 'How it looks now', 'adjective', 'resultWord', choicesFor.resultWord, { prompt: 'Pick a word to describe it now.', requiredCategories: ['resultWord'] }),
    ],
    sentenceForSelections: (sel) => `${studentName} fixed the ${resultObject} while the ${helperDisplay} gave an idea. It was ${sel.resultWord?.label || '______'} again.`,
  })
}

function authorityObjectLabel(objectKey = '') {
  const labels = {
    basketball: 'basketball',
    soccerBall: 'soccer ball',
    secretDoor: 'secret door',
    secretPlan: 'secret plan',
    safetyCone: 'safety cone',
    wrappingPaper: 'wrapping paper',
  }
  return labels[objectKey] || String(objectKey || 'story item').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

function authorityAttemptBlank(frame = {}) {
  const object = frame.problemObject
  const state = frame.problemState
  if (object === 'basketball' && ['missing', 'lost', 'rolledAway', 'stuckUnderBleachers'].includes(state)) {
    return {
      type: 'action',
      id: 'actionVerb',
      label: 'Action word',
      prompt: 'Pick how to move the basketball.',
      choices: ['roll the basketball', 'bounce the basketball', 'carry the basketball'],
      template: ({ studentName, helperDisplay, blank }) => `${studentName} ${blank} while the ${helperDisplay} helped.`,
    }
  }
  if (object === 'basketball' && state === 'flat') {
    return {
      type: 'action',
      id: 'actionVerb',
      label: 'Action word',
      prompt: 'Pick how to make the basketball ready.',
      choices: ['pump the ball', 'hold the ball', 'tap the valve'],
      template: ({ studentName, helperDisplay, blank }) => `${studentName} ${blank} while the ${helperDisplay} helped.`,
    }
  }
  if (object === 'secretDoor') {
    return {
      type: 'action',
      id: 'actionVerb',
      label: 'Action word',
      prompt: 'Pick how to open the secret door.',
      choices: ['unlock', 'open', 'check', 'study'],
      template: ({ studentName, helperDisplay, blank }) => `${studentName} tried to ${blank} the secret door while the ${helperDisplay} helped.`,
    }
  }
  if (object === 'secretPlan') {
    return {
      type: 'place',
      id: 'placeObject',
      label: 'Picture',
      prompt: 'Pick what to look at.',
      choices: ['picture', 'star card', 'symbols', 'note'],
      template: ({ studentName, helperDisplay, blank }) => `${studentName} tapped the ${blank} while the ${helperDisplay} helped.`,
    }
  }
  if (object === 'safetyCone') {
    return {
      type: 'action',
      id: 'actionVerb',
      label: 'Action word',
      prompt: 'Pick how to make the crosswalk safe.',
      choices: ['stand the cone up', 'move the cone', 'ask the crossing guard'],
      template: ({ studentName, helperDisplay, blank }) => `${studentName} ${blank} while the ${helperDisplay} helped.`,
    }
  }
  return null
}

function buildAuthorityAttemptFrame({ authoritativeFrame, studentName, helperDisplay, core, animationFor }) {
  const blankPlan = authorityAttemptBlank(authoritativeFrame)
  if (!blankPlan) return null
  const objectLabel = authorityObjectLabel(authoritativeFrame.problemObject)
  const choices = (blankPlan.type === 'action'
    ? optionWords(blankPlan.choices, 'verb', 'actionVerb', core, { actionType: 'visibleAction' })
    : optionWords(blankPlan.choices, 'noun', 'placeObject', core, { objectType: 'placeObject' }))
    .map((choice) => ({ ...choice, authorityContextChoice: true }))
  return buildLevel3SentenceFrame({
    id: `attempt-authority-${authoritativeFrame.chainId || authoritativeFrame.problemObject}`,
    beat: 'attempt',
    question: getAttemptPromptForAuthoritativeContext(authoritativeFrame),
    cue: `${core.visualCue} 🔎`,
    animation: animationFor(choices[0]?.label || 'tapped', objectLabel),
    template: blankPlan.template({ studentName, helperDisplay, blank: `{${blankPlan.id}}` }),
    blanks: [
      blankDef(blankPlan.id, blankPlan.label, blankPlan.type === 'action' ? 'verb' : 'noun', blankPlan.id, choices, {
        prompt: blankPlan.prompt,
        requiredCategories: [blankPlan.id],
        allowContextQuestion: true,
      }),
    ],
    sentenceForSelections: (selections) => {
      const blank = selections[blankPlan.id]?.label || '______'
      return repairStudentVisibleText(blankPlan.template({ studentName, helperDisplay, blank }), authoritativeFrame.identity)
    },
  })
}

export function getMadLibRound(name, round, storyContext = {}, shuffleIndex = 0, currentSelections = {}) {
  const studentName = titleCaseName(name || storyContext.name)
  const beat = round?.beat || 'theme'
  const memory = {
    ...getLevel3StoryMemory(name, round, storyContext),
    selections: currentSelections,
  }
  const authoritativeFrame = repairAuthoritativeStoryContext(buildAuthoritativeStoryContext({
    theme: storyContext.theme || storyContext.selectedTheme || { id: round?.theme, label: round?.selectedThemeLabel, tags: [] },
    selectedGoal: storyContext.selectedGoal,
    selectedProblem: storyContext.selectedProblem,
    selectedHelper: storyContext.selectedHelper,
    selectedAttempt: storyContext.selectedAttempt,
  })).frame
  const cores = getStoryCores(round, storyContext)
  const core = chooseCore(cores, memory, shuffleIndex)
  const coherentBundle = repairCoreBundle(buildCoherentCoreBundle(core))
  const place = valueForMemory(memory, core, 'mainPlace') || core.places[0]
  const lockedCompanion = coherentBundle.careSubject
  const lockedHelper = memory.identityLocks?.helper || memory.helper
  const lockedProblemObject = coherentBundle.problemObject
  const caredAbout = coherentBundle.careSubject
  const needObject = coherentBundle.needObject
  const goalVerb = coherentBundle.goalVerb
  const goalObject = coherentBundle.goalObject
  const problemObject = coherentBundle.problemObject
  const problemWord = coherentBundle.problemWord
  const helper = lockedHelper || valueForMemory(memory, core, 'helper')
  const actionVerb = coherentBundle.attemptVerb
  const resultObject = coherentBundle.problemObject
  const resultWord = valueForMemory(memory, core, 'resultWord')
  const rewardVerb = coherentBundle.rewardVerb
  const feeling = memory.rewardFeeling || coherentBundle.rewardFeeling || core.feeling
  const placeObject = memory.placeObject || core.placeObjects[0]
  const goalActionChoices = uniqueList([goalVerb, core.goalVerb, ...goalVerbAlternativesForCore(core)].filter(Boolean))
  const actionChoices = uniqueList([actionVerb, ...(core.actionAlternatives || []), 'tapped', 'clapped', 'painted', 'rolled', 'fixed', 'cleaned', 'cleared', 'pulled', 'carried', 'opened', 'packed', 'stirred', 'watered', 'filled', 'placed'].filter(Boolean))
  const animationFor = (verb, noun) => ({
    verb,
    prop: noun,
    background: core.background,
    cue: core.visualCue,
  })
  const baseWearableAdjectives = [memory.adjective || core.wearableAdjectives[0], ...core.wearableAdjectives]
  const baseCharacterAdjectives = [memory.hookAdjective || defaultCharacterAdjective(core), ...core.characterAdjectives]
  const baseHelperAdjectives = [memory.helperAdjective || core.characterAdjectives[0] || 'kind', ...core.characterAdjectives]
  const baseObjectAdjectives = [core.objectAdjectives[0], ...core.objectAdjectives]
  const climaxResultWords = ({
    found: [resultWord, 'ready', 'safe'],
    freed: [resultWord, 'free', 'safe'],
    opened: [resultWord, 'open', 'ready'],
    cleared: [resultWord, 'clear', 'open', 'safe'],
    completed: [resultWord, 'strong', 'smooth', 'ready', 'full'],
    fixed: [resultWord, 'fixed', 'ready', 'safe'],
  })[core.climaxType] || [resultWord, core.resultWord]
  const companionDisplay = lockedCompanion || caredAbout
  const helperDisplay = lockedHelper || helper
  const problemDisplay = lockedProblemObject || problemObject
  const threadPackSettings = (THREAD_PACKS[core.themeFamily] || []).flatMap((thread) => thread.settings || [])
  const threadPackWearables = (THREAD_PACKS[core.themeFamily] || []).flatMap((thread) => thread.wearables || [])
  const flavor = THEME_FLAVOR[core.themeFamily] || {}
  const wearableChoices = uniqueList([memory.wearable || core.wearables[0], ...core.wearables, ...(flavor.wearables || []), ...threadPackWearables].map(wearableNounLabel))
  const helperChoices = lockedHelper ? [lockedHelper] : uniqueList([helper, core.helper, ...core.helperOptions])
  const wearableAdjectiveChoices = removeRepeatedStarters(uniqueList(baseWearableAdjectives), wearableChoices)
  const helperAdjectiveChoices = removeRepeatedStarters(uniqueList(baseHelperAdjectives), helperChoices)
  const resultDisplay = core.climaxType === 'opened' && core.goalObject ? core.goalObject : (lockedProblemObject || resultObject || problemObject)
  const choicesFor = {
    place: optionWords(uniqueList([place, ...core.places, ...threadPackSettings, ...(flavor.settings || [])]), 'place', 'place', core),
    wearable: optionWords(wearableChoices, 'noun', 'wearable', core, { objectType: 'wearable' }),
    characterAdjective: optionWords(uniqueList(baseCharacterAdjectives), 'adjective', 'characterAdjective', core, { adjectiveType: 'character' }),
    wearableAdjective: optionWords(wearableAdjectiveChoices, 'adjective', 'wearableAdjective', core, { adjectiveType: 'wearable' }),
    helperAdjective: optionWords(helperAdjectiveChoices, 'adjective', 'characterAdjective', core, { adjectiveType: 'character' }),
    objectAdjective: optionWords(baseObjectAdjectives, 'adjective', 'objectAdjective', core, { adjectiveType: 'object' }),
    caredAbout: optionWords([caredAbout], 'noun', 'caredAbout', core, { objectType: 'livingThing' }),
    needObject: optionWords([needObject], 'noun', 'needObject', core, { objectType: 'neededObject' }),
    goalVerb: optionWords(goalActionChoices, 'verb', 'goalVerb', core, { actionType: 'goal' }),
    goalObject: optionWords(uniqueList([goalObject, caredAbout, needObject].filter(Boolean)), 'noun', 'goalObject', core, { objectType: 'goalObject' }),
    problemObject: optionWords([problemObject], 'noun', 'problemObject', core, { objectType: 'problemObject' }),
    problemWord: optionWords(uniqueList([...(core.problemAlternatives || [problemWord])]).filter(Boolean), 'adjective', 'problemWord', core),
    helper: optionWords(helperChoices, 'helper', 'helper', core, { objectType: 'person' }),
    actionVerb: optionWords(uniqueList([...(core.actionAlternatives || []), ...actionChoices]).filter(Boolean), 'verb', 'actionVerb', core, { actionType: 'visibleAction' }),
    actionObject: optionWords(lockedProblemObject ? [lockedProblemObject] : [problemObject, needObject, core.problemObject].filter(Boolean), 'noun', 'actionObject', core, { objectType: 'problemObject' }),
    resultObject: optionWords([resultDisplay].filter(Boolean), 'noun', 'resultObject', core, { objectType: 'problemObject' }),
    resultWord: optionWords(uniqueList([resultWord, ...(core.resultWordAlternatives || climaxResultWords)]).filter(Boolean), 'adjective', 'resultWord', core),
    rewardVerb: optionWords(uniqueList([...(core.rewardVerbAlternatives || []), 'smiled', 'cheered', 'clapped', 'waved', 'laughed']).filter(Boolean), 'verb', 'rewardVerb', core, { actionType: 'rewardAction' }),
    feeling: optionWords(uniqueList([feeling, ...(core.feelingAlternatives || []), 'happy', 'proud', 'brave', 'kind', 'glad', 'safe']).filter(Boolean), 'feeling', 'feeling', core),
    placeObject: optionWords(uniqueList([placeObject, ...core.placeObjects, ...(flavor.settings || [])]), 'noun', 'placeObject', core, { objectType: 'placeObject' }),
  }
  const problemDisplayWord = classifyWord(problemDisplay, 'noun', 'problemObject', core, { objectType: 'problemObject' })
  const goalObjectDisplay = lockedCompanion && goalObject === companionDisplay ? companionDisplay : goalObject
  const goalObjectDisplayWord = classifyWord(goalObjectDisplay, 'noun', 'goalObject', core, { objectType: 'goalObject' })
  const goalVerbDisplayWord = classifyWord(goalVerb, 'verb', 'goalVerb', core, { actionType: 'goal' })
  const problemWordChoicesForDisplay = choicesFor.problemWord.filter((choice) => problemFitsObject(choice, problemDisplayWord))
  const goalVerbChoicesForDisplay = choicesFor.goalVerb.filter((choice) => actionFitsObject(choice, goalObjectDisplayWord))
  const goalObjectChoicesForDisplay = choicesFor.goalObject.filter((choice) => actionFitsObject(goalVerbDisplayWord, choice))
  const goalHasPairMismatch = choicesFor.goalVerb.some((verbChoice) => (
    choicesFor.goalObject.some((objectChoice) => !actionFitsObject(verbChoice, objectChoice))
  ))
  const actionVerbChoicesForDisplay = choicesFor.actionVerb.filter((choice) => actionFitsObject(choice, problemDisplayWord))
  const useProblemPlaceDetail = Boolean(lockedProblemObject) || problemWordChoicesForDisplay.length < 3
  const useGoalPlaceDetail = true
  const useAttemptPlaceDetail = true
  const fixedAttemptVerb = core.climaxType === 'found' ? 'tapped' : actionVerb
  const attemptSentenceVerb = pastActionVerb(fixedAttemptVerb)
  const problemBeVerb = beVerbForSubject(problemDisplay)

  const framesByBeat = {
    theme: [
      buildLevel3SentenceFrame({
        id: `${beat}-opening-place-wearable`,
        beat,
        question: `Pick where ${studentName}'s adventure starts and what to wear.`,
        cue: `${core.visualCue} 🚶`,
        animation: animationFor('walk', place),
        template: `${studentName} walked into the {place} with a {adjective} {wearable}.`,
        blanks: [
          blankDef('place', 'Place', 'place', 'place', choicesFor.place, { prompt: 'Pick where the adventure starts.', requiredCategories: ['place'] }),
          blankDef('adjective', 'Describing word', 'adjective', 'wearableAdjective', choicesFor.wearableAdjective, { prompt: 'Pick a word for what to wear.', requiredCategories: ['wearableAdjective'] }),
          blankDef('wearable', 'Thing to wear', 'noun', 'wearable', choicesFor.wearable, { prompt: 'Pick what to wear for the adventure.', requiredCategories: ['wearable'] }),
        ],
        sentenceForSelections: (selections) => `${studentName} walked into the ${selections.place?.label || '______'} with ${withArticle(`${selections.adjective?.label || '______'} ${selections.wearable?.label || '______'}`)}.`,
      }),
    ],
    hero: [
      buildLevel3SentenceFrame({
        id: `${beat}-opening-place-wearable`,
        beat,
        question: `Pick where ${studentName}'s adventure starts and what to wear.`,
        cue: `${core.visualCue} 🚶`,
        animation: animationFor('walk', place),
        template: `${studentName} walked into the {place} with a {adjective} {wearable}.`,
        blanks: [
          blankDef('place', 'Place', 'place', 'place', choicesFor.place, { prompt: 'Pick where the adventure starts.', requiredCategories: ['place'] }),
          blankDef('adjective', 'Describing word', 'adjective', 'wearableAdjective', choicesFor.wearableAdjective, { prompt: 'Pick a word for what to wear.', requiredCategories: ['wearableAdjective'] }),
          blankDef('wearable', 'Thing to wear', 'noun', 'wearable', choicesFor.wearable, { prompt: 'Pick what to wear for the adventure.', requiredCategories: ['wearable'] }),
        ],
        sentenceForSelections: (selections) => `${studentName} walked into the ${selections.place?.label || '______'} with ${withArticle(`${selections.adjective?.label || '______'} ${selections.wearable?.label || '______'}`)}.`,
      }),
      buildLevel3SentenceFrame({
        id: `${beat}-opening-action-place`,
        beat,
        question: `Pick where ${studentName}'s adventure starts and what to wear.`,
        cue: `${core.visualCue} 🎒`,
        animation: animationFor('enter', place),
        template: `${studentName} stepped onto the {place} with a {wearable}.`,
        blanks: [
          blankDef('place', 'Place', 'place', 'place', choicesFor.place, { prompt: 'Pick where the adventure starts.', requiredCategories: ['place'] }),
          blankDef('wearable', 'Thing to wear', 'noun', 'wearable', choicesFor.wearable, { prompt: 'Pick what to wear for the adventure.', requiredCategories: ['wearable'] }),
        ],
        sentenceForSelections: (selections) => `${studentName} stepped onto the ${selections.place?.label || '______'} with ${withArticle(selections.wearable?.label || '______')}.`,
      }),
    ],
    setting: [
      buildLevel3SentenceFrame({
        id: `${beat}-hook-need`,
        beat,
        question: `Pick a word for the ${companionDisplay} who needs the ${needObject}.`,
        cue: core.visualCue,
        animation: animationFor('need', needObject),
        template: `A {adjective} ${companionDisplay} needed the ${needObject}.`,
        blanks: [
          blankDef('adjective', 'Describing word', 'adjective', 'characterAdjective', choicesFor.characterAdjective, { prompt: `Pick a word for the ${companionDisplay}.`, requiredCategories: ['characterAdjective'] }),
        ],
        sentenceForSelections: (selections) => {
          return `${capitalizeFirst(withArticle(`${selections.adjective?.label || '______'} ${companionDisplay}`))} needed the ${needObject}.`
        },
      }),
    ],
    goal: [
      buildLevel3SentenceFrame({
        id: `${beat}-goal-word-level`,
        beat,
        question: useGoalPlaceDetail ? `Pick where ${studentName} wants to ${goalVerb} the ${goalObjectDisplay}.` : `Pick what ${studentName} wants to do.`,
        cue: `${core.visualCue} 🎯`,
        animation: animationFor(goalVerb, goalObjectDisplay),
        template: useGoalPlaceDetail
          ? `${studentName} wanted to ${goalVerb} the ${goalObjectDisplay} near the {placeObject}.`
          : lockedCompanion && goalObject === companionDisplay
            ? `${studentName} wanted to {goalVerb} the ${companionDisplay}.`
            : `${studentName} wanted to {goalVerb} the {goalObject}.`,
        blanks: [
          ...(useGoalPlaceDetail ? [
            blankDef('placeObject', 'Where', 'noun', 'placeObject', choicesFor.placeObject, { prompt: `Pick where ${studentName} wants to ${goalVerb} the ${goalObjectDisplay}.`, requiredCategories: ['placeObject'] }),
          ] : [
            blankDef('goalVerb', 'Action word', 'verb', 'goalVerb', choicesFor.goalVerb, { prompt: `Pick what ${studentName} wants to do.`, requiredCategories: ['verb'] }),
            ...(lockedCompanion && goalObject === companionDisplay ? [] : [
              blankDef('goalObject', 'The goal', 'noun', 'goalObject', choicesFor.goalObject, { prompt: 'Pick the goal thing.', requiredCategories: ['goalObject'] }),
            ]),
          ]),
        ],
        sentenceForSelections: (selections) => {
          if (useGoalPlaceDetail) return `${studentName} wanted to ${goalVerb} the ${goalObjectDisplay} near the ${selections.placeObject?.label || '______'}.`
          const obj = lockedCompanion && goalObject === companionDisplay ? companionDisplay : selections.goalObject?.label || '______'
          return `${studentName} wanted to ${selections.goalVerb?.label || '______'} the ${obj}.`
        },
      }),
    ],
    problem: [
      buildLevel3SentenceFrame({
        id: `${beat}-problem-word-level`,
        beat,
        question: useProblemPlaceDetail ? `Pick where the ${problemDisplay} got ${problemWord}.` : lockedProblemObject ? `Pick what happened to the ${problemDisplay}.` : `Pick what blocks ${studentName}'s goal.`,
        cue: `${core.visualCue} ❓`,
        animation: animationFor('worry', problemDisplay),
        template: useProblemPlaceDetail ? `The ${problemDisplay} ${problemBeVerb} ${problemWord} near the {placeObject}.` : lockedProblemObject ? `The ${problemDisplay} ${problemBeVerb} {problemWord}.` : `The {problemObject} was {problemWord}.`,
        blanks: [
          ...(useProblemPlaceDetail ? [
            blankDef('placeObject', 'Where', 'noun', 'placeObject', choicesFor.placeObject, { prompt: `Pick where the ${problemDisplay} got ${problemWord}.`, requiredCategories: ['placeObject'] }),
          ] : lockedProblemObject ? [] : [
            blankDef('problemObject', 'Problem thing', 'noun', 'problemObject', choicesFor.problemObject, { prompt: `Pick what blocks ${studentName}'s goal.`, requiredCategories: ['problemObject'] }),
          ]),
          ...(useProblemPlaceDetail ? [] : [
            blankDef('problemWord', 'Problem word', 'adjective', 'problemWord', choicesFor.problemWord, { prompt: `Pick what happened to the ${problemDisplay}.`, requiredCategories: ['problemWord'] }),
          ]),
        ],
        sentenceForSelections: (selections) => {
          if (useProblemPlaceDetail) return `The ${problemDisplay} ${problemBeVerb} ${problemWord} near the ${selections.placeObject?.label || '______'}.`
          const selectedProblemObject = lockedProblemObject ? problemDisplay : selections.problemObject?.label || '______'
          return `The ${selectedProblemObject} ${beVerbForSubject(selectedProblemObject)} ${selections.problemWord?.label || '______'}.`
        },
      }),
    ],
    helper: [
      buildLevel3SentenceFrame({
        id: `${beat}-helper-word-level`,
        beat,
        question: lockedHelper ? `Pick a word for the ${helperDisplay} with an idea.` : `Pick who gives ${studentName} an idea for the ${problemDisplay}.`,
        cue: `${core.visualCue} 🤝`,
        animation: animationFor('help', helperDisplay),
        template: lockedHelper ? `A {adjective} ${helperDisplay} came to help.` : `A {adjective} {helper} came to help.`,
        blanks: [
          blankDef('adjective', 'Describing word', 'adjective', 'characterAdjective', choicesFor.helperAdjective, { prompt: `Pick a word for the helper.`, requiredCategories: ['characterAdjective'] }),
          ...(lockedHelper ? [] : [
            blankDef('helper', 'Helper', 'helper', 'helper', choicesFor.helper, { prompt: `Pick who gives ${studentName} an idea.`, requiredCategories: ['helper'] }),
          ]),
        ],
        sentenceForSelections: (selections) => `${capitalizeFirst(withArticle(`${selections.adjective?.label || '______'} ${lockedHelper ? helperDisplay : selections.helper?.label || '______'}`))} came to help.`,
      }),
    ],
    attempt: [
      buildLevel3SentenceFrame({
        id: `${beat}-action-word-level`,
        beat,
        question: useAttemptPlaceDetail ? `Pick where ${studentName} should help the ${problemDisplay}.` : `Pick how ${studentName} should help the ${problemDisplay}.`,
        cue: `${core.visualCue} 🔎`,
        animation: animationFor(useAttemptPlaceDetail ? fixedAttemptVerb : choicesFor.actionVerb[0]?.label || actionVerb, problemDisplay),
        template: useAttemptPlaceDetail ? `${studentName} ${attemptSentenceVerb} the ${problemDisplay} near the {placeObject} while the ${helperDisplay} gave an idea.` : `${studentName} {actionVerb} the ${problemDisplay} while the ${helperDisplay} gave an idea.`,
        blanks: [
          ...(useAttemptPlaceDetail ? [
            blankDef('placeObject', 'Where', 'noun', 'placeObject', choicesFor.placeObject, { prompt: `Pick where ${studentName} should help the ${problemDisplay}.`, requiredCategories: ['placeObject'] }),
          ] : [
            blankDef('actionVerb', 'Action word', 'verb', 'actionVerb', choicesFor.actionVerb, { prompt: `Pick how ${studentName} should help the ${problemDisplay}.`, requiredCategories: ['verb'] }),
          ]),
        ],
        sentenceForSelections: (selections) => useAttemptPlaceDetail
          ? `${studentName} ${attemptSentenceVerb} the ${problemDisplay} near the ${selections.placeObject?.label || '______'} while the ${helperDisplay} gave an idea.`
          : `${studentName} ${selections.actionVerb?.label ? pastActionVerb(selections.actionVerb.label) : '______'} the ${problemDisplay} while the ${helperDisplay} gave an idea.`,
      }),
      ...(core.climaxType === 'found' ? [buildLevel3SentenceFrame({
        id: `${beat}-action-place-level`,
        beat,
        question: useAttemptPlaceDetail ? `Pick where ${studentName} tapped the ${problemDisplay}.` : `Pick how ${studentName} should help the ${problemDisplay}.`,
        cue: `${core.visualCue} 🔍`,
        animation: animationFor(useAttemptPlaceDetail ? 'tapped' : choicesFor.actionVerb[0]?.label || actionVerb, problemDisplay),
        template: useAttemptPlaceDetail ? `${studentName} tapped the ${problemDisplay} near the {placeObject} while the ${helperDisplay} gave an idea.` : `${studentName} {actionVerb} the {placeObject} while the ${helperDisplay} gave an idea.`,
        blanks: [
          ...(useAttemptPlaceDetail ? [] : [
            blankDef('actionVerb', 'Action word', 'verb', 'actionVerb', choicesFor.actionVerb, { prompt: `Pick how ${studentName} should help.`, requiredCategories: ['verb'] }),
          ]),
          blankDef('placeObject', 'Where', 'noun', 'placeObject', choicesFor.placeObject, { prompt: `Pick where ${studentName} tapped the ${problemDisplay}.`, requiredCategories: ['placeObject'] }),
        ],
        sentenceForSelections: (selections) => useAttemptPlaceDetail
          ? `${studentName} tapped the ${problemDisplay} near the ${selections.placeObject?.label || '______'} while the ${helperDisplay} gave an idea.`
          : `${studentName} ${selections.actionVerb?.label ? pastActionVerb(selections.actionVerb.label) : '______'} the ${selections.placeObject?.label || '______'} while the ${helperDisplay} gave an idea.`,
      })] : []),
    ],
    climaxAction: [
      climaxFrameForCore({ beat, core, choicesFor, resultWord, resultObject: resultDisplay, placeObject, animationFor, helperDisplay, studentName }),
    ],
    solution: [
      buildLevel3SentenceFrame({
        id: `${beat}-reward-word-level`,
        beat,
        question: `Pick what the ${companionDisplay} does and feels after ${studentName} helps the ${problemDisplay}.`,
        cue: `${core.visualCue} 😊`,
        animation: animationFor(choicesFor.rewardVerb[0]?.label || rewardVerb, companionDisplay),
        template: `The ${companionDisplay} {rewardVerb} and felt {feeling}.`,
        blanks: [
          blankDef('rewardVerb', 'Happy action', 'verb', 'rewardVerb', choicesFor.rewardVerb, { prompt: `Pick what the ${companionDisplay} did after ${studentName} helped.`, requiredCategories: ['verb'] }),
          blankDef('feeling', 'Feeling', 'feeling', 'feeling', choicesFor.feeling, { prompt: `Pick how the ${companionDisplay} felt.`, requiredCategories: ['feeling'] }),
        ],
        sentenceForSelections: (selections) => `The ${companionDisplay} ${selections.rewardVerb?.label || '______'} and felt ${selections.feeling?.label || '______'}.`,
      }),
    ],
    endingFeeling: [
      buildLevel3SentenceFrame({
        id: `${beat}-ending-word-level`,
        beat,
        question: `Pick how ${studentName} feels after helping the ${problemDisplay}.`,
        cue: `${core.visualCue} 🏅`,
        animation: animationFor('smile', feeling),
        template: `${studentName} smiled and felt {feeling} with the ${helperDisplay}.`,
        blanks: [
          blankDef('feeling', 'Feeling', 'feeling', 'feeling', choicesFor.feeling, { prompt: `Pick how ${studentName} felt at the end.`, requiredCategories: ['feeling'] }),
        ],
        sentenceForSelections: (selections) => `${studentName} smiled and felt ${selections.feeling?.label || '______'} with the ${helperDisplay}.`,
      }),
      buildLevel3SentenceFrame({
        id: `${beat}-ending-place-level`,
        beat,
        question: `Pick where ${studentName} celebrates and how ${studentName} feels after helping the ${problemDisplay}.`,
        cue: `${core.visualCue} 🎉`,
        animation: animationFor('smile', feeling),
        template: `${studentName} smiled in the {place} with the ${helperDisplay}. ${studentName} felt {feeling}.`,
        blanks: [
          blankDef('place', 'Place', 'place', 'place', choicesFor.place, { prompt: `Pick where ${studentName} celebrated.`, requiredCategories: ['place'] }),
          blankDef('feeling', 'Feeling', 'feeling', 'feeling', choicesFor.feeling, { prompt: `Pick how ${studentName} felt.`, requiredCategories: ['feeling'] }),
        ],
        sentenceForSelections: (selections) => `${studentName} smiled in the ${selections.place?.label || '______'} with the ${helperDisplay}. ${studentName} felt ${selections.feeling?.label || '______'}.`,
      }),
    ],
  }

  const authorityAttemptFrame = beat === 'attempt' && authoritativeFrame.chain
    ? buildAuthorityAttemptFrame({ authoritativeFrame, studentName, helperDisplay, core, animationFor })
    : null
  const pickedFrame = authorityAttemptFrame || pickFrame(framesByBeat[beat] || framesByBeat.setting, shuffleIndex)
  const frame = {
    ...pickedFrame,
    flavorText: fillTemplate(core.emotionalHooks?.[beat] || '', {
      name: studentName,
      helper: shortHelper(helper),
    }),
  }
  const words = wordBankForFrame(frame, shuffleIndex).map((choice) => ({
    ...choice,
    category: 'blank',
    selectedChoice: selectedChoiceFor(frame, { [choice.blankId]: choice }, round, core),
  }))
  return {
    frame,
    familyWords: core,
    storyThread: core,
    storyMemory: memory,
    words,
  }
}

function isFrameComplete(frame, selections) {
  return frame.blanks.every((blankDef) => selections[blankDef.id])
}

function partOfSpeechClass(partOfSpeech = '') {
  return displayPartOfSpeech(partOfSpeech).toLowerCase()
}

export function isValidMadLibFrame(frame) {
  if (!frame?.template || !frame?.blanks?.length || frame.blanks.length < 1 || frame.blanks.length > 3) return false
  if (!validateMadLibScreen(frame).ok) return false
  return frame.blanks.every((blankDef) => (
    blankDef.blankType
    && blankDef.allowedRole
    && blankDef.partOfSpeech
    && blankDef.choices?.length >= 1
    && blankDef.choices.every((choice) => choice.allowedRole === blankDef.allowedRole)
  ))
}

export function getSentenceCards(name, round, storyContext = {}) {
  return getMadLibRound(name, round, storyContext, 0)
}

export function renderLevel3Sentence(frame, selections = {}, storyThread, studentName = 'Student') {
  return sentenceFromFrame(frame, selections, storyThread, titleCaseName(studentName))
}

export function isMeaningfulCombination() {
  return true
}

function getStoryPreviewEntries(storyContext = {}) {
  return [
    ['hero', storyContext.selectedHero],
    ['setting', storyContext.selectedSetting],
    ['goal', storyContext.selectedGoal],
    ['problem', storyContext.selectedProblem],
    ['helper', storyContext.selectedHelper],
    ['attempt', storyContext.selectedAttempt],
    ['climaxAction', storyContext.selectedClimax],
    ['solution', storyContext.selectedSolution],
    ['endingFeeling', storyContext.selectedEndingFeeling],
  ]
    .map(([beat, selected]) => ({
      beat,
      sentence: selected?.builtSentence || selected?.madLib?.builtSentence || '',
      cue: selected?.visualCue || selected?.madLib?.visualCue || '',
    }))
    .filter((entry) => entry.sentence && entry.sentence.length > 5)
}

export default function Level3DragBuilder({ name, prompt, round, storyContext = {}, onComplete, disabled = false }) {
  const [shuffleIndex, setShuffleIndex] = useState(0)
  const [choiceShuffleIndex, setChoiceShuffleIndex] = useState(0)
  const [themeWordShuffleIndex, setThemeWordShuffleIndex] = useState(0)
  const [currentBlankIndex, setCurrentBlankIndex] = useState(0)
  const [themeWordsExplored, setThemeWordsExplored] = useState(round?.beat !== 'theme')
  const [selections, setSelections] = useState({})
  const [message, setMessage] = useState('')
  const [sentenceRead, setSentenceRead] = useState(false)
  const { frame, storyThread, storyMemory, words } = useMemo(
    () => getMadLibRound(name, round, storyContext, shuffleIndex, selections),
    [name, round, storyContext, shuffleIndex, selections],
  )
  const sentenceText = sentenceFromFrame(frame, selections, storyThread, titleCaseName(name || storyContext.name))
  const complete = isFrameComplete(frame, selections)
  const currentBlank = getCurrentBlank(frame, selections, currentBlankIndex)
  const currentChoices = currentBlank
    ? getSequentialChoicesForBlank(frame, currentBlank, { ...storyMemory, storyThread, selections }, choiceShuffleIndex)
    : []
  const resolvedThemeFamily = resolveThemeFamily(round, storyContext)
  const themeWords = useMemo(
    () => getWordsForTheme(resolvedThemeFamily, themeWordShuffleIndex, { ...storyContext, themeFamily: resolvedThemeFamily }),
    [resolvedThemeFamily, storyContext, themeWordShuffleIndex],
  )
  const level3PreviewScene = useMemo(
    () => sceneFromLevel3Sentence({
      ...storyMemory,
      storyMemory,
      level3StoryMemory: storyMemory,
      studentName: titleCaseName(name || storyContext.name),
      themeId: storyContext.theme?.id || round?.theme,
      themeFamily: resolvedThemeFamily,
      subThemeId: storyContext.theme?.id,
    }, round?.beat || frame.beat, sentenceText),
    [frame.beat, name, resolvedThemeFamily, round, sentenceText, storyContext.name, storyContext.theme, storyMemory],
  )
  const storyPreviewEntries = getStoryPreviewEntries(storyContext)
  const validationContext = {
    ...storyContext,
    ...storyMemory,
    lockedThreadId: storyContext.lockedThreadId || storyThread.id,
    storyThread,
    selections,
  }
  const directionsText = currentBlank
    ? `${currentBlank.prompt || frame.question || prompt || 'Pick a word.'} Choose one card.`
    : 'Read the full sentence, then add it to your story.'
  const happySpeech = { rate: 0.82, pitch: 1.68 }
  const happySentenceSpeech = { rate: 0.78, pitch: 1.62 }

  useEffect(() => {
    setSelections({})
    setMessage('')
    setSentenceRead(false)
    setChoiceShuffleIndex(0)
    setCurrentBlankIndex(0)
    setThemeWordsExplored(round?.beat !== 'theme')
  }, [frame.id, round])

  useEffect(() => {
    if (themeWordsExplored) return
    const selectedTheme = storyContext.theme || {}
    console.info('[Level3ThemeWords]', {
      selectedThemeId: selectedTheme.id || round?.theme || null,
      selectedThemeLabel: selectedTheme.label || round?.selectedThemeLabel || null,
      resolvedFamily: resolvedThemeFamily,
      wordsShown: themeWords.map((wordItem) => wordItem.label),
    })
  }, [resolvedThemeFamily, round, storyContext, themeWords, themeWordsExplored])

  const readWordWithPartOfSpeech = (word) => {
    speakNow(`${word.label}, ${word.partOfSpeechLabel || displayPartOfSpeech(word.partOfSpeech)}, ${readableRoleLabel(word)}`, happySpeech)
  }

  const chooseWord = (word) => {
    const blankDef = frame.blanks.find((blankItem) => blankItem.id === word.blankId)
    if (disabled || !blankDef || !validateBlankChoice(word, blankDef, validationContext)) return
    const nextSelections = { ...selections, [blankDef.id]: word }
    setSelections(nextSelections)
    setCurrentBlankIndex(advanceToNextBlank(frame, nextSelections, currentBlankIndex + 1))
    setChoiceShuffleIndex(0)
    setSentenceRead(false)
    setMessage('')
    readWordWithPartOfSpeech(word)
  }

  const handleShuffle = () => {
    if (disabled) return
    setSelections({})
    setCurrentBlankIndex(0)
    setChoiceShuffleIndex(0)
    setSentenceRead(false)
    setShuffleIndex((index) => index + 1)
    speakNow('New sentence.', happySpeech)
  }

  const handleShuffleChoices = () => {
    if (disabled || !currentBlank) return
    setChoiceShuffleIndex((index) => index + 1)
    speakNow('New choices.', happySpeech)
  }

  const handleTryAgain = () => {
    if (disabled) return
    setSelections({})
    setCurrentBlankIndex(0)
    setChoiceShuffleIndex(0)
    setSentenceRead(false)
    setMessage('')
    speakNow('Try again.', happySpeech)
  }

  const handleStartSentence = () => {
    if (disabled) return
    setThemeWordsExplored(true)
    speakNow('Now build a sentence.', happySpeech)
  }

  const handleShuffleThemeWords = () => {
    if (disabled) return
    setThemeWordShuffleIndex((index) => index + 1)
    speakNow('New theme words.', happySpeech)
  }

  const handleReadSentence = () => {
    if (!complete || !validateLevel3ThreadCoherence(frame, selections, validationContext)) {
      setMessage('Fill in each blank first.')
      speakNow('Fill in each blank first.', happySpeech)
      return
    }
    setSentenceRead(true)
    setMessage('Nice sentence! That sounds like a story!')
    speakNow(sentenceText, happySentenceSpeech)
  }

  const handleRepeatSentence = () => {
    speakNow(sentenceText.replace(/______+/g, 'blank'), happySentenceSpeech)
  }

  const handleReadWordBank = () => {
    const choicesToRead = currentBlank ? currentChoices : words
    speakNow(choicesToRead.map((word) => `${word.label}, ${word.partOfSpeechLabel || displayPartOfSpeech(word.partOfSpeech)}, ${readableRoleLabel(word)}`).join('. '), happySpeech)
  }

  const handleReadDirections = () => {
    speakNow(`${frame.question || prompt || 'Finish the sentence'}. ${directionsText}`, happySpeech)
  }

  const handleAddSentence = () => {
    if (!complete || !sentenceRead || disabled || !validateLevel3ThreadCoherence(frame, selections, validationContext)) return
    const memoryPatch = {
      ...storyMemory,
      ...memoryPatchForBeat(round?.beat || 'theme', selections, storyThread, titleCaseName(name || storyContext.name)),
    }
    if (storyMemory.identityLocks?.caredAbout) memoryPatch.caredAbout = storyMemory.identityLocks.caredAbout
    if (storyMemory.identityLocks?.helper) memoryPatch.helper = storyMemory.identityLocks.helper
    if (storyMemory.identityLocks?.problemObject) memoryPatch.problemObject = storyMemory.identityLocks.problemObject
    if (storyMemory.identityLocks?.needObject) memoryPatch.needObject = storyMemory.identityLocks.needObject
    if (storyMemory.identityLocks?.goalObject) memoryPatch.goalObject = storyMemory.identityLocks.goalObject
    memoryPatch.rewardSubject = memoryPatch.rewardSubject || memoryPatch.caredAbout
    memoryPatch.identityLocks = {
      ...(storyMemory.identityLocks || {}),
      caredAbout: memoryPatch.caredAbout || storyMemory.identityLocks?.caredAbout || null,
      needObject: memoryPatch.needObject || storyMemory.identityLocks?.needObject || null,
      goalObject: memoryPatch.goalObject || storyMemory.identityLocks?.goalObject || null,
      helper: memoryPatch.helper || storyMemory.identityLocks?.helper || null,
      problemObject: memoryPatch.problemObject || storyMemory.identityLocks?.problemObject || null,
      rewardSubject: memoryPatch.rewardSubject || storyMemory.identityLocks?.rewardSubject || memoryPatch.caredAbout || null,
    }
    const selectedChoice = selectedChoiceFor(frame, selections, round, storyThread)
    onComplete({
      ...selectedChoice,
      madLib: {
        ...(selectedChoice.madLib || {}),
        level3StoryMemory: memoryPatch,
        screenId: frame.id,
        visualCue: frame.visualCue,
        animation: frame.animation,
      },
      beat: round?.beat,
      builtSentence: sentenceText,
      level3StoryMemory: memoryPatch,
      animation: frame.animation,
      visualCue: frame.visualCue,
      sentenceParts: {
        frame: frame.id,
        threadId: storyThread.id,
        level3StoryMemory: memoryPatch,
        animation: frame.animation,
        visualCue: frame.visualCue,
        blanks: Object.fromEntries(Object.entries(selections).map(([key, value]) => [key, value.label])),
      },
    })
  }

  if (!themeWordsExplored) {
    return (
      <div className="level3-builder level3-madlib">
        <LogoManHost
          placement="level3"
          state="askQuestion"
          expression="curious"
          gesture="presentChoice"
          message="Tap a theme word."
          compact
        />
        <div className="level3-madlib__cue" aria-label="Theme word picture clue">
          <span>{storyThread.visualCue}</span>
          <div className="level3-madlib__logo level3-madlib__logo--find" aria-hidden="true">
            <span className="level3-madlib__logo-head">🙂</span>
            <span className="level3-madlib__logo-prop">{storyMemory.themeFamily}</span>
          </div>
        </div>
        <div className="level3-builder__question">Explore theme words.</div>
        <div className="level3-builder__target">Tap a word to hear it.</div>
        <div className="level3-builder__directions">These words belong to this story world.</div>
        <div className="level3-madlib__word-bank level3-madlib__word-bank--theme" aria-label="Theme words">
          {themeWords.map((word) => (
            <button
              key={word.id}
              type="button"
              className="level3-madlib__choice level3-madlib__choice--noun level3-madlib__choice--theme"
              onClick={() => speakNow(word.label, happySpeech)}
              disabled={disabled}
              aria-label={`${word.label}, theme word`}
            >
              <span aria-hidden="true">{word.emoji}</span>
              <strong>{word.label}</strong>
              <small>Theme word</small>
            </button>
          ))}
        </div>
        <div className="level3-builder__actions">
          <button className="level3-builder__add level3-builder__add--secondary" type="button" onClick={handleShuffleThemeWords} disabled={disabled}>
            Shuffle Theme Words
          </button>
          <button className="level3-builder__add" type="button" onClick={handleStartSentence} disabled={disabled}>
            Start Sentence
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="level3-builder level3-madlib">
      <LogoManHost
        placement="level3"
        state={currentBlank ? 'waitingForChoice' : 'askQuestion'}
        expression={currentBlank ? 'listening' : 'encouraging'}
        gesture={currentBlank ? 'listenPose' : 'presentChoice'}
        message={currentBlank ? 'Pick a word.' : 'Build your sentence.'}
        compact
      />
      <div className="level3-madlib__cue" aria-label="Story picture clue">
        <span>{frame.visualCue || storyThread.visualCue}</span>
        <StoryCartoonScene storyScene={level3PreviewScene} mode="level3" compact />
      </div>
      <div className="level3-builder__question">{currentBlank?.prompt || frame.question || prompt || 'Finish the sentence'}</div>
      <div className="level3-builder__target">{currentBlank ? `Pick a ${displayPartOfSpeech(currentBlank.partOfSpeech)}.` : 'Read the sentence.'}</div>
      <div className="level3-builder__directions">{directionsText}</div>
      {frame.flavorText && <div className="level3-builder__directions level3-madlib__flavor">{frame.flavorText}</div>}

      <div className={`level3-builder__sentence level3-madlib__sentence ${complete ? 'level3-builder__sentence--read' : ''}`} aria-live="polite">
        {sentenceText}
      </div>

      <div className="level3-madlib__blank-strip" aria-label="Sentence blanks">
        {frame.blanks.map((blankDef) => (
          <div key={blankDef.id} className={`level3-madlib__blank-pill level3-madlib__blank-pill--${partOfSpeechClass(blankDef.partOfSpeech)} ${currentBlank?.id === blankDef.id ? 'level3-madlib__blank-pill--active' : ''}`}>
            <span>{blankDef.label}</span>
            <strong>{selections[blankDef.id]?.label || 'blank'}</strong>
            <small>{displayPartOfSpeech(blankDef.partOfSpeech)}</small>
          </div>
        ))}
      </div>

      <div className="level3-madlib__word-bank" aria-label={currentBlank ? `${currentBlank.label} choices` : 'Sentence choices'}>
        {(currentBlank ? currentChoices : []).map((word) => {
          const selected = selections[word.blankId]?.label === word.label
          const posClass = partOfSpeechClass(word.partOfSpeech)
          return (
            <button
              key={`${word.blankId}-${word.id || word.label}`}
              type="button"
              className={`level3-madlib__choice level3-madlib__choice--${posClass} ${selected ? 'level3-madlib__choice--selected' : ''}`}
              onClick={() => chooseWord(word)}
              disabled={disabled}
              aria-label={`${word.label}, ${word.partOfSpeechLabel || displayPartOfSpeech(word.partOfSpeech)}, ${word.blankLabel}`}
            >
              <span>{word.label}</span>
              <small>{word.partOfSpeechLabel || displayPartOfSpeech(word.partOfSpeech)} · {readableRoleLabel(word)}</small>
            </button>
          )
        })}
      </div>

      <div className="level3-builder__actions">
        <button className="level3-builder__add level3-builder__add--secondary" type="button" onClick={handleReadDirections} disabled={disabled}>
          Read Directions
        </button>
        <button className="level3-builder__add level3-builder__add--secondary" type="button" onClick={handleRepeatSentence} disabled={disabled}>
          Read This Sentence
        </button>
        <button className="level3-builder__add level3-builder__add--secondary" type="button" onClick={handleReadWordBank} disabled={disabled}>
          Read Choices
        </button>
        <button className="level3-builder__add level3-builder__add--secondary" type="button" onClick={handleShuffleChoices} disabled={disabled || !currentBlank}>
          Shuffle Choices
        </button>
        <button className="level3-builder__add level3-builder__add--secondary" type="button" onClick={handleShuffle} disabled={disabled}>
          Shuffle Sentence
        </button>
        <button className="level3-builder__add level3-builder__add--secondary" type="button" onClick={handleTryAgain} disabled={disabled || !Object.keys(selections).length}>
          Try Again
        </button>
        {complete && !sentenceRead && (
          <button className="level3-builder__add" type="button" onClick={handleReadSentence} disabled={disabled}>
            Read My Sentence
          </button>
        )}
        {sentenceRead && (
          <button className="level3-builder__add" type="button" onClick={handleAddSentence} disabled={disabled}>
            Add Sentence To Story
          </button>
        )}
      </div>
      {storyPreviewEntries.length > 0 && (
        <div className="level3-madlib__story-preview" aria-label="Story so far">
          <div className="level3-madlib__story-preview-title">
            📖 {titleCaseName(name || storyContext.name)}'s Story So Far
          </div>
          {storyPreviewEntries.map((entry, index) => (
            <div key={`${entry.beat}-${index}`} className="level3-madlib__story-preview-line">
              <span className="level3-madlib__story-preview-cue" aria-hidden="true">{entry.cue || '•'}</span>
              <p className="level3-madlib__story-preview-sentence">{entry.sentence}</p>
            </div>
          ))}
        </div>
      )}
      {message && <div className="level3-builder__message" role="status">{message}</div>}
    </div>
  )
}
