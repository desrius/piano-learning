import type {
  Chord,
  ChordQuality,
  HarmonicFunction,
  MusicalKey,
  NoteLetter,
  Pitch,
  RomanNumeral,
  SpelledPitchClass,
} from "./types";
import { getSignatureForKey } from "./key-signatures";

const LETTERS: NoteLetter[] = ["C", "D", "E", "F", "G", "A", "B"];
const LETTER_PITCH: Record<NoteLetter, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};
const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];
const NATURAL_MINOR_STEPS = [0, 2, 3, 5, 7, 8, 10];
const DEGREE_LABELS: RomanNumeral[] = ["I", "ii", "iii", "IV", "V", "vi", "vii°"];
const FUNCTIONS: Array<HarmonicFunction | undefined> = [
  "tonic",
  "subdominant",
  undefined,
  "subdominant",
  "dominant",
  "tonic",
  "dominant",
];
const FUNCTION_LABELS: Record<HarmonicFunction, string> = {
  tonic: "Tonic family",
  subdominant: "Subdominant family",
  dominant: "Dominant family",
};

function pitchClass(note: SpelledPitchClass): number {
  return (LETTER_PITCH[note.letter] + note.accidental + 12) % 12;
}

function spellAt(letter: NoteLetter, targetPitchClass: number): SpelledPitchClass {
  const natural = LETTER_PITCH[letter];
  const difference = (targetPitchClass - natural + 12) % 12;
  const accidental: SpelledPitchClass["accidental"] =
    difference === 11 ? -1 : difference === 10 ? -2 : difference === 1 ? 1 : difference === 2 ? 2 : 0;
  return { letter, accidental };
}

function chordQuality(tones: SpelledPitchClass[]): ChordQuality {
  const root = pitchClass(tones[0]);
  const third = (pitchClass(tones[1]) - root + 12) % 12;
  const fifth = (pitchClass(tones[2]) - root + 12) % 12;
  if (third === 4 && fifth === 7) return "major";
  if (third === 3 && fifth === 7) return "minor";
  if (third === 3 && fifth === 6) return "diminished";
  return "augmented";
}

export interface DiatonicTriad extends Chord {
  degree: RomanNumeral;
  scaleDegree: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  functionLabel: string;
  familyPartner?: RomanNumeral;
  explanation: string;
}

export function getMajorScale(key: MusicalKey): SpelledPitchClass[] {
  const tonicIndex = LETTERS.indexOf(key.tonic.letter);
  const tonicPitchClass = pitchClass(key.tonic);
  const signature = getSignatureForKey(key);
  const alterations = new Map<NoteLetter, -1 | 1>(
    signature?.accidentals.map(
      ({ letter, alteration }): [NoteLetter, -1 | 1] => [letter, alteration],
    ) ?? [],
  );

  return MAJOR_STEPS.map((step, index) => {
    const letter = LETTERS[(tonicIndex + index) % LETTERS.length];
    const target = (tonicPitchClass + step) % 12;
    const signatureAccidental = alterations.get(letter) ?? 0;
    const signaturePitchClass = (LETTER_PITCH[letter] + signatureAccidental + 12) % 12;
    return signaturePitchClass === target
      ? { letter, accidental: signatureAccidental as SpelledPitchClass["accidental"] }
      : spellAt(letter, target);
  });
}

/** Return the naturally spelled notes of a natural-minor scale from its tonic. */
export function getNaturalMinorScale(key: MusicalKey): SpelledPitchClass[] {
  const tonicIndex = LETTERS.indexOf(key.tonic.letter);
  const tonicPitchClass = pitchClass(key.tonic);

  return NATURAL_MINOR_STEPS.map((step, index) => {
    const letter = LETTERS[(tonicIndex + index) % LETTERS.length];
    return spellAt(letter, (tonicPitchClass + step) % 12);
  });
}

/** Map seven scale notes to an ascending one-octave sequence of sounding pitches. */
export function scalePitchesAtOctave(
  scale: readonly SpelledPitchClass[],
  startOctave: number,
): Pitch[] {
  if (scale.length !== 7) return [];

  let previousMidi = Number.NEGATIVE_INFINITY;
  return [...scale, scale[0]].map((tone, index) => {
    let octave = startOctave + (index === scale.length ? 1 : 0);
    let midi = midiForNote(tone, octave);
    while (midi <= previousMidi) {
      octave += 1;
      midi = midiForNote(tone, octave);
    }
    previousMidi = midi;
    return { ...tone, octave, midi };
  });
}

