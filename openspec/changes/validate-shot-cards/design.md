# Design

## Context

See proposal.md - Why. Hiện trạng liên quan:

- Card âm thanh đã là "v2": `docs/shots/sfx/*.md` có `kind/name/file/seconds/gain/loudness/licence/use/avoid/pairs`, `seconds` là số, và `scripts/check-sfx.ts` so từng field với `SFX` trong `src/shared/audio/Sfx.tsx` + kiểm file tồn tại. Đây là precedent, không phải ngoại lệ.
- Card chuyển động là "v1": front matter văn xuôi (`name`, `summary`, `use`, `length`, `energy`, đôi khi `tags`/`source`), 10 card không có front matter. `cardIds()` trong `scripts/lib/storyboard.ts` chỉ lấy tên file, nên front matter hiện **không có tác dụng gì với máy**.
- `docs/shots/` không có README; `docs/visuals/README.md` là mẫu index bằng tay (bảng id ↔ file ↔ một dòng).
- Gallery: `src/videos/gallery/Gallery.tsx` map `{Shot, path, note, frames}` + 5 file `*-shots.tsx` export mảng `{Component, label, note, frames}`. Không entry nào nói nó minh hoạ card nào.

## Goals / Non-Goals

**Goals:**
- Front matter của 161 card chuyển động là dữ liệu máy đọc được, có kiểm tra, không mất thông tin văn xuôi hiện có.
- Index `docs/shots/README.md` sinh ra từ chính dữ liệu đó, có bước kiểm "index còn đúng".
- Đo được "bao nhiêu card đã có demo" và "shot có đủ chỗ cho card không".
- Không thêm dependency.

**Non-Goals:**
- Không tự viết demo cho 113 card chưa có (đó là công việc sáng tạo, thuộc change riêng).
- Không đổi nội dung mô tả/nghệ thuật của card; backfill chỉ thêm field máy đọc.
- Không gộp `check-sfx` vào `bun run cards` (nó kiểm thêm phần code, giữ đúng chỗ).
- Không đổi `src/shared/**` hay component nào.

## Decisions

**1. Hợp đồng front matter v2 (giữ văn xuôi, thêm field máy đọc).**

```
name: crash-zoom-punch        # bắt buộc, == tên file, duy nhất toàn thư viện
summary: ...                  # bắt buộc, 1 câu
use: ...                      # bắt buộc, khi nào dùng
energy: high                  # bắt buộc: low | medium | medium-high | high | very-high | n/a
seconds: 3.2                  # bắt buộc, số dương: độ dài tự nhiên của card
energyNote: "..."             # tuỳ chọn: văn xuôi cũ của `energy`
lengthNote: "..."             # tuỳ chọn: văn xuôi cũ của `length`
secondsSource: estimated      # tuỳ chọn: do backfill suy ra, chưa ai xác nhận
tags: [a, b]                  # tuỳ chọn
source: https://...            # tuỳ chọn, phải là URL
```
Lý do: `seconds` là field mà storyboard cần để cảnh báo "shot ngắn hơn card"; `energy` đóng để chọn card theo nhịp. Giữ `energyNote`/`lengthNote` nên không mất câu văn nào — chỉ đổi tên field. Thay thế đã cân nhắc: parse văn xuôi `length`/`energy` mỗi lần đọc (không ổn định, 20+ biến thể ngay hôm nay), hoặc bắt buộc field mới mà bỏ văn xuôi (mất thông tin nghệ thuật).

`seconds` cho card kỹ thuật (`energy: n/a`, 3 card): vẫn bắt buộc, lấy độ dài shot chuẩn của kỹ thuật đó; backfill đánh `secondsSource: estimated` để lộ ra là số chưa được xác nhận.

**2. Backfill là script một lần, dry-run mặc định.**
`bun run cards --backfill` in ra diff dự kiến, `--write` mới ghi. Quy tắc suy: `seconds` = số đầu tiên theo sau bởi `s` trong `length`, nếu không có thì `(\d+)f` chia FPS 30, nếu không có nữa thì median của nhóm + `estimated`. `energy` = map keyword (`very high`→`very-high`, `medium-high`/`medium/high`→`medium-high`, …), không khớp → `medium` + giữ nguyên văn xuôi ở `energyNote`. 10 card thiếu front matter: backfill dựng khối tối thiểu từ đoạn văn đầu (name = tên file, summary = câu đầu, use = "see the card body"), rồi con người rà lại — script in danh sách "needs a human sentence" để không ai tưởng là đã xong.
Thay thế đã cân nhắc: sửa tay 161 file (không làm nổi, không review nổi); để `seconds` optional (mất luôn rule 4).

