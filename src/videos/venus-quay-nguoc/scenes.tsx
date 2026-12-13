import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";
import {TypeStage} from "../../shared/caption/TypeStage";
import {CompareBars} from "../../shared/chart/CompareBars";
import {STAGE_TOP, PANEL_LEFT} from "../../shared/frame/SafeZones";
import type {SceneComponent} from "../../shared/frame/ShortsTemplate";
import {ArrowMark} from "../../shared/marks/ArrowMark";
import {CrossOut} from "../../shared/marks/CrossOut";
import {clamp, ease, easeOut, glide, ramp} from "../../shared/motion/anim";
import {Stars} from "../../shared/nature/Stars";
import {svgId} from "../../shared/random";
import {FONT, H, W, type Palette} from "../../shared/theme";

/**
 * Venus has no usable public texture in the kit, so the planet is drawn, not
 * photographed (§5): a lit sphere with drifting cloud bands, and no label
 * pretending it is a picture of the surface.
 */
export const CX = 540;
export const CY = 1160;
const R = 296;

export const Planet: React.FC<{
  palette: Palette;
  /** Rotation angle in radians; negative is retrograde. */
  spin: number;
  r?: number;
  cx?: number;
  cy?: number;
  on?: number;
  /** Draws a marker on the equator so a slow spin reads as slow. */
  marker?: boolean;
}> = ({palette, spin, r = R, cx = CX, cy = CY, on = 1, marker = false}) => {
  const uid = svgId(useIdSafe(), "venus");
  const bands = 11;
  const mx = cx + Math.cos(spin) * r * 0.94;
  const my = cy + Math.sin(spin) * r * 0.94 * 0.34;
  return (
    <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0, opacity: on}}>
      <defs>
        <radialGradient id={`${uid}-lit`} cx="0.3" cy="0.26" r="0.9">
          <stop offset="0" stopColor="#FFF3D2" />
          <stop offset="0.5" stopColor="#E9C489" />
          <stop offset="1" stopColor="#7E4F1C" />
        </radialGradient>
        <radialGradient id={`${uid}-night`} cx="0.8" cy="0.74" r="0.85">
          <stop offset="0.2" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.78" />
        </radialGradient>
        <clipPath id={`${uid}-clip`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        <filter id={`${uid}-soft`} x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <circle cx={cx} cy={cy} r={r + 10} fill="none" stroke={palette.warn} strokeWidth={18} opacity={0.2} filter={`url(#${uid}-soft)`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${uid}-lit)`} />
      <g clipPath={`url(#${uid}-clip)`} filter={`url(#${uid}-soft)`}>
        {Array.from({length: bands}, (_, i) => {
          const y = cy - r + ((i + 0.5) * 2 * r) / bands;
          const half = r * Math.sqrt(Math.max(0.04, 1 - (((y - cy) / r) ** 2)));
          const sway = Math.sin(spin * 1.6 + i * 0.9) * 26;
          return (
            <ellipse
              key={i}
              cx={cx + sway}
              cy={y + Math.cos(spin * 1.6 + i) * 5}
              rx={half * 0.94}
              ry={9 + (i % 3) * 6}
              fill="#FBE7B8"
              opacity={0.26 + (i % 4) * 0.08}
            />
          );
        })}
      </g>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${uid}-night)`} />
      {marker ? (
        <g>
          <circle cx={mx} cy={my} r={13} fill={palette.accent} />
          <circle cx={mx} cy={my} r={26} fill="none" stroke={palette.accent} strokeWidth={4} opacity={0.45} />
        </g>
      ) : null}
    </svg>
  );
};

/** useId that survives renderToStaticMarkup (Studio + stills). */
function useIdSafe(): string {
  const id = React.useId();
  return id.replace(/[^a-zA-Z0-9]/g, "");
}

const Sun: React.FC<{x: number; y: number; r?: number; on?: number}> = ({x, y, r = 86, on = 1}) => {
  const uid = svgId(useIdSafe(), "sun");
  return (
    <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0, opacity: on}}>
      <defs>
        <radialGradient id={`${uid}-halo`}>
          <stop offset="0" stopColor="#FFDD8F" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFDD8F" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-disc`} cx="0.45" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#FFFDF4" />
          <stop offset="0.55" stopColor="#FFE9A8" />
          <stop offset="1" stopColor="#FFB13B" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r * 4.4} fill={`url(#${uid}-halo)`} />
      <circle cx={x} cy={y} r={r} fill={`url(#${uid}-disc)`} />
    </svg>
  );
};

const Space: React.FC<{on?: number}> = ({on = 1}) => <Stars on={on} horizon={H} count={120} seed={7} />;

