# Learning design and mobile UX

This document turns the key-foundations theory scope into practice patterns and interface constraints. The recommendations are reusable for later music skills.

## Learning principles

Use retrieval practice and spaced review as the default loop: ask learners to recall, spell, hear, or play a concept before revealing the answer, then revisit it after other tasks and in later sessions. Do not rely on repeated exposure or a circle-of-fifths poster alone.

Introduce one relationship at a time with a short worked example. Fade the hint from a completed example to a partially completed one and then an independent task. Give feedback immediately, name the specific error, and offer a retry with a useful cue. Once learners understand the individual task types, interleave signature recognition, key spelling, chord construction, and listening so they must select the right idea, not just repeat one response pattern.

Use multiple representations to help transfer: notation, note names, keyboard positions, sound, and functional labels should refer to the same target. Keep the prompt and the action aligned; a learner asked to build a chord should be able to build it on the keyboard or staff, not merely identify a definition. Keep accuracy, spelling, harmonic role, and timing as separate scoring dimensions so feedback says what to practice next.

These are learning-science informed defaults rather than a claim that one sequence fits every learner. Adjust review intervals and hints from recent attempts, and let the learner replay or reveal an explanation.

## Reusable exercise flow

1. State one short goal (“Build the IV chord in D major”).
2. Show only the context required for the task (key, notation, sound, or keyboard).
3. Let the learner answer using a clear primary control.
4. Give immediate, specific feedback and a retry or next step.
5. Summarize the skill practiced and record an attempt independently from lesson content.

On small screens, keep the prompt, active work area, and primary action in one vertical column. Use a short progress indicator and predictable placement for “Check” and “Next.” A sticky action area may be used, but it must not cover the staff, keyboard, focus target, or browser zoomed content.

## Mobile interaction patterns

### Entering notes on a staff

- Render the staff in SVG or another scalable renderer with a generous touch area and visible ledger lines; do not shrink desktop notation until it is unreadable.
- For note placement, map a tap to a staff line or space. Let the learner choose the note head, then offer a compact accidental/duration control row or bottom sheet. Avoid drag-only note placement and tiny accidental buttons.
- Provide explicit `♮`, `♯`, and `♭` controls when spelling matters. Show the resulting note name and octave as text, and show whether the accidental comes from the key signature or the learner's local choice.
- Allow undo, clear, and keyboard-accessible alternatives. Screen-reader users need a structured note-entry form (letter, accidental, octave, duration) with labels; sound and color cannot be the only state cues.
- A tap-on-staff editor is appropriate for arranging notes, but for beginner theory questions a short structured form or note-choice grid may be quicker and less error-prone. Select the interaction by learning objective.

### Choosing or changing a key

- Do not make a dense circle-of-fifths diagram the only control. On narrow screens, use a labeled key list or grid grouped by natural / sharp / flat keys; optionally offer the circle as a second visualization.
- Show the key name, major/minor mode, accidental count, and signature preview together. Selecting a key should update all related lesson examples through one explicit key context.
- Put key change in a clearly named picker or bottom sheet. Preserve the learner's selected spelling where possible and explain enharmonic alternatives instead of silently respelling.
- Pair a key change with an audible/visual preview when useful, and make “reset to original key” easy to find.

### Playing notes and chords

- Use a realistic horizontal piano strip that shows enough neighboring keys to identify black-key groupings. The chord builder uses a stable C4–B5, two-octave range inside a width-constrained container with horizontal scrolling; keep the scroll position when answer state changes and do not add octave-step buttons. Do not compress 88 keys into a small screen.
- Give white and black keys meaningful accessible names and state. Use large, well-separated hit regions where practical, allow multi-touch for chords, and keep a list/grid alternative for exact note selection.
- Support touch, mouse, and keyboard input without requiring MIDI. MIDI may be added as an optional input adapter with device status and an on-screen fallback.
- Label chords in more than one way when teaching: function (`tonic`), Roman numeral (`I`), chord symbol (`C`), and notes (`C–E–G`). Reveal labels progressively to avoid clutter.
- Make sound part of the same learning loop as labels and keyboard position. Selecting or inspecting a note/chord should provide playback, piano keys should sound when tapped, and a replay control should remain available. Trigger Web Audio from the user's gesture and show an accessible explanation plus a usable visual/text path if playback is unavailable.

Scale practice can share the C4–B5 piano and offer the selected major scale or its relative natural-minor scale. Start each sequence on that scale's own tonic and play the notes in ascending order through the next tonic; check each pitch immediately, keep the current step active after a mistake, and name both the played and expected note. Preserve key-specific spellings on the keyboard without marking all scale keys as answers.

