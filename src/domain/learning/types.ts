import type {
  Chord,
  KeyRelationshipKind,
  MusicalKey,
  Pitch,
  SpelledPitchClass,
} from "../music/types";

export type SkillId = string;
export type ActivityId = string;
export type LessonId = string;

export type PromptMode = "text" | "notation" | "keyboard" | "audio";
export type ResponseMode =
  | "choice"
  | "note-entry"
  | "keyboard"
  | "chord-builder"
  | "audio-choice"
  | "mixed";

export type ScoringDimension =
  | "key-spelling"
  | "accidental-count"
  | "note-spelling"
  | "pitch"
  | "chord-quality"
  | "harmonic-function"
  | "timing";

export type ExerciseTarget =
  | { kind: "key"; key: MusicalKey }
  | { kind: "pitch"; pitch: Pitch }
  | { kind: "pitch-class"; pitchClass: SpelledPitchClass }
  | { kind: "chord"; chord: Chord }
  | { kind: "key-relationship"; relation: KeyRelationshipKind; keyIds: string[] }
  | { kind: "custom"; value: Record<string, unknown> };

export interface SkillDefinition {
  id: SkillId;
  version: number;
  title: string;
  description: string;
  prerequisites: SkillId[];
  activityIds: ActivityId[];
}

export interface ActivityDefinition {
  id: ActivityId;
  version: number;
  objective: string;
  skillIds: SkillId[];
  promptMode: PromptMode;
  responseMode: ResponseMode;
  target: ExerciseTarget;
  scoringDimensions: ScoringDimension[];
}

export interface LessonDefinition {
  id: LessonId;
  version: number;
  title: string;
  objective: string;
  skillIds: SkillId[];
  activityIds: ActivityId[];
}

export interface KeyContext {
  key: MusicalKey;
  /** A changed context must be explicit so authored targets are not silently mutated. */
  origin: "activity" | "learner-selection" | "transposition";
}

export type LearnerAction =
  | { type: "select-key"; keyId: string; at: number }
  | { type: "select-pitch"; pitch: Pitch; at: number; source: string }
  | { type: "submit-notes"; pitches: Pitch[]; at: number; source: string }
  | { type: "select-choice"; choiceId: string; at: number }
  | { type: "request-hint"; hintId: string; at: number };

export interface DimensionResult {
  dimension: ScoringDimension;
  correct: boolean;
  detail?: string;
}

export interface AttemptResult {
  activityId: ActivityId;
  skillIds: SkillId[];
  dimensions: DimensionResult[];
  hintsUsed: string[];
  completedAt: string;
}

export interface ExerciseContext {
  activity: ActivityDefinition;
  keyContext?: KeyContext;
  startedAt: number;
}

export interface ExerciseRuntime<TState, TAction, TResult> {
  start(context: ExerciseContext): TState;
  handle(state: TState, action: TAction): TState;
  finish(state: TState): TResult;
}
