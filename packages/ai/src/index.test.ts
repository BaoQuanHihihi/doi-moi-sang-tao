import { describe, expect, it } from 'vitest'
import { type AiEnv, createAiProvider } from './index'
import { fakeClient } from './testing'

const base: AiEnv = {
  aiForceMock: false,
  claudeModel: 'claude-chinh',
  claudeModelFast: 'claude-nhanh',
  geminiModel: 'gemini-chinh',
  geminiModelFast: 'gemini-nhanh',
  mockLatencyMs: 0,
}

describe('createAiProvider', () => {
  it.each([
    [{}, 'mock', 'mock'],
    [{ anthropicApiKey: 'k' }, 'claude', 'claude-chinh'],
    [{ geminiApiKey: 'k' }, 'gemini', 'gemini-chinh'],
    [{ anthropicApiKey: 'k', geminiApiKey: 'k' }, 'claude', 'claude-chinh'],
    [
      { anthropicApiKey: 'k', geminiApiKey: 'k', aiProvider: 'gemini' as const },
      'gemini',
      'gemini-chinh',
    ],
    [{ anthropicApiKey: 'k', aiForceMock: true }, 'mock', 'mock'],
  ])('%o → %s', (env, mode, model) => {
    const provider = createAiProvider({ ...base, ...env })
    expect(provider.mode).toBe(mode)
    expect(provider.model).toBe(model)
  })

  it('dùng model nhanh đúng nhà cung cấp và nhận client thay thế', async () => {
    const client = fakeClient([JSON.stringify({ answers: [{ questionId: 'q1', answer: '8' }] })])
    const provider = createAiProvider({ ...base, anthropicApiKey: 'k' }, { client })
    expect(provider.fastModel).toBe('claude-nhanh')
    await provider.solveIndependently({
      gradeOfContent: 6,
      questions: [{ id: 'q1', type: 'essay', text: 'Tính $2^3$.' }],
    })
    expect(client.requests[0]?.model).toBe('claude-nhanh')
  })
})