const Hook: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const rise = glide(frame, [0, Math.min(duration, 90)], [96, 0], easeOut);
  return (
    <AbsoluteFill>
      <Space />
      <Sun x={196} y={1010 + rise} r={92} on={ramp(frame, 0, 24, easeOut)} />
      <Planet palette={palette} spin={-frame * 0.006} />
      <TypeStage text="HƯỚNG TÂY" kicker="SAO KIM" palette={palette} top={STAGE_TOP} accent={["TÂY"]} from={10} stagger={6} />
    </AbsoluteFill>
  );
};

const Picture: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const fly = ramp(frame, 0, Math.min(duration * 0.5, 40), ease);
  const hx = interpolate(fly, [0, 1], [980, 700]);
  const hy = interpolate(fly, [0, 1], [560, 900]);
  return (
    <AbsoluteFill>
      <Space on={0.7} />
      <Planet palette={palette} spin={-frame * 0.005} />
      {/* the popular story: one rock arrives and flips the planet */}
      <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0, opacity: fly > 0.98 ? 0.55 : 1}}>
        <line x1={hx + 70} y1={hy - 52} x2={hx} y2={hy} stroke="#FFD98A" strokeWidth={12} strokeLinecap="round" opacity={0.9} />
        <circle cx={hx} cy={hy} r={22} fill="#B9976A" />
      </svg>
      <CrossOut x={620} y={560} w={330} h={330} color={palette.bad} at={Math.round(duration * 0.5)} width={14} />
      <TypeStage text="KHÔNG VA CHẠM" kicker="GIẢ THUYẾT" palette={palette} top={STAGE_TOP} accent={["KHÔNG"]} from={Math.round(duration * 0.55)} stagger={5} />
    </AbsoluteFill>
  );
};

const NumberScene: SceneComponent = ({palette}) => {
  return (
    <AbsoluteFill>
      <Space on={0.55} />
      <CompareBars
        palette={palette}
        top={STAGE_TOP + 30}
        focus={0}
        stagger={14}
        unit=" ngày"
        bars={[
          {label: "quay một vòng", value: 243},
          {label: "một năm", value: 225},
          {label: "nắng trên chân trời", value: 117},
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: PANEL_LEFT,
          top: 1010,
          fontFamily: FONT.sans,
          fontSize: 34,
          fontWeight: 700,
          color: palette.muted,
          letterSpacing: 1,
        }}
      >
        ngày Trái Đất · đo bằng ra-đa, 1962
      </div>
    </AbsoluteFill>
  );
};

const Gap: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  // the spin slows to a stop and then turns the other way
  const slow = interpolate(frame, [0, duration * 0.62, duration], [0, -2.1, -1.5], clamp);
  return (
    <AbsoluteFill>
      <Space on={0.5} />
      <Planet palette={palette} spin={slow} marker />
      <ArrowMark from={[300, 700]} to={[760, 700]} color={palette.accentSoft} bend={-0.55} at={Math.round(duration * 0.18)} frames={18} />
    </AbsoluteFill>
  );
};

const Payoff: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const cloud = frame * 0.075;
  const puffs = [0, 1, 2, 3];
  return (
    <AbsoluteFill>
      <Space on={0.6} />
      <Planet palette={palette} spin={-frame * 0.004} />
      {/* the cloud deck races the planet: 4 days a lap against 243 */}
      <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
        <ellipse cx={CX} cy={CY} rx={R + 34} ry={(R + 34) * 0.32} fill="none" stroke="#FBE7B8" strokeWidth={3} opacity={0.22} />
        {puffs.map((k) => {
          const a = cloud * 2 + (k * Math.PI) / 2;
          const px = CX + Math.cos(a) * (R + 34);
          const py = CY + Math.sin(a) * (R + 34) * 0.32;
          const front = Math.sin(a) > 0 ? 1 : 0.35;
          return (
            <g key={k} opacity={front}>
              <ellipse cx={px} cy={py} rx={54} ry={24} fill="#FFF3D2" opacity={0.55} />
              <ellipse cx={px - 34} cy={py + 8} rx={38} ry={18} fill="#FFF3D2" opacity={0.35} />
            </g>
          );
        })}
      </svg>
      <TypeStage text="4 NGÀY MỘT VÒNG" kicker="MÂY SAO KIM" palette={palette} top={STAGE_TOP} accent={["4", "NGÀY"]} from={Math.round(duration * 0.35)} stagger={6} />
    </AbsoluteFill>
  );
};

const Share: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, duration], [0.98, 1.03], clamp);
  return (
    <AbsoluteFill>
      <Space on={0.7} />
      <Planet palette={palette} spin={-frame * 0.005} r={R * zoom} />
    </AbsoluteFill>
  );
};

/** Scene id (from narration.json) → component. Every id needs one. */
export const scenes: Record<string, SceneComponent> = {
  hook: Hook,
  picture: Picture,
  number: NumberScene,
  gap: Gap,
  payoff: Payoff,
  share: Share,
};
