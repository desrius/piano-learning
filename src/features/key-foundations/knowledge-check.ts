import { getSignatureForKey, getKeyById, MUSICAL_KEYS } from "../../domain/music/key-signatures";
import { getDiatonicTriads, getMajorScale, getNaturalMinorScale, type DiatonicTriad } from "../../domain/music/major-harmony";
import type { HarmonicFunction, MusicalKey, RomanNumeral, SpelledPitchClass } from "../../domain/music/types";

const DEGREES: RomanNumeral[] = ["I", "ii", "iii", "IV", "V", "vi", "vii°"];
const FAMILY_DEGREES: Record<HarmonicFunction, RomanNumeral[]> = {
  tonic: ["I", "vi"],
  subdominant: ["ii", "IV"],
  dominant: ["iii", "V", "vii°"],
};
const FAMILY_ORDER: HarmonicFunction[] = ["tonic", "subdominant", "dominant"];
export const KNOWLEDGE_CHECK_VERSION = 2;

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
      kind: "key-relationship";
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

export function createKnowledgeCheck(key: MusicalKey): KnowledgeCheckQuestion[] {
  const chords = getDiatonicTriads(key);
  const scale = getMajorScale(key);
  const relativeMinor = MUSICAL_KEYS.find(
    (candidate) => candidate.mode === "minor" && candidate.signatureId === key.signatureId,
  )!;
  const minorScale = getNaturalMinorScale(relativeMinor);
  const chordQuestions: KnowledgeCheckQuestion[] = chords.map((chord, index) => {
    const distractors = chords.filter((candidate) => candidate.degree !== chord.degree);
    const start = (index * 2) % distractors.length;
    const options = [
      chord,
      distractors[start],
      distractors[(start + 1) % distractors.length],
      distractors[(start + 2) % distractors.length],
    ];
    return {
      id: `chord-notes:${chord.degree}`,
      kind: "chord-notes",
      key,
      degree: chord.degree,
      chord,
      options: shuffle(options),
    };
  });

  const familyQuestions: KnowledgeCheckQuestion[] = FAMILY_ORDER.map((family) => ({
    id: `chord-family:${family}`,
    kind: "chord-family",
    family,
    choices: shuffle([...DEGREES]),
    answer: FAMILY_DEGREES[family],
  }));

  const signature = getSignatureForKey(key)!;
  const accidentalCount = signature.accidentalCount;
  const countDistractors = [
    accidentalCount === 0 ? 1 : 0,
    accidentalCount > 0 ? -accidentalCount : accidentalCount < 0 ? -accidentalCount : -1,
    accidentalCount > 0
      ? Math.min(7, accidentalCount + 1)
      : -Math.min(7, Math.abs(accidentalCount) + 1),
    -1,
    1,
    -2,
    2,
  ].filter((count, index, choices) => count !== accidentalCount && choices.indexOf(count) === index);
  const countOptions = new Set([accidentalCount, ...countDistractors.slice(0, 3)]);

  return [
    ...chordQuestions,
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
      id: "major-scale:degree-7",
      kind: "scale-degree-note",
      key,
      degree: 7,
      scaleMode: "major",
      answer: scale[6],
      options: shuffle([scale[6], scale[0], scale[2], scale[4]]),
    },
    {
      id: "relative-minor:degree-3",
      kind: "scale-degree-note",
      key: relativeMinor,
      degree: 3,
      scaleMode: "natural-minor",
      answer: minorScale[2],
      options: shuffle([minorScale[2], minorScale[0], minorScale[4], scale[1]]),
    },
    {
      id: "key-relationship:same-tonic",
      kind: "key-relationship",
      answer: "parallel",
      options: shuffle(["relative", "parallel"] as Array<"relative" | "parallel">),
    },
  ];
}
