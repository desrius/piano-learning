import { useEffect, useRef, useState } from "react";
import {
  resampleMonoAudio,
  transcribeMonoAudio,
  type TranscribedNote,
} from "../../adapters/input/basic-pitch-transcription";
import type { Language } from "../localization";

interface LiveMicrophoneInputProps {
  active: boolean;
  language: Language;
  mode: "chords" | "scales";
  formatPitch: (midi: number) => string;
  onDetected: (notes: TranscribedNote[]) => void;
}

const MODEL_SAMPLE_RATE = 22_050;
const WINDOW_SECONDS = 2;
const ANALYSIS_INTERVAL_SECONDS = 0.8;
const MIN_WINDOW_RMS = 0.012;

const COPY = {
  en: {
    start: "Start microphone",
    stop: "Stop listening",
    listening: "Listening for notes and chords from C4 to B5. Play a short chord or scale; recognition checks short audio windows and may take a moment. Audio stays in this browser.",
    waiting: "Play a note or chord to begin.",
    current: "Heard",
    unsupported: "Microphone capture is unavailable in this browser. Use HTTPS or localhost and try the on-screen piano.",
    denied: "Microphone access was blocked. Allow microphone access in browser settings, then try again.",
    unavailable: "No microphone was found. Connect a microphone or use the on-screen piano.",
    analysisFailed: "Note recognition could not start. Try again or use the on-screen piano.",
  },
  de: {
    start: "Mikrofon starten",
    stop: "Mithören beenden",
    listening: "Hört Töne und Akkorde von C4 bis H5. Spiele einen kurzen Akkord oder eine Tonleiter; die Erkennung prüft kurze Audiofenster und kann einen Moment dauern. Das Audio bleibt in diesem Browser.",
    waiting: "Spiele einen Ton oder Akkord.",
    current: "Erkannt",
    unsupported: "Mikrofonaufnahme ist in diesem Browser nicht verfügbar. Verwende HTTPS oder localhost oder spiele auf der Bildschirmtastatur.",
    denied: "Der Mikrofonzugriff wurde blockiert. Erlaube ihn in den Browsereinstellungen und versuche es erneut.",
    unavailable: "Kein Mikrofon gefunden. Schließe ein Mikrofon an oder nutze die Bildschirmtastatur.",
    analysisFailed: "Die Tonerkennung konnte nicht gestartet werden. Versuche es erneut oder nutze die Bildschirmtastatur.",
  },
} as const;

