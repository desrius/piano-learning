import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { getKeyById, getSignatureForKey, MUSICAL_KEYS } from "../domain/music/key-signatures";
import {
  chordPitchesAtOctave,
  evaluateChordPitchAnswer,
  getDiatonicTriads,
  getMajorScale,
  type DiatonicTriad,
} from "../domain/music/major-harmony";
import type { Pitch, RomanNumeral } from "../domain/music/types";
import {
  formatChordSymbol,
  formatFunctionName,
  formatKeyName,
  formatKeyboardPitch,
  formatNote,
  formatQuality,
  formatSignatureCount,
  TEXT,
  type Language,
} from "../ui/localization";
import { playback } from "./dependencies";
import { PianoKeyboard } from "../ui/components/PianoKeyboard";
import { ChordKeyboardDiagram } from "../ui/components/ChordKeyboardDiagram";
import { KnowledgeCheck } from "../features/key-foundations/KnowledgeCheck";
import { CircleOfFifths } from "../features/key-foundations/CircleOfFifths";

const KEY_ORDER = [
  "c-major", "g-major", "d-major", "a-major", "e-major", "b-major", "f-sharp-major", "c-sharp-major",
  "f-major", "b-flat-major", "e-flat-major", "a-flat-major", "d-flat-major", "g-flat-major", "c-flat-major",
];
const MAJOR_KEYS = KEY_ORDER.map((id) => getKeyById(id)!).filter((key) => key.mode === "major");
const LESSON_VIEWS = ["theory", "chords", "practice", "review"] as const;
type LessonView = (typeof LESSON_VIEWS)[number];
type Theme = "synth" | "classic";

function initialLanguage(): Language {
  try {
    return window.localStorage.getItem("piano-practice-language") === "de" ? "de" : "en";
  } catch {
    return "en";
  }
}

function initialTheme(): Theme {
  try {
    // The old "default" value referred to the classic palette; migrate it to the new default.
    return window.localStorage.getItem("piano-practice-theme") === "classic" ? "classic" : "synth";
  } catch {
    return "synth";
  }
}

function relatedMinor(key: NonNullable<ReturnType<typeof getKeyById>>, mode: "major" | "minor") {
  return MUSICAL_KEYS.find(
    (candidate) =>
      candidate.mode === mode &&
      candidate.tonic.letter === key.tonic.letter &&
      candidate.tonic.accidental === key.tonic.accidental,
  );
}

function chordTargetPitches(chord: DiatonicTriad | undefined): Pitch[] {
  return chord ? chordPitchesAtOctave(chord, 4) : [];
}

