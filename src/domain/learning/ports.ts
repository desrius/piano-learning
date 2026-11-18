import type {
  ActivityDefinition,
  AttemptResult,
  DimensionResult,
  ExerciseContext,
  LearnerAction,
  LessonDefinition,
  ScoringDimension,
  SkillDefinition,
} from "./types";

export interface ContentRepository {
  getActivity(id: string): ActivityDefinition | undefined;
  getLesson(id: string): LessonDefinition | undefined;
  getSkill(id: string): SkillDefinition | undefined;
}

export interface ProgressRepository {
  saveAttempt(attempt: AttemptResult): Promise<void>;
  getAttempts(skillId: string): Promise<AttemptResult[]>;
}

export interface ScoringPolicy {
  readonly dimensions: ScoringDimension[];
  score(context: ExerciseContext, actions: LearnerAction[]): DimensionResult[];
}
