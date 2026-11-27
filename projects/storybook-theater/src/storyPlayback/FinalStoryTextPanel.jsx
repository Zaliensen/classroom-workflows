import React, { useMemo } from 'react'
import { selectedWordsFromStoryPlan } from './finalStoryPlaybackAdapter'

const POS_LABELS = {
  noun: 'Noun',
  verb: 'Verb',
  adjective: 'Adjective',
  adverb: 'Adverb',
  place: 'Place',
  helper: 'Helper',
  feeling: 'Feeling',
  word: 'Story word',
}

const PAGE_LABELS = {
  title: 'Title',
  hero_intro: 'Hero',
  fun_place: 'Place',
  clear_goal: 'Goal',
  silly_problem: 'Problem',
  problem_stakes: 'Why',
  helper_idea: 'Helper',
  child_action: 'Try',
  big_change: 'Change',
  goal_works: 'Now',
  happy_ending: 'Happy',
  read_again: 'Again',
  problemDetail: 'Why',
  climaxAction: 'Change',
  endingFeeling: 'Happy',
}

function clean(value = '') {
  return String(value || '').replace(/\s+/g, ' ').trim()
}

function posClass(value = '') {
  const cleanValue = clean(value).toLowerCase()
  if (/noun|thing|object/.test(cleanValue)) return 'noun'
  if (/verb|action|goal|problem|solution/.test(cleanValue)) return 'verb'
  if (/adjective|describing/.test(cleanValue)) return 'adjective'
  if (/adverb/.test(cleanValue)) return 'adverb'
  if (/place|setting|where/.test(cleanValue)) return 'place'
  if (/helper|who|person/.test(cleanValue)) return 'helper'
  if (/feeling|emotion/.test(cleanValue)) return 'feeling'
  return cleanValue || 'word'
}

function escapeRegExp(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildSelectedWordMatchers(storyPlan, lines) {
  return selectedWordsFromStoryPlan(storyPlan, lines)
    .map((word) => ({
      ...word,
      normalized: clean(word.label).toLowerCase(),
      pos: posClass(word.partOfSpeech || word.partOfSpeechLabel),
    }))
    .filter((word) => word.normalized && word.pos)
    .sort((a, b) => b.normalized.length - a.normalized.length)
}

function highlightedParts(text, selectedWords) {
  if (!selectedWords.length) return [{ text, word: null }]
  const pattern = selectedWords.map((word) => escapeRegExp(word.normalized)).join('|')
  const matcher = new RegExp(`\\b(${pattern})\\b`, 'gi')
  const parts = []
  let lastIndex = 0

  text.replace(matcher, (match, _word, offset) => {
    if (offset > lastIndex) parts.push({ text: text.slice(lastIndex, offset), word: null })
    const selectedWord = selectedWords.find((word) => word.normalized === match.toLowerCase())
    parts.push({ text: match, word: selectedWord })
    lastIndex = offset + match.length
    return match
  })

  if (lastIndex < text.length) parts.push({ text: text.slice(lastIndex), word: null })
  return parts
}

function pageLabel(line = {}) {
  return PAGE_LABELS[line.role] || PAGE_LABELS[line.beat] || line.beat || 'Story'
}

export default function FinalStoryTextPanel({
  storyPlan = {},
  lines = [],
  activePage = 0,
  isReading = false,
}) {
  const selectedWords = useMemo(() => buildSelectedWordMatchers(storyPlan, lines), [lines, storyPlan])
  const activeLine = lines[activePage] || lines[0] || {}

  return (
    <section className="final-story-text" aria-label="Final story text">
      <div className="final-story-text__header">
        <p>{pageLabel(activeLine)}</p>
        <strong>Page {Math.min(activePage + 1, lines.length || 1)} of {Math.max(lines.length, 1)}</strong>
      </div>

      <div className={`final-story-text__active ${isReading ? 'final-story-text__active--reading' : ''}`} aria-live="polite">
        {highlightedParts(activeLine.polishedText || activeLine.text || 'Your story is ready.', selectedWords).map((part, index) => (
          part.word ? (
            <mark
              key={`${part.text}-${index}`}
              className={`final-story-word final-story-word--${part.word.pos}`}
              title={part.word.partOfSpeechLabel || POS_LABELS[part.word.pos] || 'Story word'}
            >
              {part.text}
            </mark>
          ) : (
            <span key={`${part.text}-${index}`}>{part.text}</span>
          )
        ))}
      </div>

      <div className="final-story-text__page-number" aria-hidden="true">
        {Math.min(activePage + 1, lines.length || 1)}
      </div>
    </section>
  )
}
