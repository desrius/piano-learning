import { useMemo, useState } from "react";
import { getSignatureForKey } from "../../domain/music/key-signatures";
import {
  evaluateChordPitchAnswer,
  getDiatonicTriads,
  type DiatonicTriad,
} from "../../domain/music/major-harmony";
import type { MusicalKey, Pitch } from "../../domain/music/types";
import {
  formatChordSymbol,
  formatKeyName,
  formatKeyboardPitch,
  formatNote,
  formatQuality,
  formatSignatureCount,
  TEXT,
  type Language,
} from "../../ui/localization";
import { createKnowledgeCheck, type KnowledgeCheckQuestion } from "./knowledge-check";
import { PianoKeyboard } from "../../ui/components/PianoKeyboard";

interface KnowledgeCheckProps {
  keyContext: MusicalKey;
  language: Language;
  audioUnavailable: boolean;
  onClose: () => void;
  onPlayChord: (chord: DiatonicTriad) => void;
  onPlayPitch: (pitch: Pitch) => void;
}

function signatureNotes(key: MusicalKey, language: Language): string {
  const signature = getSignatureForKey(key)!;
  if (!signature.accidentals.length) return TEXT[language].naturalNotes;
  return signature.accidentals
    .map(({ letter, alteration }) => formatNote({ letter, accidental: alteration }, language))
    .join(" · ");
}

function pitchId(note: { letter: string; accidental: number }): string {
  return `${note.letter}:${note.accidental}`;
}

function selectedAnswerIsCorrect(question: KnowledgeCheckQuestion, selected: string[]): boolean {
  if (question.kind === "chord-notes") return selected[0] === question.chord.degree;
  if (question.kind === "chord-build") return false;
  if (question.kind === "chord-family") {
    return selected.length === question.answer.length &&
      question.answer.every((degree) => selected.includes(degree));
  }
  if (question.kind === "signature-count") return selected[0] === String(question.answer);
  if (question.kind === "signature-notes") return selected[0] === question.key.id;
  if (question.kind === "relative-minor") return selected[0] === question.answer.id;
  if (question.kind === "scale-degree-note") return selected[0] === pitchId(question.answer);
  if (question.kind === "key-relationship") return selected[0] === question.answer;
  return false;
}