**3. `bun run check` giữ index đúng bằng cách so sinh lại.**
`scripts/cards.ts --index` ghi `docs/shots/README.md` với header cố định. Bước check đọc lại, sinh lại trong bộ nhớ, so chuỗi; khác → fail kèm hướng dẫn. Cùng cách `check-sfx` giữ docs ↔ code. Thay thế: chỉ cảnh báo (index sẽ mục); hoặc sinh index lúc đọc (docs phải xem được khi không có tool).

**4. Coverage cần khai báo tường minh.**
Gallery không có link tới card (comment chỉ đôi khi), nên đo coverage đòi hỏi khai báo: mỗi entry trong `Gallery.tsx` và 5 file `*-shots.tsx` nhận thêm `card?: string` (`"<folder>/<name>"`, ví dụ `"camera/isometric-pile"`). Coverage = tập card được khai báo. Entry có `card` trỏ vào card không tồn tại → error. Card không được entry nào nhắc → info (mục tiêu dài hạn: 0, nhưng hôm nay ~113).
Thay thế đã cân nhắc: suy từ `path`/`label` bằng regex (đoán sai ngay từ entry đầu), hoặc để gallery tự khai báo trong card (ngược chiều, card không nên biết về demo).

**5. Rule thời lượng nằm ở storyboard, không ở card.**
Card khai `seconds`; rule so trong `checkStoryboard` (đã có timing từ `voice.json`). Mức: **warn**, vì một shot ngắn có thể là chủ ý (cắt giữa card). Nếu `unify-verification-checks` đã xong thì trả `CheckResult` với `code` `storyboard.card-too-short`; nếu chưa, trả `{level, message}` như hiện tại — task ghi rõ thứ tự phụ thuộc.

**6. Vị trí code.**
`scripts/lib/cards.ts`: parse front matter bằng một **YAML con** (scalar + mảng inline như `tags: [a, b]`, `pairs: [x, y]`; 8 card hiện có dạng mảng), không dùng lại regex theo dòng `^([a-z]+): (.*)$` của `check-sfx` vì nó trả mảng thành chuỗi thô. Validate, coverage, sinh index. `scripts/cards.ts`: CLI (`--backfill`, `--write`, `--coverage`, `--index`, `--check`). Không nhét vào `scripts/lib/storyboard.ts` vì storyboard chỉ cần đọc `name`/`seconds`.

## Risks / Trade-offs

- [Rủi ro] Backfill ghi 161 file, diff lớn, dễ che lỗi thật → Giảm thiểu: dry-run in diff, chia 2 commit (thêm field; đổi tên `length`→`lengthNote`), và `git diff --stat` phải khớp số file dự kiến trước khi commit.
- [Rủi ro] Số `seconds` suy ra sai làm rule 4 cảnh báo sai hàng loạt → Giảm thiểu: `secondsSource: estimated` và task rà 20 card có `estimated` trước khi bật rule; coverage report in riêng danh sách estimated.
- [Rủi ro] Index sinh ra làm ồn diff mỗi lần sửa card → Giảm thiểu: index chỉ chứa tên + summary + energy + seconds + demo (một dòng/card), không chứa nội dung card.
- [Đánh đổi] Thêm `card:` vào ~49 entry gallery là sửa tay → Giảm thiểu: script in bảng "entry ↔ card đoán theo comment/tên" để người duyệt nhanh, không tự ghi.
- [Rủi ro] `energy: n/a` mở đường cho card lười → Giảm thiểu: coverage/validate in riêng số card `n/a` (hôm nay 3) để con số không lặng lẽ tăng.

## Migration Plan

1. Viết parser + validator + backfill dry-run, chạy để xem diff (không ghi).
2. `--write` cho 161 card, review, commit riêng.
3. Sinh index, thêm bước check index.
4. Thêm `card:` vào gallery, bật coverage (info).
5. Bật rule thời lượng trong storyboard (warn).
6. Rollback: mỗi bước một commit; bước 1-2 không ảnh hưởng render nên revert an toàn.

## Open Questions

None. Việc tự viết demo cho card chưa có là change riêng, không đổi spec/approach/breakdown ở đây.
