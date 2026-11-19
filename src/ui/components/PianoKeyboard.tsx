import { useLayoutEffect, useRef } from "react";
import type { Pitch, SpelledPitchClass } from "../../domain/music/types";
import { soundingPitchClass } from "../../domain/music/major-harmony";
import { formatNote, TEXT, type Language } from "../localization";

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

interface PianoKey {
  midi: number;
  pitchClass: number;
  tone: SpelledPitchClass;
  octave: number;
  displayOctave: number;
  black: boolean;
  label: string;
}

interface PianoKeyboardProps {
  readonly selected: readonly number[];
  readonly targetPitches?: readonly Pitch[];
  readonly displayPitches?: readonly Pitch[];
  readonly showPianoHints?: boolean;
  readonly disabled?: boolean;
  readonly selectable?: boolean;
  readonly legendText?: string;
  readonly language?: Language;
  readonly onToggle: (midiPitch: number) => void;
  readonly onPlayNote: (pitch: Pitch) => void;
}

export function PianoKeyboard({
  selected,
  targetPitches = [],
  displayPitches,
  showPianoHints = true,
  disabled = false,
  selectable = true,
  legendText,
  language = "en",
  onToggle,
  onPlayNote,
}: PianoKeyboardProps) {
  const text = TEXT[language];
  const firstMidi = 60; // C4
  const lastMidi = 83; // B5
  const scrollElement = useRef<HTMLDivElement>(null);
  const savedScrollLeft = useRef(0);
  const keys: PianoKey[] = Array.from({ length: lastMidi - firstMidi + 1 }, (_, offset) => {
    const midi = firstMidi + offset;
    const pitchClass = midi % 12;
    const tone = PITCH_BY_CLASS[pitchClass];
    const octave = Math.floor(midi / 12) - 1;
    const spellingPitches = displayPitches ?? (showPianoHints ? targetPitches : []);
    const targetSpelling = spellingPitches.find(
      (pitch) => pitch.midi !== undefined
        ? pitch.midi === midi
        : pitch.octave === octave && soundingPitchClass(pitch) === pitchClass,
    );

    return {
      midi,
      pitchClass,
      tone,
      octave,
      displayOctave: targetSpelling?.octave ?? octave,
      black: BLACK_PITCH_CLASSES.has(pitchClass),
      label: targetSpelling ? formatNote(targetSpelling, language) : formatNote(tone, language),
    };
  });
  const whiteKeys = keys.filter((key) => !key.black);
  const targetMidiPitches = new Set(targetPitches.map((pitch) => pitch.midi));

  useLayoutEffect(() => {
    const element = scrollElement.current;
    if (element) {
      if (element.scrollLeft !== savedScrollLeft.current) {
        element.scrollLeft = savedScrollLeft.current;
      }
    }
  });

  const saveScrollPosition = (element: HTMLDivElement) => {
    savedScrollLeft.current = element.scrollLeft;
  };

  const renderKey = (key: PianoKey) => {
    const isSelected = selected.includes(key.midi);
    const isTarget = showPianoHints && targetMidiPitches.has(key.midi);
    const classes = [
      "piano-key",
      key.black ? "piano-key--black" : "piano-key--white",
      isSelected && "is-selected",
      isTarget && "is-target",
    ]
      .filter(Boolean)
      .join(" ");
    const keyLabel = [
      `${key.label}${key.displayOctave}`,
      isTarget ? text.targetChord : "",
      selectable ? text.selectNote : text.playNote,
    ]
      .filter(Boolean)
      .join(", ");

    return (
      <button
        key={key.midi}
        type="button"
        className={classes}
        aria-label={keyLabel}
        aria-pressed={selectable ? isSelected : undefined}
        disabled={disabled}
        onClick={() => {
          onPlayNote({ ...key.tone, octave: key.octave, midi: key.midi });
          if (selectable) onToggle(key.midi);
        }}
      >
        <span className="piano-key-note">{key.label}</span>
        <small>{key.displayOctave}</small>
      </button>
    );
  };

  let whiteKeysBefore = 0;
  const positionedBlackKeys = keys.flatMap((key) => {
    if (key.black) {
      return [{
        key,
        left: whiteKeysBefore * 100 / whiteKeys.length,
      }];
    }
    whiteKeysBefore += 1;
    return [];
  });
  const keyboardName = `${text.pianoKeyboard}, ${text.octave(4)}–${text.octave(5)}`;
  let keyboardLegend: string = legendText ?? text.buildKeyboardLegend;
  if (legendText) {
    keyboardLegend = legendText;
  } else if (!selectable) {
    keyboardLegend = text.auditionKeyboardLegend;
  } else if (selected.length > 0) {
    keyboardLegend = text.selectedCount(selected.length);
  } else if (!showPianoHints) {
    keyboardLegend = text.buildKeyboardLegendHidden;
  }

  return (
    <div className="piano-wrap">
      <div
        className="piano-scroll"
        ref={scrollElement}
        onScroll={(event) => saveScrollPosition(event.currentTarget)}
      >
        <fieldset className="piano">
          <legend className="visually-hidden">{keyboardName}</legend>
          <div className="white-key-row">{whiteKeys.map(renderKey)}</div>
          {positionedBlackKeys.map(({ key, left }) => (
            <div
              className="black-key-position"
              key={key.midi}
              style={{ left: `${left}%` }}
            >
              {renderKey(key)}
            </div>
          ))}
        </fieldset>
      </div>
      <div className="keyboard-legend" aria-live="polite">
        {keyboardLegend}
      </div>
    </div>
  );
}
