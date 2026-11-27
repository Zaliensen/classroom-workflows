import {
  sceneFromEyeGazeSelection as mapEyeGazeSelection,
  sceneFromFinalStoryLine as mapFinalStoryLine,
  sceneFromLevel3Sentence as mapLevel3Sentence,
  sceneFromTwoChoiceSelection as mapTwoChoiceSelection,
} from './storySceneMapper'
import { sceneScriptFromStoryScene } from './storySceneScript.js'

export function sceneFromTwoChoiceSelection(choice = {}, storyContext = {}) {
  return sceneScriptFromStoryScene(mapTwoChoiceSelection(choice, storyContext))
}

export function sceneFromEyeGazeSelection(choice = {}, storyContext = {}) {
  return sceneScriptFromStoryScene(mapEyeGazeSelection(choice, storyContext))
}

export function sceneFromLevel3Sentence(level3StoryState = {}, currentBeat = '', currentSentence = '') {
  return sceneScriptFromStoryScene(mapLevel3Sentence(level3StoryState, currentBeat, currentSentence))
}

export function sceneFromFinalStoryLine(storyLine = {}, storyMemory = {}, storyContext = {}) {
  return sceneScriptFromStoryScene(mapFinalStoryLine(storyLine, storyMemory, storyContext))
}
