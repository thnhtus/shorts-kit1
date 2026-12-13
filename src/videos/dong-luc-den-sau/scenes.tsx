import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";
import type {SceneComponent} from "../../shared/frame/ShortsTemplate";
import {PANEL_LEFT, PANEL_MAX_W, STAGE_TOP} from "../../shared/frame/SafeZones";
import {clamp, easeOut, ramp} from "../../shared/motion/anim";
import {FONT, H, W, type Palette} from "../../shared/theme";

const STEPS = 5;
const STEP_W = 150;
const STEP_H = 52;
const BASE_X = 170;
const BASE_Y = 1220;

const stepPos = (i: number) => ({x: BASE_X + i * STEP_W, y: BASE_Y - i * STEP_H});

const Steps: React.FC<{
  palette: Palette;
  active: number; // 0-based highest lit step, -1 none
  dotAt: number; // step index where dot sits, can be fractional
  dotVisible?: boolean;
  note?: string;
  opacity?: number;
}> = ({palette, active, dotAt, dotVisible = true, note, opacity = 1}) => {
  const frac = dotAt % 1;
  const i0 = Math.floor(Math.max(0, Math.min(STEPS - 1, dotAt)));
  const i1 = Math.min(STEPS - 1, i0 + 1);
  const p0 = stepPos(i0);
  const p1 = stepPos(i1);
  const dx = p0.x + (p1.x - p0.x) * frac + STEP_W / 2;
  const dy = p0.y + (p1.y - p0.y) * frac - 18;
  return (
    <svg width={W} height={H} style={{position: "absolute", inset: 0, opacity}}>
      {Array.from({length: STEPS}, (_, i) => {
        const p = stepPos(i);
        const lit = i <= active;
        return (
          <g key={i}>
            <rect
              x={p.x}
              y={p.y}
              width={STEP_W - 14}
              height={18}
              rx={9}
              fill={lit ? palette.accent : palette.surface}
              opacity={lit ? 0.95 : 0.45}
            />
            {i < STEPS - 1 ? (
              <rect
                x={p.x + STEP_W - 14}
                y={p.y - STEP_H}
                width={18}
                height={STEP_H + 18}
                rx={9}
                fill={i < active ? palette.accent : palette.surface}
                opacity={i < active ? 0.35 : 0.2}
              />
            ) : null}
          </g>
        );
      })}
      {dotVisible ? <circle cx={dx} cy={dy} r={22} fill={palette.warn} /> : null}
      {note ? (
        <text x={W / 2} y={BASE_Y + 104} textAnchor="middle" fill={palette.muted} fontSize={30} fontFamily={FONT.sans}>
          {note}
        </text>
      ) : null}
    </svg>
  );
};

/**
 * A layout beat. Long scenes are not one composition held for 25 s: each beat
 * cuts to its own arrangement (§7c). Off outside [from, to).
 */
const Beat: React.FC<{frame: number; from: number; to?: number; fade?: number; children: React.ReactNode}> = ({
  frame,
  from,
  to,
  fade = 6,
  children,
}) => {
  const inOp = ramp(frame, from, fade, easeOut);
  const outOp = to === undefined ? 1 : 1 - ramp(frame, to - fade, fade, easeOut);
  const op = Math.max(0, Math.min(inOp, outOp));
  if (op <= 0) return null;
  return <div style={{position: "absolute", inset: 0, opacity: op}}>{children}</div>;
};

