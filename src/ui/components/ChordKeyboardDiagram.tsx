import type { SpelledPitchClass } from "../../domain/music/types";
import { chordPitchesAtOctave } from "../../domain/music/major-harmony";
import { formatNote, type Language } from "../localization";
import type { CSSProperties } from "react";

const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);
const FIRST_MIDI = 48; // C3
const KEY_COUNT = 24; // C3–B4

interface ChordKeyboardDiagramProps {
  readonly tones: readonly SpelledPitchClass[];
  readonly language: Language;
}

function labelForKey(
  offset: number,
  target: { pitch: ReturnType<typeof chordPitchesAtOctave>[number] } | undefined,
  language: Language,
): string {
  if (target) return `${formatNote(target.pitch, language)}${target.pitch.octave}`;
  if (offset === 0) return "C3";
  if (offset === 12) return "C4";
  return "";
}

export function ChordKeyboardDiagram({ tones, language }: ChordKeyboardDiagramProps) {
  const chord = { tones: [...tones] };
  const pitchesFromOctaveThree = chordPitchesAtOctave(chord, 3);
  // C-flat is enharmonic to B2, outside this shared diagram range, so display it as C-flat 4.
  const targetPitches = pitchesFromOctaveThree[0].midi! < FIRST_MIDI
    ? chordPitchesAtOctave(chord, 4)
    : pitchesFromOctaveThree;
  const targetByMidi = new Map(targetPitches.map((pitch, index) => [pitch.midi!, { pitch, root: index === 0 }]));
  const keys = Array.from({ length: KEY_COUNT }, (_, offset) => {
    const midi = FIRST_MIDI + offset;
    const pitchClass = midi % 12;
    const target = targetByMidi.get(midi);
    return {
      offset,
      midi,
      pitchClass,
      black: BLACK_PITCH_CLASSES.has(pitchClass),
      tone: Boolean(target),
      root: target?.root ?? false,
      label: labelForKey(offset, target, language),
    };
  });
  const whiteKeys = keys.filter((key) => !key.black);
  let whiteKeysBefore = 0;
  const blackKeys = keys.flatMap((key) => {
    if (key.black) {
      return [{
        key,
        left: whiteKeysBefore * 100 / whiteKeys.length,
      }];
    }
    whiteKeysBefore += 1;
    return [];
  });

  const renderKey = (key: (typeof keys)[number], color: "white" | "black") => {
    let toneClass = "";
    if (key.root) toneClass = " is-root";
    else if (key.tone) toneClass = " is-chord-tone";
    return (
      <span
        className={`chord-diagram-key chord-diagram-key--${color}${toneClass}`}
        key={key.offset}
        style={{ "--note-color": `var(--pitch-color-${key.pitchClass})` } as CSSProperties}
      >
        {key.label && <span>{key.label}</span>}
      </span>
    );
  };

  return (
    <span className="chord-diagram" aria-hidden="true">
      <span className="chord-diagram-white-row">
        {whiteKeys.map((key) => renderKey(key, "white"))}
      </span>
      {blackKeys.map(({ key, left }) => (
        <span
          className="chord-diagram-black-position"
          key={key.offset}
          style={{ left: `${left}%` }}
        >
          {renderKey(key, "black")}
        </span>
      ))}
    </span>
  );
}
