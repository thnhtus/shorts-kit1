import React from "react";
import {AbsoluteFill} from "remotion";
import {COVER_BAND, PANEL_LEFT, PANEL_MAX_W} from "../../shared/frame/SafeZones";
import {SafeCheck} from "../../shared/frame/SafeCheck";
import {getStyle, StyleBackdrop} from "../../shared/style";
import {FONT} from "../../shared/theme";
import narration from "./narration.json";

/**
 * The cover is its own composition, not a frame of the cut (§10). Keep text
 * inside COVER_BAND (the 1:1.29 grid crop), one big number, about three words,
 * no spoiler, no logo. Check it at 200 px wide (sk-handoff).
 */
const style = getStyle((narration as {style?: string}).style);
const p = style.palette;

export const Cover: React.FC<{safe: boolean}> = ({safe}) => (
  <SafeCheck safe={safe} cover>
    <AbsoluteFill>
      <StyleBackdrop style={style} />
      <div
        style={{
          position: "absolute",
          left: PANEL_LEFT,
          width: PANEL_MAX_W,
          top: COVER_BAND.top + 260,
          textAlign: "center",
          fontFamily: FONT.sans,
          color: p.text,
        }}
      >
        <div style={{fontSize: 42, fontWeight: 800, letterSpacing: 4, color: p.accentSoft}}>MOTIVATION</div>
        <div style={{fontSize: 300, fontWeight: 900, lineHeight: 1, color: p.warn}}>47%</div>
        <div style={{fontSize: 82, fontWeight: 900}}>NÓI ≠ LÀM</div>
      </div>
    </AbsoluteFill>
  </SafeCheck>
);
