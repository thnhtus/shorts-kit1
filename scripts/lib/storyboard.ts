/**
 * The storyboard: one row per camera shot, planned after the voice exists and
 * approved before any scene code is written. Read by `bun run storyboard`,
 * `bun run lint` and the preview. Schema and rules: docs/storyboard.md.
 *
 * Timing is never stored here. A shot starts at its line (or at the anchor word
 * inside it) as timed in voice.json, and ends where the next shot starts, so a
 * re-run of TTS moves every shot with the voice.
 *
 * What IS stored is the line each shot was planned against (`lineText`, the
 * on-screen text). `line` is only a position: insert a sentence and every later
 * shot would silently point at the wrong one, still "approved". `--sync` re-pins
 * shots by their text, and a shot whose line changed goes back to "planned".
 */
import {existsSync, readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";
import {promoSeconds, promoTimings, type Promo} from "../../src/shared/promo";
import {p, videoDir} from "./paths";

export type ShotStatus = "planned" | "approved" | "built";
export const SHOT_SIZES = ["WS", "MS", "CU", "ECU"];
export const SHOT_ANGLES = ["eye", "high", "low", "top", "tilt"];
export const SHOT_STATUSES: ShotStatus[] = ["planned", "approved", "built"];

export type Shot = {
  id: string;
  /** Global line index in narration order (0 = first line of the video). Voiced videos only. */
  line: number;
  /** Promo with no voice: the promo.json scene the shot sits in (instead of `line`). */
  scene?: string;
  /** Promo with no voice: where in the scene the shot starts, in beats (needs `bpm`) or seconds. Default 0. */
  beat?: number;
  seconds?: number;
  /** The on-screen text of that line when the shot was planned (written by --init / --sync). */
  lineText?: string;
  /** Optional word inside the line where the shot starts; default the line start. */
  anchor?: string | null;
  /** Framing: WS, MS, CU or ECU (docs/shots/sizes.md). */
  size?: string;
  /** Optional camera angle: eye (default), high, low, top, tilt. */
  angle?: string;
  /** Optional shot card from docs/shots/ (a named motion recipe), e.g. "crash-zoom-punch". */
  card?: string;
  /** What the camera does, in plain words: "push in 1.0 to 1.1 on the boat", "fly from delta to Saigon". Absent until the shot is planned with it. */
  camera?: string;
  /** What is on screen: the world, the figure, what appears or changes during the shot. Absent until the shot is planned with it. */
  onScreen?: string;
  /** On-frame text, data only (a number, a name), or null. */
  text?: string | null;
  /** A visual type id from docs/visuals/. */
  visual?: string;
  /** Art direction id from docs/styles/ (§6). Inherited from the scene; set to switch worlds on a cut. */
  style?: string;
  /** How the shot begins: "cut", "crossfade", "continuous" (same camera move carries on), "reveal". */
  transition?: string;
  /** A bundled SFX id or a file under public/sfx/, cued at the shot start or the anchor word. */
  sfx?: string | null;
  notes?: string;
  status: ShotStatus;
};

export type Storyboard = {
  shots: Shot[];
  /** Shots whose line was removed, kept by --sync for the record (their scene code may need deleting). */
  removed?: Shot[];
};

type VWord = {text: string; start: number; end: number; line?: number};
type VLine = {start: number; end: number};
export type VoiceLike = {duration?: number; estimated?: boolean; words?: VWord[]; lines?: VLine[]};

export type TimedShot = Shot & {start: number | null; end: number | null; anchorFound: boolean};

export const storyboardPath = (id: string) => join(videoDir(id), "storyboard.json");

/** Field order on disk: `lineText` right after `line`, so a shot reads as "where, what it was planned on, how". */
const ORDER = ["id", "line", "scene", "beat", "seconds", "lineText", "anchor", "size", "angle", "card", "camera", "onScreen", "text", "visual", "style", "transition", "sfx", "notes", "status"];
const ordered = (s: Shot) => {
  const o: Record<string, unknown> = {};
  for (const k of ORDER) if (k in s) o[k] = (s as Record<string, unknown>)[k];
  for (const k of Object.keys(s)) if (!(k in o)) o[k] = (s as Record<string, unknown>)[k];
  return o;
};
/** storyboard.json with one shot per line, so a diff shows which shots changed. */
export const formatStoryboard = (sb: Storyboard) => {
  const block = (name: string, list: Shot[]) => `  "${name}": [\n${list.map((s) => `    {${Object.entries(ordered(s)).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(", ")}}`).join(",\n")}\n  ]`;
  const parts = [block("shots", sb.shots)];
  if (sb.removed?.length) parts.push(block("removed", sb.removed));
  return `{\n${parts.join(",\n")}\n}\n`;
};

export const loadStoryboard = (id: string): {value: Storyboard | null; error: string | null} => {
  const path = storyboardPath(id);
  if (!existsSync(path)) return {value: null, error: null};
  try {
    return {value: JSON.parse(readFileSync(path, "utf8")) as Storyboard, error: null};
  } catch (e) {
    return {value: null, error: (e as Error).message};
  }
};

const norm = (s: string) => s.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}%]+/gu, "");
export const sameLine = (a: string, b: string) => norm(a) === norm(b);

