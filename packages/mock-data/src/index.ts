/**
 * @dvs/mock-data – dữ liệu giả cho chế độ không có API key (docs/05): câu hỏi mẫu theo chủ đề,
 * kịch bản phân tích, mẫu tin nhắn phụ huynh, kịch bản chấm ảnh, tiêu đề/lý do của đề.
 */
export {
  clearMockDataCache,
  FIXTURES_DIR,
  type FixtureIssue,
  formatIssue,
  loadMockData,
  type MockData,
  MockDataError,
  type MockQuestion,
  readMockData,
} from './loader'
export {
  normalizeQuestionText,
  type PickRecent,
  type PickRequest,
  type PickResult,
  pickQuestions,
} from './pick'
export { createRng, hashString, pickWeighted, type Rng, shuffle, vietnamDayKey } from './random'
export {
  canRender,
  joinVietnamese,
  renderTemplate,
  TemplateError,
  type TemplateVars,
  templateVariables,
} from './render'
export * from './schemas'
export {
  type DemoExam,
  type DemoGrading,
  type DemoResult,
  type DemoSeed,
  DemoSeedSchema,
  type DemoStudent,
  loadDemoSeed,
  validateDemoSeed,
} from './seed'
export {
  COVERAGE_RULES,
  FOCUS_TOPIC_IDS,
  type MockStats,
  type ValidateOptions,
  type ValidationReport,
  validateMockData,
} from './validate'
