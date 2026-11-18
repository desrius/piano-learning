import { useEffect, useMemo, useState } from "react";
import { getKeyById, getSignatureForKey, MUSICAL_KEYS } from "../domain/music/key-signatures";
import {
  evaluateTriadAnswer,
  getDiatonicTriads,
  getMajorScale,
  soundingPitchClass,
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
import { KnowledgeCheck } from "../features/key-foundations/KnowledgeCheck";

const KEY_ORDER = [
  "c-major", "g-major", "d-major", "a-major", "e-major", "b-major", "f-sharp-major", "c-sharp-major",
  "f-major", "b-flat-major", "e-flat-major", "a-flat-major", "d-flat-major", "g-flat-major", "c-flat-major",
];
const MAJOR_KEYS = KEY_ORDER.map((id) => getKeyById(id)!).filter((key) => key.mode === "major");
function initialLanguage(): Language {
  try {
    return window.localStorage.getItem("piano-practice-language") === "de" ? "de" : "en";
  } catch {
    return "en";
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

export function App() {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const text = TEXT[language];
  const [keyId, setKeyId] = useState("c-major");
  const [degree, setDegree] = useState<RomanNumeral>("I");
  const [practiceDegree, setPracticeDegree] = useState<RomanNumeral | null>(null);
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
    setPracticeDegree(null);
    setSelectedPitches([]);
    setCompletedDegrees([]);
    setFeedback(null);
    setKnowledgeCheckOpen(false);
    const tonicChord = getDiatonicTriads(nextKey).find((chord) => chord.degree === "I");
    if (tonicChord) playChord(tonicChord);
  };

  const startPractice = (nextDegree: RomanNumeral) => {
    setDegree(nextDegree);
    setPracticeDegree(nextDegree);
    setSelectedPitches([]);
    setFeedback(null);
  };

  const togglePitch = (pitchClass: number) => {
    setSelectedPitches((current) =>
      current.includes(pitchClass)
        ? current.filter((value) => value !== pitchClass)
        : [...current, pitchClass].sort((a, b) => a - b),
    );
    setFeedback(null);
  };

  const checkChord = () => {
    if (!activePracticeChord) return;
    const result = evaluateTriadAnswer(activePracticeChord, selectedPitches);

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

    const missing = result.missing.map((note) => formatNote(note, language));
    const extra = result.extra.map((pitchClass) => formatKeyboardPitch(pitchClass, language));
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

      <section className="chord-section" aria-labelledby="chord-section-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{text.chordSectionEyebrow}</p>
            <h2 id="chord-section-title">{text.exploreChords}</h2>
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
                setPracticeDegree(null);
                setSelectedPitches([]);
                setFeedback(null);
                playChord(chord);
              }}
            >
              <span className="chord-degree">{chord.degree}</span>
              <span className="chord-symbol">{formatChordSymbol(chord, language)}</span>
              <span className="chord-quality">{formatQuality(chord.quality, language)}</span>
              <span className="chord-notes">{chord.tones.map((note) => formatNote(note, language)).join(" · ")}</span>
              <span className="chord-function">{formatFunctionName(chord, language)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="learning-row" aria-label={text.selectedChordAndPractice}>
        <article className="chord-detail panel" aria-labelledby="selected-chord-title">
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

        <article className={`practice-panel panel ${practiceDegree ? "is-practicing" : ""}`} aria-labelledby="practice-title">
          <div className="practice-header">
            <div className="practice-icon" aria-hidden="true">⌘</div>
            <div>
              <p className="eyebrow">{text.yourTurn}</p>
              <h3 id="practice-title">{activePracticeChord ? text.buildPracticeTitle(activePracticeChord.degree, formatKeyName(key, language)) : text.makeChord}</h3>
            </div>
          </div>
          <p className="practice-prompt">
            {activePracticeChord
              ? text.tapThreeKeys(activePracticeChord.degree)
              : text.auditionOrBuild}
          </p>
          {audioUnavailable && (
            <p className="audio-fallback" role="status" aria-live="polite">
              {text.audioFallback}
            </p>
          )}
          <PianoKeyboard
            selected={selectedPitches}
            targets={activePracticeChord?.tones.map(soundingPitchClass) ?? []}
            targetNotes={activePracticeChord?.tones ?? []}
            startingPitch={activePracticeChord?.root}
            disabled={isCorrect}
            selectable={Boolean(activePracticeChord)}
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
            ) : (
              <span className="practice-nudge">{text.startWithTonic}</span>
            )}
          </div>
        </article>
      </section>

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

      <footer className="lesson-footer">
        <span>{text.lesson.toUpperCase()}</span><span>{text.footerPrompt}</span>
        <button type="button" onClick={() => changeKey("c-major")}>{text.resetLesson}</button>
      </footer>
    </main>
  );
}
