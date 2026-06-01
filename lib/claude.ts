import Anthropic from '@anthropic-ai/sdk'

let anthropicInstance: Anthropic | null = null

export function getClaudeClient(): Anthropic {
  if (!anthropicInstance) {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      // Fallback dummy token for development compilation without crashes
      // Under production runtime, the environment key is mandatory.
      anthropicInstance = new Anthropic({ apiKey: 'sk-ant-dummy-placeholder-key-value' })
    } else {
      anthropicInstance = new Anthropic({ apiKey })
    }
  }
  return anthropicInstance
}
