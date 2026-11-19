# Technology decision

## Recommendation

Use **TypeScript for the application**, with HTML and CSS for the web interface. Start with a conventional client-side web app (for example, React + TypeScript + Vite). Keep music and lesson rules in plain TypeScript modules that do not depend on the UI framework.

Do not begin with WebAssembly. It is a deployment and debugging cost without a demonstrated need for this product's first lessons. If profiling later shows that audio analysis or score processing is too slow in JavaScript, move only that measured hot path to WebAssembly behind the same module interface.

## Browser music capabilities

| Need | Browser capability | Use |
| --- | --- | --- |
| Play notes, chords, backing audio, metronome, and sound effects | Web Audio API | Main playback and timing layer; it is widely available in current browsers. Musical targets should be audible from their inspect/play interactions. Start audio after a user gesture, handle suspended contexts, and report when playback is unavailable. |
| Read notes from a digital piano | Web MIDI API | Best feedback input when a MIDI keyboard is available. Ask for access only when needed and show a useful fallback. MDN marks it limited availability and secure-context-only, so it cannot be the only input path. |
| Hear an acoustic piano | `getUserMedia()` + Web Audio API | Optional input adapter. Spotify Basic Pitch analyzes short overlapping mono windows for simultaneous chord tones and ordered scale notes. Requires microphone permission and a secure context; each result has a short detection delay and remains approximate. The on-screen piano stays available. |
| Display notation | SVG/HTML renderer | Keep rendering separate from the score model. A renderer such as VexFlow or OpenSheetMusicDisplay can be adopted behind a `NotationRenderer` boundary. |
| Play a keyboard without hardware | HTML/SVG piano UI | Always available fallback and a useful beginner activity. It is not a substitute for assessing acoustic performance. |

Web Audio provides an audio graph for playback, scheduled events, and analysis. Web MIDI connects to MIDI devices, but browser support is less consistent. Microphone capture is permission-gated; room noise, reverberation, piano overtones, and simultaneous notes can make acoustic recognition less reliable than MIDI. Keep microphone input optional, explain its current mode and limitations, and preserve the on-screen keyboard fallback.

## Formats and libraries

- Store lesson content in versioned JSON/TypeScript data with stable IDs.
- Represent musical events in a small internal model; support MIDI or MusicXML import/export through adapters when needed.
- Use Web Audio directly for a small first sound engine. A library such as Tone.js is an option if scheduling and synthesis needs grow; keep it behind a playback interface.
- Use SVG-based notation rendering. Avoid putting renderer-specific objects in lessons or progress records.
- Use [Spotify Basic Pitch](https://github.com/spotify/basic-pitch-ts) for optional live polyphonic microphone input. It consumes finite audio buffers rather than a continuous stream, so the input adapter collects short rolling windows, resamples them to 22.05 kHz, and reports recognized note events with a short delay. Load the model only when a learner starts the microphone; ship it locally so captured audio is analyzed in the browser.
- Use WebAssembly only when profiling justifies it, for example for a CPU-heavy polyphonic transcription engine.

The first lesson uses a small Web Audio adapter for note and chord playback. It combines decaying partials and a brief hammer transient into a piano-like synthesized tone, reports whether playback started, and requires no sound-engine dependency or external audio asset. Chord audition plays tones in ascending order over two seconds, then plays the full chord. Keep the adapter replaceable if a sample-based or dedicated synthesis engine becomes worthwhile.

Microphone practice is an optional live input mode. It collects two-second mono windows and runs Spotify Basic Pitch 1.0.1 locally through TensorFlow.js; windows overlap so note events can be checked as the learner plays. The adapter constrains inference to the displayed keyboard range, C4–B5, skips windows below RMS 0.012, and applies onset 0.5, frame 0.35, model activation 0.3, and minimum duration 0.1-second thresholds. It disables Basic Pitch's residual-energy note inference, which can add unsupported pitches from overtones. Chord answers are replaced by the latest usable window; scale input de-duplicates events across overlapping windows. The model is under 1 MB and lazy-loaded. The transcription chunk currently adds about 1.8 MB minified (283 kB gzip) to the build, but is loaded only when microphone input starts. Basic Pitch supports multiple simultaneous notes, though this browser wrapper has a short analysis delay and acoustic piano recognition remains approximate because of room noise, reverberation, and overtones. The TypeScript package was last published in 2022, so revisit its upkeep and browser performance before making it a required path. The existing display keyboard remains available in every mode.

Keep localized interface copy and display formatting in the presentation layer. Domain note letters, accidentals, key IDs, and pitch calculations stay canonical; German display formatting maps B-flat to B and natural B to H without changing those domain values.

## Why not “simple JavaScript” alone?

Plain JavaScript can do the work, but TypeScript adds useful checks around note events, timing, lesson definitions, and interchangeable input/output adapters. It is still ordinary web code and compiles to JavaScript for browsers. Do not introduce multiple languages for the initial product.

## Sources checked

- [MDN: Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) — widely available audio graph, playback, and analysis capabilities.
- [MDN: Web MIDI API](https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API) — MIDI device access; limited availability and secure-context requirement.
- [MDN: `getUserMedia()`](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) — user permission-based camera/microphone access.
- [MDN: AudioWorklet](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorklet) — a later option for custom real-time audio processing.
- [Spotify Basic Pitch TypeScript](https://github.com/spotify/basic-pitch-ts) — polyphonic audio-to-MIDI transcription; used here on short live audio windows, Apache-2.0 license.
