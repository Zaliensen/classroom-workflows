export function getTtsProviderConfig() {
  const provider = globalThis.process?.env?.TTS_PROVIDER || 'browser';
  return {
    provider,
    model: globalThis.process?.env?.TTS_MODEL || null,
    hasProviderKey: Boolean(
      globalThis.process?.env?.OPENAI_API_KEY ||
        globalThis.process?.env?.AZURE_SPEECH_KEY ||
        globalThis.process?.env?.ELEVENLABS_API_KEY,
    ),
  };
}

export async function speakLine(text = '') {
  return {
    text,
    config: getTtsProviderConfig(),
    mode: 'browser-fallback',
  };
}
