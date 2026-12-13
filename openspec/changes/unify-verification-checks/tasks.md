# Tasks

## 1. Lưới an toàn trước khi refactor

- [ ] 1.1 Chạy `bun run lint` cho từng video thật trong `src/videos/` (bỏ `_template*`, `gallery`) và lưu output vào `scripts/fixtures/lint-<id>.txt`; mỗi fixture phải chứa dòng summary `lint <id>: N errors, M warnings`; xác minh: mỗi file tồn tại, `grep -c '^lint ' scripts/fixtures/*.txt` bằng số fixture, và `git status` cho thấy chúng được stage như fixture.
- [ ] 1.2 Thêm `scripts/fixtures/README.md` nói rõ fixture là output vàng của lint, chỉ cập nhật khi cố ý đổi rule, **và** hai quy tắc so: (a) bỏ qua mọi dòng chứa `a mould forming` (rule đó đọc narration của 7 video khác — `lint.ts:212-224` — nên fixture sẽ đỏ khi ai đó sửa video khác), (b) luôn khẳng định dòng summary còn đúng dạng; xác minh: đọc lại file thấy đủ 4 ý.
- [ ] 1.3 Liệt kê đầy đủ các field JSON mà code hiện đọc (`grep -n "raw\.\|\.scenes\|\.lines\|\.shots" scripts/*.ts scripts/lib/*.ts`), ghi vào `scripts/lib/contracts.ts` dưới dạng danh sách cần validate, **tách riêng** nhóm `voice.json` (validate lỏng: chỉ field kit đọc, dung nạp field lạ); xác minh: mọi field được grep ra đều xuất hiện trong một trong hai danh sách, hoặc có comment lý do bỏ qua.

## 2. Engine kiểm tra

