# Tasks

## 1. `bun run doctor`

- [ ] 1.1 Tạo `scripts/lib/doctor.ts` với bảng `DEPS` (name, kind, why, probe, versionArgs, disables, install cho macos/linux/windows) cho: bun, ffmpeg, ffprobe, say, edge, vieneu, elevenlabs (key), whisper-cli + model, blender, font cache; xác minh: `bunx tsc --noEmit` xanh và `bun -e "import {DEPS} from './scripts/lib/doctor'; console.log(DEPS.length)"` in ra ≥ 11.
- [ ] 1.2 Tạo `scripts/doctor.ts`: chạy probe, in bảng `ok/missing/optional` kèm version, exit 1 nếu thiếu required, `--json` in `{deps:[…]}`; nối `"doctor": "bun scripts/doctor.ts"` vào `package.json`; xác minh: `bun run doctor; echo $?` cho 0 trên máy có bun+ffmpeg; `bun run doctor --json | python3 -m json.tool` parse được.
- [ ] 1.3 Trường hợp thiếu required: chạy `PATH=/nonexistent /bin/sh -c 'bun scripts/doctor.ts ffmpeg'` (hoặc fake PATH bằng thư mục rỗng) → exit 1 và nêu tên + lệnh cài; xác minh: output chứa `ffmpeg` và một dòng `brew install ffmpeg` / `apt install ffmpeg`.
- [ ] 1.4 Với mỗi optional thiếu, in `disables: <bước pipeline>`; xác minh: máy không có blender → doctor vẫn exit 0 và dòng blender ghi `disables: bun run model`.

## 2. Override engine cho TTS

- [ ] 2.1 Thêm `--engine <name>` vào `scripts/tts.ts` (validate thuộc danh sách engine của `scripts/lib/engines/index.ts`), truyền xuống engine đã chọn; xác minh: `bun run tts example --engine edge` sinh audio và exit 0 (máy có mạng).
- [ ] 2.2 Ghi `engineOverride: {from, to}` vào `voice.json` khi có override; `hash` tính theo engine thực tế; xác minh: `jq '.engine, .engineOverride' src/videos/example/voice.json` đúng sau khi chạy thử, rồi `git checkout src/videos/example/voice.json` để trả lại trạng thái repo.
- [ ] 2.3 Xử lý override trong lint/preview: warn `built with <to>, narration asks <from>`; không báo stale khi hash khớp engine đã dùng; xác minh: lint trên `voice.json` override → 1 warn đúng câu, 0 warn stale; chạy lại `bun run tts example` không override → 0 warn.
- [ ] 2.4 Thêm case test trong `scripts/lib/checks/*.test.ts` hoặc `scripts/lib/narration.test.ts` cho hash + override; xác minh: `bun test <file>` xanh.

## 3. `bun run smoke`

- [ ] 3.1 Tạo `scripts/smoke.ts`: chạy tuần tự qua `bun run` (không import nội bộ) `doctor → tts example → lint example → still example --frame=0`; nhận `--engine <name>` và chuyển tiếp cho bước `tts` (máy không có `say` như runner Linux cần `--engine edge`); in `[1/4] tts ok (12.3 s)`; dừng ở bước đầu tiên fail, exit 1 và in tên bước + lệnh; nối `"smoke": "bun scripts/smoke.ts"`; xác minh: `bun run smoke; echo $?` cho 0 trên macOS và tạo `out/example/still-0.png`, và `bun run smoke --engine edge` không sửa `narration.json`.
- [ ] 3.2 Thêm `--full`: `render` → `normalize` → `encode`, rồi assert bằng `ffprobe` (1080×1920, `yuv420p`, `bt709`, 48 kHz) trên `out/example/example-upload.mp4`; xác minh: `bun run smoke --full` exit 0 và in 3 dòng assert `ok`.
- [ ] 3.3 Thêm `SMOKE_OFFLINE=1`: bỏ qua `tts`, dùng `voice.json` đã commit, chỉ chạy `lint` + `still`. **Bắt buộc thử trước** vì `public/audio/` bị gitignore và `ShortsTemplate.tsx:95` render `<Html5Audio src={staticFile(voice.audio)}>` — asset thiếu có thể làm `still` fail; xác minh: `SMOKE_OFFLINE=1 bun run smoke; echo $?`; nếu fail vì thiếu audio thì ghi lại và dùng phương án B (bản copy có `voice.audio: null`, hoặc một file im lặng 0.5 s trong `public/audio/example/`), rồi cập nhật design trước khi coi task này xong.
- [ ] 3.4 Trường hợp fail: đặt `PATH` thiếu ffmpeg → `bun run smoke` dừng ở bước `render` (hoặc `doctor`) và in tên bước; xác minh: output chứa `[n/m] render failed` + lệnh đã chạy.

## 4. CI

- [ ] 4.1 Tạo `.github/workflows/check.yml` với job `check`: setup-bun, cache, `bun install --frozen-lockfile`, cài `openspec` CLI (runner không có sẵn), `bun run check`, `openspec validate --all`; trigger `workflow_dispatch` + `push` + `pull_request`; `timeout-minutes: 10`; `concurrency` cancel-in-progress; xác minh: `actionlint` (hoặc `bunx yaml-lint`) không lỗi cú pháp và workflow chạy xanh trên một nhánh thử.
- [ ] 4.2 Thêm job `smoke`: apt-get ffmpeg + thư viện headless Chrome (`libnss3 libatk-bridge2.0-0 libgbm1 libasound2 …`), `bunx remotion browser ensure`, `bun install`, `bun run smoke --engine edge`, `timeout-minutes: 20`, chạy sau `check` (`needs`); xác minh: job xanh trên nhánh thử, log có 4 dòng `[n/4] … ok` và không có lỗi tải browser.
- [ ] 4.3 Chỉ bật `bun run lint --all --json` trong CI khi `--all` đã có (change `unify-verification-checks` archive); xác minh: nếu chưa có, workflow vẫn xanh và ghi chú trong PR; nếu có, log chứa bước lint và exit code đúng.
- [ ] 4.4 Thêm `.github/workflows/README.md` giải thích 2 job, cái nào cần mạng/secret, cách chạy tay job cần key (opt-in `workflow_dispatch`, không chạy trên PR từ fork); xác minh: đọc file thấy đủ 3 câu trả lời đó.

## 5. Tài liệu và kiểm tra cuối

- [ ] 5.1 Thay khối "Check that it works" trong `README.md` bằng `bun install` → `bun run doctor` → `bun run smoke` → `bun run preview`; giữ bảng Requirements nhưng trỏ sang doctor cho chi tiết; xác minh: 4 lệnh trong README chạy đúng thứ tự trên máy sạch (hoặc macOS hiện tại).
- [ ] 5.2 Thêm dòng trạng thái CI (badge) vào đầu `README.md`; xác minh: URL badge trỏ đúng repo/nhánh mặc định và hiện trạng thái sau lần chạy đầu.
- [ ] 5.3 Chạy toàn bộ: `bun run doctor && bun run check && bun run smoke && bun run smoke --full`; xác minh: cả 4 exit 0, `git status` không có file sinh ra bị track (`out/`, `public/audio/` đều gitignored).
- [ ] 5.4 Chạy `bun run smoke` hai lần liên tiếp; xác minh: lần hai vẫn exit 0 (idempotent, không phụ thuộc trạng thái `out/`).

## Workflow follow-up

- Job `lint --all` chỉ bật sau khi change `unify-verification-checks` archive và danh sách video fail đã được xử lý.
- Tải font offline (`public/fonts` + `@font-face`) là change riêng nếu CI thường xuyên mất mạng.
