# Design

## Context

See proposal.md - Why. Hiện trạng:

- `package.json` có 23 lệnh; `check` = `check-boundaries && check-sfx && tsc --noEmit`. Không có `test`, không có `doctor`, không có `smoke`.
- README §"Check that it works" là 7 lệnh tay (`tts → lint → render → cover → normalize → encode → preview`), ghi chú "on Linux or Windows set engine edge" — tức là đã biết vấn đề đa nền tảng nhưng chưa có cơ chế.
- `scripts/tts.ts` chỉ nhận `--force` (dòng 38); engine đọc từ `narration.json` (`loadNarration`, `engineKey`).
- `voice.json` (đã commit cho `example` và `_template`) ghi `engine`, `hash`; preview/lint so `hash` với `voiceHash(narration)` nên đổi engine = "stale".
- Font render qua `@remotion/google-fonts` → cần mạng lần đầu; ffmpeg/ffprobe bắt buộc; Whisper chỉ cần khi dùng giọng thu thật; blender chỉ cần cho `bun run model`.
- `.github/ISSUE_TEMPLATE/config.yml` có, `.github/workflows/` chưa có.

## Goals / Non-Goals

**Goals:**
- Một lệnh trả lời "máy này có build được không, thiếu gì" trong dưới 3 giây, không render.
- Một lệnh chứng minh "kit còn build được video" bằng chính các lệnh pipeline, chạy được trên Linux không có `say`.
- CI xanh trên PR mà không cần secret, và fail đúng chỗ khi kit hỏng.

**Non-Goals:**
- Không CI hoá việc publish/upload (kit không bao giờ tự đăng).
- Không kiểm tra chất lượng nghệ thuật (stills vẫn phải người xem).
- Không cài hộ ffmpeg/whisper (doctor chỉ báo và in lệnh cài).
- Không thay `say`/`edge`/`vieneu` bằng engine mới.

## Decisions

**1. Bảng phụ thuộc là dữ liệu, không rải trong code.**
`scripts/lib/doctor.ts` export `DEPS`: mỗi entry `{name, kind: "required"|"optional", why: string, probe: string[], versionArgs?: string[], disables?: string, install: {macos, linux, windows}}`. doctor chỉ là vòng lặp trên bảng. Lý do: README, doctor và CI phải nói cùng một chuyện; thêm phụ thuộc = thêm một entry, không sửa 3 chỗ. Thay thế: viết tay từng `if` (đúng cái đang xảy ra với README).

**2. doctor exit code theo "required", không theo "sạch".**
Thiếu optional → exit 0 + gạch đầu dòng "disables: import a recorded voice / bun run model". Lý do: máy dùng `say` không có Whisper vẫn build được shorts, không nên đỏ. `--json` in `{deps:[{name,kind,status,version,why,disables}]}`.

**3. smoke chạy lệnh thật, không import nội bộ.**
`scripts/smoke.ts` spawn `bun run <cmd>` cho từng bước (đúng thứ tự `docs/pipeline.json`) và assert đầu ra bằng `ffprobe`/sự tồn tại của file. Lý do: smoke phải bắt được lỗi ở tầng CLI (thứ người dùng thật chạy), không phải lỗi của hàm nội bộ. Đánh đổi: chậm hơn gọi hàm, nhưng mức `fast` (~30–60 s) là chấp nhận được cho CI.
Video mẫu: `example` (đã commit `voice.json`, 43 s). Mức `fast`: `doctor` → `tts` → `lint` → `still --frame=0`. Mức `--full`: thêm `render` → `normalize` → `encode` + `ffprobe` assert 1080×1920, `yuv420p`, `bt709`, 48 kHz. `cover` không nằm trong smoke (chậm, không phải điều kiện hạ tầng) — ghi rõ trong `--help`.

**4. `--engine` ghi override vào `voice.json`, không im lặng.**
`voice.json` thêm `engineOverride: {from, to}`; `voiceHash` vẫn tính theo engine **thực tế đã dùng** (ghi ở `engine`). Lint/preview: nếu `engineOverride` tồn tại → warn `built with edge, narration asks say (override); re-run bun run tts to restore`. Không báo stale, vì hash khớp với engine đã dùng.
Thay thế đã cân nhắc: sửa `narration.json` trên CI bằng script (bẩn working tree, có thể commit nhầm), hoặc copy video sang id tạm (thêm folder rác trong `src/videos/`).