- [ ] 2.1 Tạo `scripts/lib/checks/types.ts` với `Level`, `Stage`, `CheckResult` (`rule` **bắt buộc**), `Check`, `CheckContext`, `FileInfo` đúng như design; xác minh: `bunx tsc --noEmit` xanh, và thử bỏ `rule` ở một result → tsc báo lỗi.
- [ ] 2.2 Tạo `scripts/lib/checks/run.ts`: `runChecks(ctx, stage)`, `summarize(results)`, helper `res(code, level, rule, message, ref?)`; xác minh: unit test với ctx rỗng trả `[]`, `summarize([])` trả `{errors: 0, warnings: 0}`, và một check `post-encode` không chạy khi `stage === "pre"`.
- [ ] 2.3 Tạo `scripts/lib/checks/context.ts`: dựng `CheckContext` từ `id` (đọc qua các loader hiện có, dùng contract validator, không `as`), điền `out`/`files` từ đĩa; xác minh: một script tạm so `runChecks(dựng ctx cho example, "pre")` với `scripts/fixtures/lint-example.txt` (bỏ dòng `a mould forming`) — khớp, chưa cần nối vào CLI.
- [ ] 2.4 Chuyển nhóm rule narration/story từ `lint.ts` sang `scripts/lib/checks/story.ts` (câu dài, median, banned phrases, intensifiers, hook-only, body-part, date, recap, universal words…), xác minh: diff output với `scripts/fixtures/lint-*.txt` chỉ khác các dòng ghi trong task 3.6.
- [ ] 2.5 Chuyển nhóm fact/ledger sang `checks/facts.ts` (missing id, unverified, contested không caveat, universal word trên evidence yếu), xác minh: `bun run lint example` khớp fixture; xoá code cũ trong `lint.ts` cùng commit.
- [ ] 2.6 Chuyển nhóm voice/tts sang `checks/voice.ts` (hash tươi, audio tồn tại, độ dài, gap giữa dòng), xác minh: fixture khớp; thử một video có `voice.json` cũ (ví dụ `venus-quay-nguoc`) thấy đúng cảnh báo "stale".
- [ ] 2.7 Chuyển nhóm storyboard sang `checks/storyboard.ts`, tái dùng `checkStoryboard` trong `scripts/lib/storyboard.ts` (không viết lại luật), map `{level, message}` → `CheckResult` với `code` `storyboard.*`; xác minh: `bun run storyboard <id>` và `bun run lint <id>` báo cùng số cảnh báo storyboard.
- [ ] 2.8 Nhóm audio sang `checks/audio.ts` với `stage: "post-encode"`: `loudness`, `true-peak`, `music-under-voice`, `sfx-count` — hiện **chỉ** `normalize.ts`/`encode.ts` đo (grep `LUFS|truePeak` trong `lint.ts` = 0 hit), vì cần file `*-loud.mp4`/`*-upload.mp4`. `normalize.ts`/`encode.ts` giữ việc đo nhưng dựng `CheckResult` thay vì tự in và tự `die`; lint **không** gọi nhóm này khi chỉ có bản render thô; xác minh: `bun run encode example` fail như cũ khi file vượt peak (file cắt tay trong /tmp, không commit), và `bun run lint example` không xuất hiện kết quả `audio.*` nào.
- [ ] 2.9 Chuyển nhóm cover/hand-off sang `checks/handoff.ts`, thêm rule mới theo design (mục 5): `descriptionFirstLineMaxChars`, `descriptionMaxChars` khi có `out/<id>/caption.txt`; xác minh: một `caption.txt` dài 4.100 ký tự → 1 error nêu tên file + số ký tự + ngưỡng; file ngắn → 0 error.
- [ ] 2.10 Đưa `lintPromo` vào engine: `checks/promo.ts` gọi `promoProblems`/`checkPromoStoryboard`, trả `CheckResult`; xoá `scripts/lint-promo.ts` **và sửa `docs/storyboard.md:88`** (đang trỏ tới `lint-promo`); xác minh: `bun run lint _template-promo` cho output khớp fixture của chính nó, và `grep -rn lint-promo --include='*.md' --include='*.ts' . --exclude-dir=node_modules` không còn kết quả.
- [ ] 2.11 Thêm rule `storyboard.reading-hold`: `Shot.read?` optional, suy ra từ `visual` khi thiếu, so `end - start` với `readingHoldSeconds[kind]`; cập nhật `docs/storyboard.md` (field `read`, cách suy ra, mức cảnh báo); xác minh: một shot `read: "comparePair"` dài 5 s → 1 warn; dài 9 s → 0 warn.
- [ ] 2.12 Thêm `scripts/check-thresholds.ts`: **bỏ comment** (`//`, `/* */`) trước khi quét, rồi fail khi một key trong `thresholds.json` không được đọc bằng `T.<key>`, `thresholds.<key>`, `thresholds["<key>"]` hoặc qua destructuring của `loadThresholds()`; nối vào `bun run check`; xác minh: thêm key rác chỉ nhắc trong một comment → `bun run check` **vẫn fail** (false pass bị chận); thêm key có `T.<key>` thật → xanh.
- [ ] 2.13 Bỏ `coverGridWidthPx` khỏi `thresholds.json`, thêm số đó vào prose `docs/soul/08-cover-and-handoff.md` (§10) kèm câu "not machine-checkable"; xác minh: `bun run lint example` xanh và `grep coverGridWidthPx` chỉ còn trong docs prose.
- [ ] 2.14 Chuẩn hoá `rule` cho toàn bộ kết quả: mỗi message phải có `rule` (và `ref` tới key khi luật là số). Hiện 45 `err(` so với 35 `ref(`; phần lớn message nhúng § bằng tay (`(§13)`, `(§4)`) — chuyển sang `rule`/`ref` có cấu trúc; xác minh: thêm test fail khi có result thiếu `rule`, và `bun run lint --all --json | jq '[.results[] | select(.rule == null or .rule == "")] | length'` = 0.

## 3. CLI `bun run lint` và preview dùng chung engine

