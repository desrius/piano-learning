# Key foundations: theory and learning scope

This document defines the first theory feature: recognizing key signatures, building major keys, finding tonic/subdominant/dominant harmony, and understanding related keys and chords. It is a reusable content and domain foundation, not a fixed course order.

## Terms and notation

- A **key** has a tonic (the note that feels like the point of rest) and a mode, initially major or minor.
- A **key signature** is the ordered set of sharps or flats written after the clef. It tells the reader which notes are altered throughout the piece unless local accidentals change them.
- A **scale degree** is a note's numbered place in the scale. Use Arabic numbers for scale degrees (`1`, `4`, `5`) and Roman numerals for chords (`I`, `IV`, `V`).
- A **relative key** (German *Paralleltonart*) has a different tonic but the same key signature: C major and A minor, for example.
- A **parallel key** in English has the same tonic and a different mode: C major and C minor. Do not use “parallel key” without clarifying which meaning is intended in a learner-facing prompt.
- A **functional parallel chord** (German *Parallelklang*, often marked `Tp`, `Sp`, `Dp`) is a diatonic third-related chord that can substitute for a primary function in a particular tonal context. It is not a key signature relationship.
- A **pitch class** describes sounding pitch independent of octave. A **spelling** preserves the note letter and accidental (`C#` and `Db` can sound alike but have different written roles).

The interface should use the learner's chosen language. Keep canonical internal labels (`relative`, `parallel`, `functional-parallel`) distinct so translations do not merge these concepts.

In German note naming, **B** means B-flat and **H** means the natural note called B in English. The standard accidental names include **Cis, Dis, Es, Fis, Ges, As, B** for C-sharp, D-sharp, E-flat, F-sharp, G-flat, A-flat, and B-flat. In particular, use **Es** and **As**, not *Ees* or *Aes*. Display German key names accordingly (for example, **B-Dur** for B-flat major and **H-Dur** for B major), while preserving the domain's canonical letter-plus-accidental spelling internally.

## Major key signatures

The order of sharps is **F C G D A E B**. Each new sharp is a perfect fifth above the previous one. The order of flats is the reverse: **B E A D G C F**. Flat keys move by descending fifths. The circle of fifths is a compact map of these relationships, not a replacement for spelling notes correctly.

For sharp major keys, the last sharp is the leading tone, one semitone below the tonic. For flat major keys with two or more flats, the penultimate flat names the tonic. F major (one flat) is the exception learners should remember.

| Major key | Signature | Relative minor |
| --- | --- | --- |
| C-flat | 7 flats | A-flat minor |
| G-flat | 6 flats | E-flat minor |
| D-flat | 5 flats | B-flat minor |
| A-flat | 4 flats | F minor |
| E-flat | 3 flats | C minor |
| B-flat | 2 flats | G minor |
| F | 1 flat | D minor |
| C | none | A minor |
| G | 1 sharp | E minor |
| D | 2 sharps | B minor |
| A | 3 sharps | F-sharp minor |
| E | 4 sharps | C-sharp minor |
| B | 5 sharps | G-sharp minor |
| F-sharp | 6 sharps | D-sharp minor |
| C-sharp | 7 sharps | A-sharp minor |

The common enharmonic pairs in this range include B/C-flat, F-sharp/G-flat, and C-sharp/D-flat major. They can sound the same on an equal-tempered piano while having different spellings and signature counts. Teach the 15 conventional spellings in the key-signature model; show enharmonic equivalence as a separate relationship. Do not claim that a piano key has only one possible note name.

For a key with `n` sharps or flats, the key signature contains the first `n` letters in its order. This count-based pattern supports both recognition and construction exercises. Minor keys use the same signature as their relative major; harmonic-minor raised leading tones and melodic-minor variants are local scale behavior, not extra key signatures.

## Relative and parallel keys

- The relative minor tonic is scale degree 6 of a major key (down a minor third from the major tonic); its relative major is scale degree 3 of a natural-minor scale (up a minor third).
- Relative major/minor keys share a key signature, but their tonal center and harmonic functions differ.
- Parallel major/minor keys share a tonic but usually have different key signatures. C major has no accidentals; C minor has three flats.
- These relationships are complementary learning targets: **same signature / different tonic** versus **same tonic / different signature**.

The app must store and display both relationships separately. An exercise asking “What is the parallel key?” should use a localized definition or show a relationship label rather than rely on an ambiguous word.

## Scale degrees and functional harmony

