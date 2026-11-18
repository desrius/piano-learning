import type { MusicTheoryCatalog } from "../../domain/music/ports";
import {
  getKeyById,
  getKeySignatureById,
  KEY_RELATIONSHIPS,
} from "../../domain/music/key-signatures";

export const keyTheoryCatalog: MusicTheoryCatalog = {
  getKey: getKeyById,
  getKeySignature: getKeySignatureById,
  getRelationships: (keyId) =>
    KEY_RELATIONSHIPS.filter(
      (relationship) => relationship.fromKeyId === keyId,
    ),
};
