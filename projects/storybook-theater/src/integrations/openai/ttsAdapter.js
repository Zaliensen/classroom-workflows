export function getOpenAiTtsConfig() {
  return {
    provider: 'openai',
    model: globalThis.process?.env?.TTS_MODEL || null,
    hasApiKey: Boolean(globalThis.process?.env?.OPENAI_API_KEY),
  };
}

export async function synthesizeSpeech() {
  return {
    mode: 'caption-only',
    config: getOpenAiTtsConfig(),
    reason: 'Live TTS is deferred to production scripts with explicit model configuration.',
  };
}