export type SyncChange = {shot: string; kind: "pinned" | "moved" | "changed" | "gone" | "added"; detail: string};

/**
 * Re-pin every shot to its line by text (`lines` = on-screen text per global line):
 * - no lineText yet: pin it to the current line (first sync of an old storyboard);
 * - text still at its index: nothing to do;
 * - text found at another index: move the shot there, keep its status;
 * - text gone, index still valid: the line was rewritten or re-cut. Keep the index,
 *   set status back to "planned", note the old line;
 * - text gone and its index now holds another shot's line (or is past the end): the
 *   line was removed; the shot moves to `removed` for a human to clear its scene.
 * Lines no shot covers get a new planned shot. Shots stay in narration order.
 */
export const syncStoryboard = (sb: Storyboard, lines: string[]): {sb: Storyboard; changes: SyncChange[]} => {
  const changes: SyncChange[] = [];
  const used = new Map<number, number>();
  const shots = sb.shots.map((s) => {
    const cur = lines[s.line];
    if (s.lineText === undefined) {
      if (cur === undefined) {
        changes.push({shot: s.id, kind: "gone", detail: `line ${s.line} no longer exists`});
        return s;
      }
      changes.push({shot: s.id, kind: "pinned", detail: `pinned to line ${s.line}`});
      return {...s, lineText: cur};
    }
    if (cur !== undefined && sameLine(cur, s.lineText)) return s;
    // Same text elsewhere (a sentence was inserted or removed before it): follow it.
    // When the text appears more than once, take the occurrence nearest the old index.
    const hits = lines.map((l, i) => (sameLine(l, s.lineText!) ? i : -1)).filter((i) => i >= 0);
    if (hits.length) {
      const to = hits.sort((a, b) => Math.abs(a - s.line) - Math.abs(b - s.line))[0];
      changes.push({shot: s.id, kind: "moved", detail: `line ${s.line} → ${to}`});
      return {...s, line: to};
    }
    // The line now at this index belongs to another shot (its own text): this shot's
    // line was removed, not rewritten. Do not hand it someone else's sentence.
    const owned = cur !== undefined && sb.shots.some((o) => o !== s && o.lineText !== undefined && sameLine(o.lineText, cur));
    if (cur === undefined || owned) {
      changes.push({shot: s.id, kind: "gone", detail: `its line "${s.lineText}" was removed`});
      return {...s, line: -1};
    }
    changes.push({shot: s.id, kind: "changed", detail: `line ${s.line} was "${s.lineText}", now "${cur}"${s.status === "planned" ? "" : `; ${s.status} → planned`}`});
    const note = `[line changed, was: "${s.lineText}"]`;
    return {...s, lineText: cur, status: "planned" as ShotStatus, notes: s.notes ? `${note} ${s.notes}` : note};
  });
  // gone shots are reported and dropped from the timeline; their scene code is a human's call
  const gone = shots.filter((s) => s.line < 0);
  const live = shots.filter((s) => s.line >= 0);
  shots.splice(0, shots.length, ...live);
  for (const s of shots) used.set(s.line, (used.get(s.line) ?? 0) + 1);
  // lines without a shot (a sentence was added): a planned TODO shot each
  const taken = new Set(shots.map((s) => s.id));
  let n = 1;
  const nextId = () => {
    while (taken.has(`s${String(n).padStart(2, "0")}`)) n++;
    const id = `s${String(n).padStart(2, "0")}`;
    taken.add(id);
    return id;
  };
  lines.forEach((text, i) => {
    if (used.has(i)) return;
    const id = nextId();
    shots.push({id, line: i, lineText: text, anchor: null, text: null, transition: "cut", sfx: null, status: "planned"});
    changes.push({shot: id, kind: "added", detail: `new shot for line ${i} "${text}"`});
  });
  shots.sort((a, b) => a.line - b.line);
  return {sb: {...sb, shots, ...(gone.length ? {removed: [...((sb as {removed?: Shot[]}).removed ?? []), ...gone.map((g) => ({...g, line: -1}))]} : {})}, changes};
};

