import type { PlaybackPort } from "../adapters/ports";
import { webAudioPlayback } from "../adapters/audio/web-audio-playback";

/** Application composition: UI code depends on the playback contract, not Web Audio. */
export const playback: PlaybackPort = webAudioPlayback;
