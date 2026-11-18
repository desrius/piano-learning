import type { LearnerAction } from "../domain/learning/types";
import type { Chord, Pitch } from "../domain/music/types";

export interface LearnerInputAdapter<RawInput> {
  normalize(input: RawInput, sessionTime: number): LearnerAction | undefined;
}

export interface PlaybackPort {
  playPitch(pitch: Pitch, options?: { durationMs?: number; velocity?: number }): Promise<boolean>;
  playChord(chord: Chord, options?: { durationMs?: number; velocity?: number }): Promise<boolean>;
  stopAll(): void;
}

export interface NotationRenderer<Model, View> {
  render(model: Model): View;
}