export function App() {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const text = TEXT[language];
  const [activeView, setActiveView] = useState<LessonView>("theory");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [keyId, setKeyId] = useState("c-major");
  const [degree, setDegree] = useState<RomanNumeral>("I");
  const [practiceDegree, setPracticeDegree] = useState<RomanNumeral>("I");
  const [showPianoHints, setShowPianoHints] = useState(true);
  const [selectedPitches, setSelectedPitches] = useState<number[]>([]);
  const [completedDegrees, setCompletedDegrees] = useState<RomanNumeral[]>([]);
  const [feedback, setFeedback] = useState<{ kind: "success" | "hint"; message: string } | null>(null);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [knowledgeCheckOpen, setKnowledgeCheckOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${text.lessonTitle} · ${text.appName}`;
    try {
      window.localStorage.setItem("piano-practice-language", language);
    } catch {
      // The language switch remains usable when browser storage is unavailable.
    }
  }, [language, text.appName, text.lessonTitle]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (theme === "synth") root.dataset.theme = "synth";
    else delete root.dataset.theme;
    try {
      window.localStorage.setItem("piano-practice-theme", theme);
    } catch {
      // The theme switch remains usable when browser storage is unavailable.
    }
  }, [theme]);

  const playPitch = (pitch: Pitch) => {
    void playback.playPitch(pitch).then((played) => setAudioUnavailable(!played));
  };

  const playChord = (chord: DiatonicTriad) => {
    void playback.playChord(chord).then((played) => setAudioUnavailable(!played));
  };

  const key = getKeyById(keyId)!;
  const signature = getSignatureForKey(key)!;
  const scale = useMemo(() => getMajorScale(key), [key]);
  const chords = useMemo(() => getDiatonicTriads(key), [key]);
  const selectedChord = chords.find((chord) => chord.degree === degree)!;
  const activePracticeChord = practiceDegree
    ? chords.find((chord) => chord.degree === practiceDegree)
    : undefined;
  const practiceTargetPitches = chordTargetPitches(activePracticeChord);
  const relativeMinor = MUSICAL_KEYS.find(
    (candidate) => candidate.mode === "minor" && candidate.signatureId === key.signatureId,
  );
  const sameTonicMinor = relatedMinor(key, "minor");
  const isCorrect = Boolean(
    activePracticeChord &&
      feedback?.kind === "success" &&
      completedDegrees.includes(activePracticeChord.degree),
  );

  const changeKey = (nextKeyId: string) => {
    const nextKey = getKeyById(nextKeyId);
    if (!nextKey) return;
    setKeyId(nextKeyId);
    setDegree("I");
    setPracticeDegree("I");
    setSelectedPitches([]);
    setCompletedDegrees([]);
    setFeedback(null);
    setKnowledgeCheckOpen(false);
    const tonicChord = getDiatonicTriads(nextKey).find((chord) => chord.degree === "I");
    if (tonicChord) playChord(tonicChord);
  };

  const choosePracticeChord = (nextDegree: RomanNumeral) => {
    const nextChord = chords.find((chord) => chord.degree === nextDegree);
    if (!nextChord) return;
    setPracticeDegree(nextDegree);
    setSelectedPitches([]);
    setFeedback(null);
    playChord(nextChord);
  };

  const startPractice = (nextDegree: RomanNumeral) => {
    setDegree(nextDegree);
    choosePracticeChord(nextDegree);
    setActiveView("practice");
  };

  const togglePitch = (midiPitch: number) => {
    setSelectedPitches((current) =>
      current.includes(midiPitch)
        ? current.filter((value) => value !== midiPitch)
        : [...current, midiPitch].sort((a, b) => a - b),
    );
    setFeedback(null);
  };

  const checkChord = () => {
    if (!activePracticeChord) return;
    const result = evaluateChordPitchAnswer(activePracticeChord, selectedPitches, 4);

    if (result.correct) {
      setCompletedDegrees((current) =>
        current.includes(activePracticeChord.degree)
          ? current
          : [...current, activePracticeChord.degree],
      );
      setFeedback({
        kind: "success",
        message: text.successFeedback(
          activePracticeChord.degree,
          activePracticeChord.tones.map((note) => formatNote(note, language)).join(" · "),
          text.chordExplanations[activePracticeChord.degree],
        ),
      });
      playChord(activePracticeChord);
      return;
    }

    const missing = result.missing.map((pitch) => `${formatNote(pitch, language)}${pitch.octave}`);
    const extra = result.extra.map((midiPitch) =>
      `${formatKeyboardPitch(midiPitch % 12, language)}${Math.floor(midiPitch / 12) - 1}`,
    );
    const clues = [
      missing.length ? text.addNotes(missing.join(text.listConjunction)) : text.allNotesPresent,
      extra.length ? text.removeNotes(extra.join(text.listConjunction)) : "",
    ]
      .filter(Boolean)
      .join(" ");
    setFeedback({ kind: "hint", message: `${clues} ${text.triadHint}` });
  };

  return (
    <main className="app-shell" lang={language}>
      <header className="site-header">
        <a className="brand" href="#lesson" aria-label={text.home(text.appName)}>
          <span className="brand-mark" aria-hidden="true">♪</span>
          <span>{text.appName}</span>
        </a>
        <div className="header-actions">
          <span className="header-note">{text.tagline}</span>
          <label className="visually-hidden" htmlFor="language-select">{text.language}</label>
          <select
            id="language-select"
            className="language-select"
            value={language}
            onChange={(event) => {
              setFeedback(null);
              setLanguage(event.target.value as Language);
            }}
          >
            <option value="en">English</option>
            <option value="de">Deutsch</option>
          </select>
          <label className="visually-hidden" htmlFor="theme-select">{text.theme}</label>
          <select
            id="theme-select"
            className="theme-select"
            value={theme}
            onChange={(event) => setTheme(event.target.value as Theme)}
          >
            <option value="synth">{text.synthTheme}</option>
            <option value="classic">{text.classicTheme}</option>
          </select>
        </div>
      </header>

      <section className="lesson-heading" id="lesson" aria-labelledby="page-title">
        <div>
          <p className="eyebrow">{text.lesson} <span aria-hidden="true">·</span> {text.lessonCategory}</p>
          <h1 id="page-title">{text.lessonTitle}</h1>
          <p className="intro">{text.lessonIntro}</p>
        </div>
        <div className="lesson-progress" aria-label={text.progress(completedDegrees.length)}>
          <span className="progress-ring" aria-hidden="true">{completedDegrees.length}</span>
          <span><strong>{text.progressOf}</strong><br />{text.chordsPracticed}</span>
        </div>
      </section>

      <div
        className="lesson-tabs"
        role="tablist"
        aria-label={text.lessonSections}
        tabIndex={-1}
        onKeyDown={(event) => {
          const currentIndex = LESSON_VIEWS.indexOf(activeView);
          let nextIndex: number;
          if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % LESSON_VIEWS.length;
          else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + LESSON_VIEWS.length) % LESSON_VIEWS.length;
          else if (event.key === "Home") nextIndex = 0;
          else if (event.key === "End") nextIndex = LESSON_VIEWS.length - 1;
          else return;
          event.preventDefault();
          setActiveView(LESSON_VIEWS[nextIndex]);
          tabRefs.current[nextIndex]?.focus();
        }}
      >
        {LESSON_VIEWS.map((view, index) => {
          const label = {
            theory: text.theoryTab,
            chords: text.chordsTab,
            practice: text.practiceTab,
            review: text.reviewTab,
          }[view];
          return (
            <button
              className={`lesson-tab ${activeView === view ? "is-active" : ""}`}
              id={`${view}-tab`}
              type="button"
              role="tab"
              aria-selected={activeView === view}
              aria-controls={`${view}-panel`}
              tabIndex={activeView === view ? 0 : -1}
              key={view}
              ref={(element) => { tabRefs.current[index] = element; }}
              onClick={() => setActiveView(view)}
            >
              <span className="lesson-tab-number" aria-hidden="true">{index + 1}</span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <section
        className="lesson-page"
        id="theory-panel"
        role="tabpanel"
        aria-labelledby="theory-tab"
        tabIndex={0}
        hidden={activeView !== "theory"}
      >
      <section className="key-panel panel" aria-labelledby="key-context-title">
        <div className="key-select-area">
          <label className="field-label" htmlFor="key-select">{text.chooseKey}</label>
          <div className="select-wrap">
            <select id="key-select" value={keyId} onChange={(event) => changeKey(event.target.value)}>
              {MAJOR_KEYS.map((choice) => {
                const count = getSignatureForKey(choice)?.accidentalCount ?? 0;
                return <option key={choice.id} value={choice.id}>{formatKeyName(choice, language)} · {formatSignatureCount(count, language)}</option>;
              })}
            </select>
            <span aria-hidden="true">⌄</span>
          </div>
        </div>
        <div className="key-context-copy">
          <p className="field-label" id="key-context-title">{text.keySignature}</p>
          <div className="signature-display">
            <strong>{formatKeyName(key, language)}</strong>
            <span className="signature-count">{formatSignatureCount(signature.accidentalCount, language)}</span>
          </div>
          <div className="accidental-list" aria-label={text.keyAccidentals}>
            {signature.accidentals.length ? signature.accidentals.map((accidental) => (
              <span className="accidental-chip" key={accidental.letter}>
                {formatNote({ letter: accidental.letter, accidental: accidental.alteration }, language)}
              </span>
            )) : <span className="natural-chip">{text.naturalNotes}</span>}
          </div>
        </div>
        <div className="scale-context">
          <p className="field-label">{text.majorScale}</p>
          <div className="scale-notes" aria-label={`${text.majorScale}: ${scale.map((note) => formatNote(note, language)).join(", ")}`}>
            {scale.map((note, index) => (
              <span className={index === 0 ? "scale-note is-tonic" : "scale-note"} key={`${note.letter}-${note.accidental}-${index}`}>
                <small>{index + 1}</small>{formatNote(note, language)}
              </span>
            ))}
          </div>
          <p className="scale-hint">{text.scaleHint}</p>
        </div>
        <div className="key-relationships" aria-label={text.relatedKeys}>
          <div>
            <span className="relationship-mark">↗</span>
            <p><small>{text.relativeMinor}</small><strong>{relativeMinor ? formatKeyName(relativeMinor, language) : "—"}</strong><em>{text.sameSignature}</em></p>
          </div>
          <div>
            <span className="relationship-mark">≈</span>
            <p><small>{text.sameTonicParallel}</small><strong>{sameTonicMinor ? formatKeyName(sameTonicMinor, language) : "—"}</strong><em>{text.sameTonicDifferentMode}</em></p>
          </div>
        </div>
      </section>

      <CircleOfFifths keyContext={key} language={language} onSelectKey={changeKey} />
      </section>

      <section
        className="lesson-page"
        id="chords-panel"
        role="tabpanel"
        aria-labelledby="chords-tab"
        tabIndex={0}
        hidden={activeView !== "chords"}
      >
      <section className="chord-section" aria-labelledby="chord-section-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{text.chordSectionEyebrow}</p>
            <h2 id="chord-section-title">{text.chordsInKey(formatKeyName(key, language))}</h2>
          </div>
          <p>{text.chordTapHint}</p>
        </div>

        <div className="chord-grid">
          {chords.map((chord) => (
            <button
              className={`chord-card ${degree === chord.degree ? "is-active" : ""} ${completedDegrees.includes(chord.degree) ? "is-complete" : ""}`}
              type="button"
              key={chord.degree}
              aria-pressed={degree === chord.degree}
              onClick={() => {
                setDegree(chord.degree);
                playChord(chord);
              }}
            >
              <span className="chord-card-heading">
                <span className="chord-degree">{chord.degree}</span>
                <span className="chord-symbol">{formatChordSymbol(chord, language)}</span>
              </span>
              <ChordKeyboardDiagram
                tones={chord.tones}
                language={language}
              />
              <span className="chord-quality">{formatQuality(chord.quality, language)}</span>
              <span className="chord-notes">{chord.tones.map((note) => formatNote(note, language)).join(" · ")}</span>
              <span className="chord-function">{formatFunctionName(chord, language)}</span>
            </button>
          ))}
        </div>
      </section>

      <article className="chord-detail chord-detail-standalone panel" aria-labelledby="selected-chord-title">
          <div className="detail-topline">
            <span className="detail-kicker">{text.scaleDegree} {selectedChord.scaleDegree}</span>
            <button
              type="button"
              className="listen-button"
              onClick={() => playChord(selectedChord)}
              aria-label={text.listenToChord(selectedChord.degree, formatChordSymbol(selectedChord, language))}
            ><span aria-hidden="true">▶</span> {text.listen}</button>
          </div>
          <div className="detail-title-row">
            <div className="detail-degree" aria-hidden="true">{selectedChord.degree}</div>
            <div>
              <h3 id="selected-chord-title">{formatChordSymbol(selectedChord, language)} <span>{formatQuality(selectedChord.quality, language)}</span></h3>
              <p>{selectedChord.tones.map((note) => formatNote(note, language)).join(" · ")}</p>
            </div>
          </div>
          <div className="function-tag"><span aria-hidden="true">✦</span> {formatFunctionName(selectedChord, language)}</div>
          <p className="detail-explanation">{text.chordExplanations[selectedChord.degree]}</p>
          <p className="degree-memory">{text.degreeMemory(formatKeyName(key, language), selectedChord.degree, text.degreeSummary[selectedChord.degree])}</p>
          <button type="button" className="primary-button" onClick={() => startPractice(selectedChord.degree)}>
            {text.buildOnPiano(selectedChord.degree)} <span aria-hidden="true">→</span>
          </button>
        </article>
      <section className="function-summary" aria-labelledby="function-title">
        <div>
          <p className="eyebrow">{text.threeFamiliesEyebrow}</p>
          <h2 id="function-title">{text.threeFamilies}</h2>
          <p>{text.familiesIntro}</p>
        </div>
        <div className="family-list">
          <div className="family-item family-tonic"><span>T</span><p><strong>{text.tonic}</strong><small>I <i>↔</i> vi</small></p></div>
          <div className="family-item family-subdominant"><span>S</span><p><strong>{text.subdominant}</strong><small>IV <i>↔</i> ii</small></p></div>
          <div className="family-item family-dominant"><span>D</span><p><strong>{text.dominant}</strong><small>V <i>↔</i> iii <b>·</b> vii°</small></p></div>
        </div>
        <p className="family-footnote">{text.familyFootnote}</p>
      </section>
      </section>

      <section
        className="lesson-page"
        id="practice-panel"
        role="tabpanel"
        aria-labelledby="practice-tab"
        tabIndex={0}
        hidden={activeView !== "practice"}
      >
        <article className="practice-panel panel is-practicing" aria-labelledby="practice-title">
          <div className="practice-header">
            <div className="practice-icon" aria-hidden="true">⌘</div>
            <div>
              <p className="eyebrow">{text.yourTurn}</p>
              <h3 id="practice-title">{activePracticeChord ? text.buildPracticeTitle(activePracticeChord.degree, formatKeyName(key, language)) : text.makeChord}</h3>
            </div>
          </div>
          <fieldset className="practice-chord-picker">
            <legend className="field-label">{text.practiceChooseChord}</legend>
            <div className="practice-chord-options">
              {chords.map((chord) => (
                <button
                  className={`practice-chord-choice ${practiceDegree === chord.degree ? "is-selected" : ""} ${completedDegrees.includes(chord.degree) ? "is-complete" : ""}`}
                  type="button"
                  key={chord.degree}
                  aria-pressed={practiceDegree === chord.degree}
                  aria-label={text.practiceChordOption(
                    chord.degree,
                    formatChordSymbol(chord, language),
                    chord.tones.map((note) => formatNote(note, language)).join(" · "),
                  )}
                  onClick={() => choosePracticeChord(chord.degree)}
                >
                  <strong>{chord.degree}</strong>
                  <small>{formatChordSymbol(chord, language)}</small>
                </button>
              ))}
            </div>
          </fieldset>
          <p className="practice-prompt">
            {activePracticeChord
              ? text.tapThreeKeys(activePracticeChord.degree, 4)
              : text.makeChord}
          </p>
          <div className="practice-hints-control">
            <label className="practice-hints-toggle">
              <input
                type="checkbox"
                checked={showPianoHints}
                onChange={(event) => setShowPianoHints(event.currentTarget.checked)}
              />
              <span>{text.showPianoHints}</span>
            </label>
          </div>
          {audioUnavailable && (
            <p className="audio-fallback" role="status" aria-live="polite">
              {text.audioFallback}
            </p>
          )}
          <PianoKeyboard
            selected={selectedPitches}
            targetPitches={practiceTargetPitches}
            showPianoHints={showPianoHints}
            disabled={isCorrect}
            language={language}
            onToggle={togglePitch}
            onPlayNote={playPitch}
          />
          {feedback && (
            <p className={`feedback-message feedback-message--${feedback.kind}`} role="status" aria-live="polite">
              <span aria-hidden="true">{feedback.kind === "success" ? "✓" : "↻"}</span>{feedback.message}
            </p>
          )}
          <div className="practice-actions">
            {activePracticeChord ? (
              <>
                <button type="button" className="check-button" onClick={checkChord} disabled={isCorrect || selectedPitches.length === 0}>
                  {isCorrect ? text.chordComplete : text.checkChord}
                </button>
                <button type="button" className="text-button" onClick={() => startPractice(activePracticeChord.degree)}>
                  {isCorrect ? text.practiceAgain : text.clearRetry}
                </button>
              </>
            ) : null}
          </div>
        </article>
      </section>

      <section
        className="lesson-page"
        id="review-panel"
        role="tabpanel"
        aria-labelledby="review-tab"
        tabIndex={0}
        hidden={activeView !== "review"}
      >
      {knowledgeCheckOpen ? (
        <KnowledgeCheck
          key={keyId}
          keyContext={key}
          language={language}
          audioUnavailable={audioUnavailable}
          onClose={() => setKnowledgeCheckOpen(false)}
          onPlayChord={playChord}
          onPlayPitch={playPitch}
        />
      ) : (
        <section className="knowledge-check-entry panel" aria-labelledby="knowledge-check-entry-title">
          <div>
            <p className="eyebrow">{text.lesson}</p>
            <h2 id="knowledge-check-entry-title">{text.knowledgeCheckTitle}</h2>
            <p>{text.knowledgeCheckIntro}</p>
          </div>
          <button type="button" className="primary-button" onClick={() => setKnowledgeCheckOpen(true)}>
            {text.startKnowledgeCheck}<span aria-hidden="true">→</span>
          </button>
        </section>
      )}
      </section>

      <footer className="lesson-footer">
        <span>{text.lesson.toUpperCase()}</span><span>{text.footerPrompt}</span>
        <button type="button" onClick={() => { changeKey("c-major"); setActiveView("theory"); }}>{text.resetLesson}</button>
      </footer>
    </main>
  );
}
