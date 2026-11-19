import type {
  ActivityDefinition,
  LessonDefinition,
  SkillDefinition,
} from "../../domain/learning/types";
import { getKeyById, MUSICAL_KEYS } from "../../domain/music/key-signatures";
import { KNOWLEDGE_CHECK_VERSION } from "./knowledge-check";

export const MAJOR_FUNCTION_RELATIONS = [
  { function: "tonic", primaryDegree: "I", parallelDegree: "vi" },
  { function: "subdominant", primaryDegree: "IV", parallelDegree: "ii" },
  { function: "dominant", primaryDegree: "V", parallelDegree: "iii" },
] as const;

export const KEY_FOUNDATION_SKILLS: SkillDefinition[] = [
  {
    id: "keys.signature.identify",
    version: 1,
    title: "Recognize key signatures",
    description: "Identify major key signatures and name their accidental count.",
    prerequisites: [],
    activityIds: ["keys.signature.identify-from-count", "key-foundations.knowledge-check"],
  },
  {
    id: "keys.relative-and-parallel",
    version: 1,
    title: "Relate major and minor keys",
    description:
      "Distinguish relative keys with the same signature from parallel keys with the same tonic.",
    prerequisites: ["keys.signature.identify"],
    activityIds: ["keys.relationship.choose-kind", "key-foundations.knowledge-check"],
  },
  {
    id: "harmony.major-functions",
    version: 1,
    title: "Learn diatonic triads and harmonic function",
    description:
      "Construct and hear all seven diatonic triads in a major key, including their common functional families.",
    prerequisites: ["keys.signature.identify"],
    activityIds: ["harmony.functions.build-primary-triads", "key-foundations.knowledge-check"],
  },
  {
    id: "scales.major-and-relative-minor.play",
    version: 1,
    title: "Play major and relative minor scales",
    description: "Play an ascending octave in a selected major key and its relative natural-minor key.",
    prerequisites: ["keys.signature.identify"],
    activityIds: ["scales.major-and-relative-minor.play-one-octave", "key-foundations.knowledge-check"],
  },
];

export const KEY_FOUNDATION_ACTIVITIES: ActivityDefinition[] = [
  {
    id: "keys.signature.identify-from-count",
    version: 1,
    objective: "Identify the key from its signature and accidental count.",
    skillIds: ["keys.signature.identify"],
    promptMode: "notation",
    responseMode: "choice",
    target: {
      kind: "key",
      key: getKeyById("g-major")!,
    },
    scoringDimensions: ["key-spelling", "accidental-count"],
  },
  {
    id: "keys.relationship.choose-kind",
    version: 1,
    objective: "Tell whether two keys are relative or parallel.",
    skillIds: ["keys.relative-and-parallel"],
    promptMode: "text",
    responseMode: "choice",
    target: {
      kind: "key-relationship",
      relation: "relative",
      keyIds: ["c-major", "a-minor"],
    },
    scoringDimensions: ["key-spelling"],
  },
  {
    id: "harmony.functions.build-primary-triads",
    version: 1,
    objective: "Build I, ii, iii, IV, V, vi, and vii° triads in a selected major key.",
    skillIds: ["harmony.major-functions"],
    promptMode: "text",
    responseMode: "chord-builder",
    target: {
      kind: "custom",
      value: { keyId: "c-major", degrees: ["I", "ii", "iii", "IV", "V", "vi", "vii°"] },
    },
    scoringDimensions: ["note-spelling", "chord-quality", "harmonic-function"],
  },
  {
    id: "scales.major-and-relative-minor.play-one-octave",
    version: 1,
    objective: "Play the selected major scale and its relative natural-minor scale one note at a time, ascending one octave.",
    skillIds: ["scales.major-and-relative-minor.play"],
    promptMode: "keyboard",
    responseMode: "keyboard",
    target: {
      kind: "custom",
      value: {
        keyContext: "learner-selected-major-key",
        scaleModes: ["major", "relative-natural-minor"],
        direction: "ascending",
        octaves: 1,
      },
    },
    scoringDimensions: ["note-spelling", "pitch"],
  },
  {
    id: "key-foundations.knowledge-check",
    version: 1,
    objective: "Recall the first lesson's major and natural-minor scales, chord spellings, harmonic families, key signatures, and key relationships.",
    skillIds: [
      "keys.signature.identify",
      "keys.relative-and-parallel",
      "harmony.major-functions",
      "scales.major-and-relative-minor.play",
    ],
    promptMode: "text",
    responseMode: "choice",
    target: {
      kind: "custom",
      value: {
        questionSet: "key-foundations.review",
        questionSetVersion: KNOWLEDGE_CHECK_VERSION,
        keyContext: "learner-selected-major-key",
        questionIds: [
          "chord-notes:I", "chord-notes:ii", "chord-notes:iii", "chord-notes:IV",
          "chord-notes:V", "chord-notes:vi", "chord-notes:vii°",
          "chord-family:tonic", "chord-family:subdominant", "chord-family:dominant",
          "key-signature:count", "key-signature:notes", "key-relationship:relative-minor",
          "major-scale:degree-7", "relative-minor:degree-3", "key-relationship:same-tonic",
        ],
      },
    },
    scoringDimensions: ["note-spelling", "accidental-count", "chord-quality", "harmonic-function", "key-spelling"],
  },
];

export const KEY_FOUNDATION_LESSONS: LessonDefinition[] = [
  {
    id: "keys.signature-and-home-key",
    version: 1,
    title: "Find the key and its home note",
    objective: "Connect the written signature with the tonic key and its sound.",
    skillIds: ["keys.signature.identify"],
    activityIds: ["keys.signature.identify-from-count"],
  },
  {
    id: "harmony.tonic-subdominant-dominant",
    version: 1,
    title: "Play the scales and explore all seven chords in a major key",
    objective:
      "Play the major scale and relative natural-minor scale, then build the seven diatonic triads and compare their harmonic functions.",
    skillIds: ["harmony.major-functions", "scales.major-and-relative-minor.play"],
    activityIds: [
      "scales.major-and-relative-minor.play-one-octave",
      "harmony.functions.build-primary-triads",
      "key-foundations.knowledge-check",
    ],
  },
];

export const KEY_FOUNDATION_KEY_COUNT = MUSICAL_KEYS.length;
