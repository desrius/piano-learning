import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  black: boolean;
  label: string;
}

interface PianoKeyboardProps {
  readonly selected: readonly number[];
  readonly targetPitches?: readonly Pitch[];
  readonly disabled?: boolean;
  readonly selectable?: boolean;
  readonly language?: Language;
  readonly onToggle: (midiPitch: number) => void;
  readonly onPlayNote: (pitch: Pitch) => void;
}

export function PianoKeyboard({
  selected,
  targetPitches = [],
  disabled = false,
  selectable = true,
  language = "en",
  onToggle,
  onPlayNote,
}: PianoKeyboardProps) {
  const text = TEXT[language];
  const firstMidi = 60; // C4
  const lastMidi = 83; // B5
  const scrollElement = useRef<HTMLDivElement>(null);
  const savedScrollLeft = useRef(0);
  const [scrollMetrics, setScrollMetrics] = useState({ left: 0, max: 0 });
  const keys: PianoKey[] = Array.from({ length: lastMidi - firstMidi + 1 }, (_, offset) => {
    const midi = firstMidi + offset;
    const pitchClass = midi % 12;
    const tone = PITCH_BY_CLASS[pitchClass];
    const octave = Math.floor(midi / 12) - 1;
    const targetSpelling = targetPitches.find(
      (pitch) => pitch.octave === octave && soundingPitchClass(pitch) === pitchClass,
    );

    return {
      midi,
      pitchClass,
      tone,
      octave,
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
      setScrollMetrics((current) => {
        const left = element.scrollLeft;
        const max = Math.max(0, element.scrollWidth - element.clientWidth);
        return current.left === left && current.max === max ? current : { left, max };
      });
    }
  });

  useEffect(() => {
    const element = scrollElement.current;
    if (!element) return;
    const updateScrollMetrics = () => {
      const left = element.scrollLeft;
      const max = Math.max(0, element.scrollWidth - element.clientWidth);
      savedScrollLeft.current = left;
      setScrollMetrics((current) => current.left === left && current.max === max ? current : { left, max });
    };
    const observer = new ResizeObserver(updateScrollMetrics);
    observer.observe(element);
    window.addEventListener("resize", updateScrollMetrics);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScrollMetrics);
    };
  }, []);

  const saveScrollPosition = (element: HTMLDivElement) => {
    const left = element.scrollLeft;
    savedScrollLeft.current = left;
    setScrollMetrics({ left, max: Math.max(0, element.scrollWidth - element.clientWidth) });
  };

  const moveByOctave = (direction: -1 | 1) => {
    const element = scrollElement.current;
    if (!element) return;
    const octaveWidth = element.scrollWidth / 2;
    const max = Math.max(0, element.scrollWidth - element.clientWidth);
    element.scrollLeft = Math.min(max, Math.max(0, element.scrollLeft + direction * octaveWidth));
    saveScrollPosition(element);
  };

  const renderKey = (key: PianoKey) => {
    const isSelected = selected.includes(key.midi);
    const isTarget = targetMidiPitches.has(key.midi);
    const classes = [
      "piano-key",
      key.black ? "piano-key--black" : "piano-key--white",
      isSelected && "is-selected",
      isTarget && "is-target",
    ]
      .filter(Boolean)
      .join(" ");
    const keyLabel = [
      `${key.label}${key.octave}`,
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
        <small>{key.octave}</small>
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
  let keyboardLegend = text.buildKeyboardLegend;
  if (!selectable) {
    keyboardLegend = text.auditionKeyboardLegend;
  } else if (selected.length > 0) {
    keyboardLegend = text.selectedCount(selected.length);
  }

  return (
    <div className="piano-wrap">
      <div className="piano-navigation">
        <button
          className="piano-range-button"
          type="button"
          aria-label={text.moveLowerOctave}
          disabled={scrollMetrics.left <= 0}
          onClick={() => moveByOctave(-1)}
        >
          <span aria-hidden="true">←</span> {text.lowerOctave}
        </button>
        <button
          className="piano-range-button"
          type="button"
          aria-label={text.moveHigherOctave}
          disabled={scrollMetrics.left >= scrollMetrics.max - 1}
          onClick={() => moveByOctave(1)}
        >
          {text.higherOctave} <span aria-hidden="true">→</span>
        </button>
      </div>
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
