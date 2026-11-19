# Architecture

For the implemented source layout, current contracts, and decisions for the first key-foundations feature, see [architecture-decisions.md](./docs/architecture-decisions.md). This document remains the broader application boundary and domain overview.

## Design goals

1. A lesson is assembled from reusable content and activities, not hard-coded into a page.
2. The same musical target can be practiced through notation, keyboard map, listening, or playing.
3. Devices, renderers, scoring rules, and persistence can be exchanged behind small interfaces.
4. Skills and prerequisite relationships describe what a learner is practicing; a fixed course order is only one possible view of that graph.
5. Keep the first implementation modular, not a distributed plugin platform. Add a boundary only where a real variation exists.

## Shape of the application

```mermaid
flowchart TD
  UI[Lesson and practice UI] --> Runtime[Exercise runtime]
  Runtime --> Content[Lesson and exercise content]
  Runtime --> Scoring[Scoring and feedback rules]
  Runtime --> Skills[Skill map and progress]
  Runtime --> Input[Input adapter]
  Runtime --> Feedback[Visual and spoken feedback]
  Input --> MIDI[Web MIDI]
  Input --> Mic[Microphone analysis]
  Mic --> BasicPitch[Basic Pitch rolling-window note transcription]
  Input --> Keys[On-screen keyboard]
  Feedback --> Notation[Notation renderer]
  Feedback --> Piano[Piano keyboard view]
  Feedback --> Audio[Web Audio playback]
  Runtime --> Storage[Progress repository]
  Storage --> Local[Local storage / IndexedDB]
  Storage -. later .-> Cloud[Optional account sync API]
```

## Boundaries

- **Music domain** — notes, pitch, duration, meter, key, chord, score events, and normalization of input events. No UI or browser device objects.
- **Curriculum** — stable skill IDs, prerequisites, lesson objectives, and suggested practice. Content can be re-ordered or reused without changing the domain model.
- **Exercise runtime** — starts an exercise, emits prompts, accepts normalized learner events, applies a selected scoring policy, and reports a result.
- **Adapters** — MIDI, microphone, on-screen keyboard, playback, notation, and persistence implementations. Each maps to/from domain values.
- **Presentation** — lesson pages, accessible controls, progress displays, and visual feedback. It consumes runtime events and does not decide musical correctness.
- **Content catalog** — versioned lesson and exercise definitions, examples, score assets, and metadata.

## Stable contracts

Use plain, serializable values as the seams between modules:

- `Pitch`: MIDI pitch number plus optional written spelling (`C#4` versus `Db4`).
- `ScoreEvent`: pitch or rest, onset, duration, voice/hand, and optional dynamics/articulation.
- `LearnerEvent`: normalized `noteOn`, `noteOff`, key, timestamp, and source metadata.
- `ExerciseDefinition`: ID/version, prompt/target, activity type, skill tags, prerequisites, and configuration.
- `AttemptResult`: exercised skills, correctness/timing summary, hints shown, and timestamp.

Keep notation spelling and sounding pitch distinct: enharmonic notes can sound the same but be written differently. Keep timestamps in a monotonic session clock so device and playback adapters can be aligned.

## Exercise plug points

An exercise type implements a small lifecycle: `start(context)`, `handle(event)`, `getState()`, and `finish()`. It should depend on normalized learner events, not on Web MIDI messages or DOM events. Examples of exercise types include note naming, rhythm echo, sight reading, chord building, and song practice.

Scoring is a policy supplied to the exercise. For example, an early note-reading task can require pitch only, while a later performance task can evaluate pitch, onset tolerance, duration, and hand/voice. Feedback maps a result to a hint or visual response; it does not change the underlying target.

Microphone input is an optional live path. The adapter buffers two-second mono windows and analyzes them with Spotify Basic Pitch in the browser, reporting simultaneous note events for chord practice and ordered note events for scale practice. It constrains inference to the practice keyboard's C4–B5 range, gates very quiet windows by RMS, and filters notes by onset/frame confidence, model activation, and duration. Chord input reflects the latest usable window rather than accumulating detections across windows; scale input de-duplicates overlapping note events. This introduces a short detection delay and acoustic results remain approximate; do not score detailed note releases or timing as if they were MIDI events. Keep the on-screen piano available as a fallback.

## Content model

Use data rather than a new page for each lesson. A lesson can reference one or more exercises and objectives:

```json
{
  "id": "staff.treble.c-position.01",
  "version": 1,
  "title": "Find C on the treble staff",
  "objectives": ["literacy.staff.treble", "keyboard.note-location.middle-c"],
  "activities": [
    { "type": "identify-note", "target": "C4", "promptMode": "staff", "responseMode": "keyboard" },
    { "type": "play-note", "target": "C4", "inputModes": ["onscreen", "midi"] }
  ]
}
```

The example is illustrative. Validate content at load time and give every definition a version. Store user attempts separately from authored content so content updates do not erase progress.

## Progress model

Track attempts against stable skill IDs. Store what happened (answer, timing, selected mode, hint use) and derive mastery from multiple recent attempts. Avoid a single permanent score: the same skill can be easy in note naming and still need work in playing. Let lessons combine and revisit skills through the prerequisite graph.

## A sensible implementation order

1. Build the music types, content format, on-screen keyboard, and a single exercise lifecycle.
2. Add playback/metronome and note/rhythm activities.
3. Add MIDI as an input adapter; report device availability and permission state in the UI.
4. Add reusable notation rendering, skill progress, and song practice.
5. Keep optional microphone input available as an experiment; add account synchronization only when its user value is clear.