/** Seconds where each shot starts and ends, from the voice. */
export const timeShots = (sb: Storyboard, voice: VoiceLike | null, outroHold = 0): TimedShot[] => {
  const lines = voice?.lines ?? [];
  const words = voice?.words ?? [];
  const starts = sb.shots.map((s) => {
    const line = lines[s.line];
    if (!line) return {start: null as number | null, anchorFound: !s.anchor};
    if (!s.anchor) return {start: line.start, anchorFound: true};
    const want = s.anchor.split(/\s+/).map(norm).filter(Boolean);
    const lw = words.filter((w) => w.line === s.line);
    for (let i = 0; i + want.length <= lw.length; i++) {
      if (want.every((t, k) => norm(lw[i + k].text) === t)) return {start: lw[i].start, anchorFound: true};
    }
    return {start: line.start, anchorFound: false};
  });
  const total = (voice?.duration ?? 0) + outroHold;
  return sb.shots.map((s, i) => {
    const next = starts.slice(i + 1).find((x) => x.start !== null)?.start ?? null;
    const start = starts[i].start;
    return {...s, start, end: start === null ? null : (next ?? (total || null)), anchorFound: starts[i].anchorFound};
  });
};

/** Shots whose pinned line no longer matches (or that are not pinned): for tts / cut to report. */
export const staleShots = (id: string, lines: string[]): {stale: number; unpinned: number} => {
  const {value} = loadStoryboard(id);
  if (!value?.shots) return {stale: 0, unpinned: 0};
  let stale = 0;
  let unpinned = 0;
  for (const s of value.shots) {
    const cur = lines[s.line];
    if (s.lineText === undefined) unpinned++;
    else if (cur === undefined || !sameLine(cur, s.lineText)) stale++;
  }
  return {stale, unpinned};
};

/** One line for the end of `tts` / `cut`, or "" when the storyboard is in step. */
export const storyboardHint = (id: string, lines: string[]) => {
  const {stale, unpinned} = staleShots(id, lines);
  if (stale) return `  ! storyboard: ${stale} shot${stale > 1 ? "s" : ""} planned against a line that changed. Run \`bun run storyboard ${id} --sync\` (changed shots go back to "planned").`;
  if (unpinned) return `  ! storyboard: ${unpinned} shot${unpinned > 1 ? "s are" : " is"} not pinned to its line yet. Run \`bun run storyboard ${id} --sync\` once.`;
  return "";
};

export type Issue = {level: "error" | "warn"; message: string};

