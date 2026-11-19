# Architecture decisions

This is the working architecture for the piano-learning site. It keeps the first version small while making theory, exercises, input methods, and presentation reusable.

## Decisions

### 1. Keep the music domain framework-independent

Pitch spelling, keys, scales, intervals, chords, and function relationships are plain serializable TypeScript values. Domain calculations do not import React, the DOM, MIDI, audio, or a notation renderer. This keeps spelling and correctness testable later and lets the same theory serve multiple activities.

### 2. Separate sounding pitch from written spelling

Represent a pitch class with both its letter/accidental spelling and its sounding pitch class where needed. Enharmonic spellings such as C-sharp and D-flat may share sound but are not interchangeable in notation or key reasoning.

### 3. Model key relationships explicitly

Relative-key, same-tonic parallel-key, enharmonic-key, and functional-parallel-chord relationships are different domain relations. Store or return a relation kind rather than a generic “parallel” link.

### 4. Keep lessons and activities data-driven

Definitions have stable IDs and versions. Lessons reference skills and activity definitions; authored prompts and targets remain separate from learner attempts. The same target can be practiced through keyboard, notation, listening, or multiple-choice response modes.

### 5. Exercise runtime consumes normalized responses

Input adapters convert touch, computer-keyboard, Web MIDI, or future inputs into normalized learner actions. An exercise evaluates domain actions using an explicit objective and scoring policy; it does not depend on device messages or DOM events.

### 6. Treat playback as a core musical output, behind an adapter

Note and chord interactions should have an audible result, with replay available for musical targets. The playback port reports whether sound started so presentation can offer an accessible fallback when browser audio is unavailable or blocked. Keep synthesis, browser audio objects, and any future samples inside the audio adapter.

### 7. Keep input adapters optional

On-screen note/keyboard interaction and browser audio remain available in every lesson. Web MIDI is an optional high-accuracy input adapter. Microphone input is also optional: Spotify Basic Pitch analyzes short rolling audio windows for live polyphonic chord and scale input in the browser. Microphone results are approximate and arrive with a short delay; keep this capability behind the input adapter and preserve the on-screen piano fallback.

### 8. Build feature slices on shared domain contracts

Start with key foundations, but do not hard-code key theory into shared UI or exercise plumbing. Later skills (rhythm, reading, chords, songs) can add feature modules that reuse domain contracts, exercise lifecycle, and presentation components.

### 9. Keep localization in the presentation layer

Keep canonical note spelling, accidentals, key IDs, and calculations locale-neutral. The presentation layer owns translated copy and language-specific display names such as German B-flat (`B`) and natural B (`H`). Persist the learner's language preference without changing authored content or domain values.

## Proposed source structure

```text
src/
  app/                       # application composition and routes
  domain/
    music/                   # pitch, key, scale, interval, chord, function models
    learning/                # skills, activities, lessons, attempts, progress models
  features/
    key-foundations/         # key content, use cases, exercise definitions
      catalog.ts             # versioned skills, lessons, and activities
      knowledge-check.ts     # stable question IDs and generated answer sets
      KnowledgeCheck.tsx     # localized question flow and learner feedback
  adapters/
    content/                 # load/version/validate authored content
    progress/                 # local progress persistence
    audio/                    # Web Audio playback
    input/                    # touch/keyboard/MIDI normalization
    notation/                 # notation rendering boundary
  ui/
    components/               # key picker, staff, piano, prompt, feedback
    localization.ts           # interface copy and localized musical display labels
    styles/                   # tokens and responsive rules
```

Feature code may depend on domain interfaces and adapters through explicit ports. Domain code must not depend on feature, app, or UI folders. UI renders state and dispatches learner actions; it does not decide musical correctness.

## Core contracts

The initial interfaces live in `src/domain` and `src/adapters`. These are intentionally small and should grow only as a real feature needs more detail:

- `SpelledPitchClass`: note letter plus accidental; `Pitch`: spelling plus optional octave/sounding MIDI number.
- `MusicalKey`: tonic spelling plus major/minor mode; `KeySignature`: signature accidental count and explicit accidental set.
- `KeyRelationship`: a typed relationship between keys (`relative`, `parallel`, `enharmonic`).
- `Chord`: spelled root, quality, ordered chord tones, scale degree, and optional harmonic function.
- `SkillDefinition`: stable ID, prerequisites, objective, and supported evidence/activity types.
- `ActivityDefinition`: stable ID/version, objective, content target, prompt mode, response mode, and scoring dimensions.
- `LearnerAction`: normalized answer such as note selected, pitch played, chord submitted, or choice made, with monotonic session time and source.
- `AttemptResult`: correctness by dimension, feedback/hints, and timestamp. Store it separately from authored lessons.
- `PlaybackPort`: plays serializable pitch/chord values and reports whether playback started so the UI can present a fallback.
- `ContentRepository` and `ProgressRepository`: ports for authored activity and learner history; initial persistence can be local.

`KeyContext` is the current learner-selected key for an activity. Changing it should create a new exercise context or explicit transposition action; do not mutate authored targets invisibly.

## Exercise lifecycle

