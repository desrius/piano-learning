import type { PlaybackPort } from "../ports";
import type { Chord, Pitch, SpelledPitchClass } from "../../domain/music/types";

const NATURAL_SEMITONES: Record<SpelledPitchClass["letter"], number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

function midiFor(note: SpelledPitchClass, octave: number): number {
  return (octave + 1) * 12 + NATURAL_SEMITONES[note.letter] + note.accidental;
}

export class WebAudioPlayback implements PlaybackPort {
  private context?: AudioContext;
  private activeNodes = new Set<OscillatorNode>();

  playPitch(pitch: Pitch, options?: { durationMs?: number; velocity?: number }): Promise<boolean> {
    return this.playNotes([{ ...pitch }], options);
  }

  playChord(chord: Chord, options?: { durationMs?: number; velocity?: number }): Promise<boolean> {
    let previousMidi = Number.NEGATIVE_INFINITY;
    const notes = chord.tones.map((tone) => {
      let octave = 4;
      while (midiFor(tone, octave) <= previousMidi) octave += 1;
      previousMidi = midiFor(tone, octave);
      return { ...tone, octave };
    });
    return this.playNotes(notes, options);
  }

  stopAll(): void {
    this.activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch {
        // The note may already have completed.
      }
    });
    this.activeNodes.clear();
  }

  private async playNotes(
    notes: Array<SpelledPitchClass & { octave: number }>,
    options?: { durationMs?: number; velocity?: number },
  ): Promise<boolean> {
    if (typeof window === "undefined") return false;
    const audioWindow = window as Window & { webkitAudioContext?: typeof AudioContext };
    const AudioContextConstructor = window.AudioContext ?? audioWindow.webkitAudioContext;
    if (!AudioContextConstructor) return false;

    try {
      if (!this.context || this.context.state === "closed") {
        this.context = new AudioContextConstructor();
      }
      const context = this.context;
      if (context.state !== "running") await context.resume();
      if (context.state !== "running") return false;

      const now = context.currentTime;
      const duration = (options?.durationMs ?? 900) / 1000;
      const velocity = Math.min(1, Math.max(0, options?.velocity ?? 0.7));
      const volume = Math.min(0.18, velocity * 0.16);
      const partials = [
        { ratio: 1, level: 0.72, decay: 1 },
        { ratio: 2, level: 0.2, decay: 0.72 },
        { ratio: 3, level: 0.06, decay: 0.5 },
        { ratio: 4, level: 0.02, decay: 0.36 },
      ];

      notes.forEach((note) => {
        const frequency = 440 * 2 ** ((midiFor(note, note.octave) - 69) / 12);
        partials.forEach((partial) => {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.type = "sine";
          oscillator.frequency.value = frequency * partial.ratio;
          const peak = Math.max(0.0001, volume * partial.level);
          const releaseAt = now + Math.max(0.04, duration * partial.decay);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, releaseAt);
          oscillator.connect(gain).connect(context.destination);
          oscillator.start(now);
          oscillator.stop(releaseAt + 0.03);
          this.activeNodes.add(oscillator);
          oscillator.onended = () => this.activeNodes.delete(oscillator);
        });
      });
      return true;
    } catch {
      return false;
    }
  }
}

export const webAudioPlayback = new WebAudioPlayback();