/** Card ids: every card file in docs/shots/ and its sub-folders (the shorts-kit library), by file name. */
const NOT_CARDS = new Set(["README.md", "sizes.md", "ATTRIBUTION.md", "LICENSE"]);
export const shotCardIds = (): string[] => {
  const out: string[] = [];
  const walk = (dir: string) => {
    let entries: import("node:fs").Dirent[] = [];
    try {
      entries = readdirSync(dir, {withFileTypes: true});
    } catch {
      return;
    }
    for (const e of entries) {
      // docs/shots/sfx/ holds sound cards, named by a shot's `sfx` field, not by `card`
      if (e.isDirectory() && e.name !== "sfx") walk(join(dir, e.name));
      else if (e.isDirectory()) continue;
      else if (e.name.endsWith(".md") && !NOT_CARDS.has(e.name)) out.push(e.name.replace(/\.md$/, ""));
    }
  };
  walk(p("docs/shots"));
  return [...new Set(out)].sort();
};

/** Sound ids: the cards in docs/shots/sfx/ (the bundled pack, and any file a channel added a card for). */
export const sfxIds = (): string[] => {
  try {
    return readdirSync(p("docs/shots/sfx")).filter((f) => f.endsWith(".md") && f !== "README.md").map((f) => f.replace(/\.md$/, ""));
  } catch {
    return [];
  }
};
const SFX_IDS = sfxIds();

/** Style ids: the .md files in docs/styles/ (the registry is src/shared/style). */
export const styleIds = (): string[] => {
  try {
    return readdirSync(p("docs/styles")).filter((f) => f.endsWith(".md") && f !== "README.md").map((f) => f.replace(/\.md$/, ""));
  } catch {
    return [];
  }
};

/** Checks every shot needs, voiced or not: camera, size, angle, card, screen, status, visual, style. */
const shotIssues = (s: Shot, visualIds: string[], cardIds: string[], styles: string[] = styleIds()): Issue[] => {
  const tag = s.id || "(no id)";
  const out: Issue[] = [];
  if (!s.camera?.trim()) out.push({level: "warn", message: `${tag}: no camera move (§12: no shot stands still while the voice speaks)`});
  if (s.size !== undefined && s.size !== "TODO" && !SHOT_SIZES.includes(s.size)) out.push({level: "warn", message: `${tag}: size "${s.size}" is not one of ${SHOT_SIZES.join(", ")} (docs/shots/sizes.md)`});
  if (s.angle !== undefined && !SHOT_ANGLES.includes(s.angle)) out.push({level: "warn", message: `${tag}: angle "${s.angle}" is not one of ${SHOT_ANGLES.join(", ")} (docs/shots/sizes.md)`});
  if (s.card !== undefined && cardIds.length && !cardIds.includes(s.card)) {
    const near = cardIds.filter((c) => c.includes(s.card!.split("-")[0])).slice(0, 5);
    out.push({level: "warn", message: `${tag}: card "${s.card}" is not in docs/shots/ (${cardIds.length} cards, one .md file each)${near.length ? `; close: ${near.join(", ")}` : ""}`});
  }
  if (!s.onScreen?.trim()) out.push({level: "warn", message: `${tag}: nothing described on screen`});
  // sfx: a bundled id with a card, or a file under public/ (then give it a card with its licence)
  if (s.sfx) {
    const isFile = /\.(mp3|wav|m4a|ogg)$/i.test(s.sfx);
    if (isFile && !existsSync(p("public", s.sfx))) out.push({level: "warn", message: `${tag}: sfx file public/${s.sfx} does not exist`});
    else if (isFile && !SFX_IDS.some((id) => s.sfx!.endsWith(`/${id}.${s.sfx!.split(".").pop()}`))) out.push({level: "warn", message: `${tag}: sfx file ${s.sfx} has no card in docs/shots/sfx/ (its licence and loudness are not recorded)`});
    else if (!isFile && SFX_IDS.length && !SFX_IDS.includes(s.sfx)) out.push({level: "warn", message: `${tag}: sfx "${s.sfx}" is not a sound card (${SFX_IDS.join(", ")}; docs/shots/sfx/)`});
  }
  if (!SHOT_STATUSES.includes(s.status)) out.push({level: "error", message: `${tag}: status must be one of ${SHOT_STATUSES.join(", ")}`});
  if (s.visual && visualIds.length && !visualIds.includes(s.visual)) out.push({level: "warn", message: `${tag}: visual "${s.visual}" is not in docs/visuals/`});
  if (s.style && styles.length && !styles.includes(s.style)) out.push({level: "warn", message: `${tag}: style "${s.style}" is not in docs/styles/`});
  return out;
};

