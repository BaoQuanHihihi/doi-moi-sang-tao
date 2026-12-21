import type { CommonError, GradeDef, Skill, Topic } from './types'

export interface CurriculumData {
  readonly topics: readonly Topic[]
  readonly skills: readonly Skill[]
  readonly errors: readonly CommonError[]
}

/** Ghép mã đầy đủ cho chủ đề, kỹ năng, lỗi từ dữ liệu soạn; kết quả được đóng băng (bất biến). */
export function buildCurriculum(grades: readonly GradeDef[]): CurriculumData {
  const topics: Topic[] = []
  const skills: Skill[] = []
  const errors: CommonError[] = []

  for (const { grade, topics: topicDefs } of grades) {
    for (const [index, topicDef] of topicDefs.entries()) {
      const topicId = `g${grade}.${topicDef.slug}`
      const topicSkills = topicDef.skills.map((skillDef) => {
        const skill: Skill = Object.freeze({
          id: `${topicId}.${skillDef.slug}`,
          topicId,
          title: skillDef.title,
          description: skillDef.description,
          examplePattern: skillDef.examplePattern,
        })
        for (const errorDef of skillDef.errors) {
          errors.push(
            Object.freeze({
              id: `${topicId}.err.${errorDef.slug}`,
              skillId: skill.id,
              label: errorDef.label,
              wrongExample: errorDef.wrongExample,
              tip: errorDef.tip,
            }),
          )
        }
        return skill
      })
      skills.push(...topicSkills)
      topics.push(
        Object.freeze({
          id: topicId,
          grade,
          order: index + 1,
          title: topicDef.title,
          skills: Object.freeze(topicSkills) as Skill[],
        }),
      )
    }
  }

  return Object.freeze({
    topics: Object.freeze(topics),
    skills: Object.freeze(skills),
    errors: Object.freeze(errors),
  })
}
