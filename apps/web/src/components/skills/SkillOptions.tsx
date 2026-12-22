import type { Curriculum, Grade } from '@dvs/shared'

interface SkillOptionsProps {
  grades: Curriculum['grades']
  /** Chỉ liệt kê một lớp. */
  grade?: Grade | null
  /** Thêm mục "Cả chủ đề" (giá trị là mã chủ đề) đầu mỗi nhóm. */
  withTopics?: boolean
}

/** Các `option` kỹ năng, nhóm theo chủ đề; dùng bên trong `Select`. */
export function SkillOptions({ grades, grade = null, withTopics = false }: SkillOptionsProps) {
  return grades
    .filter((entry) => grade === null || entry.grade === grade)
    .flatMap((entry) =>
      entry.topics.map((topic) => (
        <optgroup
          key={topic.id}
          label={grade === null ? `Lớp ${entry.grade}: ${topic.title}` : topic.title}
        >
          {withTopics && <option value={topic.id}>Cả chủ đề {topic.title}</option>}
          {topic.skills.map((skill) => (
            <option key={skill.id} value={skill.id}>
              {skill.title}
            </option>
          ))}
        </optgroup>
      )),
    )
}