The major scale pattern is whole, whole, half, whole, whole, whole, half steps (`W W H W W W H`). Build scale spellings by using each letter once in sequence, then apply the key signature. This prevents enharmonic spelling shortcuts from breaking staff notation.

Build diatonic triads by stacking alternate scale notes. In every major key:

| Degree | Chord quality | Common function |
| --- | --- | --- |
| I | major | tonic (T) |
| ii | minor | subdominant-family chord |
| iii | minor | mediant; can act as a dominant parallel in some functional analyses |
| IV | major | subdominant (S) |
| V | major | dominant (D) |
| vi | minor | tonic parallel in common major-key function theory |
| vii° | diminished | leading-tone chord; dominant function |

The core beginner functions are **I (tonic), IV (subdominant), and V (dominant)**. The `I–IV–V–I` progression is useful because learners can hear and play departure, tension, and return with a small chord vocabulary. `V–I` gives a clear dominant-to-tonic resolution. Explain that function is a musical role in context, not merely a chord name or root position.

For a major key, the common German functional-parallel associations are `T ↔ Tp (I ↔ vi)`, `S ↔ Sp (IV ↔ ii)`, and `D ↔ Dp (V ↔ iii)` in introductory major-key contexts. Example in C major: C major / A minor, F major / D minor, and G major / E minor. Teach them as related chords with a shared pair of notes and a different bass/root, then compare their sound in progressions.

Do not apply those major-mode mappings mechanically to minor keys. Natural minor has `i, ii°, III, iv, v, VI, VII`; raising scale degree 7 in harmonic minor creates the major V chord and a leading tone that supports dominant resolution. Minor-key function and parallel-chord labels vary with the minor form and analytical tradition. Add explicit authored relationships for minor lessons instead of deriving them from a single simplistic rule.

## Suggested learning progression

1. **Hear and locate the tonic.** Contrast a stable ending with a short phrase that has not resolved; locate the home note on the keyboard.
2. **Recognize the signature shape and count.** Match a signature to its accidental count, then identify the affected note names using the order of sharps/flats.
3. **Build the key.** Given a tonic or key signature, spell and play the major scale; keep spelling and piano pitch connected.
4. **Relate keys.** Find the relative minor from degree 6; contrast that with the same-tonic parallel major/minor.
5. **Build I, IV, V.** Construct each triad on the keyboard and staff from scale degrees 1, 4, and 5, then hear root movement.
6. **Compare functional parallels.** Add vi, ii, and iii in a major key; label both the function and chord degree so the relation is not learned as a bare mnemonic.
7. **Transpose and transfer.** Move a short I–IV–V–I pattern into nearby and then less familiar keys. Keep the harmonic role fixed while note names change.
8. **Extend to minor.** Contrast natural and harmonic minor, then compare i/iv/V and a simple minor-key cadence.

Teach with a worked example, a partially completed construction, and then independent retrieval. Bring back older keys in later sessions and mix recognition, spelling, listening, and playing after the basic pattern has been introduced. Immediate feedback should show the correct answer and the reasoning step (signature order, scale degree, or voice-leading) rather than only “wrong.”

## Initial activity families

- Identify: choose the major key from a written signature or choose the signature from a key name.
- Count: state how many sharps/flats and name them in order.
- Spell: enter the notes of a major scale or the notes altered by a signature.
- Locate/play: play tonic, scale degrees 1/4/5, or a requested triad on an on-screen piano; MIDI is optional.
- Construct: build I, IV, and V triads from a tonic prompt; later compare I/vi, IV/ii, V/iii.
- Relate: pair relative keys, parallel keys, and enharmonic keys using distinct labels.
- Hear: choose tonic, dominant, or subdominant from short played patterns; start with clear root-position examples.
- Transpose: move a short chord pattern to a new key while preserving functions.

An exercise can use several response modes over time, but each attempt should state one primary objective and score the dimensions that objective needs (for example: note spelling, accidental count, chord quality, function, or timing).

## Sources

- [musictheory.net: Key Signatures](https://www.musictheory.net/lessons/24) — key signatures as ordered accidental collections and examples of their notation.
- [Open Music Theory](https://viva.pressbooks.pub/openmusictheory/) — open text for tonal theory, scales, key signatures, and harmony.
- [Music Theory for the 21st-Century Classroom](https://musictheory.pugetsound.edu/mt21c/) — open textbook reference for scales, key signatures, and diatonic harmony.
- [German Wikipedia: Notation (Musik), Tonnamen](https://de.wikipedia.org/wiki/Notation_(Musik)#Tonnamen) — German note-name and accidental spelling examples, including *fis* and *cis*.
