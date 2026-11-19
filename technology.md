# Technology decision

## Recommendation

Use **TypeScript for the application**, with HTML and CSS for the web interface. Start with a conventional client-side web app (for example, React + TypeScript + Vite). Keep music and lesson rules in plain TypeScript modules that do not depend on the UI framework.

Do not begin with WebAssembly. It is a deployment and debugging cost without a demonstrated need for this product's first lessons. If profiling later shows that audio analysis or score processing is too slow in JavaScript, move only that measured hot path to WebAssembly behind the same module interface.

## Browser music capabilities

| Need | Browser capability | Use |
| --- | --- | --- |
| Play notes, chords, backing audio, metronome, and sound effects | Web Audio API | Main playback and timing layer; it is widely available in current browsers. Musical targets should be audible from their inspect/play interactions. Start audio after a user gesture, handle suspended contexts, and report when playback is unavailable. |
| Read notes from a digital piano | Web MIDI API | Best feedback input when a MIDI keyboard is available. Ask for access only when needed and show a useful fallback. MDN marks it limited availability and secure-context-only, so it cannot be the only input path. |
| Hear an acoustic piano | `getUserMedia()` + Web Audio API | Optional input adapter. Requires microphone permission; begin with simple monophonic or approximate tasks. Reliable polyphonic piano transcription is a much harder problem and should not be promised in the first version. |
| Display notation | SVG/HTML renderer | Keep rendering separate from the score model. A renderer such as VexFlow or OpenSheetMusicDisplay can be adopted behind a `NotationRenderer` boundary. |
| Play a keyboard without hardware | HTML/SVG piano UI | Always available fallback and a useful beginner activity. It is not a substitute for assessing acoustic performance. |

Web Audio provides an audio graph for playback, scheduled events, and analysis. Web MIDI connects to MIDI devices, but browser support is less consistent. Microphone capture is permission-gated and audio from a room contains noise and overlapping notes; use it as an optional adapter rather than a core assumption.

## Formats and libraries

- Store lesson content in versioned JSON/TypeScript data with stable IDs.
- Represent musical events in a small internal model; support MIDI or MusicXML import/export through adapters when needed.
- Use Web Audio directly for a small first sound engine. A library such as Tone.js is an option if scheduling and synthesis needs grow; keep it behind a playback interface.
- Use SVG-based notation rendering. Avoid putting renderer-specific objects in lessons or progress records.
- Use WebAssembly only when profiling justifies it, for example for a CPU-heavy polyphonic transcription engine.

The first lesson uses a small Web Audio adapter for note and chord playback. It combines decaying partials and a brief hammer transient into a piano-like synthesized tone, reports whether playback started, and requires no sound-engine dependency or external audio asset. Chord audition plays tones in ascending order over two seconds, then plays the full chord. Keep the adapter replaceable if a sample-based or dedicated synthesis engine becomes worthwhile.

Keep localized interface copy and display formatting in the presentation layer. Domain note letters, accidentals, key IDs, and pitch calculations stay canonical; German display formatting maps B-flat to B and natural B to H without changing those domain values.

## Why not “simple JavaScript” alone?

Plain JavaScript can do the work, but TypeScript adds useful checks around note events, timing, lesson definitions, and interchangeable input/output adapters. It is still ordinary web code and compiles to JavaScript for browsers. Do not introduce multiple languages for the initial product.

## Sources checked

- [MDN: Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) — widely available audio graph, playback, and analysis capabilities.
- [MDN: Web MIDI API](https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API) — MIDI device access; limited availability and secure-context requirement.
- [MDN: `getUserMedia()`](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) — user permission-based camera/microphone access.
- [MDN: AudioWorklet](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorklet) — a later option for custom real-time audio processing.
