/** Câu lệnh tiếng Việt cho từng tác vụ AI; mỗi hàm thuần trả `{ system, user }`. */
export { analyzePrompt } from './analyze'
export { formatReminder, type Prompt } from './common'
export { drawFigurePrompt, stripSubQuestions } from './draw-figure'
export { fillMissingPrompt } from './fill-missing'
export { generateExamPrompt } from './generate-exam'
export { PARENT_SHORT_MAX, parentMessageLimit, parentMessagePrompt } from './parent-message'
export { photoGradePrompt } from './photo-grade'
export { solvePrompt } from './solve'
