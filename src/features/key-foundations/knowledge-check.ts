import { getSignatureForKey, getKeyById, MUSICAL_KEYS } from "../../domain/music/key-signatures";
import {
  getDiatonicTriads,
  getMajorScale,
  getNaturalMinorScale,
  midiPitchAtOctave,
  scalePitchesAtOctave,
  type DiatonicTriad,
} from "../../domain/music/major-harmony";
import type {
  HarmonicFunction,
  MusicalKey,
  Pitch,
  RomanNumeral,
  SpelledPitchClass,
} from "../../domain/music/types";

const DEGREES: RomanNumeral[] = ["I", "ii", "iii", "IV", "V", "vi", "vii°"];
const FAMILY_DEGREES: Record<HarmonicFunction, RomanNumeral[]> = {
  tonic: ["I", "vi"],
  subdominant: ["ii", "IV"],
  dominant: ["iii", "V", "vii°"],
};
const FAMILY_ORDER: HarmonicFunction[] = ["tonic", "subdominant", "dominant"];
const SCALE_MODES = ["major", "natural-minor"] as const;
export const KNOWLEDGE_CHECK_VERSION = 3;

export type KnowledgeCheckQuestion =
  | {
      id: string;
      kind: "chord-notes";
      key: MusicalKey;
      degree: RomanNumeral;
      chord: DiatonicTriad;
      options: DiatonicTriad[];
    }
  | {
      id: string;
      kind: "chord-build";
      key: MusicalKey;
      chord: DiatonicTriad;
    }
  | {
      id: string;
      kind: "chord-family";
      family: HarmonicFunction;
      choices: RomanNumeral[];
      answer: RomanNumeral[];
    }
  | {
      id: string;
      kind: "signature-count";
      key: MusicalKey;
      answer: number;
      options: number[];
    }
  | {
      id: string;
      kind: "signature-notes";
      key: MusicalKey;
      options: MusicalKey[];
    }
  | {
      id: string;
      kind: "relative-minor";
      key: MusicalKey;
      answer: MusicalKey;
      options: MusicalKey[];
    }
  | {
      id: string;
      kind: "scale-degree-note";
      key: MusicalKey;
      degree: number;
      scaleMode: "major" | "natural-minor";
      answer: SpelledPitchClass;
      options: SpelledPitchClass[];
    }
  | {
      id: string;
      kind: "scale-play";
      key: MusicalKey;
      scaleMode: "major" | "natural-minor";
      pitches: Pitch[];
    }
  | {
      id: string;
      kind: "key-relationship";
      key: MusicalKey;
      relatedKey: MusicalKey;
      answer: "relative" | "parallel";
      options: Array<"relative" | "parallel">;
    };

