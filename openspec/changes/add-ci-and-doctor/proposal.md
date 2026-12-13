# Proposal

## Why

Repo này hiện chỉ chứng minh được "chạy trên máy của tác giả": `.github/` chỉ có `ISSUE_TEMPLATE/config.yml` — **không một workflow nào**, `.git/hooks` rỗng, không ai chạy `bun run check` trước khi commit. Trong khi đó điều kiện để build được một video trải trên 6 thứ bên ngoài repo: Bun, ffmpeg/ffprobe, engine giọng (say/edge/vieneu/ElevenLabs), model Whisper 1.6 GB, blender, và font tải từ Google lúc render. README mục "Check that it works" là **7 lệnh gõ tay** không có script; khi một cái thiếu, lỗi lộ ra rất muộn (giữa `bun run render`), và với người mới thì không rõ cái nào là bắt buộc, cái nào là tuỳ chọn.

Điểm thuận lợi: `bun run check` hiện đã xanh (`tsc --noEmit` 0 lỗi), nên dựng CI bây giờ không phải dọn nợ trước — chỉ cần đặt đúng chỗ và thêm một smoke test end-to-end.

## What Changes

- `bun run doctor`: kiểm môi trường theo bảng khai báo duy nhất trong `scripts/lib/doctor.ts` (Bun, ffmpeg, ffprobe, engine giọng khả dụng, model Whisper, blender, font cache, quyền ghi `out/`), in bảng `ok / missing / optional` kèm version; exit 1 chỉ khi thiếu thứ **bắt buộc**; `--json` cho CI.
- `bun run smoke [--full]`: chạy chính các lệnh pipeline (không viết lại logic) trên video mẫu — `doctor` → `tts` → `lint` → `still` (mức nhanh), thêm `render` → `normalize` → `encode` + assert `ffprobe` (mức `--full`). Fail nêu tên bước.
- `bun run tts <id> --engine <name>`: override engine cho một lần chạy, để máy không có `say` (Linux CI) vẫn build được video mẫu; override được ghi vào `voice.json` và hiện thành cảnh báo (không phải "stale").
- `.github/workflows/check.yml`: job `check` (bun install frozen, `bun run check`, `openspec validate --all`, `bun run lint --all --json` nếu change `unify-verification-checks` đã xong) và job `smoke` (ffmpeg + Bun + `bun run smoke`, engine `edge`); chạy trên push/PR, timeout, cache Bun, cancel-in-progress.
- README: thay khối "Check that it works" 7 lệnh bằng `bun run doctor` + `bun run smoke`, giữ phần giải thích engine.

## Capabilities

### New Capabilities

- `provisioning`: một bản clone mới chứng minh được nó chạy — kiểm môi trường có phân biệt bắt buộc/tuỳ chọn, một smoke test chạy đúng các lệnh pipeline thật, và CI chạy cả hai trên mỗi thay đổi.

### Modified Capabilities

(none)

## Impact

- Mới: `scripts/doctor.ts`, `scripts/smoke.ts`, `scripts/lib/doctor.ts`, `.github/workflows/check.yml`, `.github/workflows/README.md` (giải thích job nào cần gì).
- Sửa: `scripts/tts.ts` (`--engine`), `scripts/lib/narration.ts` (ghi override), `scripts/lint.ts` hoặc `scripts/lib/checks/voice.ts` (cảnh báo override), `package.json` (`doctor`, `smoke`), `README.md`.
- Không đổi: `src/**`, `docs/soul/**`, hành vi render.
- Phụ thuộc: job `lint --all` trong CI cần `--all` của change `unify-verification-checks`; nếu chưa có, CI chỉ chạy `check` + smoke, task ghi rõ.
- Bảo mật: workflow mặc định **không** dùng secret nào (engine `edge`, không ElevenLabs); job cần key là opt-in qua `workflow_dispatch` và chỉ chạy trên nhánh của repo gốc.
