# Design

## Context

See proposal.md - Why. Hiện trạng liên quan:

- `scripts/lint.ts` (482 dòng) đọc `narration.json`/`voice.json`/`storyboard.json`/ledger trực tiếp bằng `JSON.parse(...) as X`, chạy toàn bộ rule trong một luồng tuyến tính, gom vào hai mảng `errors`/`warnings`, in `✖`/`warn`, `process.exit(1)`. Bao gồm cả route sang `lintPromo()` khi video không có voice.
- `scripts/preview.ts` (915 dòng) tự suy lại trạng thái từng step: `add("facts", status, detail)` với status `done|todo|warn|fail|unknown`; các nhánh facts/narration/tts/storyboard là bản viết lại của rule trong lint, khác cả câu chữ và tiêu chí.
- `scripts/lib/storyboard.ts` (403 dòng) trả `{level, message}[]` cho riêng storyboard.
- `docs/pipeline.json` đã là nguồn dữ liệu cho danh sách step (`check: "builtin"`), `scripts/lib/thresholds.ts` đã flatten key → value và có `ruleOf(key)` trả về § của rule.
- Các component/script khác: `scripts/check-sfx.ts` và `scripts/check-boundaries.ts` đã là mẫu "kiểm tra chéo giữa docs và code" tốt, giữ nguyên kiểu.

## Goals / Non-Goals

**Goals:**
- Một hàm `runChecks(ctx, stage)` trả về toàn bộ kết quả cho một video; lint CLI, preview và CI đều tiêu thụ đúng kết quả đó.
- Kết quả có `code` ổn định (dùng làm khoá map sang step của preview và làm golden fixture) và `rule` bắt buộc (không có kết quả "vô chủ").
- `--json` và `--all` đủ để một CI job chạy mà không cần parse output người đọc.
- Contract của file input được kiểm tra một lần, ở một chỗ, trước khi rule chạy.

**Non-Goals:**
- Không viết lại nội dung rule đang đúng: hành vi lint giữ nguyên, chỉ đổi chỗ ở và cách trình bày.
- Không thêm dependency runtime mới cho `src/` (bundle của video không được phình vì tooling).
- Không chuyển 9 step mà bằng chứng là artefact trên đĩa (render, encode, stills, cover, normalize, hand-off, ingest, cut, scenes) vào engine; chúng ở lại nhánh kiểm file của preview.
- Không làm UI mới cho dashboard ngoài việc hiện thêm `code`/`rule`.
- Không tự sửa video cũ để qua rule mới; nếu video mẫu fail, đó là phát hiện, xử lý riêng.

## Decisions

**1. Rule là hàm thuần, nhận `CheckContext`, không đọc file.**
`scripts/lib/checks/types.ts`:

```
type Level = "error" | "warn" | "info";
/** `pre`: đo được trước render. `post-encode`: chỉ đo được trên `<id>-loud.mp4`/`<id>-upload.mp4`. */
type Stage = "pre" | "post-encode";
type CheckResult = {code: string; level: Level; stage: Stage; message: string; rule: string; ref?: string};
type Check = {code: string; stage: Stage; rule: string; run: (ctx: CheckContext) => CheckResult[]};
type CheckContext = {
  id: string;
  dir: string;
  meta: VideoMeta;
  narration: Narration | null;   // null với promo không voice
  promo: Promo | null;
  voice: Voice | null;
  storyboard: Storyboard | null;
  ledger: {facts: Fact[]; sources: Source[]} | null;
  thresholds: Thresholds;
  out: {render?: FileInfo; loud?: FileInfo; upload?: FileInfo; cover?: FileInfo; stills: FileInfo[]; caption?: string; pinned?: string};
  files: string[];               // tên file trong src/videos/<id>/
};
```

Lý do: rule thuần thì test được bằng object, không cần fixture thư mục; preview và lint cùng gọi được. Thay thế đã cân nhắc: để rule nhận `id` rồi tự đọc file (giữ nguyên code hiện tại) — loại, vì như vậy engine không tách được khỏi filesystem và không test được.

`rule` là **bắt buộc**, không phải tuỳ chọn như bản đầu: hiện 45 lời gọi `err(` chỉ có 35 `ref(`, phần còn lại nhúng § bằng tay trong câu (`narration.json id is "…" (§13)`). Bắt buộc ở type là cách duy nhất để không có kết quả nào "vô chủ".

**2. `code` là hợp đồng, message không phải.**
`code` có dạng `<nhóm>.<luật>` (`narration.banned-phrase`, `facts.unverified`, `storyboard.todo-shot`, `audio.loudness`). Golden fixture so `code` + `level` + số lượng, không so câu chữ, để sửa câu chữ không phải cập nhật fixture.

**3. `--all` chọn video bằng dữ liệu sẵn có.**
Bỏ qua folder bắt đầu bằng `_` (`_template`, `_template-long`, `_template-promo`) và `gallery`; `example` được tính đủ vì nó là video thật của kit (có `narration.json`, `voice.json` commit). Điều kiện "là video" = có `narration.json` hoặc `promo.json` — dùng lại predicate của `videoArg` trong `scripts/lib/paths.ts`. Hiện có 7 video thoả điều kiện này.

