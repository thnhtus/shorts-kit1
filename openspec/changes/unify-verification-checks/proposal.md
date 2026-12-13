# Proposal

## Why

"Video này đã sẵn sàng chưa" đang được cài **bốn lần** với bốn cách trả lời khác nhau: `scripts/lint.ts` (482 dòng, prose), `scripts/lint-promo.ts`, `scripts/preview.ts` (49 khối `add(step, status, detail)`), và `scripts/lib/storyboard.ts` (`{level, message}`). Cùng một dữ liệu, bốn kết luận: preview tự suy lại fact/tts/storyboard bằng logic riêng, nên dashboard và lint có thể nói hai điều khác nhau về cùng một video (kiểm tra TODO shot hiện có 3 cách so khớp chuỗi khác nhau ở 4 file).

Hệ quả đo được: **4/76 key trong `docs/soul/thresholds.json` không được code nào đọc** — `readingHoldSeconds` (§3), `coverGridWidthPx` (§10), `descriptionFirstLineMaxChars`, `descriptionMaxChars` (§11a). Luật có trong docs, có số trong thresholds, nhưng không có gì thi hành: một shot giữ ảnh 2 giây hay caption dài 5.000 ký tự vẫn qua lint.

Thiếu phương tiện cho máy đọc: không có `--json`, không có chế độ chạy toàn bộ video. Vì vậy CI (change `add-ci-and-doctor`) không thể kiểm tra kit, và không ai đo được rule mới thêm vào có phá video cũ hay không.

## What Changes

- Thêm `scripts/lib/checks/`: engine kiểm tra duy nhất, mỗi rule là một hàm thuần nhận `CheckContext` (đã đọc sẵn narration/voice/storyboard/ledger/meta/thresholds) và trả `CheckResult {code, level, stage, message, rule}`. Không đọc file, không in, không `process.exit` bên trong rule. `stage` nói rule đo được lúc nào: `pre` (trước render: script, ledger, storyboard) hay `post-encode` (chỉ đo được trên `*-loud.mp4`/`*-upload.mp4`, ví dụ loudness và true peak; hiện `encode.ts:117-124` đo, lint không đo).
- `bun run lint <id>` trở thành CLI mỏng trên engine: giữ nguyên văn bản output hiện tại **kể cả dòng tóm tắt** `lint <id>: N errors, M warnings` (dashboard đang parse đúng dòng này, `preview.ts:162`), thêm `--json`, `--all`, `--level`.
- `scripts/preview.ts` dùng engine cho các step suy từ rule, xoá logic suy luận trùng; dashboard đọc `bun run lint --json` thay vì parse câu chữ. Các step suy từ file trên đĩa (render, encode, stills, cover, hand-off…) giữ nguyên nhánh kiểm file, khai báo bằng `source: "checks" | "files"` trong `docs/pipeline.json`.
- Thêm `scripts/lib/contracts.ts`: validate `narration.json`, `promo.json`, `storyboard.json`, `docs/facts/*.json` trước khi dùng, thay các `as Narration` / `as Promo` (ví dụ `scripts/lib/narration.ts:54`); vi phạm là error nêu tên file + field.
- Thi hành các threshold đang chết: `readingHoldSeconds` (shot giữ khung đọc được phải đủ dài), `descriptionFirstLineMaxChars` + `descriptionMaxChars` (khi có `out/<id>/caption.txt`). `coverGridWidthPx` không kiểm tra máy được → chuyển số giải thích về prose (`docs/soul/08-cover-and-handoff.md`), khỏi nằm trong `thresholds.json`.
- `bun run lint` không còn dùng đuôi `ref?` tuỳ chọn: mọi kết quả **phải** có `rule` (và `ref` tới key thresholds khi luật là một con số). Hiện 45 message `err(` chỉ có 35 `ref(` và nhiều message nhúng § bằng tay (`(§13)`); task chuẩn hoá toàn bộ, test fail khi một result thiếu `rule`.
- Thêm check vào `bun run check`: mọi key trong `thresholds.json` phải được ít nhất một rule đọc (bỏ comment trước khi quét, chỉ nhận truy cập `T.<key>`/`thresholds["<key>"]`), chống key chết tái xuất.
- Xoá `scripts/lint-promo.ts` (nội dung vào `scripts/lib/checks/promo.ts`) kèm sửa chỗ trỏ tới nó trong `docs/storyboard.md:88`.

**BREAKING** (với chính kit, không với video): 3 key bị bỏ khỏi `thresholds.json` / được thi hành; một số video cũ có thể bắt đầu fail lint vì lần đầu được kiểm tra đúng luật đã có.

## Capabilities

### New Capabilities

- `verification`: một kết luận máy kiểm được cho mỗi video — engine check duy nhất, kết quả máy đọc được, contract của các file input, và mọi con số trong `thresholds.json` đều được thi hành.

### Modified Capabilities

(none)

## Impact

- Code: `scripts/lint.ts`, `scripts/lint-promo.ts` (xoá), `scripts/preview.ts`, `scripts/preview/app.tsx` (hiển thị `code`), `scripts/lib/storyboard.ts` (phần check), `scripts/lib/narration.ts`, mới `scripts/lib/checks/*`, `scripts/lib/contracts.ts`, `scripts/check-thresholds.ts`.
- Dữ liệu: `docs/soul/thresholds.json` (bỏ 1 key, 3 key có chủ), `docs/storyboard.md` (field `read`; sửa câu trỏ `lint-promo`), `docs/soul/08-cover-and-handoff.md` (nhận số `coverGridWidthPx`), `docs/pipeline.json` (`source` + `codes` cho từng step, sửa `_doc` đang định nghĩa builtin là "preview's own logic").
- Lệnh: `bun run lint` (thêm flag), `bun run check` (thêm 1 bước).
- Không đổi: cấu trúc `src/videos/`, hợp đồng `voice.json`, output của render/encode.
