export function getVisionReviewConfig() {
  return {
    provider: globalThis.process?.env?.REVIEW_VISION_PROVIDER || 'openai',
    model: globalThis.process?.env?.REVIEW_VISION_MODEL || null,
    hasApiKey: Boolean(globalThis.process?.env?.OPENAI_API_KEY),
  };
}

export async function reviewContactSheetHeuristic(report = {}) {
  return {
    limited: true,
    score: report.score || 4,
    reviewerModelUsed: getVisionReviewConfig().model,
    notes: 'Heuristic review used when a review model is not configured.',
  };
}