### Mobile accessibility and responsive behavior

- Support narrow screens from 320 CSS pixels, portrait and landscape, browser zoom, and reflow without horizontal page scrolling. Musical work areas may scroll internally when their geometry requires it.
- Meet WCAG 2.2 AA target-size requirements; make primary touch controls comfortable (aim for roughly 44 CSS pixels where the layout allows) and separate neighboring actions. A realistic keyboard may require dense key shapes, so include equivalent accessible note controls.
- Provide visible focus, semantic buttons/forms, labels, sufficient contrast, and reduced-motion behavior. Never communicate correctness, pitch, or function by color alone.
- Localize controls, prompts, feedback, and accessible names together. Keep canonical pitch values unchanged; when displaying German note names, use B for B-flat and H for natural B, including on the keyboard and in chord/key labels.
- Avoid hover-only help and gesture-only shortcuts. Make undo, reset, and playback available as labeled controls.

## First reusable UI components

Treat these as presentation components over domain state, not as theory authorities:

- `KeyContextPicker` — selects a spelled key and mode and previews its signature.
- `KeySignatureView` — displays staff notation plus an accessible text/count equivalent.
- `StaffNoteInput` — note placement or structured note-entry alternative.
- `PianoKeyboard` — responsive visual input/output with octave range and accessibility labels.
- `ChordBuilder` — accepts notes or degree choices and shows function/quality feedback.
- `ExercisePrompt`, `AnswerFeedback`, and `PracticeControls` — reusable activity shell, feedback, tempo/loop/hand controls.

The same domain target should be usable by different presentation components. Avoid putting key-signature rules, chord scoring, or progress logic inside these components.

## First implemented lesson slice

The first lesson is split into four focused views: Theory for the selected key and circle of fifths, Chords for the seven triads and their harmonic families, Practice for building a chord on the piano, and Review for the retrieval check. Switching views keeps the selected key, chord detail, practice target and answer, and check state. The circle shows conventional major-key spellings on the outer ring, relative minors inside, and key-signature counts; selecting a major key updates the same lesson context as the picker. The labeled picker remains available for choosing a specific enharmonic spelling and on narrow screens. The lesson shows key-signature accidentals as both symbols and text, and keeps the key's scale and seven chord cards together. Each chord card includes a compact, labeled C3–B4 keyboard diagram with the chord shown in root position; every card starts at C and uses the same two-octave range. Chord tones use consistent colors by pitch across cards, and note labels remain visible so color is not the only cue. Changing the key previews its tonic chord. Selecting a chord card plays its tones in an ascending two-second sequence, followed by the full chord; the detail panel also keeps an explicit replay control. Piano keys can be auditioned before practice. Practice has its own picker for all seven chords; a learner can switch the active exercise directly, without navigating to Theory or Chords. Chord-building practice uses a C4–B5 two-octave playable keyboard with larger keys and internal horizontal scrolling inside its width-constrained container; its position stays put as notes are selected. Its first target is a root-position voicing whose root starts in octave 4. The range covers the current triads and four-note chord qualities such as Maj7♯5 with roots in octave 4. Selected notes and scoring use exact MIDI pitches, so the same note name in a different octave is a different answer. Playback uses a piano-like struck Web Audio tone, and the lesson reports when browser/device audio cannot start. The practice check names missing and extra notes with their octaves and offers a retry. The review check asks learners to recall each of the seven triads, sort all degrees into T/S/D families, recognize the selected key's accidental count and notes, identify a major-scale degree, and distinguish relative from same-tonic keys. It gives immediate explanations, a score, and a retry. Completion is session-local for now. The interface remains usable with touch, mouse, and keyboard navigation before adding MIDI.

Keep piano target hints optional in Practice. The “Show note hints on piano” control starts enabled; disabling it removes the marked target keys and chord-specific spelling cues, while preserving the answer and score behavior. Continue to show note names and octaves so the keyboard remains usable without the hint layer.

## Evidence and standards

- Roediger and Karpicke, [Test-Enhanced Learning](https://doi.org/10.1111/j.1467-9280.2006.01693.x) — retrieval can improve longer-term retention compared with repeated study.
- Dunlosky et al., [Improving Students' Learning With Effective Learning Techniques](https://doi.org/10.1111/j.1539-6053.2013.01002.x) — review of study techniques including practice testing and distributed practice.
- [W3C WCAG 2.2: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) — at least 24 by 24 CSS pixels or qualifying spacing, with exceptions; larger primary touch controls are a usability recommendation.
- [W3C WCAG 2.2: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) — content should reflow at narrow viewport widths without two-dimensional scrolling except where essential.
