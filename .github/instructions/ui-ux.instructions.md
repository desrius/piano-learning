---
applyTo: "src/**/*.tsx,src/**/*.css,src/ui/**/*.ts"
---

# UI and UX guidance

- Design the practice flow for narrow mobile browsers first. Reflow content at 320 CSS pixels and avoid page-level horizontal scrolling.
- Keep one clear lesson goal visible with its prompt, work area, feedback, and next action in a predictable order.
- Split longer lessons into a small number of focused, clearly labeled views; preserve the learner's selected context and in-progress answers when they move between views.
- Prefer labeled controls, lists, and compact grids over dense diagrams on small screens. Musical diagrams may scroll internally when their geometry requires it.
- Make primary controls comfortable to touch (aim for 44 CSS pixels where practical), with visible focus, semantic labels, and keyboard operation.
- Always provide an on-screen piano. Give each key an accessible note name and selected/target state; include an equivalent clear interaction for narrow screens.
- In chord-building activities, keep the keyboard's range stable when the target changes. Use a compact two-octave C3–B4 C-starting diagram on chord cards, and an internally scrollable two-octave C4–B5 range for the playable chord builder. Provide labeled octave-step controls alongside scrolling, and preserve the scroll position as notes are selected. Identify keys by exact pitch and include octave labels; the first root-position chord exercise starts its root in octave 4 and scores exact pitches.
- Treat audio as a core part of music UI: inspecting or selecting a note or chord should make it possible to hear that target, and playing a piano key should play its pitch. Start playback from the user's gesture, keep replay available, and show a clear, accessible fallback if browser/device audio is unavailable or blocked.
- Never communicate musical meaning or correctness using color alone. Pair color with text, shape, or accessible state.
- Support browser zoom, portrait and landscape layouts, reduced motion, and visible focus. Do not rely on hover or gestures alone.
- Reveal theory labels progressively. Connect key name, key signature, scale notes, chord spelling, sound, and harmonic function to the same domain target.
- Give immediate, specific feedback with the missing or extra musical step and a clear retry action.
- Add a self-check after a lesson that uses retrieval questions to cover its full stated scope, including each chord or skill, relationships/functions, and relevant notation. Include progress, feedback with an explanation, a result summary, and a retry path.
- Keep theory calculations out of React presentation components. Use shared domain helpers and pass serializable values to UI.
- When the interface offers multiple languages, localize prompts, controls, feedback, and accessible names consistently. Keep canonical domain values language-neutral; format note names for the chosen language (including German B/H naming) in the presentation layer.