**4. Contract validator tự viết, không dùng zod.**
`scripts/lib/contracts.ts` cung cấp `obj()`, `str()`, `num()`, `bool()`, `arr()`, `oneOf()`, `optional()` và trả `string[]` lỗi có đường dẫn (`scenes[2].lines[0].text`). Lý do: kit chỉ có 4 file input, zod thêm ~13 kB dependency và một style API nữa cho một nhu cầu nhỏ; kit hiện chỉ có 10 dependency runtime. Thay thế đã cân nhắc: zod (dễ hơn, nhưng thêm dependency + phải map lỗi sang văn phong hiện tại), JSON Schema + ajv (nặng hơn, cần thêm bước cho editor autocomplete — hoãn). Ghi chú: nếu sau này cần autocomplete trong editor, JSON Schema sinh từ validator này là bước tiếp theo, không phải việc của change này.

`voice.json` **không** vào danh sách contract chặt: kit tự sinh nó (`bun run tts`/`bun run cut`), nó có `hash` để kiểm tươi, và lần chạy TTS sau có thể thêm field. Cách xử lý: validate đúng các field kit đọc (`hash`, `engine`, `duration`, `words[]`, `lines[]`, `scenes[]`) và **dung nạp field lạ**. Ghi lý do này vào `scripts/lib/contracts.ts` để người sửa sau không "siết cho đẹp" rồi làm gãy TTS.

**5. `thresholds.json` chỉ chứa số máy kiểm được.**
- `readingHoldSeconds` → rule storyboard: `Shot` thêm field optional `read?: "oneImage" | "comparePair" | "tableOrTimeline"`. Khi thiếu, suy ra từ `visual` (`timeline` → `tableOrTimeline`, `satellite-map`/`globe`/`news-photo`/`archive-plate` → `oneImage`). Rule so `end - start` của shot đã timing với ngưỡng; cảnh báo, không phải lỗi (§3 nói "a frame shown for 3.8 s drew a complaint" — warn đúng mức).
- `descriptionFirstLineMaxChars`, `descriptionMaxChars` → rule hand-off, chỉ chạy khi `out/<id>/caption.txt` tồn tại (file này gitignored và không phải lúc nào cũng có).
- `coverGridWidthPx` → bỏ khỏi `thresholds.json`, chuyển thành câu prose trong `docs/soul/08-cover-and-handoff.md`. Lý do: muốn kiểm tra thật phải đo text ở 200 px, tức là render — không thuộc lint. Giữ số trong prose để người đọc vẫn thấy.
- Bước mới trong `bun run check`: `scripts/check-thresholds.ts` quét `scripts/**` + `src/**` và fail nếu một key không được đọc. Quét phải **bỏ comment** trước (nếu không, một key chỉ được nhắc trong `//` hay `/** */` sẽ được tính là "đã dùng" — false pass), và chỉ nhận truy cập thật: `T.<key>`, `thresholds.<key>`, `thresholds["<key>"]`, hoặc tên key lấy ra từ `loadThresholds()`. Cách khác (đã loại): so bằng AST (nặng, không cần) hoặc comment đánh dấu key "không dùng" (mở đường cho key chết quay lại).

**6. Preview map step ↔ code qua `docs/pipeline.json`, mỗi step khai nguồn bằng `source` + `codes`.**
`docs/pipeline.json` có 15 step; chỉ **6** suy từ rule (`facts`, `brief`, `narration`, `tts`, `lint`, `storyboard`), **9** suy từ artefact trên đĩa (`ingest`, `cut`, `scenes`, `stills`, `render`, `cover`, `normalize`, `encode`, `handoff`). Vì vậy mỗi step nhận thêm `source: "checks" | "files"`:

| `source` | Status lấy từ | Step |
|---|---|---|
| `checks` | kết quả engine, lọc theo `codes` | facts, brief, narration, tts, lint, storyboard |
| `files` | `fileInfo()`/`evidence` như hiện tại, **giữ nguyên nhánh cũ** | ingest, cut, scenes, stills, render, cover, normalize, encode, handoff |

`codes` chỉ có nghĩa với `source: "checks"`; `files` giữ `evidence` hiện có. Luật "step không map được code → unknown" **chỉ áp cho `checks`** — áp cho tất cả thì 9 step artefact thành `unknown`, tức dashboard mất trạng thái render/encode. Đây là lỗi của bản design đầu, đã sửa.

Thứ tự suy status cho `checks`: có error → `fail`, có warn → `warn`, không có kết quả nào → `done`, có `unknown` → `unknown`, không đoán. Điều này chỉ thay các nhánh `if (promoOnly) … else if (!n) …` của 6 step trên, không đụng nhánh file.

**7. Preview đọc JSON, không parse câu chữ.**
Hiện `preview.ts:162` bắt output bằng `/lint \S+: (\d+) errors?, (\d+) warnings?/`. Sau change: nút "Run lint" gọi `bun run lint <id> --json` và parse JSON; dòng summary người đọc vẫn được in để không phá công cụ khác, nhưng **không còn ai parse nó trong repo**. Lý do: câu chữ không phải hợp đồng, JSON là. Thay thế đã cân nhắc: giữ regex (mỗi lần đổi câu là một lần dashboard hỏng lặng lẽ).