export function KnowledgeCheck({
  keyContext,
  language,
  audioUnavailable,
  onClose,
  onPlayChord,
  onPlayPitch,
}: KnowledgeCheckProps) {
  const text = TEXT[language];
  const [runId, setRunId] = useState(0);
  const questions = useMemo(() => createKnowledgeCheck(keyContext), [keyContext, runId]);
  const chords = useMemo(() => getDiatonicTriads(keyContext), [keyContext]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [answerCorrect, setAnswerCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [selectedPitches, setSelectedPitches] = useState<number[]>([]);
  const [scalePosition, setScalePosition] = useState(0);
  const [lastScalePitch, setLastScalePitch] = useState<number | null>(null);
  const [practiceFeedback, setPracticeFeedback] = useState<{
    kind: "success" | "hint";
    message: string;
  } | null>(null);
  const question = questions[questionIndex];

  const choose = (optionId: string, multiple: boolean) => {
    if (answerCorrect !== null) return;
    setSelected((current) => {
      if (!multiple) return [optionId];
      return current.includes(optionId)
        ? current.filter((value) => value !== optionId)
        : [...current, optionId];
    });
  };

  const playQuestionChord = (chord: DiatonicTriad) => onPlayChord(chord);

  const getExplanation = (current: KnowledgeCheckQuestion): string => {
    if (current.kind === "chord-notes") {
      const notes = current.chord.tones.map((note) => formatNote(note, language)).join(" · ");
      return text.quizChordExplanation(current.degree, notes);
    }
    if (current.kind === "chord-family") {
      const family = current.family === "tonic"
        ? text.tonicFamily
        : current.family === "subdominant"
          ? text.subdominantFamily
          : text.dominantFamily;
      return text.quizFamilyExplanation(family, current.answer.join(" · "));
    }
    if (current.kind === "chord-build") {
      const notes = current.chord.tones.map((note) => formatNote(note, language)).join(" · ");
      return text.quizBuildChordExplanation(current.chord.degree, formatKeyName(current.key, language), notes);
    }
    if (current.kind === "signature-count") {
      return text.quizSignatureCountExplanation(formatSignatureCount(current.answer, language));
    }
    if (current.kind === "signature-notes") {
      if (!getSignatureForKey(current.key)!.accidentals.length) return text.quizNoSignatureNotes;
      return text.quizSignatureNotesExplanation(signatureNotes(current.key, language));
    }
    if (current.kind === "relative-minor") {
      return text.quizRelativeMinorExplanation(formatKeyName(current.answer, language));
    }
    if (current.kind === "scale-degree-note") {
      return text.quizScaleDegreeExplanation(
        current.degree,
        formatNote(current.answer, language),
        formatKeyName(current.key, language),
        current.scaleMode,
      );
    }
    if (current.kind === "scale-play") {
      return text.quizScalePlayExplanation(formatKeyName(current.key, language), current.scaleMode);
    }
    return text.quizRelationshipPairExplanation(
      formatKeyName(current.key, language),
      formatKeyName(current.relatedKey, language),
      current.answer,
    );
  };

  const checkAnswer = () => {
    const correct = selectedAnswerIsCorrect(question, selected);
    setAnswerCorrect(correct);
    if (correct) setScore((current) => current + 1);
  };

  const checkChordBuild = () => {
    if (question.kind !== "chord-build") return;
    const result = evaluateChordPitchAnswer(question.chord, selectedPitches, 4);
    if (result.correct) {
      setAnswerCorrect(true);
      setScore((current) => current + 1);
      onPlayChord(question.chord);
      return;
    }

    const missing = result.missing.map((pitch) => `${formatNote(pitch, language)}${pitch.octave}`);
    const extra = result.extra.map((midi) => `${formatKeyboardPitch(midi % 12, language)}${Math.floor(midi / 12) - 1}`);
    const clues = [
      missing.length ? text.addNotes(missing.join(text.listConjunction)) : text.allNotesPresent,
      extra.length ? text.removeNotes(extra.join(text.listConjunction)) : "",
    ].filter(Boolean).join(" ");
    setPracticeFeedback({ kind: "hint", message: `${clues} ${text.triadHint}` });
  };

  const handlePracticePitch = (midiPitch: number) => {
    if (question.kind === "chord-build") {
      setSelectedPitches((current) => current.includes(midiPitch)
        ? current.filter((pitch) => pitch !== midiPitch)
        : [...current, midiPitch].sort((first, second) => first - second));
      setPracticeFeedback(null);
      return;
    }
    if (question.kind !== "scale-play") return;

    setLastScalePitch(midiPitch);
    const expectedPitch = question.pitches[scalePosition];
    if (!expectedPitch) return;
    if (expectedPitch.midi === midiPitch) {
      const nextPitch = question.pitches[scalePosition + 1];
      setScalePosition((position) => position + 1);
      if (!nextPitch) {
        setAnswerCorrect(true);
        setScore((current) => current + 1);
        setPracticeFeedback(null);
        return;
      }
      setPracticeFeedback({
        kind: "success",
        message: text.scaleCorrectFeedback(
          `${formatNote(expectedPitch, language)}${expectedPitch.octave}`,
          `${formatNote(nextPitch, language)}${nextPitch.octave}`,
        ),
      });
      return;
    }

    const playedPitch = question.pitches.find((pitch) => pitch.midi === midiPitch);
    const playedLabel = playedPitch
      ? `${formatNote(playedPitch, language)}${playedPitch.octave}`
      : `${formatKeyboardPitch(midiPitch % 12, language)}${Math.floor(midiPitch / 12) - 1}`;
    setPracticeFeedback({
      kind: "hint",
      message: text.scaleIncorrectFeedback(
        playedLabel,
        `${formatNote(expectedPitch, language)}${expectedPitch.octave}`,
      ),
    });
  };

  const next = () => {
    if (questionIndex === questions.length - 1) {
      setFinished(true);
      return;
    }
    setQuestionIndex((current) => current + 1);
    setSelected([]);
    setAnswerCorrect(null);
    setSelectedPitches([]);
    setScalePosition(0);
    setLastScalePitch(null);
    setPracticeFeedback(null);
  };

  const restart = () => {
    setRunId((current) => current + 1);
    setQuestionIndex(0);
    setSelected([]);
    setAnswerCorrect(null);
    setSelectedPitches([]);
    setScalePosition(0);
    setLastScalePitch(null);
    setPracticeFeedback(null);
    setScore(0);
    setFinished(false);
  };

  const renderOption = (id: string, label: string, onSelectAudio?: () => void, detail?: string, multiple = false) => (
    <button
      type="button"
      key={id}
      className={`knowledge-option${selected.includes(id) ? " is-selected" : ""}`}
      aria-pressed={selected.includes(id)}
      disabled={answerCorrect !== null}
      onClick={() => {
        onSelectAudio?.();
        choose(id, multiple);
      }}
    >
      <span className="knowledge-option-copy">
        <strong>{label}</strong>
        {detail && <small>{detail}</small>}
      </span>
      <span className="knowledge-option-mark" aria-hidden="true">{selected.includes(id) ? "✓" : multiple ? "+" : ""}</span>
    </button>
  );

  if (finished) {
    return (
      <section className="knowledge-check panel" aria-labelledby="knowledge-check-title">
        <div className="knowledge-check-heading">
          <div>
            <p className="eyebrow">{text.lesson}</p>
            <h2 id="knowledge-check-title">{text.knowledgeCheckTitle}</h2>
            <p className="knowledge-intro">{text.quizScore(score, questions.length)}</p>
          </div>
          <button type="button" className="text-button" onClick={onClose}>{text.closeKnowledgeCheck}</button>
        </div>
        <div className="knowledge-result" role="status" aria-live="polite">
          <span className="knowledge-result-score">{score}<small> / {questions.length}</small></span>
          <p>{score === questions.length ? text.quizPerfect : text.quizReview}</p>
        </div>
        <div className="knowledge-actions">
          <button type="button" className="primary-button" onClick={restart}>{text.tryAgain}</button>
          <button type="button" className="text-button" onClick={onClose}>{text.backToLesson}</button>
        </div>
      </section>
    );
  }

  const questionPrompt = () => {
    if (question.kind === "chord-notes") {
      return text.chordNotesQuestion(question.degree, formatKeyName(question.key, language));
    }
    if (question.kind === "chord-family") {
      const family = question.family === "tonic"
        ? text.tonicFamily
        : question.family === "subdominant"
          ? text.subdominantFamily
          : text.dominantFamily;
      return text.familyQuestion(family);
    }
    if (question.kind === "chord-build") {
      return text.reviewBuildChordQuestion(question.chord.degree, formatKeyName(question.key, language));
    }
    if (question.kind === "signature-count") {
      return text.signatureCountQuestion(formatKeyName(question.key, language));
    }
    if (question.kind === "signature-notes") {
      return text.signatureNotesQuestion(formatKeyName(question.key, language));
    }
    if (question.kind === "relative-minor") {
      return text.relativeMinorQuestion(formatKeyName(question.key, language));
    }
    if (question.kind === "scale-degree-note") {
      return text.scaleDegreeNoteQuestion(
        question.degree,
        formatKeyName(question.key, language),
        question.scaleMode,
      );
    }
    if (question.kind === "scale-play") {
      return text.reviewPlayScaleQuestion(formatKeyName(question.key, language));
    }
    return text.keyRelationshipPairQuestion(
      formatKeyName(question.key, language),
      formatKeyName(question.relatedKey, language),
    );
  };

  const renderQuestionOptions = () => {
    if (question.kind === "chord-notes") {
      return question.options.map((chord) => renderOption(
        chord.degree,
        chord.tones.map((note) => formatNote(note, language)).join(" · "),
        () => playQuestionChord(chord),
        `${formatChordSymbol(chord, language)} · ${formatQuality(chord.quality, language)}`,
      ));
    }
    if (question.kind === "chord-build" || question.kind === "scale-play") return null;
    if (question.kind === "chord-family") {
      return question.choices.map((degree) => {
        const chord = chords.find((candidate) => candidate.degree === degree)!;
        const notes = chord.tones.map((note) => formatNote(note, language)).join(" · ");
        return renderOption(
          degree,
          degree,
          () => playQuestionChord(chord),
          `${formatChordSymbol(chord, language)} · ${notes}`,
          true,
        );
      });
    }
    if (question.kind === "signature-count") {
      return question.options.map((count) => renderOption(
        String(count),
        formatSignatureCount(count, language),
      ));
    }
    if (question.kind === "signature-notes") {
      return question.options.map((candidate) => renderOption(
        candidate.id,
        signatureNotes(candidate, language),
        () => playQuestionChord(getDiatonicTriads(candidate)[0]),
      ));
    }
    if (question.kind === "relative-minor") {
      return question.options.map((candidate) => renderOption(
        candidate.id,
        formatKeyName(candidate, language),
        () => onPlayPitch({ ...candidate.tonic, octave: 4 }),
      ));
    }
    if (question.kind === "scale-degree-note") {
      return question.options.map((note) => renderOption(
        pitchId(note),
        formatNote(note, language),
        () => onPlayPitch({ ...note, octave: 4 }),
      ));
    }
    return question.options.map((relation) => renderOption(
      relation,
      relation === "relative" ? text.relativeDefinition : text.parallelDefinition,
    ));
  };

  const correctCount = question.kind === "chord-family" ? question.answer.length : 1;
  const isPianoQuestion = question.kind === "chord-build" || question.kind === "scale-play";

  return (
    <section className="knowledge-check panel" aria-labelledby="knowledge-check-title">
      <div className="knowledge-check-heading">
        <div>
          <p className="eyebrow">{text.questionProgress(questionIndex + 1, questions.length)}</p>
          <h2 id="knowledge-check-title">{text.knowledgeCheckTitle}</h2>
          <p className="knowledge-intro">{text.knowledgeCheckIntro}</p>
        </div>
        <button type="button" className="text-button" onClick={onClose}>{text.closeKnowledgeCheck}</button>
      </div>

      <div className="knowledge-progress" aria-hidden="true">
        <span style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} />
      </div>

      <div className="knowledge-question" aria-live="polite">
        <p className="field-label">{text.questionProgress(questionIndex + 1, questions.length)}</p>
        <h3>{questionPrompt()}</h3>
        {question.kind === "chord-notes" && (
          <button
            type="button"
            className="listen-button knowledge-listen"
            onClick={() => playQuestionChord(question.chord)}
          ><span aria-hidden="true">▶</span> {text.listenTarget}</button>
        )}
        {question.kind === "chord-family" && <p className="knowledge-select-hint">{text.selectAllThatApply}</p>}
        {question.kind === "scale-play" && (
          <p className="knowledge-select-hint" aria-live="polite">{text.scaleStepPrompt(scalePosition + 1)}</p>
        )}
      </div>

      {isPianoQuestion ? (
        <div className="knowledge-practice-work">
          <PianoKeyboard
            selected={question.kind === "chord-build"
              ? selectedPitches
              : lastScalePitch === null ? [] : [lastScalePitch]}
            targetPitches={[]}
            showPianoHints={false}
            disabled={answerCorrect !== null}
            language={language}
            onToggle={handlePracticePitch}
            onPlayNote={onPlayPitch}
          />
        </div>
      ) : (
        <div className={`knowledge-options${question.kind === "chord-family" ? " is-grid" : ""}`}>
          {renderQuestionOptions()}
        </div>
      )}

      {audioUnavailable && <p className="audio-fallback" role="status" aria-live="polite">{text.audioFallback}</p>}

      {practiceFeedback && answerCorrect === null && (
        <div className={`knowledge-feedback ${practiceFeedback.kind === "success" ? "is-correct" : "is-incorrect"}`} role="status" aria-live="polite">
          <span>{practiceFeedback.message}</span>
        </div>
      )}

      {answerCorrect !== null && (
        <div className={`knowledge-feedback${answerCorrect ? " is-correct" : " is-incorrect"}`} role="status" aria-live="polite">
          <strong>{answerCorrect ? text.correctAnswer : text.incorrectAnswer}</strong>
          <span>{getExplanation(question)}</span>
        </div>
      )}

      <div className="knowledge-actions">
        {answerCorrect === null ? (
          <>
            {question.kind === "chord-family" && <span className="knowledge-select-count">{text.selectedOptionsCount(selected.length)} · {text.selectExpected(correctCount)}</span>}
            {question.kind !== "scale-play" && (
              <button
                type="button"
                className="check-button"
                onClick={question.kind === "chord-build" ? checkChordBuild : checkAnswer}
                disabled={question.kind === "chord-build" ? selectedPitches.length === 0 : !selected.length}
              >{question.kind === "chord-build" ? text.checkChord : text.checkAnswer}</button>
            )}
          </>
        ) : (
          <button type="button" className="primary-button" onClick={next}>
            {questionIndex === questions.length - 1 ? text.seeResults : text.nextQuestion}<span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </section>
  );
}
