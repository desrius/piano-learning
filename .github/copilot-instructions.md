# GitHub Copilot instructions

Always follow these repository-wide instructions when working in this project. Keep them aligned with [AGENTS.md](../AGENTS.md), the shared agent guidance, and the product notes linked below.

## Read the project notes

Before changing the product, read the relevant notes:

- [README.md](../README.md) for product direction and first-release scope.
- [architecture.md](../architecture.md) for module boundaries and data contracts.
- [technology.md](../technology.md) for the application stack and browser capabilities.
- [music-scope.md](../music-scope.md) when changing lessons, skills, or exercises.
- [product-patterns.md](../product-patterns.md) for learner-facing product principles.
- [Key foundations theory](../docs/music-theory/key-foundations.md) for key-signature and T/S/D theory.
- [Learning design and mobile UX](../docs/learning-design-and-mobile-ux.md) for practice and responsive-input guidance.
- [Architecture decisions](../docs/architecture-decisions.md) for module boundaries and contracts.

Treat these notes as project decisions. Keep them accurate when implementation changes a decision.

For UI and styling work, follow the scoped [UI and UX instructions](./instructions/ui-ux.instructions.md).

## Product direction

Build a browser-based piano learning site that combines a flexible skill map, focused exercises, and a song library. Connect songs and exercises to the skills they practice. Keep lessons short, practical, and usable by beginners while supporting progress into broader musicianship.

For the first release, prioritize an on-screen piano, a few data-driven lessons, note and rhythm practice, playback and a metronome, and a small set of public-domain or original pieces. Add MIDI input as an optional adapter when useful. Treat microphone recognition, cloud accounts, and advanced audio analysis as later options, not core requirements.

## Technical direction

- Use TypeScript with HTML and CSS; a conventional client-side framework such as React with Vite is appropriate.
- Keep music rules and lesson logic in plain TypeScript modules, independent of the UI framework and browser device objects.
- Separate the music domain, curriculum and content, exercise runtime, device and rendering adapters, persistence, and presentation.
- Pass small serializable domain values across boundaries. Keep renderer-specific and device-specific objects inside their adapters.
- Keep lesson content data-driven, versioned, and identified by stable IDs. Store learner attempts separately from authored content.
- Use browser audio APIs for playback and timing. Always provide an on-screen keyboard; MIDI and microphone input must remain optional and show a useful fallback when unavailable or denied.
- Treat sound as a core part of musical interaction: notes and chords that learners inspect, select, or play should have an audible playback action. Start audio from a user gesture, handle suspended or unavailable audio, and give learners a clear fallback when sound cannot play.
- Keep the initial system modular without building a plugin platform. Add abstractions where a real variation exists.
- Do not add WebAssembly or complex polyphonic microphone transcription unless measured needs justify the cost.

## Learning and feedback

- Give skills stable IDs, prerequisites where useful, and at least one practice activity.
- Let an activity or passage practice several skills through modes such as identifying, locating, listening, reading, playing, and creating.
- Keep musical concepts, repertoire, and exercise mechanics reusable rather than hard-coding each lesson into a page.
- Make feedback immediate, specific to the exercise goal, and helpful for recovery after mistakes.
- Let learners control practice pace, including tempo and hands separately where relevant. Make visual keyboard or fingering hints optional.
- Track attempts against skills and derive progress from multiple attempts; avoid treating one score as permanent mastery.

## Implementation guidance

- Make the smallest change that supports the requested learner-facing behavior and follows these project notes.
- Preserve accessibility and responsive behavior in interactive controls and notation.
- Avoid introducing dependencies, infrastructure, or product promises without a clear need.
- Update the relevant Markdown notes when changing product scope, architecture, or technical decisions.
- Keep theory calculations and key relationships in `src/domain/music`; keep lesson definitions in `src/features`; keep input, storage, audio, and rendering behind adapter interfaces.
- Keep relative keys, same-tonic parallel keys, enharmonic keys, and functional-parallel chords as distinct relationship types.