/** Never three shots in a row at one size (docs/shots/sizes.md); and every shot has a size, or the rhythm cannot be checked. */
const sizeRunIssues = (shots: Shot[]): Issue[] => {
  const out: Issue[] = [];
  const bare = shots.filter((s) => s.size === undefined).map((s) => s.id);
  if (bare.length) out.push({level: "warn", message: `${bare.length === shots.length ? "no shot has" : `${bare.length} shot${bare.length > 1 ? "s have" : " has"}`} a size (${bare.join(", ")}): give each one of ${SHOT_SIZES.join(", ")} so the size rhythm can be checked (docs/shots/sizes.md)`});
  for (let i = 2; i < shots.length; i++) {
    const [a, b, c] = [shots[i - 2], shots[i - 1], shots[i]];
    if (a.size && a.size !== "TODO" && a.size === b.size && b.size === c.size) out.push({level: "warn", message: `${a.id}, ${b.id}, ${c.id}: three shots in a row at size ${a.size}; change size at a beat (docs/shots/sizes.md)`});
  }
  return out;
};

/** Style discipline (§6): do not switch style on a continuous move, and keep a video to at most `maxStyles`. */
const styleRunIssues = (shots: Shot[], maxStyles = 2): Issue[] => {
  const out: Issue[] = [];
  const used = new Set<string>();
  for (let i = 0; i < shots.length; i++) {
    const cur = shots[i];
    if (cur.style) used.add(cur.style);
    if (i > 0) {
      const prev = shots[i - 1];
      if (prev.style && cur.style && prev.style !== cur.style && cur.transition === "continuous") {
        out.push({level: "warn", message: `${cur.id}: switches style (${prev.style} → ${cur.style}) on a continuous move; use a cut or reveal (§6)`});
      }
    }
  }
  if (used.size > maxStyles) {
    out.push({level: "warn", message: `${used.size} styles across shots (${[...used].join(", ")}), max ${maxStyles} per video (§6)`});
  }
  return out;
};

/* ── promo with no voice: shots pinned to a scene and a beat (or seconds) inside it ── */

export type PromoTimedShot = Shot & {start: number | null; end: number | null};

/** Seconds where each promo shot starts and ends, from promo.json: scene start + beat (or seconds); a shot ends where the next starts. */
export const timePromoShots = (sb: Storyboard, promo: Promo, fps = 30): PromoTimedShot[] => {
  const scenes = promoTimings(promo, fps);
  const starts = sb.shots.map((s) => {
    const sc = scenes.find((x) => x.id === s.scene);
    if (!sc) return null;
    const off = s.beat !== undefined && promo.bpm ? (s.beat * 60) / promo.bpm : (s.seconds ?? 0);
    return sc.from / fps + off;
  });
  const total = promoSeconds(promo);
  return sb.shots.map((s, i) => {
    const start = starts[i];
    const next = starts.slice(i + 1).find((x) => x !== null) ?? null;
    return {...s, start, end: start === null ? null : (next ?? total)};
  });
};

