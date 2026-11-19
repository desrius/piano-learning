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
  private activeNodes = new Set<AudioScheduledSourceNode>();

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
    const noteIntervalMs = 2000 / Math.max(notes.length, 1);
    const arpeggioDurationMs = Math.min(620, noteIntervalMs * 0.9);
    const arpeggio = notes.map((note, index) => ({
      note,
      startOffsetMs: index * noteIntervalMs,
      durationMs: arpeggioDurationMs,
    }));
    const blockChord = notes.map((note) => ({
      note,
      startOffsetMs: 2000,
      durationMs: options?.durationMs ?? 900,
    }));
    return this.playScheduledNotes([...arpeggio, ...blockChord], options);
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
    return this.playScheduledNotes(
      notes.map((note) => ({
        note,
        startOffsetMs: 0,
        durationMs: options?.durationMs ?? 900,
      })),
      options,
    );
  }

  private async playScheduledNotes(
    events: Array<{
      note: SpelledPitchClass & { octave: number };
      startOffsetMs: number;
      durationMs: number;
    }>,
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
      const velocity = Math.min(1, Math.max(0, options?.velocity ?? 0.7));
      const volume = Math.min(0.12, velocity * 0.12);
      const partials = [
        { ratio: 1, level: 0.66, decay: 0.98 },
        { ratio: 2, level: 0.24, decay: 0.78 },
        { ratio: 3, level: 0.1, decay: 0.59 },
        { ratio: 4, level: 0.045, decay: 0.43 },
        { ratio: 5, level: 0.021, decay: 0.31 },
        { ratio: 6, level: 0.01, decay: 0.23 },
      ];

      events.forEach(({ note, startOffsetMs, durationMs }) => {
        const midi = midiFor(note, note.octave);
        const frequency = 440 * 2 ** ((midi - 69) / 12);
        const startAt = now + startOffsetMs / 1000;
        const duration = Math.max(0.08, durationMs / 1000);
        const attackDuration = Math.min(0.013, duration * 0.06);
        const inharmonicity = Math.max(0.0001, (midi - 24) * 0.000012);
        const filter = context.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(Math.min(14000, Math.max(2200, frequency * 11)), startAt);
        filter.Q.value = 0.45;
        filter.connect(context.destination);

        partials.forEach((partial) => {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          const stretchRatio = partial.ratio * Math.sqrt(
            (1 + inharmonicity * partial.ratio ** 2) / (1 + inharmonicity),
          );
          oscillator.type = "sine";
          oscillator.frequency.setValueAtTime(frequency * stretchRatio, startAt);
          const peak = Math.max(0.0001, volume * partial.level);
          const decayAt = startAt + Math.max(attackDuration + 0.015, duration * partial.decay);
          const releaseAt = startAt + duration;
          gain.gain.setValueAtTime(0.0001, startAt);
          gain.gain.exponentialRampToValueAtTime(peak, startAt + attackDuration);
          gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * 0.16), decayAt);
          gain.gain.exponentialRampToValueAtTime(0.0001, releaseAt);
          oscillator.connect(gain).connect(filter);
          oscillator.start(startAt);
          oscillator.stop(releaseAt + 0.025);
          this.activeNodes.add(oscillator);
          oscillator.onended = () => this.activeNodes.delete(oscillator);
        });

        const hammerNoise = context.createBufferSource();
        const noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.028), context.sampleRate);
        const noiseData = noiseBuffer.getChannelData(0);
        for (let index = 0; index < noiseData.length; index += 1) {
          noiseData[index] = (Math.random() * 2 - 1) * (1 - index / noiseData.length);
        }
        hammerNoise.buffer = noiseBuffer;
        const hammerFilter = context.createBiquadFilter();
        hammerFilter.type = "highpass";
        hammerFilter.frequency.setValueAtTime(Math.min(7000, Math.max(1400, frequency * 2.5)), startAt);
        const hammerGain = context.createGain();
        const hammerPeak = Math.max(0.0001, volume * 0.14);
        hammerGain.gain.setValueAtTime(0.0001, startAt);
        hammerGain.gain.exponentialRampToValueAtTime(hammerPeak, startAt + 0.0015);
        hammerGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.028);
        hammerNoise.connect(hammerFilter).connect(hammerGain).connect(context.destination);
        hammerNoise.start(startAt);
        hammerNoise.stop(startAt + 0.03);
        this.activeNodes.add(hammerNoise);
        hammerNoise.onended = () => this.activeNodes.delete(hammerNoise);
      });
      return true;
    } catch {
      return false;
    }
  }
}

export const webAudioPlayback = new WebAudioPlayback();