export function getDiatonicTriads(key: MusicalKey): DiatonicTriad[] {
  const scale = getMajorScale(key);
  const familyPartners: Array<RomanNumeral | undefined> = [
    "vi",
    "IV",
    "V",
    "ii",
    "iii",
    "I",
  ];

  return DEGREE_LABELS.map((degree, index) => {
    const tones = [scale[index], scale[(index + 2) % 7], scale[(index + 4) % 7]];
    const fn = FUNCTIONS[index];
    const familyPartner = familyPartners[index];
    return {
      root: tones[0],
      quality: chordQuality(tones),
      tones,
      degree,
      scaleDegree: (index + 1) as DiatonicTriad["scaleDegree"],
      function: fn,
      functionLabel: fn
        ? FUNCTION_LABELS[fn]
        : index === 2
          ? "Mediant · dominant parallel"
          : "Leading-tone · dominant function",
      familyPartner,
      explanation:
        index === 0
          ? "The home chord. It feels settled and is a common place to begin or end."
          : index === 3
            ? "The subdominant chord moves away from home and opens the harmony."
            : index === 4
              ? "The dominant creates a pull back toward the home chord."
              : index === 6
                ? "The diminished leading-tone chord contains the scale’s leading note and can resolve to I."
                : `A related ${fn ?? "mediant"} chord that shares two notes with ${familyPartner ?? "the main chord"}.`,
    };
  });
}

export function noteName(note: SpelledPitchClass): string {
  const accidental = note.accidental > 0 ? "♯".repeat(note.accidental) : "♭".repeat(-note.accidental);
  return `${note.letter}${accidental}`;
}

export function soundingPitchClass(note: SpelledPitchClass): number {
  return pitchClass(note);
}

function midiForNote(note: SpelledPitchClass, octave: number): number {
  return (octave + 1) * 12 + LETTER_PITCH[note.letter] + note.accidental;
}

export function midiPitchAtOctave(note: SpelledPitchClass, octave: number): number {
  return midiForNote(note, octave);
}

/** Return chord tones in ascending root position, starting with the root octave. */
export function chordPitchesAtOctave(chord: Pick<Chord, "tones">, rootOctave: number): Pitch[] {
  let previousMidi = Number.NEGATIVE_INFINITY;
  return chord.tones.map((tone) => {
    let octave = rootOctave;
    let midi = midiForNote(tone, octave);
    while (midi <= previousMidi) {
      octave += 1;
      midi = midiForNote(tone, octave);
    }
    previousMidi = midi;
    return { ...tone, octave, midi };
  });
}

export interface TriadAnswerEvaluation {
  correct: boolean;
  missing: SpelledPitchClass[];
  extra: number[];
}

export function evaluateTriadAnswer(
  chord: Chord,
  selectedPitchClasses: number[],
): TriadAnswerEvaluation {
  const targets = chord.tones.map(pitchClass);
  const missing = chord.tones.filter(
    (tone) => !selectedPitchClasses.includes(pitchClass(tone)),
  );
  const extra = selectedPitchClasses.filter((pitch) => !targets.includes(pitch));
  return {
    correct: selectedPitchClasses.length === targets.length && missing.length === 0,
    missing,
    extra,
  };
}

export interface PitchAnswerEvaluation {
  correct: boolean;
  missing: Pitch[];
  extra: number[];
}

/** Evaluate an octave-specific root-position answer. */
export function evaluateChordPitchAnswer(
  chord: Chord,
  selectedMidiPitches: number[],
  rootOctave: number,
): PitchAnswerEvaluation {
  const targets = chordPitchesAtOctave(chord, rootOctave);
  const targetMidis = targets.map((pitch) => pitch.midi!);
  const missing = targets.filter((pitch) => !selectedMidiPitches.includes(pitch.midi!));
  const extra = selectedMidiPitches.filter((midi) => !targetMidis.includes(midi));
  return {
    correct: selectedMidiPitches.length === targetMidis.length && missing.length === 0,
    missing,
    extra,
  };
}

export function chordSymbol(chord: Chord): string {
  const root = noteName(chord.root);
  if (chord.quality === "major") return root;
  if (chord.quality === "minor") return `${root}m`;
  if (chord.quality === "diminished") return `${root}°`;
  return `${root}+`;
}
