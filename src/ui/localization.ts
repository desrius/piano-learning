import type { Chord, MusicalKey, RomanNumeral, SpelledPitchClass } from "../domain/music/types";
import type { DiatonicTriad } from "../domain/music/major-harmony";

export type Language = "en" | "de";

export const TEXT = {
  en: {
    appName: "piano practice",
    home: (name: string) => `${name} home`,
    tagline: "A little theory. A lot of playing.",
    language: "Language",
    listConjunction: " and ",
    relatedKeys: "Related keys",
    keyAccidentals: "Accidentals in this key signature",
    selectedChordAndPractice: "Selected chord and practice",
    pianoKeyboard: "One-octave piano keyboard",
    octave: (number: number) => `octave ${number}`,
    targetChord: "part of the target chord",
    selectNote: "select note",
    playNote: "play note",
    selectedCount: (count: number) => `${count} note${count === 1 ? "" : "s"} selected`,
    buildKeyboardLegend: "Tap notes to build the chord",
    auditionKeyboardLegend: "Tap a piano key to hear the note",
    lesson: "Lesson 01",
    lessonCategory: "Keys & harmony",
    lessonTitle: "The chords inside a key",
    lessonIntro: "See how one scale gives you seven chords—and hear how they each feel.",
    progress: (count: number) => `${count} of 7 chords practiced`,
    progressOf: "of 7",
    chordsPracticed: "chords practiced",
    chooseKey: "Choose a major key",
    keySignature: "Your key signature",
    majorScale: "The major scale",
    scaleHint: "Every other scale note builds a triad.",
    naturalNotes: "Natural notes only",
    relativeMinor: "Relative minor",
    sameTonicParallel: "Same-tonic parallel",
    sameSignature: "same signature",
    sameTonicDifferentMode: "same tonic, different mode",
    chordSectionEyebrow: "One scale, seven triads",
    exploreChords: "Explore the chords",
    chordTapHint: "Tap a chord to hear and inspect it. Then build it on the piano.",
    scaleDegree: "Scale degree",
    listen: "Listen",
    listenToChord: (degree: string, symbol: string) => `Play ${degree}, ${symbol}`,
    degreeMemory: (key: string, degree: string, summary: string) => `In ${key}, ${degree} is ${summary}.`,
    buildOnPiano: (degree: string) => `Build ${degree} on the piano`,
    yourTurn: "Your turn",
    makeChord: "Make the chord on the keys",
    buildPracticeTitle: (degree: string, key: string) => `Build ${degree} in ${key}`,
    tapThreeKeys: (degree: string) => `Tap the three piano keys that make the ${degree} chord.`,
    auditionOrBuild: "Tap a piano key to hear it, or choose a chord above to build it.",
    audioFallback: "Sound could not start. Check your browser or device sound settings, then tap a note or Listen to try again.",
    chordComplete: "Chord complete",
    checkChord: "Check chord",
    practiceAgain: "Practice again",
    clearRetry: "Clear & retry",
    startWithTonic: "Start with I, then compare its sound with the other chords.",
    successFeedback: (degree: string, notes: string, explanation: string) => `That's ${degree}: ${notes}. ${explanation}`,
    addNotes: (notes: string) => `Add ${notes}.`,
    allNotesPresent: "All chord notes are present.",
    removeNotes: (notes: string) => `Remove ${notes}.`,
    triadHint: "A triad has three different notes.",
    threeFamiliesEyebrow: "Hear how chords relate",
    threeFamilies: "Three harmonic families",
    familiesIntro: "Some chords can share a role. Their sound is related, but each still has its own character.",
    tonic: "Tonic",
    subdominant: "Subdominant",
    dominant: "Dominant",
    tonicFamily: "tonic",
    subdominantFamily: "subdominant",
    dominantFamily: "dominant",
    tonicParallel: "Tonic parallel",
    subdominantParallel: "Subdominant parallel",
    dominantParallel: "Dominant parallel",
    dominantFunction: "Dominant function",
    familyFootnote: "vii° is a diminished leading-tone chord with dominant function. “Parallel” here describes related chords inside a key; a parallel key has the same tonic in a different mode.",
    knowledgeCheckTitle: "Check what you know",
    knowledgeCheckIntro: "Review all seven chords, their harmonic families, key signatures, and key relationships.",
    startKnowledgeCheck: "Start knowledge check",
    closeKnowledgeCheck: "Close check",
    questionProgress: (current: number, total: number) => `Question ${current} of ${total}`,
    selectedOptionsCount: (count: number) => `${count} selected`,
    selectExpected: (count: number) => `Select ${count}`,
    checkAnswer: "Check answer",
    nextQuestion: "Next question",
    seeResults: "See results",
    tryAgain: "Try again",
    backToLesson: "Back to lesson",
    listenTarget: "Listen to this chord",
    selectAllThatApply: "Choose all that belong to this family.",
    correctAnswer: "Correct.",
    incorrectAnswer: "Not quite.",
    quizScore: (score: number, total: number) => `You got ${score} of ${total} questions right.`,
    quizPerfect: "Excellent. You can move on to the next lesson.",
    quizReview: "Review the lesson, then try the check again.",
    chordNotesQuestion: (degree: string, key: string) => `Which notes and chord quality belong to ${degree} in ${key}?`,
    familyQuestion: (family: string) => `Which chords belong to the ${family} family? Select all that apply.`,
    signatureCountQuestion: (key: string) => `How many sharps or flats are in the key signature for ${key}?`,
    signatureNotesQuestion: (key: string) => `Which notes are changed by the key signature for ${key}?`,
    relativeMinorQuestion: (key: string) => `Which minor key shares the key signature of ${key}?`,
    scaleDegreeNoteQuestion: (degree: number, key: string) => `Which note is scale degree ${degree} in ${key}?`,
    keyRelationshipQuestion: "Which description means the same tonic in a different mode?",
    relativeDefinition: "Same signature, different tonic",
    parallelDefinition: "Same tonic, different mode",
    quizChordExplanation: (degree: string, notes: string) => `${degree} is built from ${notes}.`,
    quizFamilyExplanation: (family: string, degrees: string) => `The ${family} family includes ${degrees}.`,
    quizSignatureCountExplanation: (count: string) => `The key signature contains ${count}.`,
    quizSignatureNotesExplanation: (notes: string) => `The signature changes ${notes}.`,
    quizNoSignatureNotes: "No notes are changed by this key signature.",
    quizRelativeMinorExplanation: (key: string) => `${key} is the relative minor; the two keys share a key signature.`,
    quizScaleDegreeExplanation: (degree: number, note: string, key: string) => `${note} is scale degree ${degree} in ${key}.`,
    quizRelationshipExplanation: "A parallel key has the same tonic and a different mode.",
    resetLesson: "Reset lesson",
    footerPrompt: "Keep going at your own pace.",
    major: "major",
    minor: "minor",
    diminished: "diminished",
    augmented: "augmented",
    sharp: "sharp",
    flat: "flat",
    degreeSummary: {
      I: "home",
      ii: "gentle movement",
      iii: "a softer dominant color",
      IV: "opens the harmony",
      V: "pulls toward home",
      vi: "a softer tonic color",
      "vii°": "leading-tone tension",
    } satisfies Record<RomanNumeral, string>,
    chordExplanations: {
      I: "The home chord. It feels settled and is a common place to begin or end.",
      ii: "A related subdominant chord that shares two notes with IV.",
      iii: "A related dominant chord that shares two notes with V.",
      IV: "The subdominant chord moves away from home and opens the harmony.",
      V: "The dominant creates a pull back toward the home chord.",
      vi: "A related tonic chord that shares two notes with I.",
      "vii°": "The diminished leading-tone chord contains the scale’s leading note and can resolve to I.",
    } satisfies Record<RomanNumeral, string>,
  },
  de: {
    appName: "Klavier üben",
    home: (name: string) => `Startseite ${name}`,
    tagline: "Ein bisschen Theorie. Viel Musik.",
    language: "Sprache",
    listConjunction: " und ",
    relatedKeys: "Verwandte Tonarten",
    keyAccidentals: "Vorzeichen dieser Tonart",
    selectedChordAndPractice: "Ausgewählter Akkord und Übung",
    pianoKeyboard: "Klaviertastatur über eine Oktave",
    octave: (number: number) => `Oktave ${number}`,
    targetChord: "Teil des Zielakkords",
    selectNote: "Ton auswählen",
    playNote: "Ton spielen",
    selectedCount: (count: number) => `${count} ${count === 1 ? "Ton" : "Töne"} ausgewählt`,
    buildKeyboardLegend: "Tippe auf die Töne, um den Akkord zu bilden",
    auditionKeyboardLegend: "Tippe auf eine Taste, um den Ton zu hören",
    lesson: "Lektion 01",
    lessonCategory: "Tonarten & Harmonik",
    lessonTitle: "Die Akkorde einer Tonart",
    lessonIntro: "Entdecke, wie aus einer Tonleiter sieben Akkorde entstehen und wie sie klingen.",
    progress: (count: number) => `${count} von 7 Akkorden geübt`,
    progressOf: "von 7",
    chordsPracticed: "Akkorde geübt",
    chooseKey: "Dur-Tonart auswählen",
    keySignature: "Die Vorzeichen der Tonart",
    majorScale: "Die Dur-Tonleiter",
    scaleHint: "Aus jedem zweiten Ton der Tonleiter entsteht ein Dreiklang.",
    naturalNotes: "Keine Vorzeichen",
    relativeMinor: "Paralleltonart",
    sameTonicParallel: "Gleichnamige Molltonart",
    sameSignature: "gleiche Vorzeichen",
    sameTonicDifferentMode: "gleicher Grundton, anderes Tongeschlecht",
    chordSectionEyebrow: "Eine Tonleiter, sieben Dreiklänge",
    exploreChords: "Akkorde entdecken",
    chordTapHint: "Tippe auf einen Akkord, um ihn zu hören und anzusehen. Bilde ihn danach auf dem Klavier.",
    scaleDegree: "Tonleiterstufe",
    listen: "Anhören",
    listenToChord: (degree: string, symbol: string) => `${degree}, ${symbol} spielen`,
    degreeMemory: (key: string, degree: string, summary: string) => `In ${key} wirkt ${degree} wie ${summary}.`,
    buildOnPiano: (degree: string) => `Bilde ${degree} auf dem Klavier`,
    yourTurn: "Du bist dran",
    makeChord: "Bilde den Akkord auf den Tasten",
    buildPracticeTitle: (degree: string, key: string) => `Bilde ${degree} in ${key}`,
    tapThreeKeys: (degree: string) => `Tippe auf die drei Klaviertasten für den ${degree}-Akkord.`,
    auditionOrBuild: "Tippe auf eine Taste, um sie zu hören, oder wähle oben einen Akkord zum Nachspielen.",
    audioFallback: "Der Ton konnte nicht abgespielt werden. Prüfe die Toneinstellungen deines Browsers oder Geräts und tippe dann erneut auf eine Taste oder auf „Anhören“.",
    chordComplete: "Akkord richtig",
    checkChord: "Akkord prüfen",
    practiceAgain: "Noch einmal üben",
    clearRetry: "Zurücksetzen & erneut versuchen",
    startWithTonic: "Beginne mit I und vergleiche den Klang mit den anderen Akkorden.",
    successFeedback: (degree: string, notes: string, explanation: string) => `Richtig, ${degree}: ${notes}. ${explanation}`,
    addNotes: (notes: string) => `Ergänze ${notes}.`,
    allNotesPresent: "Alle Akkordtöne sind dabei.",
    removeNotes: (notes: string) => `Entferne ${notes}.`,
    triadHint: "Ein Dreiklang besteht aus drei verschiedenen Tönen.",
    threeFamiliesEyebrow: "Akkorde im Klang vergleichen",
    threeFamilies: "Drei harmonische Funktionen",
    familiesIntro: "Manche Akkorde haben eine ähnliche Funktion. Sie klingen verwandt, haben aber ihren eigenen Charakter.",
    tonic: "Tonika",
    subdominant: "Subdominante",
    dominant: "Dominante",
    tonicFamily: "Tonikafamilie",
    subdominantFamily: "Subdominantfamilie",
    dominantFamily: "Dominantfamilie",
    tonicParallel: "Tonikaparallele",
    subdominantParallel: "Subdominantparallele",
    dominantParallel: "Dominantparallele",
    dominantFunction: "Dominantfunktion",
    familyFootnote: "vii° ist ein verminderter Leittonakkord mit Dominantfunktion. „Parallel“ bezeichnet hier verwandte Akkorde innerhalb einer Tonart. Eine Paralleltonart hat dieselben Vorzeichen, eine gleichnamige Tonart denselben Grundton.",
    knowledgeCheckTitle: "Wissen testen",
    knowledgeCheckIntro: "Wiederhole alle sieben Akkorde, ihre harmonischen Funktionen, Tonartvorzeichen und Tonartbeziehungen.",
    startKnowledgeCheck: "Wissen testen",
    closeKnowledgeCheck: "Test schließen",
    questionProgress: (current: number, total: number) => `Frage ${current} von ${total}`,
    selectedOptionsCount: (count: number) => `${count} ausgewählt`,
    selectExpected: (count: number) => `${count} auswählen`,
    checkAnswer: "Antwort prüfen",
    nextQuestion: "Nächste Frage",
    seeResults: "Ergebnis anzeigen",
    tryAgain: "Noch einmal versuchen",
    backToLesson: "Zurück zur Lektion",
    listenTarget: "Akkord anhören",
    selectAllThatApply: "Wähle alle Akkorde aus, die dazugehören.",
    correctAnswer: "Richtig.",
    incorrectAnswer: "Noch nicht richtig.",
    quizScore: (score: number, total: number) => `Du hast ${score} von ${total} Fragen richtig beantwortet.`,
    quizPerfect: "Sehr gut. Du kannst mit der nächsten Lektion weitermachen.",
    quizReview: "Wiederhole die Lektion und versuche es danach noch einmal.",
    chordNotesQuestion: (degree: string, key: string) => `Welche Töne und welche Akkordqualität gehören zu ${degree} in ${key}?`,
    familyQuestion: (family: string) => `Welche Akkorde gehören zur ${family}? Wähle alle passenden aus.`,
    signatureCountQuestion: (key: string) => `Wie viele Kreuze oder b-Vorzeichen hat die Tonart ${key}?`,
    signatureNotesQuestion: (key: string) => `Welche Töne verändert die Tonart ${key}?`,
    relativeMinorQuestion: (key: string) => `Welche Molltonart hat dieselben Vorzeichen wie ${key}?`,
    scaleDegreeNoteQuestion: (degree: number, key: string) => `Welcher Ton ist der ${degree}. Tonleitergrad in ${key}?`,
    keyRelationshipQuestion: "Welche Beschreibung bedeutet gleicher Grundton, aber anderes Tongeschlecht?",
    relativeDefinition: "Gleiche Vorzeichen, anderer Grundton",
    parallelDefinition: "Gleicher Grundton, anderes Tongeschlecht",
    quizChordExplanation: (degree: string, notes: string) => `${degree} besteht aus ${notes}.`,
    quizFamilyExplanation: (family: string, degrees: string) => `Zur ${family} gehören ${degrees}.`,
    quizSignatureCountExplanation: (count: string) => `Die Tonart hat ${count}.`,
    quizSignatureNotesExplanation: (notes: string) => `Diese Töne werden verändert: ${notes}.`,
    quizNoSignatureNotes: "Diese Tonart hat keine Vorzeichen.",
    quizRelativeMinorExplanation: (key: string) => `${key} ist die Paralleltonart in Moll; beide Tonarten haben dieselben Vorzeichen.`,
    quizScaleDegreeExplanation: (degree: number, note: string, key: string) => `${note} ist der ${degree}. Tonleitergrad in ${key}.`,
    quizRelationshipExplanation: "Eine gleichnamige Tonart hat denselben Grundton und ein anderes Tongeschlecht.",
    resetLesson: "Lektion zurücksetzen",
    footerPrompt: "Übe in deinem eigenen Tempo weiter.",
    major: "Dur",
    minor: "Moll",
    diminished: "vermindert",
    augmented: "übermäßig",
    sharp: "Kreuz",
    flat: "b",
    degreeSummary: {
      I: "Ruhe und Stabilität",
      ii: "sanfte Bewegung",
      iii: "eine weichere Dominantfarbe",
      IV: "öffnet die Harmonie",
      V: "führt zurück nach Hause",
      vi: "eine weichere Tonikafarbe",
      "vii°": "Leittonspannung",
    } satisfies Record<RomanNumeral, string>,
    chordExplanations: {
      I: "Der Grundakkord der Tonart. Er klingt stabil und ist ein häufiger Anfangs- oder Schlusspunkt.",
      ii: "Ein verwandter Subdominantakkord. Er hat zwei Töne mit IV gemeinsam.",
      iii: "Ein verwandter Dominantakkord. Er hat zwei Töne mit V gemeinsam.",
      IV: "Die Subdominante führt von der Tonika weg und öffnet die Harmonie.",
      V: "Die Dominante erzeugt einen Sog zurück zur Tonika.",
      vi: "Ein verwandter Tonikaakkord. Er hat zwei Töne mit I gemeinsam.",
      "vii°": "Der verminderte Leittonakkord enthält den Leitton und kann sich nach I auflösen.",
    } satisfies Record<RomanNumeral, string>,
  },
} as const;