Use a small lifecycle for interactive activities:

```ts
interface ExerciseRuntime<TState, TAction, TResult> {
  start(context: ExerciseContext): TState;
  handle(state: TState, action: TAction): TState;
  finish(state: TState): TResult;
}
```

Scoring is objective-specific. A signature identification task may score key spelling and accidental count; a chord performance may score notes, timing, and function. Keep these dimensions separate for targeted feedback.

## Initial implementation boundary

The first key-foundations slice now includes framework-independent major-scale and diatonic-triad calculations, a data-driven activity target for all seven triads, an accessible responsive lesson UI, a small Web Audio playback adapter, and optional microphone input. Spotify Basic Pitch analyzes overlapping two-second windows from the live microphone, with its model served locally and inference loaded on demand. Microphone inference is restricted to C4–B5, gates very quiet windows by RMS, applies stricter onset/frame, activation, and duration filters, and disables residual-energy note inference to reduce overtone detections. Chord answers come from the latest usable window while scale events are de-duplicated across overlapping windows. The lesson does not require an account or external sound dependency. It still does not choose a backend, account model, or notation library.

### First lesson interaction

Review version 3 randomizes the question order, samples varied chord-identification and chord-building targets from all seven degrees, and keeps each T/S/D family, signature, relative-minor, and key-relationship check in every run. It also samples any scale degree in major or relative natural minor and includes an ascending keyboard scale task in either mode. Chord and scale tasks give specific feedback and allow recovery before a question is scored; retry builds a fresh mix. The review combines choice and keyboard responses and provides a score summary.

The first lesson connects a selected major-key spelling to its key signature, scale notes, relative minor, same-tonic parallel minor, and all seven diatonic triads. Its interface is divided into Theory, Chords, Practice, and Review views; switching views preserves the active key, chord selection, practice target and answer, and review state. The interface supports English and German, remembers the selected language and color theme in browser storage, and formats German note names using B for B-flat, H for natural B, Es for E-flat, and As for A-flat. Synth is the default color theme and Classic is the alternative. A circle-of-fifths view offers a second way to explore the conventional major keys and their relative minors; it selects into the same key context as the labeled key picker, which remains the direct control for exact enharmonic spelling. Changing keys previews that key's tonic triad. Chord cards include compact, fixed C3–B4 two-octave piano diagrams, so all chords share the same C-starting visual range and show their labeled tones in root position. Each sounding pitch class uses a consistent color across diagrams, while note labels and a distinct root outline preserve meaning without relying on color alone. Chord-building practice uses a C4–B5 two-octave playable keyboard with larger keys and internal horizontal scrolling; the scroll position stays fixed as answer state changes, with no octave-step controls. Practice owns its chord target and offers a picker for all seven triads, so selecting or inspecting a chord in Theory or Chords does not silently change the exercise. The explicit Start Practice action may carry a selected chord into Practice. The first exercise asks for root-position chord tones starting in octave 4 and stores exact MIDI pitches; octave is part of selection and scoring. The C4–B5 range covers the current triads and four-note qualities such as Maj7♯5 with roots in octave 4. The on-screen keyboard sounds the exact octave being auditioned or selected; chord-card selection and the explicit Listen control play the selected triad. Web Audio playback is an adapter, starts only after a learner action, and reports unavailable playback for visible UI fallback. A separate knowledge check covers all seven chord note sets, their T/S/D family memberships, a major-scale degree, the selected key's signature count and changed notes, and relative-versus-same-tonic key relationships. It gives answer explanations, a score, and a retry. Learner completion currently lives in in-memory UI state for the open page and is not durable progress tracking.

Scale practice is a separate mode within Practice, alongside chord building. It uses framework-independent major and natural-minor scale calculations, plays one ascending octave on the C4–B5 keyboard, checks each pitch immediately, keeps the learner on the current step after a mistake, and reports the expected note. It offers the selected major key and its relative natural-minor key, starting each scale on its own tonic; its stable activity ID is `scales.major-and-relative-minor.play-one-octave`. The knowledge check includes a major seventh-degree question and a relative natural-minor third-degree question. Chord audition plays the tones in ascending order over two seconds, then sounds the full chord. The Web Audio adapter combines decaying partials and a brief hammer transient for a more piano-like struck tone.

Practice includes a checked-by-default “Show note hints on piano” control. Turning it off hides both the target-key markings and their chord-specific spelling cues, while leaving the exercise target, entered answer, and exact-pitch scoring unchanged.

The first key catalog contains the 15 conventional major-key spellings and their relative minors (30 key entries). Same-tonic parallel pairs are included when the parallel spelling has a conventional signature of seven or fewer accidentals. More theoretical signatures can be added later; enharmonic alternatives are explicit rather than silently respelled.

## Later decisions to revisit with evidence

- Whether React/Vite remains the best UI shell once the first interactive route is designed.
- Whether authored content is TypeScript, JSON, or a validated combination.
- Which notation renderer and piano sound library meet accessibility, licensing, and performance needs.
- Which local progress store is appropriate for the first browser implementation.
- How key spelling should be localized for German note names (`H`/`B`) without changing canonical domain IDs.
