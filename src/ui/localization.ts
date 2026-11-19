import type { Chord, MusicalKey, RomanNumeral, SpelledPitchClass } from "../domain/music/types";
import type { DiatonicTriad } from "../domain/music/major-harmony";

export type Language = "en" | "de";

export const TEXT = {
  en: {
    appName: "piano practice",
    home: (name: string) => `${name} home`,
    tagline: "A little theory. A lot of playing.",
    language: "Language",
    theme: "Color theme",
    classicTheme: "Classic",
    synthTheme: "Synth",
    listConjunction: " and ",
    relatedKeys: "Related keys",
    keyAccidentals: "Accidentals in this key signature",
    pianoKeyboard: "Two-octave piano keyboard, C4 to B5",
    octave: (number: number) => `octave ${number}`,
    targetChord: "part of the target chord",
    selectNote: "select note",
    playNote: "play note",
    selectedCount: (count: number) => `${count} distinct pitch${count === 1 ? "" : "es"} selected · note and octave count`,
    buildKeyboardLegend: "Choose the three highlighted notes at their shown octaves. Scroll horizontally through C4–B5.",
    buildKeyboardLegendHidden: "Choose the chord notes by their note names and octaves. Scroll horizontally through C4–B5.",
    auditionKeyboardLegend: "Tap a piano key to hear the note. Scroll horizontally through C4–B5.",
    lesson: "Lesson 01",
    lessonCategory: "Keys & harmony",
    lessonTitle: "The chords inside a key",
    lessonIntro: "See how one scale gives you seven chords—and hear how they each feel.",
    progress: (count: number) => `${count} of 7 chords practiced`,
    progressOf: "of 7",
    chordsPracticed: "chords practiced",
    lessonSections: "Lesson sections",
    theoryTab: "Theory",
    chordsTab: "Chords",
    practiceTab: "Practice",
    reviewTab: "Review",
    chordsInKey: (key: string) => `Chords in ${key}`,
    chooseKey: "Choose a major key",
    circleEyebrow: "See how keys connect",
    circleTitle: "Circle of fifths",
    circleIntro: "Each step clockwise adds a sharp; each step counter-clockwise adds a flat. The inner ring shows relative minors. Enharmonic spellings share a position.",
    circleInstruction: "Choose any major key to update the lesson.",
    circleChooseKey: (key: string, count: string) => `Choose ${key}, with ${count}`,
    circleSelectedKey: "Selected major key",
    circleMajorLegend: "Major keys on the outer ring",
    circleMinorLegend: "Relative minor keys on the inner ring",
    circleCountLegend: "Number and type of signature accidentals",
    circleSelectionDescription: (major: string, minor: string, count: string) => `${major} and ${minor} share a key signature: ${count}.`,
    keySignature: "Your key signature",
    majorScale: "The major scale",
    scaleHint: "Every other scale note builds a triad.",
    naturalNotes: "Natural notes only",
    relativeMinor: "Relative minor",
    sameTonicParallel: "Same-tonic parallel",
    sameSignature: "same signature",
    sameTonicDifferentMode: "same tonic, different mode",
    chordSectionEyebrow: "One scale, seven triads",
    chordTapHint: "Each mini keyboard shows the same two octaves, C3–B4. The root and other chord tones are marked in root position.",
    scaleDegree: "Scale degree",
    listen: "Listen",
    listenToChord: (degree: string, symbol: string) => `Play ${degree}, ${symbol}`,
    degreeMemory: (key: string, degree: string, summary: string) => `In ${key}, ${degree} is ${summary}.`,
    buildOnPiano: (degree: string) => `Build ${degree} on the piano`,
    yourTurn: "Your turn",
    practiceModeLabel: "Practice mode",
    practiceChords: "Chords",
    practiceScales: "Scales",
    practiceInputLabel: "How you play",
    inputOnScreen: "On-screen piano",
    inputLiveMicrophone: "Live microphone",
    microphoneChordPrompt: "Play the chord on your piano. Recognized notes will appear above; check the chord when ready.",
    chooseScaleToPractice: "Choose a scale to practice",
    majorScaleOption: "Major",
    relativeMinorOption: "Relative minor",
    playScaleTitle: (key: string) => `Play the ${key} scale`,
    scalePracticeIntro: "Play each note in order, from the tonic up to the next octave. You’ll get feedback after every note.",
    scaleKeyboardLegend: "Play the next note in the scale. Scroll horizontally through C4–B5.",
    scaleStepPrompt: (step: number) => `Start on the tonic and play upward. Note ${step} of 8.`,
    scaleCorrectFeedback: (note: string, nextNote: string) => `Correct: ${note}. Next, play ${nextNote}.`,
    scaleIncorrectFeedback: (played: string, expected: string) => `Not quite: you played ${played}. Try ${expected} again.`,
    scaleCompleteFeedback: (key: string) => `Scale complete! You played all eight notes of ${key}.`,
    scaleComplete: "Scale complete",
    repeatScale: "Practice this scale again",
    practiceChooseChord: "Choose a chord to practice",
    showPianoHints: "Show note hints on piano",
    practiceChordOption: (degree: string, symbol: string, notes: string) => `${degree}, ${symbol}: ${notes}`,
    makeChord: "Make the chord on the keys",
    buildPracticeTitle: (degree: string, key: string) => `Build ${degree} in ${key}`,
    tapThreeKeys: (degree: string, octave: number) => `Build the ${degree} chord in root position, starting in octave ${octave}. Choose each note at its shown octave.`,
    audioFallback: "Sound could not start. Check your browser or device sound settings, then tap a note or Listen to try again.",
    chordComplete: "Chord complete",
    checkChord: "Check chord",
    practiceAgain: "Practice again",
    clearRetry: "Clear & retry",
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
    knowledgeCheckIntro: "Get a fresh mix of recall and piano challenges across chords, scales, functions, and key relationships.",
    startKnowledgeCheck: "Start a fresh review",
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
    reviewBuildChordQuestion: (degree: string, key: string) => `Build ${degree} in ${key} in root position, starting in octave 4. Choose the exact notes and octaves.`,
    reviewPlayScaleQuestion: (key: string) => `Play the ${key} scale upward from its tonic to the next octave.`,
    keyRelationshipPairQuestion: (first: string, second: string) => `Are ${first} and ${second} relative keys or parallel keys?`,
    familyQuestion: (family: string) => `Which chords belong to the ${family} family? Select all that apply.`,
    signatureCountQuestion: (key: string) => `How many sharps or flats are in the key signature for ${key}?`,
    signatureNotesQuestion: (key: string) => `Which notes are changed by the key signature for ${key}?`,
    relativeMinorQuestion: (key: string) => `Which minor key shares the key signature of ${key}?`,
    scaleDegreeNoteQuestion: (degree: number, key: string, scaleMode: "major" | "natural-minor") => scaleMode === "natural-minor"
      ? `Which note is scale degree ${degree} in the natural minor scale of ${key}?`
      : `Which note is scale degree ${degree} in ${key}?`,
    keyRelationshipQuestion: "Which description means the same tonic in a different mode?",
    relativeDefinition: "Same signature, different tonic",
    parallelDefinition: "Same tonic, different mode",
    quizChordExplanation: (degree: string, notes: string) => `${degree} is built from ${notes}.`,
    quizBuildChordExplanation: (degree: string, key: string, notes: string) => `${degree} in ${key} is ${notes} in root position, starting in octave 4.`,
    quizScalePlayExplanation: (key: string, scaleMode: "major" | "natural-minor") => `You played all eight notes of the ${scaleMode === "major" ? "major" : "natural minor"} scale of ${key}.`,
    quizFamilyExplanation: (family: string, degrees: string) => `The ${family} family includes ${degrees}.`,
    quizSignatureCountExplanation: (count: string) => `The key signature contains ${count}.`,
    quizSignatureNotesExplanation: (notes: string) => `The signature changes ${notes}.`,
    quizNoSignatureNotes: "No notes are changed by this key signature.",
    quizRelativeMinorExplanation: (key: string) => `${key} is the relative minor; the two keys share a key signature.`,
    quizScaleDegreeExplanation: (degree: number, note: string, key: string, scaleMode: "major" | "natural-minor") => scaleMode === "natural-minor"
      ? `${note} is scale degree ${degree} in the natural minor scale of ${key}.`
      : `${note} is scale degree ${degree} in ${key}.`,
    quizRelationshipExplanation: "A parallel key has the same tonic and a different mode.",
    quizRelationshipPairExplanation: (first: string, second: string, relationship: "relative" | "parallel") => relationship === "relative"
      ? `${first} and ${second} are relative keys: they share a key signature but have different tonics.`
      : `${first} and ${second} are parallel keys: they share a tonic but have different modes.`,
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
    theme: "Farbschema",
    classicTheme: "Klassisch",
    synthTheme: "Synth",
    listConjunction: " und ",
    relatedKeys: "Verwandte Tonarten",
    keyAccidentals: "Vorzeichen dieser Tonart",
    pianoKeyboard: "Klaviertastatur über zwei Oktaven, C4 bis B5",
    octave: (number: number) => `Oktave ${number}`,
    targetChord: "Teil des Zielakkords",
    selectNote: "Ton auswählen",
    playNote: "Ton spielen",
    selectedCount: (count: number) => `${count} verschiedene Tonhöhen ausgewählt · Ton und Oktave zählen`,
    buildKeyboardLegend: "Wähle die drei markierten Töne in den angezeigten Oktaven. Scrolle horizontal durch C4–B5.",
    buildKeyboardLegendHidden: "Wähle die Akkordtöne anhand ihrer Notennamen und Oktaven. Scrolle horizontal durch C4–B5.",
    auditionKeyboardLegend: "Tippe auf eine Taste, um den Ton zu hören. Scrolle horizontal durch C4–B5.",
    lesson: "Lektion 01",
    lessonCategory: "Tonarten & Harmonik",
    lessonTitle: "Die Akkorde einer Tonart",
    lessonIntro: "Entdecke, wie aus einer Tonleiter sieben Akkorde entstehen und wie sie klingen.",
    progress: (count: number) => `${count} von 7 Akkorden geübt`,
    progressOf: "von 7",
    chordsPracticed: "Akkorde geübt",
    lessonSections: "Lektionsbereiche",
    theoryTab: "Theorie",
    chordsTab: "Akkorde",
    practiceTab: "Üben",
    reviewTab: "Wiederholen",
    chordsInKey: (key: string) => `Akkorde in ${key}`,
    chooseKey: "Dur-Tonart auswählen",
    circleEyebrow: "Tonarten in Beziehung setzen",
    circleTitle: "Quintenzirkel",
    circleIntro: "Im Uhrzeigersinn kommt pro Schritt ein Kreuz hinzu, gegen den Uhrzeigersinn ein b. Innen stehen die parallelen Molltonarten. Enharmonische Schreibweisen teilen sich eine Position.",
    circleInstruction: "Wähle eine Dur-Tonart, um die Lektion anzupassen.",
    circleChooseKey: (key: string, count: string) => `Tonart ${key} mit ${count} auswählen`,
    circleSelectedKey: "Ausgewählte Dur-Tonart",
    circleMajorLegend: "Dur-Tonarten im äußeren Ring",
    circleMinorLegend: "Paralleltonarten in Moll im inneren Ring",
    circleCountLegend: "Anzahl und Art der Vorzeichen",
    circleSelectionDescription: (major: string, minor: string, count: string) => `${major} und ${minor} haben dieselben Vorzeichen: ${count}.`,
    keySignature: "Die Vorzeichen der Tonart",
    majorScale: "Die Dur-Tonleiter",
    scaleHint: "Aus jedem zweiten Ton der Tonleiter entsteht ein Dreiklang.",
    naturalNotes: "Keine Vorzeichen",
    relativeMinor: "Paralleltonart",
    sameTonicParallel: "Gleichnamige Molltonart",
    sameSignature: "gleiche Vorzeichen",
    sameTonicDifferentMode: "gleicher Grundton, anderes Tongeschlecht",
    chordSectionEyebrow: "Eine Tonleiter, sieben Dreiklänge",
    chordTapHint: "Jede kleine Tastatur zeigt dieselben zwei Oktaven, C3–B4. Grundton und übrige Akkordtöne sind in Grundstellung markiert.",
    scaleDegree: "Tonleiterstufe",
    listen: "Anhören",
    listenToChord: (degree: string, symbol: string) => `${degree}, ${symbol} spielen`,
    degreeMemory: (key: string, degree: string, summary: string) => `In ${key} wirkt ${degree} wie ${summary}.`,
    buildOnPiano: (degree: string) => `Bilde ${degree} auf dem Klavier`,
    yourTurn: "Du bist dran",
    practiceModeLabel: "Übungsart",
    practiceChords: "Akkorde",
    practiceScales: "Tonleitern",
    practiceInputLabel: "Eingabe",
    inputOnScreen: "Bildschirmtastatur",
    inputLiveMicrophone: "Live-Mikrofon",
    microphoneChordPrompt: "Spiele den Akkord auf deinem Klavier. Erkannte Töne erscheinen oben; prüfe den Akkord, wenn du fertig bist.",
    chooseScaleToPractice: "Tonleiter zum Üben auswählen",
    majorScaleOption: "Dur",
    relativeMinorOption: "Paralleltonart (Moll)",
    playScaleTitle: (key: string) => `Spiele die ${key}-Tonleiter`,
    scalePracticeIntro: "Spiele die Töne der Reihe nach vom Grundton bis zur nächsten Oktave. Nach jedem Ton erhältst du direkt Rückmeldung.",
    scaleKeyboardLegend: "Spiele den nächsten Ton der Tonleiter. Scrolle horizontal durch C4–B5.",
    scaleStepPrompt: (step: number) => `Beginne beim Grundton und spiele aufwärts. Ton ${step} von 8.`,
    scaleCorrectFeedback: (note: string, nextNote: string) => `Richtig: ${note}. Als Nächstes kommt ${nextNote}.`,
    scaleIncorrectFeedback: (played: string, expected: string) => `Noch nicht: Du hast ${played} gespielt. Versuche es erneut mit ${expected}.`,
    scaleCompleteFeedback: (key: string) => `Tonleiter geschafft! Du hast alle acht Töne von ${key} gespielt.`,
    scaleComplete: "Tonleiter geschafft",
    repeatScale: "Tonleiter erneut üben",
    practiceChooseChord: "Akkord zum Üben auswählen",
    showPianoHints: "Zieltöne am Klavier markieren",
    practiceChordOption: (degree: string, symbol: string, notes: string) => `${degree}, ${symbol}: ${notes}`,
    makeChord: "Bilde den Akkord auf den Tasten",
    buildPracticeTitle: (degree: string, key: string) => `Bilde ${degree} in ${key}`,
    tapThreeKeys: (degree: string, octave: number) => `Bilde den ${degree}-Akkord in Grundstellung ab Oktave ${octave}. Wähle jeden Ton in der angezeigten Oktave.`,
    audioFallback: "Der Ton konnte nicht abgespielt werden. Prüfe die Toneinstellungen deines Browsers oder Geräts und tippe dann erneut auf eine Taste oder auf „Anhören“.",
    chordComplete: "Akkord richtig",
    checkChord: "Akkord prüfen",
    practiceAgain: "Noch einmal üben",
    clearRetry: "Zurücksetzen & erneut versuchen",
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
    knowledgeCheckIntro: "Eine neue Mischung aus Abruf- und Klavieraufgaben zu Akkorden, Tonleitern, Funktionen und Tonartbeziehungen.",
    startKnowledgeCheck: "Neue Wiederholung starten",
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
    reviewBuildChordQuestion: (degree: string, key: string) => `Bilde ${degree} in ${key} in Grundstellung ab Oktave 4. Wähle die richtigen Töne in den passenden Oktaven.`,
    reviewPlayScaleQuestion: (key: string) => `Spiele die ${key}-Tonleiter aufwärts vom Grundton bis zur nächsten Oktave.`,
    keyRelationshipPairQuestion: (first: string, second: string) => `Sind ${first} und ${second} relative oder gleichnamige Tonarten?`,
    familyQuestion: (family: string) => `Welche Akkorde gehören zur ${family}? Wähle alle passenden aus.`,
    signatureCountQuestion: (key: string) => `Wie viele Kreuze oder b-Vorzeichen hat die Tonart ${key}?`,
    signatureNotesQuestion: (key: string) => `Welche Töne verändert die Tonart ${key}?`,
    relativeMinorQuestion: (key: string) => `Welche Molltonart hat dieselben Vorzeichen wie ${key}?`,
    scaleDegreeNoteQuestion: (degree: number, key: string, scaleMode: "major" | "natural-minor") => scaleMode === "natural-minor"
      ? `Welcher Ton ist der ${degree}. Ton in der natürlichen Molltonleiter von ${key}?`
      : `Welcher Ton ist der ${degree}. Tonleitergrad in ${key}?`,
    keyRelationshipQuestion: "Welche Beschreibung bedeutet gleicher Grundton, aber anderes Tongeschlecht?",
    relativeDefinition: "Gleiche Vorzeichen, anderer Grundton",
    parallelDefinition: "Gleicher Grundton, anderes Tongeschlecht",
    quizChordExplanation: (degree: string, notes: string) => `${degree} besteht aus ${notes}.`,
    quizBuildChordExplanation: (degree: string, key: string, notes: string) => `${degree} in ${key} besteht in Grundstellung ab Oktave 4 aus ${notes}.`,
    quizScalePlayExplanation: (key: string, scaleMode: "major" | "natural-minor") => `Du hast alle acht Töne der ${scaleMode === "major" ? "Dur" : "natürlichen Moll"}-Tonleiter von ${key} gespielt.`,
    quizFamilyExplanation: (family: string, degrees: string) => `Zur ${family} gehören ${degrees}.`,
    quizSignatureCountExplanation: (count: string) => `Die Tonart hat ${count}.`,
    quizSignatureNotesExplanation: (notes: string) => `Diese Töne werden verändert: ${notes}.`,
    quizNoSignatureNotes: "Diese Tonart hat keine Vorzeichen.",
    quizRelativeMinorExplanation: (key: string) => `${key} ist die Paralleltonart in Moll; beide Tonarten haben dieselben Vorzeichen.`,
    quizScaleDegreeExplanation: (degree: number, note: string, key: string, scaleMode: "major" | "natural-minor") => scaleMode === "natural-minor"
      ? `${note} ist der ${degree}. Ton in der natürlichen Molltonleiter von ${key}.`
      : `${note} ist der ${degree}. Tonleitergrad in ${key}.`,
    quizRelationshipExplanation: "Eine gleichnamige Tonart hat denselben Grundton und ein anderes Tongeschlecht.",
    quizRelationshipPairExplanation: (first: string, second: string, relationship: "relative" | "parallel") => relationship === "relative"
      ? `${first} und ${second} sind Paralleltonarten mit denselben Vorzeichen, aber unterschiedlichen Grundtönen.`
      : `${first} und ${second} sind gleichnamige Tonarten mit demselben Grundton, aber unterschiedlichem Tongeschlecht.`,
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
    if (count > 0) return `${quantity} ${accidental}${quantity === 1 ? "" : "e"}`;
    return `${quantity} ${accidental}-Vorzeichen`;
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