export function formatNote(note: SpelledPitchClass, language: Language): string {
  if (language === "en") {
    return `${note.letter}${note.accidental > 0 ? "♯".repeat(note.accidental) : "♭".repeat(-note.accidental)}`;
  }

  if (note.letter === "B") {
    if (note.accidental === 0) return "H";
    if (note.accidental === -1) return "B";
    if (note.accidental === 1) return "His";
    if (note.accidental === -2) return "Heses";
    return "Hisis";
  }

  if (note.accidental === 0) return note.letter;
  if (note.accidental > 0) return `${note.letter}${"is".repeat(note.accidental)}`;

  // German uses Es and As (not Ees/Aes) for these single-flat note names.
  const flatName = note.letter === "E" || note.letter === "A"
    ? `${note.letter}s`
    : `${note.letter}es`;
  return `${flatName}${"es".repeat(-note.accidental - 1)}`;
}

export function formatKeyName(key: MusicalKey, language: Language): string {
  const tonic = formatNote(key.tonic, language);
  if (language === "de") return `${tonic}-${key.mode === "major" ? TEXT.de.major : TEXT.de.minor}`;
  return `${tonic} ${key.mode}`;
}

export function formatSignatureCount(count: number, language: Language): string {
  if (language === "de") {
    if (count === 0) return "keine Vorzeichen";
    const quantity = Math.abs(count);
    const accidental = count > 0 ? TEXT.de.sharp : TEXT.de.flat;
    return count > 0
      ? `${quantity} ${accidental}${quantity === 1 ? "" : "e"}`
      : `${quantity} ${accidental}-Vorzeichen`;
  }
  if (count === 0) return "no sharps or flats";
  const quantity = Math.abs(count);
  const name = count > 0 ? TEXT.en.sharp : TEXT.en.flat;
  return `${quantity} ${name}${quantity === 1 ? "" : "s"}`;
}

