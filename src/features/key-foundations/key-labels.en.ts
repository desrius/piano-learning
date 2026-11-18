import type { MusicalKey } from "../../domain/music/types";
import { MUSICAL_KEYS } from "../../domain/music/key-signatures";

const ACCIDENTAL_LABEL: Record<number, string> = {
  [-1]: "♭",
  0: "",
  1: "♯",
};

export const KEY_LABELS_EN: Record<string, string> = Object.fromEntries(
  MUSICAL_KEYS.map((key: MusicalKey) => [
    key.id,
    `${key.tonic.letter}${ACCIDENTAL_LABEL[key.tonic.accidental]} ${key.mode}`,
  ]),
);
