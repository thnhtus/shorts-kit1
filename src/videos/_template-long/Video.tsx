import React from "react";
import {ShortsTemplate} from "../../shared/frame/ShortsTemplate";
import narration from "./narration.json";
import {scenes} from "./scenes";
import {FPS, OUTRO_HOLD, VOICE} from "./timing";

/**
 * A long-form video (§2, mode "long"): the short frame plus the chapter HUD.
 * Each scene that opens a chapter says so in narration.json "chapter"; later
 * scenes stay in it until the next one. `channel` is the name on the HUD.
 */
const n = narration as {style?: string; channel?: string; scenes: {id: string; chapter?: string; lines: unknown[]}[]};

export const Video: React.FC<{safe: boolean}> = ({safe}) => (
  <ShortsTemplate
    voice={VOICE}
    fps={FPS}
    outroHold={OUTRO_HOLD}
    scenes={scenes}
    style={n.style}
    safe={safe}
    chapters={n.channel ? {channel: n.channel, scenes: n.scenes} : undefined}
  />
);
