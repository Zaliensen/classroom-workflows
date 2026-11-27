function resolveImageGenerationModel() {
  return globalThis.process?.env?.IMAGE_GENERATION_MODEL || null;
}

export function getImageGenerationConfig() {
  return {
    provider: globalThis.process?.env?.IMAGE_GENERATION_PROVIDER || 'openai',
    model: resolveImageGenerationModel(),
    hasApiKey: Boolean(globalThis.process?.env?.OPENAI_API_KEY),
  };
}

export async function generateImageAsset() {
  const config = getImageGenerationConfig();
  if (!config.hasApiKey || !config.model) {
    return {
      mode: 'svg-fallback',
      config,
      reason: 'Missing API key or IMAGE_GENERATION_MODEL.',
    };
  }
  return {
    mode: 'adapter-ready',
    config,
    reason: 'Live generation is handled by the asset production scripts.',
  };
}
