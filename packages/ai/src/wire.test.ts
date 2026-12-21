import { transformJSONSchema } from '@anthropic-ai/sdk/lib/transform-json-schema'
import { describe, expect, it } from 'vitest'
import { analysisFromWire, analysisJsonSchema, examJsonSchema, photoGradeJsonSchema } from './wire'

const SKILLS = ['g6.luy-thua.tinh-gia-tri', 'g6.luy-thua.so-sanh']

function questionItems(schema: Record<string, unknown>) {
  const properties = schema.properties as Record<string, Record<string, unknown>>
  return (properties.questions?.items ?? {}) as {
    properties: Record<string, Record<string, unknown>>
  }
}

describe('wire schemas', () => {
  it('schema đề: skillId và type là enum, không có sourceId', () => {
    const schema = examJsonSchema({ skillIds: SKILLS, types: ['mcq'], withHeader: true })
    const item = questionItems(schema)
    expect(item.properties.skillId?.enum).toEqual(SKILLS)
    expect(item.properties.type?.enum).toEqual(['mcq'])
    expect(item.properties.sourceId).toBeUndefined()
    expect(Object.keys(schema.properties as object)).toEqual(['title', 'rationale', 'questions'])
  })

  it('schema bổ sung câu chỉ có questions', () => {
    const schema = examJsonSchema({ skillIds: SKILLS, types: ['essay'], withHeader: false })
    expect(Object.keys(schema.properties as object)).toEqual(['questions'])
  })

  it('SDK Claude chuyển được mọi schema dây', () => {
    for (const schema of [
      examJsonSchema({ skillIds: SKILLS, types: ['mcq', 'essay'], withHeader: true }),
      analysisJsonSchema(['q1']),
      photoGradeJsonSchema(['q1']),
    ]) {
      expect(() => transformJSONSchema(schema)).not.toThrow()
    }
  })

  it('phân tích: items dạng mảng → Record, bỏ mã lạ', () => {
    const output = analysisFromWire(
      {
        overview: 'Tổng quan',
        patterns: [],
        nextSuggestion: 'Gợi ý',
        items: [
          { questionId: 'q1', note: 'Sai' },
          { questionId: 'q9', note: 'Lạ' },
        ],
      },
      new Set(['q1']),
    )
    expect(output.items).toEqual({ q1: 'Sai' })
  })
})