- [ ] 3.1 Rút `lint.ts` thành CLI mỏng: dựng ctx → `runChecks` → in → `exit`; xác minh: `bun run lint example` khớp từng dòng `scripts/fixtures/lint-example.txt`.
- [ ] 3.2 Thêm `--json`: in đúng một JSON object `{id, errors, warnings, results:[{code, level, stage, message, rule, ref}]}` ra stdout, không log khác; xác minh: `bun run lint example --json | python3 -m json.tool` parse được, `jq '.results | length'` khớp số dòng của fixture, và `jq '[.results[] | select(.stage == null)] | length'` = 0.
- [ ] 3.3 Giữ dòng summary người đọc `lint <id>: N errors, M warnings` trong output text (hợp đồng với preview hiện tại và công cụ ngoài); xác minh: `bun run lint example | tail -1` khớp regex `/^lint \S+: \d+ errors?, \d+ warnings?$/`.
- [ ] 3.4 Thêm `--all`: chạy mọi video thật (`narration.json` hoặc `promo.json`), một dòng tóm tắt mỗi video, tổng hợp cuối, exit 1 nếu bất kỳ video có error; xác minh: `bun run lint --all; echo $?` cho 0 hoặc 1 tương ứng, và danh sách video khớp `ls src/videos` trừ `_template*`/`gallery`.
- [ ] 3.5 Thêm `--level error|warn` để lọc output; xác minh: `bun run lint venus-quay-nguoc --level error` chỉ còn dòng error.
- [ ] 3.6 Ghi lại các dòng output cố ý đổi (do `code`/`ref` mới) vào một mục trong `scripts/fixtures/README.md`, cập nhật fixture; xác minh: `git diff scripts/fixtures` chỉ chứa những thay đổi đã liệt kê.
- [ ] 3.7 Sửa `scripts/preview.ts` để 6 step `source: "checks"` lấy kết quả từ engine (không tự suy), map `code` → step qua `codes` trong `docs/pipeline.json`; đồng thời thay `output.match(/lint \S+: (\d+) errors?, (\d+) warnings?/)` ở `preview.ts:162` bằng cách gọi `bun run lint <id> --json` và parse JSON; xác minh: `bun run preview` mở được, dashboard hiện đúng số error lint báo cho cùng video, và trên một video có warning, số warning khớp `jq '.warnings'` của `--json`.
- [ ] 3.8 Xoá các nhánh suy luận trùng trong `preview.ts` (facts/narration/tts/storyboard) và hiển thị `code`/`rule` trong `scripts/preview/app.tsx`; **không đụng** nhánh kiểm artefact (render/encode/stills/cover/normalize/hand-off); xác minh: `wc -l scripts/preview.ts` giảm ít nhất 250 dòng, dashboard vẫn hiện đủ 15 step theo `docs/pipeline.json`, và với `example` đã render đủ file, 9 step artefact vẫn `done` chứ không `unknown`.
- [ ] 3.9 Thêm `source` (`"checks"` cho 6 step, `"files"` cho 9 step) và `codes` cho các step `checks` trong `docs/pipeline.json`; sửa `_doc` đang nói builtin = "verified by the preview's own logic" thành mô tả cặp `source`/`codes`/`evidence`; xác minh: `bun -e "JSON.parse(await Bun.file('docs/pipeline.json').text())"` không lỗi, mọi step có `source` hợp lệ, và một step `checks` không map được code → `unknown` (không đoán `done`).

## 4. Chạy toàn bộ và xử lý kết quả

- [ ] 4.1 Chạy `bun run lint --all` trên toàn repo, ghi danh sách video fail/warn vào mục "lint --all" của body PR (không tạo file trong change folder — OpenSpec archive sẽ mang nó đi, và một file lạ trong artifact dir dễ bị coi là artifact); xác minh: mỗi video một dòng kèm `code` vi phạm, và `find openspec/changes/unify-verification-checks -type f` chỉ có các artifact đã biết.
- [ ] 4.2 Với mỗi video fail vì rule mới (`reading-hold`, `description-*`), quyết định: sửa video hoặc ghi nhận là phát hiện đúng; xác minh: `bun run lint --all` chỉ còn lỗi thuộc loại đã ghi nhận, và mỗi trường hợp có 1 dòng lý do trong body PR.
- [ ] 4.3 Cập nhật tài liệu dùng lệnh: `README.md` (mục Commands/CLI scripts in depth) và `docs/making-a-video.md` (bước lint) với `--json`/`--all`; xác minh: grep thấy cả hai flag trong cả hai file, và lệnh trong docs chạy đúng.

## 5. Test và kiểm tra cuối

- [ ] 5.1 Thêm `scripts/lib/checks/run.test.ts` + `contracts.test.ts` (bun test): ctx rỗng, một narration sai contract, một storyboard có TODO, một caption quá dài; xác minh: `bun test scripts/lib` xanh.
- [ ] 5.2 Thêm `"test": "bun test scripts"` vào `package.json` và gọi nó từ `bun run check`; xác minh: `bun run check` chạy boundaries + sfx + thresholds + test + `tsc --noEmit` và xanh.
- [ ] 5.3 Kiểm tra chéo cuối: `bun run lint --all --json > /tmp/lint-all.json` rồi so số error/warning với output người đọc của cùng lần chạy; xác minh: hai con số khớp nhau tuyệt đối, và mọi entry trong `results` có `code`, `level`, `stage`, `rule` khác rỗng.
- [ ] 5.4 Chạy thử toàn bộ lần cuối trên máy sạch (hoặc `git stash -u` + clone mới): `bun install && bun run check && bun run lint --all`; xác minh: cả ba xanh, không phụ thuộc file `.cache/` hay `out/` còn sót.

## Workflow follow-up

- Sau khi change này archive, change `add-ci-and-doctor` dùng `bun run lint --all --json` làm bước CI; đừng viết lại logic lint trong CI.
