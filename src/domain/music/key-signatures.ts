import type {
  KeyRelationship,
  KeySignature,
  KeySignatureAccidental,
  MusicalKey,
  NoteLetter,
} from "./types";

const SHARP_ORDER: NoteLetter[] = ["F", "C", "G", "D", "A", "E", "B"];
const FLAT_ORDER: NoteLetter[] = ["B", "E", "A", "D", "G", "C", "F"];

interface KeyRow {
  majorId: string;
  majorLetter: NoteLetter;
  majorAccidental: -1 | 0 | 1;
  signatureCount: number;
  relativeMinorId: string;
  relativeMinorLetter: NoteLetter;
  relativeMinorAccidental: -1 | 0 | 1;
}

const KEY_ROWS: KeyRow[] = [
  { majorId: "c-flat-major", majorLetter: "C", majorAccidental: -1, signatureCount: -7, relativeMinorId: "a-flat-minor", relativeMinorLetter: "A", relativeMinorAccidental: -1 },
  { majorId: "g-flat-major", majorLetter: "G", majorAccidental: -1, signatureCount: -6, relativeMinorId: "e-flat-minor", relativeMinorLetter: "E", relativeMinorAccidental: -1 },
  { majorId: "d-flat-major", majorLetter: "D", majorAccidental: -1, signatureCount: -5, relativeMinorId: "b-flat-minor", relativeMinorLetter: "B", relativeMinorAccidental: -1 },
  { majorId: "a-flat-major", majorLetter: "A", majorAccidental: -1, signatureCount: -4, relativeMinorId: "f-minor", relativeMinorLetter: "F", relativeMinorAccidental: 0 },
  { majorId: "e-flat-major", majorLetter: "E", majorAccidental: -1, signatureCount: -3, relativeMinorId: "c-minor", relativeMinorLetter: "C", relativeMinorAccidental: 0 },
  { majorId: "b-flat-major", majorLetter: "B", majorAccidental: -1, signatureCount: -2, relativeMinorId: "g-minor", relativeMinorLetter: "G", relativeMinorAccidental: 0 },
  { majorId: "f-major", majorLetter: "F", majorAccidental: 0, signatureCount: -1, relativeMinorId: "d-minor", relativeMinorLetter: "D", relativeMinorAccidental: 0 },
  { majorId: "c-major", majorLetter: "C", majorAccidental: 0, signatureCount: 0, relativeMinorId: "a-minor", relativeMinorLetter: "A", relativeMinorAccidental: 0 },
  { majorId: "g-major", majorLetter: "G", majorAccidental: 0, signatureCount: 1, relativeMinorId: "e-minor", relativeMinorLetter: "E", relativeMinorAccidental: 0 },
  { majorId: "d-major", majorLetter: "D", majorAccidental: 0, signatureCount: 2, relativeMinorId: "b-minor", relativeMinorLetter: "B", relativeMinorAccidental: 0 },
  { majorId: "a-major", majorLetter: "A", majorAccidental: 0, signatureCount: 3, relativeMinorId: "f-sharp-minor", relativeMinorLetter: "F", relativeMinorAccidental: 1 },
  { majorId: "e-major", majorLetter: "E", majorAccidental: 0, signatureCount: 4, relativeMinorId: "c-sharp-minor", relativeMinorLetter: "C", relativeMinorAccidental: 1 },
  { majorId: "b-major", majorLetter: "B", majorAccidental: 0, signatureCount: 5, relativeMinorId: "g-sharp-minor", relativeMinorLetter: "G", relativeMinorAccidental: 1 },
  { majorId: "f-sharp-major", majorLetter: "F", majorAccidental: 1, signatureCount: 6, relativeMinorId: "d-sharp-minor", relativeMinorLetter: "D", relativeMinorAccidental: 1 },
  { majorId: "c-sharp-major", majorLetter: "C", majorAccidental: 1, signatureCount: 7, relativeMinorId: "a-sharp-minor", relativeMinorLetter: "A", relativeMinorAccidental: 1 },
];

export const KEY_SIGNATURES: KeySignature[] = KEY_ROWS.map((row) => {
  const count = Math.abs(row.signatureCount);
  const order = row.signatureCount > 0 ? SHARP_ORDER : FLAT_ORDER;
  const alteration = row.signatureCount > 0 ? 1 : -1;
  const accidentals: KeySignatureAccidental[] = order
    .slice(0, count)
    .map((letter) => ({ letter, alteration }));

  return {
    id: `signature:${row.signatureCount}`,
    accidentalCount: row.signatureCount,
    accidentals,
  };
});

export const MUSICAL_KEYS: MusicalKey[] = KEY_ROWS.flatMap((row) => {
  const signatureId = `signature:${row.signatureCount}`;
  const major: MusicalKey = {
    id: row.majorId,
    tonic: { letter: row.majorLetter, accidental: row.majorAccidental },
    mode: "major",
    signatureId,
  };
  const relativeMinor: MusicalKey = {
    id: row.relativeMinorId,
    tonic: {
      letter: row.relativeMinorLetter,
      accidental: row.relativeMinorAccidental,
    },
    mode: "minor",
    signatureId,
  };

  return [major, relativeMinor];
});

const KEY_BY_ID = new Map(MUSICAL_KEYS.map((key) => [key.id, key]));

const relationship = (
  fromKeyId: string,
  toKeyId: string,
  kind: KeyRelationship["kind"],
): KeyRelationship[] => [
  { fromKeyId, toKeyId, kind },
  { fromKeyId: toKeyId, toKeyId: fromKeyId, kind },
];

const tonalKeyRelationships: KeyRelationship[] = KEY_ROWS.flatMap((row) => {
  const parallelMinorId = row.majorId.replace("-major", "-minor");
  const parallelRelationship = KEY_BY_ID.has(parallelMinorId)
    ? relationship(row.majorId, parallelMinorId, "parallel")
    : [];

  return [
    ...relationship(row.majorId, row.relativeMinorId, "relative"),
    ...parallelRelationship,
  ];
});

export const ENHARMONIC_KEY_PAIRS: Array<[string, string]> = [
  ["b-major", "c-flat-major"],
  ["f-sharp-major", "g-flat-major"],
  ["c-sharp-major", "d-flat-major"],
  ["g-sharp-minor", "a-flat-minor"],
  ["d-sharp-minor", "e-flat-minor"],
  ["a-sharp-minor", "b-flat-minor"],
];

export const ENHARMONIC_KEY_RELATIONSHIPS: KeyRelationship[] =
  ENHARMONIC_KEY_PAIRS.flatMap(([firstKeyId, secondKeyId]) =>
    relationship(firstKeyId, secondKeyId, "enharmonic"),
  );

export const KEY_RELATIONSHIPS: KeyRelationship[] = [
  ...tonalKeyRelationships,
  ...ENHARMONIC_KEY_RELATIONSHIPS,
];

export function getKeyById(id: string): MusicalKey | undefined {
  return MUSICAL_KEYS.find((key) => key.id === id);
}

export function getSignatureForKey(key: MusicalKey): KeySignature | undefined {
  return KEYSIGNATURE_BY_ID.get(key.signatureId);
}

export function getKeySignatureById(id: string): KeySignature | undefined {
  return KEYSIGNATURE_BY_ID.get(id);
}

const KEYSIGNATURE_BY_ID = new Map(
  KEY_SIGNATURES.map((signature) => [signature.id, signature]),
);