/** Problems in a voiceless promo's storyboard: unknown scenes, shots out of order or past their scene, plus the shared shot checks. */
export const checkPromoStoryboard = (sb: Storyboard, promo: Promo, visualIds: string[], cardIds: string[] = shotCardIds()): Issue[] => {
  if (!Array.isArray(sb.shots) || !sb.shots.length) return [{level: "error", message: "storyboard.json has no shots"}];
  const issues: Issue[] = [];
  const fps = 30;
  const scenes = promoTimings(promo, fps);
  const ids = new Set<string>();
  const timed = timePromoShots(sb, promo, fps);
  let last = -1;
  for (const [i, s] of sb.shots.entries()) {
    const tag = s.id || "(no id)";
    if (!s.id) issues.push({level: "error", message: "a shot has no id"});
    else if (ids.has(s.id)) issues.push({level: "error", message: `duplicate shot id ${s.id}`});
    ids.add(s.id);
    const sc = scenes.find((x) => x.id === s.scene);
    if (!s.scene) issues.push({level: "error", message: `${tag}: no scene (a promo shot sits in a promo.json scene)`});
    else if (!sc) issues.push({level: "error", message: `${tag}: scene "${s.scene}" is not in promo.json (${scenes.map((x) => x.id).join(", ")})`});
    if (s.beat !== undefined && !promo.bpm) issues.push({level: "error", message: `${tag}: beat needs "bpm" in promo.json; use seconds`});
    const st = timed[i].start;
    if (sc && st !== null) {
      if (st >= (sc.from + sc.duration) / fps) issues.push({level: "error", message: `${tag}: starts after its scene "${s.scene}" ends`});
      if (st < last) issues.push({level: "error", message: `${tag}: shots must follow the film order`});
      last = Math.max(last, st);
    }
    issues.push(...shotIssues(s, visualIds, cardIds));
  }
  issues.push(...sizeRunIssues(sb.shots), ...styleRunIssues(sb.shots));
  for (const sc of scenes) if (!sb.shots.some((s) => s.scene === sc.id)) issues.push({level: "warn", message: `scene "${sc.id}" has no shot`});
  return issues;
};

/** Problems a reviewer should see before approving the storyboard. */
export const checkStoryboard = (sb: Storyboard, lines: string[], voice: VoiceLike | null, visualIds: string[], cardIds: string[] = shotCardIds()): Issue[] => {
  const lineCount = lines.length;
  const issues: Issue[] = [];
  if (!Array.isArray(sb.shots) || !sb.shots.length) return [{level: "error", message: "storyboard.json has no shots"}];
  const ids = new Set<string>();
  const covered = new Set<number>();
  let last = -1;
  for (const s of sb.shots) {
    const tag = s.id || "(no id)";
    if (!s.id) issues.push({level: "error", message: "a shot has no id"});
    else if (ids.has(s.id)) issues.push({level: "error", message: `duplicate shot id ${s.id}`});
    ids.add(s.id);
    if (!Number.isInteger(s.line) || s.line < 0 || s.line >= lineCount) issues.push({level: "error", message: `${tag}: line ${s.line} is not a narration line (0 to ${lineCount - 1})`});
    else covered.add(s.line);
    if (s.line < last) issues.push({level: "error", message: `${tag}: shots must follow the narration order`});
    last = Math.max(last, s.line);
    issues.push(...shotIssues(s, visualIds, cardIds));
    const cur = lines[s.line];
    if (cur !== undefined && s.lineText === undefined) issues.push({level: "warn", message: `${tag}: not pinned to its line text; run \`bun run storyboard <id> --sync\` so a script change cannot move it silently`});
    else if (cur !== undefined && s.lineText !== undefined && !sameLine(cur, s.lineText)) {
      issues.push({
        level: s.status === "planned" ? "warn" : "error",
        message: `${tag}: planned against "${s.lineText}", line ${s.line} is now "${cur}"${s.status === "planned" ? "" : ` but it is still ${s.status}`}. Run \`bun run storyboard <id> --sync\` and re-check the shot`,
      });
    }
  }
  issues.push(...sizeRunIssues(sb.shots), ...styleRunIssues(sb.shots));
  if (!voice || voice.estimated) issues.push({level: "warn", message: "timings are estimates: plan against the real voice (bun run tts)"});
  else for (const t of timeShots(sb, voice)) if (!t.anchorFound) issues.push({level: "error", message: `${t.id}: anchor "${t.anchor}" is not in line ${t.line} any more`});
  return issues;
};