**5. CI hai job, một file.**
`.github/workflows/check.yml`:
- `check` (ubuntu-latest): `oven-sh/setup-bun`, cache `~/.bun/install/cache`, `bun install --frozen-lockfile`, **cài `openspec` CLI** (`bun add -g openspec` hoặc tải binary chính thức — `openspec validate --all` không có sẵn trên runner), `bun run check`, `openspec validate --all`, và `bun run lint --all --json` **nếu** `--all` tồn tại (kiểm bằng `bun scripts/lint.ts --help | grep -- --all`, hoặc bật hẳn sau khi change kia archive).
- `smoke`: apt-get ffmpeg **+ thư viện headless của Chrome** (`libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libasound2`), rồi **`bunx remotion browser ensure`** để Remotion có Chrome (runner không có sẵn, và lần render đầu sẽ tải ~150 MB), `bun install`, `bun run smoke --engine edge` (mạng của runner).

Ghi chú: `still`/`render` đều bundle và cần browser, nên thiếu 2 bước trên thì job `smoke` đỏ ngay ở bước `stderr` của Remotion chứ không phải ở logic kit.
Trigger: `push` (mọi nhánh), `pull_request`, `workflow_dispatch`. `concurrency: cancel-in-progress`. `timeout-minutes: 20` cho smoke, 10 cho check.
Job cần key: để riêng `workflow_dispatch` + `if: github.event_name == 'workflow_dispatch' && github.event.inputs.engine == 'elevenlabs'` — không chạy trên PR từ fork.

**6. README gọn lại, doctor là nguồn.**
Khối "Check that it works" thành: `bun install` → `bun run doctor` → `bun run smoke` → `bun run preview`. Bảng yêu cầu giữ, nhưng trỏ sang `bun run doctor` cho chi tiết và lệnh cài theo HĐH.

**7. `doctor` không phụ thuộc `ffmpeg -version` format.**
Probe bằng `which`/`command -v` trước, đọc version bằng lệnh riêng với regex tha thứ; không parse được version vẫn tính là "ok" (chỉ cảnh báo "version unknown"), để Windows/macOS khác format không làm đỏ.

## Risks / Trade-offs

- [Rủi ro] Smoke trên CI tải font Google + giọng `edge` qua mạng → flaky → Giảm thiểu: retry 1 lần cho bước `tts`, và ghi rõ trong README rằng CI smoke cần mạng.
- [Rủi ro] `SMOKE_OFFLINE=1` (bỏ `tts`, dùng `voice.json` đã commit) **có thể không chạy được**: `public/audio/` bị gitignore nên file audio không có, mà `src/shared/frame/ShortsTemplate.tsx:95` render `<Html5Audio src={staticFile(voice.audio)}>` → `still` có thể fail vì asset thiếu. Đây là giả định chưa kiểm (máy review không có bun) → Giảm thiểu: task 3.3 bắt buộc **thử trước**; nếu fail thì phương án B là thêm `voice.audio: null` tạm trong bản copy hoặc ship một file im lặng 0.5 s trong `public/audio/example/`; không được coi `SMOKE_OFFLINE` là đường dự phòng đã hoạt động khi chưa chứng minh.
- [Rủi ro] `--engine` làm lệch `example/voice.json` đã commit (nếu ai chạy với override rồi commit) → Giảm thiểu: doctor/smoke không ghi vào repo (dùng `out/` và `public/audio` đều gitignored); `voice.json` chỉ bị sửa khi chạy `tts` cho `example` — task có bước kiểm `git status` sau smoke.
- [Đánh đổi] Thêm 2 script + 1 workflow phải bảo trì → Giảm thiểu: doctor là bảng dữ liệu, smoke chỉ là danh sách lệnh; không có logic riêng để mục.
- [Rủi ro] CI chạy `lint --all` sẽ đỏ vì video cũ (xem `unify-verification-checks` task 4.1) → Giảm thiểu: bật bước đó sau khi danh sách fail đã được xử lý, và ghi rõ thứ tự trong tasks.

## Migration Plan

1. doctor + bảng DEPS, chạy trên macOS (kỳ vọng exit 0).
2. `--engine` + ghi override + xử lý ở lint/preview.
3. smoke (fast) trên macOS; sau đó chạy trong container/CI.
4. Workflow `check`, rồi `smoke`, với trigger `workflow_dispatch` trước để thử, sau mới bật `push`/`pull_request`.
5. README.
6. Rollback: workflow là file riêng (xoá là hết); doctor/smoke là script độc lập, không ảnh hưởng pipeline.

## Open Questions

None. Việc tải font offline (`public/fonts` + `@font-face`) là change riêng nếu CI mạng yếu.
