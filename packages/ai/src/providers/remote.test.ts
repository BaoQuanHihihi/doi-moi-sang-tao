import { describe, expect, it } from 'vitest'
import { fakeClient, SKILL_VALUE } from '../testing'
import { createRemoteProvider } from './remote'

const SVG =
  '<svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg"><line x1="0" y1="0" x2="10" y2="10"/></svg>'

function provider(steps: Parameters<typeof fakeClient>[0]) {
  const client = fakeClient(steps, 'gemini')
  return { client, ai: createRemoteProvider({ client, model: 'chinh', fastModel: 'nhanh' }) }
}

const summary = {
  displayName: 'Gia Hân',
  grade: 7 as const,
  periodStart: Date.UTC(2026, 10, 1),
  periodEnd: Date.UTC(2026, 11, 1),
  examCount: 6,
  accuracyStart: 0.45,
  accuracyEnd: 0.72,
  filledSkills: [],
  practicingSkills: [],
  gapSkills: [],
  skillCounts: { untested: 0, gap: 1, filling: 2, filled: 3, solid: 4 },
  plan: null,
}

describe('createRemoteProvider', () => {
  it('giải độc lập dùng model nhanh, bỏ mã câu lạ và câu trùng', async () => {
    const { client, ai } = provider([
      JSON.stringify({
        answers: [
          { questionId: 'q1', answer: 'C' },
          { questionId: 'q1', answer: 'D' },
          { questionId: 'la', answer: 'A' },
        ],
      }),
    ])
    const result = await ai.solveIndependently({
      gradeOfContent: 6,
      questions: [{ id: 'q1', sourceId: 'bi-mat', type: 'essay', text: 'Tính $2^3$.' }],
    })
    expect(result.output.answers).toEqual([{ questionId: 'q1', answer: 'C' }])
    expect(result.usage).toMatchObject({ provider: 'gemini', model: 'nhanh', calls: 1 })
    expect(client.requests[0]?.model).toBe('nhanh')
    expect(client.requests[0]?.user).not.toContain('bi-mat')
  })

  it('phân tích: đổi items dạng mảng về Record, bỏ mã câu lạ', async () => {
    const { client, ai } = provider([
      JSON.stringify({
        overview: 'Tổng quan',
        patterns: ['Mẫu lỗi'],
        nextSuggestion: 'Gợi ý',
        items: [
          { questionId: 'q1', note: 'Sai bước 2' },
          { questionId: 'la', note: 'x' },
        ],
      }),
    ])
    const result = await ai.analyzeResults({
      student: { displayName: 'Minh', grade: 6, notes: {} },
      examTitle: 'Đề',
      kind: 'practice',
      topicIds: ['g6.luy-thua'],
      fit: 'ok',
      results: [
        {
          questionId: 'q1',
          position: 0,
          type: 'essay',
          level: 'easy',
          skillId: SKILL_VALUE,
          status: 'wrong',
        },
      ],
    })
    expect(result.output.items).toEqual({ q1: 'Sai bước 2' })
    expect(client.requests[0]?.model).toBe('chinh')
  })

  it('tin nhắn phụ huynh có số bịa → gọi lại kèm lời nhắc', async () => {
    const { client, ai } = provider([
      JSON.stringify({ message: 'Em đạt 90% rồi ạ.' }),
      JSON.stringify({ message: 'Tỉ lệ đúng của em tăng từ 45% lên 72%.' }),
    ])
    const result = await ai.writeParentMessage({ summary, addressTerm: 'cô' })
    expect(result.output.message).toContain('72%')
    expect(client.requests[1]?.user).toContain('90')
    expect(result.usage.calls).toBe(2)
  })

  it('tin nhắn vẫn có số bịa sau khi gọi lại → invalid_output', async () => {
    const { ai } = provider([
      JSON.stringify({ message: 'Em đạt 90%.' }),
      JSON.stringify({ message: 'Em đạt 95%.' }),
    ])
    await expect(ai.writeParentMessage({ summary, addressTerm: 'cô' })).rejects.toMatchObject({
      code: 'invalid_output',
    })
  })

  it('chấm ảnh: gửi ảnh kèm, câu AI bỏ sót được đánh dấu bỏ trống, độ tin cậy 0', async () => {
    const { client, ai } = provider([
      JSON.stringify({
        items: [{ questionId: 'q1', status: 'correct', chosenOption: 'C', confidence: 0.9 }],
      }),
    ])
    const result = await ai.gradeFromPhotos({
      questions: [
        {
          id: 'q1',
          position: 0,
          type: 'mcq',
          level: 'easy',
          skillId: SKILL_VALUE,
          text: 'Giá trị của $2^3$ là:',
          choices: ['$6$', '$9$', '$8$', '$5$'],
          answer: 'C',
          solution: '$2^3 = 8$.',
        },
        {
          id: 'q2',
          position: 1,
          type: 'essay',
          level: 'easy',
          skillId: SKILL_VALUE,
          text: 'Tính $3^2$.',
          answer: '$9$',
          solution: '$3^2 = 9$.',
        },
      ],
      images: [{ mediaType: 'image/jpeg', dataBase64: 'YW5o' }],
    })
    expect(client.requests[0]?.files).toEqual([
      { kind: 'image', mediaType: 'image/jpeg', dataBase64: 'YW5o' },
    ])
    expect(result.output.items[1]).toMatchObject({
      questionId: 'q2',
      status: 'skipped',
      confidence: 0,
    })
  })

  it('vẽ hình: kết quả SVG được kiểm tra bằng schema', async () => {
    const { ai } = provider([JSON.stringify({ svg: SVG, alt: 'Đoạn thẳng' })])
    const result = await ai.drawFigure?.({
      questionText: 'Cho đoạn thẳng $AB$.',
      gradeOfContent: 6,
    })
    expect(result?.output.alt).toBe('Đoạn thẳng')
  })

  it('đầu vào sai → lỗi tiếng Việt, không gọi nhà cung cấp', async () => {
    const { client, ai } = provider([])
    await expect(ai.solveIndependently({ gradeOfContent: 6, questions: [] })).rejects.toMatchObject(
      { code: 'unknown', message: 'Dữ liệu gửi cho AI không hợp lệ.' },
    )
    expect(client.requests).toHaveLength(0)
  })
})
