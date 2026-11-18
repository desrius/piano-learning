export type NoteLetter = "A" | "B" | "C" | "D" | "E" | "F" | "G";
export type Accidental = -2 | -1 | 0 | 1 | 2;
export type KeyMode = "major" | "minor";
export type PitchClassNumber = number;

export interface SpelledPitchClass {
  letter: NoteLetter;
  accidental: Accidental;
}

export interface Pitch extends SpelledPitchClass {
  octave: number;
  /** MIDI pitch number, when a sounding pitch has been resolved. */
  midi?: number;
}

export interface MusicalKey {
  id: string;
  tonic: SpelledPitchClass;
  mode: KeyMode;
  signatureId: string;
}

export type KeyRelationshipKind =
  | "relative"
  | "parallel"
  | "enharmonic";

export interface KeyRelationship {
  fromKeyId: string;
  toKeyId: string;
  kind: KeyRelationshipKind;
}

export interface KeySignatureAccidental {
  letter: NoteLetter;
  alteration: -1 | 1;
}

export interface KeySignature {
  id: string;
  /** Negative for flats, positive for sharps, zero for no accidentals. */
  accidentalCount: number;
  accidentals: KeySignatureAccidental[];
}

export type ChordQuality = "major" | "minor" | "diminished" | "augmented";
export type ScaleDegree = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type RomanNumeral = "I" | "ii" | "iii" | "IV" | "V" | "vi" | "vii°";
export type HarmonicFunction = "tonic" | "subdominant" | "dominant";

export interface Chord {
  root: SpelledPitchClass;
  quality: ChordQuality;
  tones: SpelledPitchClass[];
  degree?: RomanNumeral;
  scaleDegree?: ScaleDegree;
  function?: HarmonicFunction;
}

export interface FunctionalChordRelation {
  function: HarmonicFunction;
  primaryDegree: RomanNumeral;
  parallelDegree: RomanNumeral;
}