export function formatChordSymbol(chord: Chord, language: Language): string {
  const root = formatNote(chord.root, language);
  if (chord.quality === "major") return root;
  if (chord.quality === "minor") return `${root}m`;
  if (chord.quality === "diminished") return `${root}°`;
  return `${root}+`;
}

export function formatQuality(quality: Chord["quality"], language: Language): string {
  const labels = TEXT[language];
  if (quality === "major") return labels.major;
  if (quality === "minor") return labels.minor;
  if (quality === "diminished") return labels.diminished;
  return labels.augmented;
}

export function formatFunctionName(chord: DiatonicTriad, language: Language): string {
  const labels = TEXT[language];
  if (chord.degree === "I") return labels.tonic;
  if (chord.degree === "vi") return labels.tonicParallel;
  if (chord.degree === "IV") return labels.subdominant;
  if (chord.degree === "ii") return labels.subdominantParallel;
  if (chord.degree === "V") return labels.dominant;
  if (chord.degree === "iii") return labels.dominantParallel;
  return labels.dominantFunction;
}

export function formatKeyboardPitch(pitchClass: number, language: Language): string {
  const enharmonicNames: Record<number, SpelledPitchClass[]> = {
    1: [{ letter: "C", accidental: 1 }, { letter: "D", accidental: -1 }],
    3: [{ letter: "D", accidental: 1 }, { letter: "E", accidental: -1 }],
    6: [{ letter: "F", accidental: 1 }, { letter: "G", accidental: -1 }],
    8: [{ letter: "G", accidental: 1 }, { letter: "A", accidental: -1 }],
    10: [{ letter: "A", accidental: 1 }, { letter: "B", accidental: -1 }],
  };
  const alternatives = enharmonicNames[pitchClass];
  if (alternatives) return alternatives.map((note) => formatNote(note, language)).join(" / ");
  const naturals: Record<number, SpelledPitchClass> = {
    0: { letter: "C", accidental: 0 },
    2: { letter: "D", accidental: 0 },
    4: { letter: "E", accidental: 0 },
    5: { letter: "F", accidental: 0 },
    7: { letter: "G", accidental: 0 },
    9: { letter: "A", accidental: 0 },
    11: { letter: "B", accidental: 0 },
  };
  return formatNote(naturals[pitchClass], language);
}