function shuffle<T>(values: T[]): T[] {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function uniqueKeys(keys: Array<MusicalKey | undefined>): MusicalKey[] {
  const seen = new Set<string>();
  return keys.filter((key): key is MusicalKey => {
    if (!key || seen.has(key.id)) return false;
    seen.add(key.id);
    return true;
  });
}

function signatureKeyOptions(key: MusicalKey): MusicalKey[] {
  const candidates = uniqueKeys([
    key,
    getKeyById("g-major"),
    getKeyById("b-flat-major"),
    getKeyById("f-sharp-major"),
    getKeyById("e-flat-major"),
    ...MUSICAL_KEYS.filter((candidate) => candidate.mode === "major"),
  ]);
  return shuffle(candidates.slice(0, 4));
}

function relativeMinorOptions(key: MusicalKey, answer: MusicalKey): MusicalKey[] {
  const sameTonicMinor = getKeyById(key.id.replace("-major", "-minor"));
  const otherMinors = MUSICAL_KEYS.filter((candidate) => candidate.mode === "minor");
  return shuffle(uniqueKeys([answer, sameTonicMinor, ...otherMinors]).slice(0, 4));
}

function createScaleDegreeQuestion(
  key: MusicalKey,
  scaleMode: "major" | "natural-minor",
): KnowledgeCheckQuestion {
  const notes = scaleMode === "major" ? getMajorScale(key) : getNaturalMinorScale(key);
  const degreeIndex = Math.floor(Math.random() * notes.length);
  const answer = notes[degreeIndex];
  return {
    id: `scale-degree-note:${scaleMode}:${degreeIndex + 1}`,
    kind: "scale-degree-note",
    key,
    degree: degreeIndex + 1,
    scaleMode,
    answer,
    options: shuffle([
      answer,
      ...shuffle(notes.filter((note) => note !== answer)).slice(0, 3),
    ]),
  };
}

export function createKnowledgeCheck(key: MusicalKey): KnowledgeCheckQuestion[] {
  const chords = getDiatonicTriads(key);
  const relativeMinor = MUSICAL_KEYS.find(
    (candidate) => candidate.mode === "minor" && candidate.signatureId === key.signatureId,
  )!;
  const signature = getSignatureForKey(key)!;
  const accidentalCount = signature.accidentalCount;
  const countDistractors = [
    accidentalCount === 0 ? 1 : 0,
    accidentalCount === 0 ? -1 : -accidentalCount,
    accidentalCount > 0
      ? Math.min(7, accidentalCount + 1)
      : -Math.min(7, Math.abs(accidentalCount) + 1),
    -1,
    1,
    -2,
    2,
  ].filter((count, index, choices) => count !== accidentalCount && choices.indexOf(count) === index);
  const countOptions = new Set([accidentalCount, ...countDistractors.slice(0, 3)]);
  const chordNoteQuestions: KnowledgeCheckQuestion[] = chords.map((chord, index) => {
    const distractors = chords.filter((candidate) => candidate.degree !== chord.degree);
    const start = (index * 2) % distractors.length;
    return {
      id: `chord-notes:${chord.degree}`,
      kind: "chord-notes",
      key,
      degree: chord.degree,
      chord,
      options: shuffle([
        chord,
        distractors[start],
        distractors[(start + 1) % distractors.length],
        distractors[(start + 2) % distractors.length],
      ]),
    };
  });
  const chordBuildQuestions: KnowledgeCheckQuestion[] = chords.map((chord) => ({
    id: `chord-build:${chord.degree}`,
    kind: "chord-build",
    key,
    chord,
  }));
  const familyQuestions: KnowledgeCheckQuestion[] = FAMILY_ORDER.map((family) => ({
    id: `chord-family:${family}`,
    kind: "chord-family",
    family,
    choices: shuffle([...DEGREES]),
    answer: FAMILY_DEGREES[family],
  }));

  const relativeRelation = {
    key,
    relatedKey: relativeMinor,
    answer: "relative" as const,
  };
  const parallelMinor = getKeyById(key.id.replace("-major", "-minor"));
  const relationshipPairs = [
    relativeRelation,
    ...(parallelMinor ? [{ key, relatedKey: parallelMinor, answer: "parallel" as const }] : []),
  ];
  const relationship = relationshipPairs[Math.floor(Math.random() * relationshipPairs.length)];
  const scaleMode = SCALE_MODES[Math.floor(Math.random() * SCALE_MODES.length)];
  const scaleKey = scaleMode === "major" ? key : relativeMinor;
  const scaleNotes = scaleMode === "major" ? getMajorScale(key) : getNaturalMinorScale(scaleKey);
  const startOctave = midiPitchAtOctave(scaleKey.tonic, 4) < 60 ? 5 : 4;
  const scalePitches = scalePitchesAtOctave(scaleNotes, startOctave);

  const questions: KnowledgeCheckQuestion[] = [
    ...shuffle(chordNoteQuestions).slice(0, 3),
    ...shuffle(chordBuildQuestions).slice(0, 2),
    ...familyQuestions,
    {
      id: "key-signature:count",
      kind: "signature-count",
      key,
      answer: accidentalCount,
      options: shuffle([...countOptions]),
    },
    {
      id: "key-signature:notes",
      kind: "signature-notes",
      key,
      options: signatureKeyOptions(key),
    },
    {
      id: "key-relationship:relative-minor",
      kind: "relative-minor",
      key,
      answer: relativeMinor,
      options: relativeMinorOptions(key, relativeMinor),
    },
    {
      id: `key-relationship:${relationship.answer}`,
      kind: "key-relationship",
      ...relationship,
      options: shuffle(["relative", "parallel"] as Array<"relative" | "parallel">),
    },
    createScaleDegreeQuestion(scaleKey, scaleMode),
    {
      id: `scale-play:${scaleMode}`,
      kind: "scale-play",
      key: scaleKey,
      scaleMode,
      pitches: scalePitches,
    },
  ];

  return shuffle(questions);
}