export function LiveMicrophoneInput({ active, language, mode, formatPitch, onDetected }: LiveMicrophoneInputProps) {
  const copy = COPY[language];
  const streamRef = useRef<MediaStream | undefined>(undefined);
  const contextRef = useRef<AudioContext | undefined>(undefined);
  const sourceRef = useRef<MediaStreamAudioSourceNode | undefined>(undefined);
  const processorRef = useRef<ScriptProcessorNode | undefined>(undefined);
  const silentOutputRef = useRef<GainNode | undefined>(undefined);
  const activeRef = useRef(false);
  const sessionIdRef = useRef(0);
  const recentEventsRef = useRef<Array<{ midi: number; time: number }>>([]);
  const onDetectedRef = useRef(onDetected);
  onDetectedRef.current = onDetected;
  const [listening, setListening] = useState(false);
  const [detectedMidis, setDetectedMidis] = useState<number[]>([]);
  const [error, setError] = useState("");

  const stop = () => {
    activeRef.current = false;
    sessionIdRef.current += 1;
    processorRef.current?.disconnect();
    sourceRef.current?.disconnect();
    silentOutputRef.current?.disconnect();
    processorRef.current = undefined;
    sourceRef.current = undefined;
    silentOutputRef.current = undefined;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = undefined;
    const context = contextRef.current;
    contextRef.current = undefined;
    if (context && context.state !== "closed") void context.close();
    recentEventsRef.current = [];
    setDetectedMidis([]);
    setListening(false);
  };

  useEffect(() => () => {
    activeRef.current = false;
    sessionIdRef.current += 1;
    processorRef.current?.disconnect();
    sourceRef.current?.disconnect();
    silentOutputRef.current?.disconnect();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    const context = contextRef.current;
    if (context && context.state !== "closed") void context.close();
  }, []);

  useEffect(() => {
    if (!active) stop();
  }, [active]);

  const start = async () => {
    setError("");
    setDetectedMidis([]);
    recentEventsRef.current = [];
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioContext === "undefined") {
      setError(copy.unsupported);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      streamRef.current = stream;
      const context = new AudioContext();
      contextRef.current = context;
      await context.resume();

      const source = context.createMediaStreamSource(stream);
      const processor = context.createScriptProcessor(4096, 1, 1);
      const silentOutput = context.createGain();
      silentOutput.gain.value = 0;
      source.connect(processor);
      processor.connect(silentOutput).connect(context.destination);
      sourceRef.current = source;
      processorRef.current = processor;
      silentOutputRef.current = silentOutput;

      const windowSamples = Math.round(context.sampleRate * WINDOW_SECONDS);
      const ring = new Float32Array(windowSamples);
      let writeIndex = 0;
      let capturedSamples = 0;
      let lastAnalysisAt = 0;
      let analyzing = false;
      activeRef.current = true;
      const sessionId = ++sessionIdRef.current;
      setListening(true);

      processor.onaudioprocess = (event) => {
        if (!activeRef.current || sessionIdRef.current !== sessionId) return;
        const input = event.inputBuffer.getChannelData(0);
        for (const sample of input) {
          ring[writeIndex] = sample;
          writeIndex = (writeIndex + 1) % ring.length;
        }
        capturedSamples += input.length;
        if (
          analyzing ||
          capturedSamples < windowSamples ||
          capturedSamples - lastAnalysisAt < context.sampleRate * ANALYSIS_INTERVAL_SECONDS
        ) return;

        lastAnalysisAt = capturedSamples;
        const window = new Float32Array(windowSamples);
        for (let index = 0; index < windowSamples; index += 1) {
          window[index] = ring[(writeIndex + index) % ring.length];
        }
        const windowStartSeconds = (capturedSamples - windowSamples) / context.sampleRate;
        let energy = 0;
        for (const sample of window) energy += sample * sample;
        if (Math.sqrt(energy / window.length) < MIN_WINDOW_RMS) {
          setDetectedMidis([]);
          return;
        }

        analyzing = true;
        const monoSamples = resampleMonoAudio(window, context.sampleRate, MODEL_SAMPLE_RATE);
        void transcribeMonoAudio(monoSamples).then((notes) => {
          if (!activeRef.current || sessionIdRef.current !== sessionId) return;
          const uniqueMidis = [...new Set(notes.map((note) => note.pitchMidi))].sort((a, b) => a - b);
          setDetectedMidis(uniqueMidis);

          // A chord answer should reflect this window, rather than accumulating
          // weak or stale detections from earlier windows. Scale input still
          // needs event de-duplication because the analysis windows overlap.
          if (mode === "chords") {
            if (notes.length) onDetectedRef.current(notes);
            return;
          }

          const recent = recentEventsRef.current.filter((entry) => entry.time >= windowStartSeconds - 1);
          const newEvents: TranscribedNote[] = [];
          for (const note of notes) {
            const absoluteTime = windowStartSeconds + note.startTimeSeconds;
            if (recent.some((entry) => entry.midi === note.pitchMidi && Math.abs(entry.time - absoluteTime) < 1.25)) continue;
            recent.push({ midi: note.pitchMidi, time: absoluteTime });
            newEvents.push(note);
          }
          recentEventsRef.current = recent;
          if (newEvents.length) onDetectedRef.current(newEvents);
        }).catch(() => {
          if (activeRef.current && sessionIdRef.current === sessionId) {
            setError(copy.analysisFailed);
            stop();
          }
        }).finally(() => {
          analyzing = false;
        });
      };
    } catch (reason) {
      const errorName = (reason as DOMException)?.name;
      if (errorName === "NotAllowedError" || errorName === "SecurityError") setError(copy.denied);
      else if (errorName === "NotFoundError" || errorName === "DevicesNotFoundError") setError(copy.unavailable);
      else setError(copy.analysisFailed);
      stop();
    }
  };

  return (
    <section className="microphone-input" aria-label={copy.listening}>
      <div className="microphone-controls">
        <button type="button" className="check-button" aria-pressed={listening} onClick={listening ? stop : () => void start()}>
          {listening ? copy.stop : copy.start}
        </button>
        {listening && (
          <span className="microphone-status" role="status" aria-live="polite">
            <span className="microphone-live-dot" aria-hidden="true" />
            {detectedMidis.length === 0
              ? copy.waiting
              : `${copy.current}: ${detectedMidis.map((midi) => formatPitch(midi)).join(" · ")}`}
          </span>
        )}
      </div>
      <p className="microphone-hint">{copy.listening}</p>
      {error && <p className="feedback-message feedback-message--hint" role="alert">{error}</p>}
    </section>
  );
}