**8. Giữ nguyên văn bản lint hiện tại.**
Trước khi refactor: chạy `bun run lint` cho toàn bộ video, lưu output vào `scripts/fixtures/lint-<id>.txt` (fixture vàng, commit). Sau refactor: output phải khớp từng dòng, trừ các dòng cố ý đổi (liệt kê trong tasks). Đây là lưới an toàn rẻ nhất cho một refactor 1.000+ dòng.

Fixture có hai điểm phải xử lý ngay từ task 1.1:
- Rule "mould forming" đọc narration của **7 video khác** (`lint.ts:212-224`), nên sửa kịch bản một video có thể làm lệch fixture của video khác. Cách so fixture **bỏ qua** dòng chứa `a mould forming`, ghi lý do trong `scripts/fixtures/README.md`.
- Dòng summary `lint <id>: N errors, M warnings` là hợp đồng với dashboard: fixture phải chứa nó, và test phải khẳng định nó còn đúng dạng.

## Risks / Trade-offs

- [Rủi ro] Refactor lớn (lint + preview + storyboard cùng lúc) làm mất một rule trong lúc chuyển → Giảm thiểu: fixture vàng trước khi sửa (task 1.1), và mỗi rule chuyển xong thì xoá bản cũ ngay trong cùng commit để không có hai nguồn sự thật.
- [Rủi ro] Video cũ bắt đầu fail vì lần đầu được kiểm tra đúng luật (`readingHoldSeconds`, description) → Giảm thiểu: chạy `--all` trên toàn repo như một task, ghi lại danh sách video fail và xử lý từng video một (sửa video hoặc ghi nhận ngoại lệ có lý do trong change khác, không nới ngưỡng).
- [Rủi ro] Preview mất thông tin chi tiết khi chuyển sang engine → Giảm thiểu: `CheckResult.message` vẫn là câu người đọc được như hiện tại, chỉ cấu trúc lại chỗ sinh ra.
- [Đánh đổi] `--json` thêm một hợp đồng nữa phải giữ ổn định → Giảm thiểu: ghi schema trong spec (đã có) và chỉ thêm field, không đổi tên field.
- [Rủi ro] Contract validator tự viết thiếu case → Giảm thiểu: bắt đầu bằng đúng các field đang được code đọc (grep `raw.` trong các script), cộng một test cho mỗi file input; `voice.json` validate lỏng theo design mục 4.
- [Rủi ro] Fixture vàng đỏ vì video khác (rule mould) → Giảm thiểu: so fixture bỏ dòng `a mould forming`, ghi lý do trong `scripts/fixtures/README.md` (design mục 8).
- [Rủi ro] Audio check bị đặt sai chỗ (trước render, không có file để đo) → Giảm thiểu: `stage` bắt buộc trong type `Check`; test khẳng định check `post-encode` không chạy khi chưa có `*-upload.mp4` và không bị tính là thiếu kết quả.
- [Rủi ro] Dashboard mất trạng thái 9 step artefact sau khi bỏ logic cũ → Giảm thiểu: `source` trong `docs/pipeline.json` + test khẳng định render/encode/stills/cover/normalize/hand-off vẫn lấy status từ file khi không có kết quả engine nào.

## Migration Plan

1. Fixture vàng của lint hiện tại (commit), kèm quy tắc so bỏ qua dòng `a mould forming`.
2. Thêm engine (`types.ts` có `stage`/`rule` bắt buộc) + contract, chưa nối vào CLI; test bằng script tạm so `runChecks()` với fixture.
3. Chuyển từng nhóm rule `pre` sang engine theo thứ tự: contracts → narration/story → facts → voice/tts → storyboard → cover/handoff → promo. Mỗi nhóm: xoá code cũ trong `lint.ts` cùng commit.
4. Nhóm audio (`loudness`, `true-peak`, `music-under-voice`, `sfx-count`) chuyển sang engine với `stage: "post-encode"`; `normalize.ts`/`encode.ts` **giữ** việc đo (chúng có file trong tay), nhưng dựng kết quả qua cùng `CheckResult` thay vì tự in và tự `die`.
5. Nối preview: `source`/`codes` trong `docs/pipeline.json`, `checks` lấy từ engine, `files` giữ nhánh cũ, nút Run lint đọc `--json`.
6. Thêm `--json`/`--level`/`--all`, chạy `--all`, xử lý các video fail.
7. Thêm `check-thresholds.ts` (bỏ comment, chỉ nhận truy cập thật) vào `bun run check`.
8. Rollback: mỗi bước là một commit độc lập; bước 1-2 không đổi hành vi nên revert chỉ cần bỏ commit.

## Open Questions

None. Các quyết định còn để mở (JSON Schema cho editor autocomplete, có chấm điểm retention) không đổi spec, approach hay breakdown nên để change sau.
