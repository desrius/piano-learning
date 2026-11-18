import type {
  KeyRelationship,
  KeySignature,
  MusicalKey,
} from "./types";

export interface MusicTheoryCatalog {
  getKey(id: string): MusicalKey | undefined;
  getKeySignature(id: string): KeySignature | undefined;
  getRelationships(keyId: string): KeyRelationship[];
}
