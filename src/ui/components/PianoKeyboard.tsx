import type { Pitch, SpelledPitchClass } from "../../domain/music/types";
import { soundingPitchClass } from "../../domain/music/major-harmony";
import { formatKeyboardPitch, formatNote, TEXT, type Language } from "../localization";

const PITCH_BY_CLASS: SpelledPitchClass[] = [
  { letter: "C", accidental: 0 },
  { letter: "C", accidental: 1 },
  { letter: "D", accidental: 0 },
  { letter: "D", accidental: 1 },
  { letter: "E", accidental: 0 },
  { letter: "F", accidental: 0 },
  { letter: "F", accidental: 1 },
  { letter: "G", accidental: 0 },
  { letter: "G", accidental: 1 },
  { letter: "A", accidental: 0 },
  { letter: "A", accidental: 1 },
  { letter: "B", accidental: 0 },
];
const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);
const NATURAL_SEMITONES: Record<SpelledPitchClass["letter"], number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

interface PianoKey {
  pitchClass: number;
  tone: SpelledPitchClass;
  octave: number;
  black: boolean;
  label: string;
}

interface PianoKeyboardProps {
  selected: number[];
  targets?: number[];
  targetNotes?: SpelledPitchClass[];
  startingPitch?: SpelledPitchClass;
  disabled?: boolean;
  selectable?: boolean;
  language?: Language;
  onToggle: (pitchClass: number) => void;
  onPlayNote: (pitch: Pitch) => void;
}

export function PianoKeyboard({
  selected,
  targets = [],
  targetNotes = [],
  startingPitch = { letter: "C", accidental: 0 },
  disabled = false,
  selectable = true,
  language = "en",
  onToggle,
  onPlayNote,
}: PianoKeyboardProps) {
  const text = TEXT[language];
  const startPitchClass = soundingPitchClass(startingPitch);
  const startMidi = 60 + NATURAL_SEMITONES[startingPitch.letter] + startingPitch.accidental;
  const keys: PianoKey[] = Array.from({ length: 12 }, (_, offset) => {
    const absolutePitchClass = startPitchClass + offset;
    const pitchClass = absolutePitchClass % 12;
    const tone = offset === 0 ? startingPitch : PITCH_BY_CLASS[pitchClass];
    const expectedMidi = startMidi + offset;
    const targetSpelling = targetNotes.find((note) => soundingPitchClass(note) === pitchClass);
    const label = offset === 0 || targetSpelling
      ? formatNote(offset === 0 ? startingPitch : targetSpelling!, language)
      : formatKeyboardPitch(pitchClass, language);

    return {
      pitchClass,
      tone,
      octave: Math.floor((expectedMidi - NATURAL_SEMITONES[tone.letter] - tone.accidental) / 12) - 1,
      black: BLACK_PITCH_CLASSES.has(pitchClass),
      label,
    };
  });
  const whiteKeys = keys.filter((key) => !key.black);
  const targetPitchClasses = new Set([
    ...targets,
    ...targetNotes.map(soundingPitchClass),
  ]);

  const renderKey = (key: PianoKey) => {
    const isSelected = selected.includes(key.pitchClass);
    const isTarget = targetPitchClasses.has(key.pitchClass);
    const classes = [
      "piano-key",
      key.black ? "piano-key--black" : "piano-key--white",
      isSelected && "is-selected",
      isTarget && "is-target",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        key={`${key.pitchClass}-${key.octave}`}
        type="button"
        className={classes}
        aria-label={`${key.label}, ${text.octave(key.octave)}${isTarget ? `, ${text.targetChord}` : ""}, ${selectable ? text.selectNote : text.playNote}`}
        aria-pressed={selectable ? isSelected : undefined}
        disabled={disabled}
        onClick={() => {
          onPlayNote({ ...key.tone, octave: key.octave });
          if (selectable) onToggle(key.pitchClass);
        }}
      >
        <span>{key.label}</span>
      </button>
    );
  };

  let whiteKeysBefore = 0;
  const positionedBlackKeys = keys.flatMap((key) => {
    if (key.black) {
      return [{
        key,
        left: whiteKeysBefore * 100 / whiteKeys.length,
        atStart: whiteKeysBefore === 0,
      }];
    }
    whiteKeysBefore += 1;
    return [];
  });
  const lastOctave = Math.max(...keys.map((key) => key.octave));
  const keyboardName = `${text.pianoKeyboard}, ${formatNote(startingPitch, language)} ${text.octave(4)}–${text.octave(lastOctave)}`;

  return (
    <div className="piano-wrap">
      <div className="piano" role="group" aria-label={keyboardName}>
        <div className="white-key-row">{whiteKeys.map(renderKey)}</div>
        {positionedBlackKeys.map(({ key, left, atStart }) => (
          <div
            className={`black-key-position${atStart ? " is-at-start" : ""}`}
            key={`${key.pitchClass}-${key.octave}`}
            style={{ left: `${left}%` }}
          >
            {renderKey(key)}
          </div>
        ))}
      </div>
      <div className="keyboard-legend" aria-live="polite">
        {selectable
          ? selected.length ? text.selectedCount(selected.length) : text.buildKeyboardLegend
          : text.auditionKeyboardLegend}
      </div>
    </div>
  );
}
