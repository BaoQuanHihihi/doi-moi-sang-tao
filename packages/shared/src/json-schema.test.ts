import { describe, expect, test } from 'vitest'
import { z } from 'zod'
import {
  AnalysisOutputSchema,
  FigureOutputSchema,
  GeneratedExamSchema,
  ParentMessageOutputSchema,
  PhotoGradeOutputSchema,
  SolveOutputSchema,
} from './index'
import { toJsonSchema } from './json-schema'

const AI_OUTPUT_SCHEMAS = {
  GeneratedExam: GeneratedExamSchema,
  SolveOutput: SolveOutputSchema,
  AnalysisOutput: AnalysisOutputSchema,
  ParentMessageOutput: ParentMessageOutputSchema,
  PhotoGradeOutput: PhotoGradeOutputSchema,
  FigureOutput: FigureOutputSchema,
}

describe('toJsonSchema', () => {
  test.each(Object.entries(AI_OUTPUT_SCHEMAS))(
    'converts %s to a closed object schema',
    (_, schema) => {
      const json = toJsonSchema(schema)

      expect(json.type).toBe('object')
      expect(json.additionalProperties).toBe(false)
      expect(json).not.toHaveProperty('$schema')
    },
  )

  test('keeps enums, nullable fields and array limits of generated questions', () => {
    const text = JSON.stringify(toJsonSchema(GeneratedExamSchema))

    expect(text).toContain('"enum":["mcq","essay"]')
    expect(text).toContain('"enum":["easy","medium","hard"]')
    expect(text).toContain('"maxItems":3')
    expect(text).toContain('"null"')
  })

  test('does not emit non-standard string formats', () => {
    const text = JSON.stringify(toJsonSchema(FigureOutputSchema))

    expect(text).not.toContain('"format"')
  })

  test('supports the OpenAPI 3.0 target', () => {
    const json = toJsonSchema(z.object({ a: z.string().nullable() }), { target: 'openapi-3.0' })

    expect(JSON.stringify(json)).toContain('"nullable":true')
  })
})
