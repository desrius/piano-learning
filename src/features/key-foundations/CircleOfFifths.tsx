import { getSignatureForKey, MUSICAL_KEYS } from "../../domain/music/key-signatures";
import type { MusicalKey } from "../../domain/music/types";
import { formatKeyName, formatNote, formatSignatureCount, TEXT, type Language } from "../../ui/localization";

interface CircleOfFifthsProps {
  readonly keyContext: MusicalKey;
  readonly language: Language;
  readonly onSelectKey: (keyId: string) => void;
}

const MAJOR_KEYS = MUSICAL_KEYS.filter((key) => key.mode === "major");

function circlePosition(key: MusicalKey): number {
  const count = getSignatureForKey(key)?.accidentalCount ?? 0;
  return ((count % 12) + 12) % 12;
}

function polarPoint(position: number, radius: number) {
  const angle = ((position * 30 - 90) * Math.PI) / 180;
  return {
    x: 180 + Math.cos(angle) * radius,
    y: 180 + Math.sin(angle) * radius,
    tangentX: -Math.sin(angle),
    tangentY: Math.cos(angle),
  };
}

function relativeMinorFor(key: MusicalKey) {
  return MUSICAL_KEYS.find(
    (candidate) => candidate.mode === "minor" && candidate.signatureId === key.signatureId,
  );
}

function signatureMark(count: number) {
  if (count === 0) return "0";
  return `${Math.abs(count)}${count > 0 ? "♯" : "♭"}`;
}

function compactMinorName(key: MusicalKey, language: Language) {
  const tonic = formatNote(key.tonic, language);
  return language === "de" ? `${tonic}-Moll` : `${tonic}m`;
}

export function CircleOfFifths({ keyContext, language, onSelectKey }: CircleOfFifthsProps) {
  const text = TEXT[language];
  const groups = Array.from({ length: 12 }, (_, position) =>
    MAJOR_KEYS
      .filter((key) => circlePosition(key) === position)
      .sort((first, second) =>
        (getSignatureForKey(second)?.accidentalCount ?? 0) -
        (getSignatureForKey(first)?.accidentalCount ?? 0),
      ),
  );
  const selectedPosition = circlePosition(keyContext);
  const signature = getSignatureForKey(keyContext);
  const selectedMinor = relativeMinorFor(keyContext);

  return (
    <section className="circle-section panel" aria-labelledby="circle-title">
      <div className="circle-heading">
        <div>
          <p className="eyebrow">{text.circleEyebrow}</p>
          <h2 id="circle-title">{text.circleTitle}</h2>
          <p>{text.circleIntro}</p>
        </div>
        <p className="circle-instruction">{text.circleInstruction}</p>
      </div>

      <div className="circle-layout">
        <div className="circle-visual">
          <svg className="circle-guides" viewBox="0 0 360 360" aria-hidden="true">
            <circle className="circle-guide-outer" cx="180" cy="180" r="145" />
            <circle className="circle-guide-inner" cx="180" cy="180" r="91" />
            <circle className="circle-guide-center" cx="180" cy="180" r="57" />
            {Array.from({ length: 12 }, (_, position) => {
              const outer = polarPoint(position, 145);
              const inner = polarPoint(position, 91);
              return <line key={position} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} />;
            })}
          </svg>

          {groups.map((keys, position) => {
            const point = polarPoint(position, 145);
            const innerPoint = polarPoint(position, 91);
            const isSelectedPosition = selectedPosition === position;
            return (
              <div key={keys.map((key) => key.id).join("-")}>
                {keys.map((majorKey, keyIndex) => {
                  const keySignature = getSignatureForKey(majorKey);
                  if (!keySignature) return null;
                  const offset = keys.length > 1 ? (keyIndex - (keys.length - 1) / 2) * 29 : 0;
                  const x = point.x + point.tangentX * offset;
                  const y = point.y + point.tangentY * offset;
                  const selected = keyContext.id === majorKey.id;
                  const label = formatNote(majorKey.tonic, language);
                  const fullName = formatKeyName(majorKey, language);
                  const accessibleName = text.circleChooseKey(
                    fullName,
                    formatSignatureCount(keySignature.accidentalCount, language),
                  );

                  return (
                    <button
                      className={`circle-key ${keys.length > 1 ? "circle-key--enharmonic" : ""} ${selected ? "is-selected" : ""}`}
                      key={majorKey.id}
                      type="button"
                      aria-label={accessibleName}
                      aria-pressed={selected}
                      style={{ left: `${(x / 360) * 100}%`, top: `${(y / 360) * 100}%` }}
                      onClick={() => onSelectKey(majorKey.id)}
                    >
                      <strong>{label}</strong>
                      <small>{signatureMark(keySignature.accidentalCount)}</small>
                    </button>
                  );
                })}
                <span
                  className={`circle-minor ${isSelectedPosition ? "is-selected" : ""}`}
                  style={{ left: `${(innerPoint.x / 360) * 100}%`, top: `${(innerPoint.y / 360) * 100}%` }}
                  aria-hidden="true"
                >
                  {keys
                    .map((majorKey) => relativeMinorFor(majorKey))
                    .filter((minor): minor is MusicalKey => Boolean(minor))
                    .map((minor) => (
                      <span key={minor.id}>{compactMinorName(minor, language)}</span>
                    ))}
                </span>
              </div>
            );
          })}

          <div className="circle-center" aria-live="polite" aria-atomic="true">
            <span>{text.circleSelectedKey}</span>
            <strong>{formatNote(keyContext.tonic, language)}</strong>
            <small>{signature ? formatSignatureCount(signature.accidentalCount, language) : ""}</small>
            <span className="circle-center-divider" />
            <span>{text.relativeMinor}</span>
            <strong className="circle-center-minor">
              {selectedMinor ? formatKeyName(selectedMinor, language) : "—"}
            </strong>
          </div>
        </div>

        <div className="circle-legend">
          <p><span className="circle-legend-major" aria-hidden="true">C</span>{text.circleMajorLegend}</p>
          <p><span className="circle-legend-minor" aria-hidden="true">Am</span>{text.circleMinorLegend}</p>
          <p><span className="circle-legend-count" aria-hidden="true">3♯</span>{text.circleCountLegend}</p>
          <p className="circle-note" aria-live="polite" aria-atomic="true">
            {text.circleSelectionDescription(
              formatKeyName(keyContext, language),
              selectedMinor ? formatKeyName(selectedMinor, language) : "—",
              signature ? formatSignatureCount(signature.accidentalCount, language) : "",
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
