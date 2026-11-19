export interface TranscribedNote {
  pitchMidi: number;
  startTimeSeconds: number;
  durationSeconds: number;
  amplitude: number;
}

const LOWEST_PRACTICE_MIDI = 60; // C4, bottom key on the practice keyboard.
const HIGHEST_PRACTICE_MIDI = 83; // B5, top key on the practice keyboard.
const LOWEST_PRACTICE_FREQUENCY = midiToFrequency(LOWEST_PRACTICE_MIDI);
const FREQUENCY_ABOVE_PRACTICE_RANGE = midiToFrequency(HIGHEST_PRACTICE_MIDI + 1);
const MIN_NOTE_AMPLITUDE = 0.3;
const MIN_NOTE_DURATION_SECONDS = 0.1;

function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

let modelPromise: Promise<import("@spotify/basic-pitch").BasicPitch> | undefined;

async function loadModel(): Promise<import("@spotify/basic-pitch").BasicPitch> {
  if (!modelPromise) {
    modelPromise = (async () => {
      const tf = await import("@tensorflow/tfjs");
      try {
        if (!(await tf.setBackend("webgl"))) await tf.setBackend("cpu");
      } catch {
        await tf.setBackend("cpu");
      }
      await tf.ready();
      const { BasicPitch } = await import("@spotify/basic-pitch");
      const modelUrl = new URL("models/basic-pitch/model.json", document.baseURI).toString();
      return new BasicPitch(modelUrl);
    })();
  }
  return modelPromise;
}

/** Resamples mono microphone audio for Basic Pitch's required 22.05 kHz input. */
export function resampleMonoAudio(
  samples: Float32Array,
  sourceSampleRate: number,
  targetSampleRate = 22_050,
): Float32Array {
  if (sourceSampleRate === targetSampleRate) return samples;
  const outputLength = Math.floor((samples.length * targetSampleRate) / sourceSampleRate);
  const output = new Float32Array(outputLength);
  const sampleStep = sourceSampleRate / targetSampleRate;
  for (let index = 0; index < output.length; index += 1) {
    const sourcePosition = index * sampleStep;
    const leftIndex = Math.floor(sourcePosition);
    const rightIndex = Math.min(leftIndex + 1, samples.length - 1);
    const fraction = sourcePosition - leftIndex;
    output[index] = samples[leftIndex] * (1 - fraction) + samples[rightIndex] * fraction;
  }
  return output;
}

/** Analyzes one short mono window locally and returns polyphonic note events. */
export async function transcribeMonoAudio(samples: Float32Array): Promise<TranscribedNote[]> {
  const { BasicPitch, addPitchBendsToNoteEvents, noteFramesToTime, outputToNotesPoly } =
    await import("@spotify/basic-pitch");
  const model = await loadModel();
  if (!(model instanceof BasicPitch)) throw new Error("Could not load the transcription model.");

  const frames: number[][] = [];
  const onsets: number[][] = [];
  const contours: number[][] = [];
  await model.evaluateModel(
    samples,
    (frameOutput, onsetOutput, contourOutput) => {
      frames.push(...frameOutput);
      onsets.push(...onsetOutput);
      contours.push(...contourOutput);
    },
    () => undefined,
  );

  return noteFramesToTime(
    addPitchBendsToNoteEvents(
      contours,
      outputToNotesPoly(
        frames,
        onsets,
        0.5,
        0.35,
        8,
        true,
        FREQUENCY_ABOVE_PRACTICE_RANGE,
        LOWEST_PRACTICE_FREQUENCY,
        false,
      ),
    ),
  )
    .filter((note) =>
      note.pitchMidi >= LOWEST_PRACTICE_MIDI &&
      note.pitchMidi <= HIGHEST_PRACTICE_MIDI &&
      note.amplitude >= MIN_NOTE_AMPLITUDE &&
      note.durationSeconds >= MIN_NOTE_DURATION_SECONDS,
    )
    .map((note) => ({
      pitchMidi: note.pitchMidi,
      startTimeSeconds: note.startTimeSeconds,
      durationSeconds: note.durationSeconds,
      amplitude: note.amplitude,
    }))
    .sort((left, right) => left.startTimeSeconds - right.startTimeSeconds);
}
