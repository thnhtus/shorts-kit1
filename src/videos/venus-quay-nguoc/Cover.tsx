import React from "react";
import {AbsoluteFill} from "remotion";
import {Backdrop} from "../../shared/frame/Backdrop";
import {PANEL_LEFT, PANEL_MAX_W} from "../../shared/frame/SafeZones";
import {SafeCheck} from "../../shared/frame/SafeCheck";
import {Stars} from "../../shared/nature/Stars";
import {DEFAULT_PALETTE, FONT, H} from "../../shared/theme";
import {CX, CY, Planet} from "./scenes";

/**
 * The cover is its own composition, not a frame of the cut (§10). One big
 * number inside COVER_BAND (the 1:1.29 grid crop), short negation, no spoiler,
 * no logo. Check it at 200 px wide (sk-handoff).
 */
const p = DEFAULT_PALETTE;
const NUM_BAND = {top: 263, bottom: 1920 - 263}; // keep the grid crop in a named constant

export const Cover: React.FC<{safe: boolean}> = ({safe}) => (
  <SafeCheck safe={safe} cover>
    <AbsoluteFill>
      <Backdrop palette={p} />
      <Stars horizon={H} count={120} seed={7} />
      <Planet palette={p} spin={-1.1} cx={CX + 60} cy={CY + 120} r={250} />
      <div
        style={{
          position: "absolute",
          left: PANEL_LEFT,
          width: PANEL_MAX_W,
          top: NUM_BAND.top + 150,
          textAlign: "center",
          fontFamily: FONT.sans,
          color: p.text,
        }}
      >
        <div style={{fontSize: 44, fontWeight: 800, letterSpacing: 4, color: p.accentSoft}}>MỘT NGÀY SAO KIM</div>
        <div style={{fontSize: 340, fontWeight: 900, lineHeight: 1, color: p.warn}}>243</div>
        <div style={{fontSize: 88, fontWeight: 900}}>Dài hơn một năm</div>
      </div>
    </AbsoluteFill>
  </SafeCheck>
);
