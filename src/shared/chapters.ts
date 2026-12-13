/**
 * Chapters of a long-form video (§2, mode "long"): a scene declares `chapter`
 * in narration.json, and every scene after it belongs to that chapter until the
 * next declaration. The HUD (`frame/ChapterHud`) and the linter both read this
 * one function, so what the viewer sees and what lint checks cannot drift.
 */
import type {Chapter} from "./frame/ChapterHud";
import {sceneTimings, type Voice} from "./timings";

/** A chapter slot on the timeline, in frames. */
export type ChapterSlot = Chapter & {
  startFrame: number;
  endFrame: number;
  sceneIds: string[];
};

export type ChapterInput = {
  scenes: {id: string; chapter?: string; lines: unknown[]}[];
};

/**
 * Contiguous chapter ranges from narration.scenes[].chapter + voice. A scene
 * without a chapter inherits the previous scene's chapter label, so only the
 * first scene of a chapter repeats it. Returns [] when no scene declares one:
 * an ordinary short has no HUD.
 */
export const deriveChapters = (narration: ChapterInput, voice: Voice, fps: number, outroHold: number): ChapterSlot[] => {
  const timings = new Map(sceneTimings(voice, fps, outroHold).map((t) => [t.id, t]));
  const slots: ChapterSlot[] = [];
  let currentLabel: string | undefined;

  for (const s of narration.scenes) {
    if (s.chapter) currentLabel = s.chapter;
    if (!currentLabel) continue;
    const t = timings.get(s.id);
    if (!t) continue;
    const last = slots[slots.length - 1];
    if (last && last.label === currentLabel) {
      last.endFrame = t.from + t.duration;
      last.sceneIds.push(s.id);
    } else {
      slots.push({
        num: String(slots.length + 1).padStart(2, "0"),
        label: currentLabel,
        startFrame: t.from,
        endFrame: t.from + t.duration,
        sceneIds: [s.id],
      });
    }
  }
  return slots;
};

/** Active chapter index, 0..1 progress inside it, and the frame it began at. */
export const chapterAt = (slots: readonly ChapterSlot[], frame: number): {index: number; progress: number; changedAt: number} => {
  if (!slots.length) return {index: 0, progress: 0, changedAt: 0};
  let idx = slots.findIndex((c) => frame >= c.startFrame && frame < c.endFrame);
  if (idx === -1) idx = frame < slots[0].startFrame ? 0 : slots.length - 1;
  const c = slots[idx];
  const span = Math.max(1, c.endFrame - c.startFrame);
  const progress = Math.max(0, Math.min(1, (frame - c.startFrame) / span));
  return {index: idx, progress, changedAt: c.startFrame};
};
