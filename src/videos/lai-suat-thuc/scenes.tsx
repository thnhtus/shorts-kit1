import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";
import {StrikeReplace} from "../../shared/caption/StrikeReplace";
import {TypeStage} from "../../shared/caption/TypeStage";
import {CompareBars} from "../../shared/chart/CompareBars";
import {PANEL_LEFT, PANEL_MAX_W, STAGE_TOP} from "../../shared/frame/SafeZones";
import type {SceneComponent} from "../../shared/frame/ShortsTemplate";
import {ArrowMark} from "../../shared/marks/ArrowMark";
import {CircleMark} from "../../shared/marks/CircleMark";
import {clamp, ease, easeOut, glide, ramp} from "../../shared/motion/anim";
import {FONT, H, W, type Palette} from "../../shared/theme";

/**
 * Money is drawn, not photographed (§5): a stack of banknotes as SVG, one
 * world of flat colour. No photo of a note, no bank logo.
 */
const MoneyStack: React.FC<{palette: Palette; lift?: number}> = ({palette, lift = 0}) => {
  const frame = useCurrentFrame();
  const notes = 7;
  const cx = 540;
  const noteW = 620;
  const noteH = 156;
  const x = cx - noteW / 2;
  const baseY = 1150 - lift;
  return (
    <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
      <defs>
        <radialGradient id="lai-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={palette.warn} stopOpacity="0.22" />
          <stop offset="1" stopColor={palette.warn} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={baseY - notes * 13} r={470} fill="url(#lai-glow)" />
      {Array.from({length: notes}, (_, i) => {
        const y = baseY - i * 30;
        const rot = (i % 2 === 0 ? -1 : 1) * (0.9 + i * 0.3);
        const ty = interpolate(frame, [i * 3, i * 3 + 12], [70, 0], {...clamp, easing: easeOut});
        const op = ramp(frame, i * 3, 12, easeOut);
        const top = i === notes - 1;
        return (
          <g key={i} transform={`translate(0 ${ty}) rotate(${rot} ${cx} ${y + noteH / 2})`} opacity={op}>
            <rect
              x={x + i * 2}
              y={y}
              width={noteW}
              height={noteH}
              rx={18}
              fill={top ? palette.warn : palette.surface}
              stroke="rgba(255,255,255,0.10)"
              strokeWidth={3}
            />
            {top ? (
              <>
                <rect x={x + 52} y={y + 34} width={noteW - 104} height={noteH - 68} rx={12} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={3} />
                <circle cx={x + noteW - 96} cy={y + noteH / 2} r={34} fill="rgba(255,255,255,0.35)" />
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

const Hook: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const drift = glide(frame, [0, duration], [0, -46], easeOut);
  return (
    <AbsoluteFill>
      <MoneyStack palette={palette} lift={drift} />
    </AbsoluteFill>
  );
};

const Picture: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const show = ramp(frame, 0, 14, easeOut);
  return (
    <AbsoluteFill>
      {/* the board the number sits on: a dark plate, not a screenshot */}
      <div
        style={{
          position: "absolute",
          left: PANEL_LEFT + 12,
          top: STAGE_TOP - 24,
          width: PANEL_MAX_W - 24,
          height: 250,
          borderRadius: 28,
          background: `${palette.surface}B3`,
          border: `3px solid ${palette.accent}55`,
          opacity: show,
        }}
      />
      <TypeStage
        text="5,40%/năm"
        kicker="DANH NGHĨA"
        palette={palette}
        top={STAGE_TOP + 26}
        from={8}
        stagger={4}
        accent={["5,40%/năm"]}
      />
      <CircleMark x={540} y={STAGE_TOP + 130} rx={330} ry={96} color={palette.accent} at={Math.round(duration * 0.3)} frames={22} width={9} seed={5} />
    </AbsoluteFill>
  );
};

const Number: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  // nominal bar, full width; the inflation wedge eats 3.31 of 5.40
  const trackW = PANEL_MAX_W - 220;
  const barX = PANEL_LEFT + 220;
  const barY = STAGE_TOP + 60;
  const barH = 64;
  const eat = interpolate(frame, [Math.round(duration * 0.35), Math.round(duration * 0.35) + 26], [0, (3.31 / 5.4) * trackW], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
        <defs>
          <pattern id="lai-hatch" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="26" height="26" fill="transparent" />
            <rect width="9" height="26" fill={palette.bad} />
          </pattern>
        </defs>
        <rect x={barX} y={barY} width={trackW} height={barH} rx={12} fill={palette.accent} opacity={0.9} />
        <rect x={barX + trackW - eat} y={barY} width={eat} height={barH} rx={12} fill="url(#lai-hatch)" opacity={0.92} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: PANEL_LEFT,
          top: barY + barH + 34,
          width: PANEL_MAX_W,
          fontFamily: FONT.sans,
          fontSize: 34,
          fontWeight: 700,
          color: palette.muted,
          letterSpacing: 1,
        }}
      >
        lãi danh nghĩa · 5,40%
      </div>
      <ArrowMark
        from={[barX + trackW + 60, barY + barH + 60]}
        to={[barX + trackW - eat * 0.5, barY + barH / 2]}
        color={palette.bad}
        at={Math.round(duration * 0.5)}
        frames={16}
        bend={-0.4}
        width={9}
      />
    </AbsoluteFill>
  );
};

const Gap: SceneComponent = ({palette}) => {
  return (
    <AbsoluteFill>
      <CompareBars
        bars={[
          {label: "lãi danh nghĩa", value: 5.4, color: palette.accent},
          {label: "lãi thực", value: 2.09, color: palette.muted},
        ]}
        palette={palette}
        top={STAGE_TOP + 20}
        stagger={16}
        format={(n) => `${n.toFixed(2)}%`}
        unit=""
        focus={1}
        frames={30}
      />
    </AbsoluteFill>
  );
};

const Payoff: SceneComponent = ({duration, palette}) => {
  return (
    <AbsoluteFill>
      <StrikeReplace
        from="5,4%"
        to="≈2%"
        palette={palette}
        kicker="LÃI THỰC"
        at={Math.round(duration * 0.12)}
        size={132}
        top={STAGE_TOP + 20}
      />
    </AbsoluteFill>
  );
};

const Share: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, duration], [1, 1.05], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: "absolute", left: 0, top: 0, transform: `scale(${zoom})`, transformOrigin: "50% 58%"}}>
        <MoneyStack palette={palette} />
      </div>
    </AbsoluteFill>
  );
};

/** Scene id (from narration.json) → component. Every id needs one. */
export const scenes: Record<string, SceneComponent> = {
  hook: Hook,
  picture: Picture,
  number: Number,
  gap: Gap,
  payoff: Payoff,
  share: Share,
};
