# Piano learning website

This workspace contains the initial product and architecture notes for a browser-based piano learning site. The recommendation is to build the first version with **TypeScript and browser audio APIs**, keep lesson content data-driven, and treat note input, playback, notation, and exercise behavior as replaceable adapters.

## Documents

- [Technology decision](./technology.md) — languages, browser APIs, and a practical first stack.
- [Architecture](./architecture.md) — boundaries, data model, and how features can be added without reshaping the core.
- [Music learning scope](./music-scope.md) — a coverage map of piano and foundational music skills, each tied to practice.
- [Product patterns](./product-patterns.md) — patterns visible in existing learning products and what to borrow.
- [Key foundations theory](./docs/music-theory/key-foundations.md) — key signatures, key relationships, and T/S/D harmony.
- [Learning design and mobile UX](./docs/learning-design-and-mobile-ux.md) — evidence-informed practice patterns and responsive musical input guidance.
- [Architecture decisions](./docs/architecture-decisions.md) — domain boundaries, contracts, and source structure.
- [Agent instructions](./AGENTS.md) — shared guidance for coding agents. GitHub Copilot also loads [repository-wide Copilot instructions](./.github/copilot-instructions.md).

## First interactive lesson

The first lesson is **The chords inside a key**, arranged in four focused views: Theory, Chords, Practice, and Review. Learners can choose from the 15 conventional major-key spellings with the labeled picker or interactive circle of fifths, inspect the signature and major scale, compare the relative minor and same-tonic parallel minor, explore and hear all seven diatonic triads (`I`, `ii`, `iii`, `IV`, `V`, `vi`, `vii°`), and build each chord with specific retry feedback. The circle shows fifth-step neighbors, relative minor labels, signature counts, and keeps the exact-spelling key picker available. Each chord card includes a compact C3–B4 two-octave piano diagram; every chord uses the same range and shows its labeled tones in root position, with a consistent color for each pitch across chords. Practice has its own chord picker, so learners can choose any of the seven triads without first selecting it on another view. A piano-hints checkbox reveals or hides the target-note markings without changing answer checking. Chord building uses a C4–B5 two-octave playable keyboard with larger keys and internal horizontal scrolling; its position stays put when notes are selected. The first chord exercise asks for a root-position voicing starting in octave 4 and checks exact pitches, including octave. Each Review run shuffles a fresh, balanced set of theory questions and practical piano prompts; it samples chord identification and chord-building targets, checks all three harmonic families, key signatures and relationships, and includes scale-degree recall plus an ascending scale played on the keyboard. Mistakes in practical tasks can be corrected before moving on, and retrying generates a new question mix. Chord cards, musical answer choices, and piano keys play when selected, and the lesson reports when browser/device audio cannot start. English and German are available from the language selector, and the choice is remembered in the browser. Synth is the default color theme; Classic is also available from the theme selector, and the selection is remembered in the browser. Sound is generated locally with the browser Web Audio API.

Practice also includes ascending one-octave scale activities for the selected major key and its relative natural-minor key, beginning from each scale's own tonic. Each piano-key press is checked immediately, with the expected note and a retry cue on mistakes. Review samples scale-degree identification across both scales and asks learners to play a full scale from memory. Chord playback presents the chord tones as a two-second ascending sequence, then plays the full chord together.

Run the app locally with `npm run dev`, then open the local address printed by Vite. No account or MIDI keyboard is needed.

## Suggested first release

Build on the working browser piano and first harmony lesson with a few short lessons, a metronome, note/rhythm exercises, and a small set of public-domain or original pieces. Add MIDI keyboard input early if the target browsers support it; offer on-screen keyboard input everywhere. Add microphone recognition as an optional experiment after the lesson loop is useful without it.

## Source foundation

The TypeScript source is under [`src/`](./src/). It includes framework-independent music and learning contracts, major-scale, natural-minor-scale, and diatonic-triad calculations, the conventional key-signature catalog, a versioned key-foundations lesson catalog, a Web Audio playback adapter, and the interactive React lesson. UI-specific agent guidance lives in [`.github/instructions/ui-ux.instructions.md`](./.github/instructions/ui-ux.instructions.md).