const BigText: React.FC<{
  lines: string[];
  top?: number;
  size?: number;
  color?: string;
  accent?: string[];
  frame: number;
  at?: number;
  align?: "left" | "center";
}> = ({lines, top = STAGE_TOP, size = 64, color = "#fff", accent = [], frame, at = 0, align = "left"}) => {
  const op = ramp(frame, at, 12, easeOut);
  const y = interpolate(frame, [at, at + 12], [24, 0], {...clamp, easing: easeOut});
  return (
    <div
      style={{
        position: "absolute",
        left: PANEL_LEFT,
        top,
        width: PANEL_MAX_W,
        fontFamily: FONT.sans,
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.12,
        color,
        opacity: op,
        textAlign: align,
        transform: `translateY(${y}px)`,
      }}
    >
      {lines.map((l, i) => (
        <div key={i}>
          {accent.some((a) => l.includes(a))
            ? l.split(new RegExp(`(${accent.map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g")).map((part, j) =>
                accent.includes(part) ? (
                  <span key={j} style={{color: "#FFC83D"}}>
                    {part}
                  </span>
                ) : (
                  <span key={j}>{part}</span>
                ),
              )
            : l}
        </div>
      ))}
    </div>
  );
};

const Small: React.FC<{text: string; top: number; palette: Palette; frame: number; at?: number; color?: string; size?: number}> = ({
  text,
  top,
  palette,
  frame,
  at = 0,
  color,
  size = 36,
}) => {
  const op = ramp(frame, at, 10, easeOut);
  return (
    <div
      style={{
        position: "absolute",
        left: PANEL_LEFT,
        top,
        width: PANEL_MAX_W,
        fontFamily: FONT.sans,
        fontSize: size,
        fontWeight: 600,
        color: color ?? palette.muted,
        opacity: op,
        lineHeight: 1.3,
      }}
    >
      {text}
    </div>
  );
};

const Chip: React.FC<{text: string; palette: Palette; size?: number; tone?: "accent" | "surface" | "warn"}> = ({
  text,
  palette,
  size = 34,
  tone = "surface",
}) => {
  const border = tone === "accent" ? palette.accent : tone === "warn" ? palette.warn : `${palette.surface}`;
  return (
    <div
      style={{
        border: `3px solid ${border}${tone === "surface" ? "" : "cc"}`,
        borderRadius: 18,
        padding: "20px 18px",
        textAlign: "center",
        fontFamily: FONT.sans,
        fontSize: size,
        fontWeight: 700,
        color: tone === "warn" ? palette.warn : palette.text,
        background: `${palette.surface}cc`,
      }}
    >
      {text}
    </div>
  );
};

const Hook: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const b = (p: number) => Math.round(duration * p);
  const gap = ramp(frame, b(0.62), 16, easeOut);
  return (
    <AbsoluteFill>
      <Steps palette={palette} active={-1} dotAt={0} opacity={0.9} />

      <Beat frame={frame} from={0} to={b(0.52)}>
        <BigText frame={frame} top={STAGE_TOP} size={120} lines={["47%"]} accent={["47%"]} />
        <Small frame={frame} at={6} top={STAGE_TOP + 150} palette={palette} color="#fff" size={56} text="nói là sẽ làm" />
        <Small frame={frame} at={18} top={STAGE_TOP + 230} palette={palette} text="ý định  ≠  hành động" size={32} />
      </Beat>

      <Beat frame={frame} from={b(0.52)}>
        <div
          style={{
            position: "absolute",
            left: PANEL_LEFT,
            top: STAGE_TOP + 80,
            width: PANEL_MAX_W,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div style={{flex: 1}}>
            <Chip text="ý định" palette={palette} size={40} />
          </div>
          <svg width={110} height={80} style={{opacity: gap}}>
            <line x1={0} y1={40} x2={110} y2={40} stroke={palette.muted} strokeWidth={5} strokeDasharray="10 10" />
            <line x1={38} y1={14} x2={72} y2={66} stroke={palette.warn} strokeWidth={7} />
            <line x1={72} y1={14} x2={38} y2={66} stroke={palette.warn} strokeWidth={7} />
          </svg>
          <div style={{flex: 1}}>
            <Chip text="hành động" palette={palette} size={40} />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: PANEL_LEFT,
            top: STAGE_TOP + 250,
            width: PANEL_MAX_W,
            textAlign: "center",
            fontFamily: FONT.sans,
            fontSize: 44,
            fontWeight: 800,
            color: palette.warn,
            opacity: gap,
          }}
        >
          47% dừng lại ở đây
        </div>
        <Small frame={frame} at={b(0.72)} top={STAGE_TOP + 340} palette={palette} text="3 tuần sau vẫn chưa bắt đầu" size={32} />
      </Beat>
    </AbsoluteFill>
  );
};

const Problem: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const b = (p: number) => Math.round(duration * p);
  const drift = Math.sin(frame / 18) * 4;
  return (
    <AbsoluteFill>
      <Steps palette={palette} active={-1} dotAt={0} opacity={0.9} />

      <Beat frame={frame} from={0} to={b(0.48)}>
        <BigText frame={frame} top={STAGE_TOP} size={64} lines={["Ta ngồi chờ", "có hứng mới làm."]} accent={["chờ"]} />
        <svg width={W} height={H} style={{position: "absolute", inset: 0}}>
          <text x={W / 2} y={1000 + drift} textAnchor="middle" fill={palette.muted} fontSize={40} fontFamily={FONT.sans}>
            chờ động lực...
          </text>
        </svg>
        <Small frame={frame} at={12} top={STAGE_TOP + 210} palette={palette} text="Cách xử lý quen thuộc." size={30} />
      </Beat>

      <Beat frame={frame} from={b(0.48)}>
        <BigText frame={frame} top={STAGE_TOP + 40} size={76} lines={["Đi ngược", "chiều."]} accent={["ngược"]} />
        <Small frame={frame} at={10} top={STAGE_TOP + 260} palette={palette} color={palette.accentSoft} size={34} text="động lực  ↛  nhiên liệu" />
        <Small frame={frame} at={Math.round(b(0.2))} top={STAGE_TOP + 330} palette={palette} text="Nó được trả về sau khi đã nhích." size={32} />
        <svg width={W} height={H} style={{position: "absolute", inset: 0}}>
          <path
            d={`M ${stepPos(0).x + 40} ${stepPos(0).y - 120} C ${stepPos(2).x} ${stepPos(0).y - 380}, ${stepPos(4).x} ${stepPos(4).y + 260}, ${stepPos(4).x + 90} ${stepPos(4).y - 40}`}
            fill="none"
            stroke={palette.accent}
            strokeWidth={5}
            strokeDasharray="12 14"
            opacity={0.5}
          />
        </svg>
      </Beat>
    </AbsoluteFill>
  );
};

const Layer1: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const b = (p: number) => Math.round(duration * p);
  const jump = interpolate(frame, [b(0.7), b(0.82)], [0, 1], {...clamp, easing: easeOut});
  return (
    <AbsoluteFill>
      <Beat frame={frame} from={0} to={b(0.3)}>
        <BigText frame={frame} top={STAGE_TOP - 10} size={56} lines={["Mảnh 1. Chỗ đặt", "quyết định."]} accent={["Mảnh 1."]} />
        <Small frame={frame} at={8} top={STAGE_TOP + 160} palette={palette} text="94 thử nghiệm · hơn 8.000 người" color={palette.accentSoft} />
        <Small frame={frame} at={b(0.15)} top={STAGE_TOP + 230} palette={palette} text="ý định   so với   ý định + kế hoạch" size={32} />
        <Steps palette={palette} active={0} dotAt={0} />
      </Beat>

      <Beat frame={frame} from={b(0.3)} to={b(0.7)}>
        <BigText frame={frame} top={STAGE_TOP - 10} size={60} lines={["Điền ba chỗ trống."]} accent={["ba"]} />
        <Small frame={frame} at={6} top={STAGE_TOP + 110} palette={palette} text="Kế hoạch nếu–thì: d = 0,65" color={palette.accentSoft} />
        <div style={{position: "absolute", left: PANEL_LEFT, top: 700, width: PANEL_MAX_W, display: "flex", gap: 18}}>
          {["khi nào", "ở đâu", "làm gì"].map((t, i) => (
            <div key={t} style={{flex: 1, opacity: ramp(frame, b(0.32) + i * 8, 12, easeOut)}}>
              <Chip text={t} palette={palette} tone="accent" />
            </div>
          ))}
        </div>
        <Steps palette={palette} active={1} dotAt={1} />
      </Beat>

      <Beat frame={frame} from={b(0.7)}>
        <Small frame={frame} at={0} top={STAGE_TOP - 10} palette={palette} color="#fff" size={40} text="19:00 · bàn làm việc · mở một tài liệu" />
        <div
          style={{
            position: "absolute",
            left: PANEL_LEFT,
            top: 740,
            width: PANEL_MAX_W,
            border: `3px solid ${palette.accent}66`,
            borderRadius: 24,
            padding: "34px 28px",
            background: `${palette.surface}cc`,
          }}
        >
          {[
            ["19:00", "khi nào"],
            ["bàn làm việc", "ở đâu"],
            ["mở một tài liệu", "làm gì"],
          ].map(([v, k], i) => (
            <div
              key={k}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                padding: "14px 0",
                borderBottom: i < 2 ? `1px solid ${palette.surface}` : "none",
                opacity: ramp(frame, b(0.72) + i * 9, 12, easeOut),
              }}
            >
              <span style={{fontFamily: FONT.sans, fontSize: 40, fontWeight: 800, color: palette.text}}>{v}</span>
              <span style={{fontFamily: FONT.sans, fontSize: 26, fontWeight: 600, color: palette.muted}}>{k}</span>
            </div>
          ))}
        </div>
        <Steps palette={palette} active={jump > 0.5 ? 2 : 1} dotAt={1 + jump} />
      </Beat>
    </AbsoluteFill>
  );
};

const Layer2: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const b = (p: number) => Math.round(duration * p);
  const p76 = ramp(frame, b(0.34), 16, easeOut);
  const p67 = ramp(frame, b(0.42), 16, easeOut);
  const big = ramp(frame, b(0.7), 14, easeOut);
  const bar = (label: string, pct: number, k: number, x: number, color: string) => {
    const h = 240 * (pct / 100) * k;
    return (
      <g>
        <rect x={x} y={900 - h} width={150} height={h} rx={16} fill={color} opacity={0.9} />
        <text x={x + 75} y={880 - h} textAnchor="middle" fill={color} fontSize={44} fontFamily={FONT.sans} fontWeight={800}>
          {Math.round(pct * k)}%
        </text>
        <text x={x + 75} y={942} textAnchor="middle" fill={palette.muted} fontSize={28} fontFamily={FONT.sans}>
          {label}
        </text>
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <Beat frame={frame} from={0} to={b(0.7)}>
        <BigText frame={frame} top={STAGE_TOP - 10} size={56} lines={["Mảnh 2. Chỗ đặt", "phần thưởng."]} accent={["Mảnh 2."]} />
        <Small frame={frame} at={8} top={STAGE_TOP + 160} palette={palette} text="238 người · 26 nhóm · gần 12.000 nhật ký" color={palette.accentSoft} />
        <svg width={W} height={H} style={{position: "absolute", inset: 0}}>
          {bar("ngày vui nhất", 76, p76, 300, palette.good)}
          {bar("ngày tệ nhất", 67, p67, 620, palette.bad)}
        </svg>
        <Steps palette={palette} active={1} dotAt={1 + Math.min(1, p76)} />
      </Beat>

      <Beat frame={frame} from={b(0.7)}>
        <div
          style={{
            position: "absolute",
            left: PANEL_LEFT,
            top: STAGE_TOP + 40,
            width: PANEL_MAX_W,
            opacity: big,
            fontFamily: FONT.sans,
          }}
        >
          <div style={{fontSize: 46, fontWeight: 700, color: palette.muted}}>có một bước tiến</div>
          <div style={{fontSize: 190, fontWeight: 900, lineHeight: 1, color: palette.good}}>76%</div>
          <div style={{marginTop: 28, fontSize: 38, fontWeight: 700, color: palette.text}}>ngày có tâm trạng tốt nhất</div>
          <div style={{marginTop: 46, fontSize: 46, fontWeight: 700, color: palette.muted}}>có một bước lùi</div>
          <div style={{fontSize: 190, fontWeight: 900, lineHeight: 1, color: palette.bad}}>67%</div>
          <div style={{marginTop: 28, fontSize: 38, fontWeight: 700, color: palette.text}}>ngày tệ nhất</div>
        </div>
        <Steps palette={palette} active={2} dotAt={2} />
      </Beat>
    </AbsoluteFill>
  );
};

const Hardest: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const b = (p: number) => Math.round(duration * p);
  const back = interpolate(frame, [b(0.2), b(0.42)], [0, 1], {...clamp, easing: easeOut});
  const card = ramp(frame, b(0.5), 14, easeOut);
  return (
    <AbsoluteFill>
      <Beat frame={frame} from={0} to={b(0.5)}>
        <BigText frame={frame} top={STAGE_TOP - 10} size={56} lines={["Mảnh 3. Thứ tự", "kéo quay lại."]} accent={["Mảnh 3."]} />
        <Small frame={frame} at={8} top={STAGE_TOP + 160} palette={palette} text="21 nghiên cứu · 67% số lần bị ngắt" color={palette.accentSoft} />
        <svg width={W} height={H} style={{position: "absolute", inset: 0}}>
          <path
            d={`M ${stepPos(2).x + 60} ${stepPos(2).y - 40} C ${stepPos(2).x - 40} ${stepPos(2).y - 180}, ${stepPos(1).x + 120} ${stepPos(1).y - 180}, ${stepPos(1).x + 70} ${stepPos(1).y - 30}`}
            fill="none"
            stroke={palette.accent}
            strokeWidth={6}
            strokeDasharray="14 12"
            opacity={0.35 + back * 0.55}
          />
        </svg>
        <Steps palette={palette} active={2} dotAt={2 - back * 0.6} />
      </Beat>

      <Beat frame={frame} from={b(0.5)}>
        <div
          style={{
            position: "absolute",
            left: PANEL_LEFT,
            top: STAGE_TOP + 20,
            width: PANEL_MAX_W,
            border: `3px solid ${palette.warn}88`,
            borderRadius: 24,
            padding: "30px 26px",
            background: `${palette.surface}cc`,
            opacity: card,
            fontFamily: FONT.sans,
          }}
        >
          <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 3, color: palette.warn}}>BẰNG CHỨNG YẾU</div>
          <div style={{marginTop: 14, fontSize: 44, fontWeight: 800, color: palette.text, lineHeight: 1.2}}>
            Nhớ việc dở?
            <br />
            2025: không tái lập
          </div>
          <div style={{marginTop: 16, fontSize: 80, fontWeight: 900, color: palette.warn}}>d ≈ 0</div>
          <div style={{marginTop: 10, fontSize: 30, fontWeight: 600, color: palette.muted}}>38 nghiên cứu · chỗ dựa ≠ trí nhớ</div>
        </div>
        <Small frame={frame} at={b(0.72)} top={STAGE_TOP + 470} palette={palette} color={palette.accentSoft} size={34} text="chỗ dựa = phản xạ quay lại" />
        <Steps palette={palette} active={2} dotAt={2} note="đừng dừng ở chỗ sạch" />
      </Beat>
    </AbsoluteFill>
  );
};

const Payoff: SceneComponent = ({duration, palette}) => {
  const frame = useCurrentFrame();
  const b = (p: number) => Math.round(duration * p);
  const reveal = ramp(frame, b(0.2), 18, easeOut);
  const climb = interpolate(frame, [b(0.55), b(0.9)], [1, 3], {...clamp, easing: easeOut});
  return (
    <AbsoluteFill>
      <Beat frame={frame} from={0} to={b(0.5)}>
        <BigText frame={frame} top={STAGE_TOP} size={60} lines={["Động lực không phải", "điều kiện để bắt đầu."]} accent={["không phải"]} />
        <div
          style={{
            position: "absolute",
            left: PANEL_LEFT,
            top: STAGE_TOP + 210,
            width: PANEL_MAX_W,
            fontFamily: FONT.sans,
            fontSize: 40,
            fontWeight: 700,
            color: palette.accentSoft,
            opacity: reveal,
            lineHeight: 1.35,
          }}
        >
          Nó đến sau một bước đủ nhỏ để thấy mình đã đi.
        </div>
        <Steps palette={palette} active={1} dotAt={1} />
      </Beat>

      <Beat frame={frame} from={b(0.5)}>
        <div
          style={{
            position: "absolute",
            left: PANEL_LEFT,
            top: STAGE_TOP + 60,
            width: PANEL_MAX_W,
            fontFamily: FONT.sans,
            fontWeight: 800,
            color: "#fff",
            fontSize: 58,
            lineHeight: 1.25,
          }}
        >
          và đủ dở
          <br />
          <span style={{color: palette.warn}}>để muốn quay lại.</span>
        </div>
        <Steps palette={palette} active={Math.floor(climb)} dotAt={climb} note="rõ chỗ · rõ giờ · để nó dở" />
      </Beat>
    </AbsoluteFill>
  );
};

const Share: SceneComponent = ({palette}) => {
  const frame = useCurrentFrame();
  const op = ramp(frame, 0, 14, easeOut);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: PANEL_LEFT,
          top: 760,
          width: PANEL_MAX_W,
          textAlign: "center",
          fontFamily: FONT.sans,
          fontSize: 56,
          fontWeight: 800,
          color: "#fff",
          opacity: op,
          lineHeight: 1.3,
        }}
      >
        Gửi cho người
        <br />
        <span style={{color: palette.warn}}>đang chờ có hứng.</span>
      </div>
      <Steps palette={palette} active={0} dotAt={0} dotVisible />
    </AbsoluteFill>
  );
};

export const scenes: Record<string, SceneComponent> = {
  hook: Hook,
  problem: Problem,
  layer1: Layer1,
  layer2: Layer2,
  hardest: Hardest,
  payoff: Payoff,
  share: Share,
};
