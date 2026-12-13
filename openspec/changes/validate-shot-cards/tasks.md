# Tasks

## 1. Parser và hợp đồng

- [ ] 1.1 Tạo `scripts/lib/cards.ts` với `readCard(file)`, `frontMatter(text)` (YAML con: scalar + mảng inline — 8 card hiện có `tags: [..]`/`pairs: [..]`; **không** chép regex theo dòng của `check-sfx` vì nó làm mảng thành chuỗi thô), `listCards()` trả `{file, folder, fm}[]` cho mọi `.md` dưới `docs/shots/` trừ README/sizes; xác minh: `bun -e "import {listCards} from './scripts/lib/cards'; console.log(listCards().length)"` in ra **169**, và `readCard('docs/shots/sfx/boom.md').fm.pairs` là mảng 3 phần tử.
- [ ] 1.2 Định nghĩa `CARD_ENERGIES = ["low","medium","medium-high","high","very-high","n/a"]` và hàm `validateCard()` trả lỗi có đường dẫn field; xác minh: gọi trên `docs/shots/sfx/boom.md` trả 0 lỗi phần chung, trên `camera/crash-zoom-punch.md` trả lỗi "no front matter".
- [ ] 1.3 Viết `scripts/lib/cards.test.ts` (bun test): card thiếu front matter, `name` ≠ tên file, hai card trùng `name`, `energy` sai từ vựng, `seconds` âm; xác minh: `bun test scripts/lib/cards.test.ts` xanh với 5 case.

## 2. Backfill 161 card

- [ ] 2.1 Viết `backfill()` (dry-run mặc định) trong `scripts/lib/cards.ts`: suy `seconds` từ `length` (số + `s`, rồi `\d+f`/30, rồi median nhóm + `secondsSource: estimated`), map `energy` sang từ vựng và giữ văn xuôi ở `energyNote`, đổi `length` → `lengthNote`; xác minh trên dữ liệu thật: dry-run phải cho **123** card lấy `seconds` từ `Ns`, **18** từ `Nf`/30, **10** card phải dùng median (8 card âm thanh đã có `seconds`, bỏ qua), **7** giá trị `energy` không map được (vd `a low-medium`, `peak (the high…)`) rơi về `medium` + `energyNote`; `git status` vẫn sạch.
- [ ] 2.2 Kiểm tra dry-run trên 5 file mẫu thuộc 5 kiểu (`camera/basic-3d-scene.md`, `typography/word-relay-geometry.md`, `rhythm/trailer-bumper.md`, `ui-entrance/card-stack.md`, `data/chart-live-moves.md`); xác minh: mỗi diff đúng kỳ vọng, ghi lại trong task này bằng cách chạy `bun run cards --backfill | grep -A8 <file>`.
- [ ] 2.3 Chạy `bun run cards --backfill --write`, commit riêng phần **thêm field** (không đổi tên field); xác minh: `bun run cards` chỉ còn lỗi thuộc 10 card thiếu front matter, `git diff --stat` khớp số file dự kiến.
- [ ] 2.4 Xử lý 10 card thiếu front matter bằng tay (summary/use là câu thật, không phải "see the card body"); xác minh: `bun run cards` 0 error.
- [ ] 2.5 Commit riêng phần **đổi tên** `length` → `lengthNote`, `energy` → `energyNote` (nếu còn sót); xác minh: `grep -rn "^length:\|^energy:" docs/shots` chỉ còn `lengthNote`/`energyNote` ngoài scalar `energy`.
- [ ] 2.6 Rà 20 card có `secondsSource: estimated` đầu tiên (theo coverage report), sửa số hoặc bỏ marker khi đã xác nhận; xác minh: `bun run cards --coverage --estimated` in ra đúng số còn lại.

## 3. CLI `bun run cards`

- [ ] 3.1 Tạo `scripts/cards.ts` với các flag `--check` (mặc định), `--backfill`, `--write`, `--coverage`, `--index`, `--estimated`; nối `"cards": "bun scripts/cards.ts"` vào `package.json`; xác minh: `bun run cards --help` (hoặc chạy không flag) in usage ngắn gọn và `bun run cards` exit 0 trên repo đã backfill.
- [ ] 3.2 `--coverage`: in số card có demo / không có, danh sách card chưa có demo theo folder, và bảng entry gallery chưa khai `card`; xác minh: tổng hai số bằng `listCards().length` trừ card âm thanh, và chạy lại cho cùng kết quả (idempotent).
- [ ] 3.3 `--index`: sinh `docs/shots/README.md` gồm header + bảng theo folder (name, summary, energy, seconds, demo có/không) + ghi chú "generated, do not edit by hand"; xác minh: file được tạo, mở ra đọc được, và số dòng bảng = số card chuyển động.
- [ ] 3.4 Bước check index: sinh lại trong bộ nhớ, so với file trên đĩa, fail kèm "run bun run cards --index"; nối `bun scripts/cards.ts --check --index-fresh` vào `bun run check`; xác minh: sửa tay 1 dòng trong `docs/shots/README.md` → `bun run check` fail; chạy `--index` → xanh.

## 4. Nối vào storyboard và lint

- [ ] 4.1 Thêm `card?: string` vào entry gallery (`Gallery.tsx` + 5 file `*-shots.tsx`) cho ~49 shot hiện có, dùng script in bảng gợi ý rồi duyệt tay; xác minh: `bun run cards --coverage` báo 0 entry "không rõ card", và mỗi `card` khai báo đều tồn tại.
- [ ] 4.2 Rule "shot ngắn hơn card": trong `scripts/lib/storyboard.ts` (hoặc `checks/storyboard.ts` nếu `unify-verification-checks` đã xong) so `end - start` với `card.seconds`, warn nêu shot, card, hai độ dài, đường dẫn card; xác minh: `bun run lint example` trên một shot sửa tay thành 1.0 s → 1 warn; trả lại → 0 warn.
- [ ] 4.3 Nếu `unify-verification-checks` đã archive: trả `CheckResult` với `code: "storyboard.card-too-short"`, `stage: "pre"` và `rule` (§9) — cả hai field là bắt buộc trong type sau change đó — rồi thêm code vào `codes` của step Storyboard (step này có `source: "checks"`) trong `docs/pipeline.json`; xác minh: `bun run lint --json | jq '.results[] | select(.code=="storyboard.card-too-short")'` có kết quả trên video thử.
- [ ] 4.4 Cập nhật `docs/storyboard.md` (card `seconds`, cách đọc cảnh báo) và `README.md` (Commands: `bun run cards`, `--backfill`, `--coverage`, `--index`); xác minh: grep thấy cả 4 flag trong README và mục card trong `docs/storyboard.md`.

## 5. Kiểm tra cuối

- [ ] 5.1 `bun run check` phải chạy: boundaries, sfx, thresholds, `cards --check --index-fresh`, test, `tsc --noEmit`; xác minh: tất cả xanh trên repo sạch.
- [ ] 5.2 `bun run cards --check` trên một card bị xoá field bắt buộc (thử trong /tmp, không commit) → fail nêu tên field; xác minh: output chứa tên file + tên field.
- [ ] 5.3 Chạy `bun run lint --all` (nếu đã có) để chắc rule mới không làm fail video nào ngoài dự kiến; xác minh: không có error mới, warn `storyboard.card-too-short` đã được rà và ghi lý do.

## Workflow follow-up

- Việc viết demo cho các card chưa có coverage là change riêng (`add-card-demos`), dựa trên đầu ra `bun run cards --coverage`.
