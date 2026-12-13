# Proposal

## Why

`docs/shots/` là thư viện lớn nhất của kit: **169 card** (161 card chuyển động + 8 card âm thanh) trong 11 nhóm. Nhưng chỉ card âm thanh có hợp đồng được máy kiểm: `scripts/check-sfx.ts` bắt buộc `kind: "sfx"` cộng `name/file/seconds/licence/use/avoid` (`gain` là tuỳ chọn), so từng field với `src/shared/audio/Sfx.tsx`, và fail nếu một card trỏ vào file không tồn tại. 161 card còn lại:

- **10 card không có front matter** (`camera/steep-tilt-glide.md`, `camera/crash-zoom-punch.md`, `rhythm/trailer-bumper.md`, …) — `cardIds()` chỉ đọc tên file nên chúng vẫn được chấp nhận làm `card` trong storyboard.
- Field không đồng nhất: `name` 159, `use` 159, `summary` 151, `length` 151, `energy` 151, `tags` 80, `source` 35. Cùng một field mang văn xuôi tự do, không parse được: `energy` có 20+ biến thể ("medium", "medium-high (continu…", "A medium / B medium-…"), `length` có "about 6.0s", "96-150 frames", "n/a (technique card…".
- Không có index: `docs/shots/` không có README, nên người (và agent) chọn card bằng cách `ls` 169 file.
- Không ai biết card nào **chưa có demo**: gallery có 49 shot cho 161 card chuyển động — khoảng 70% thư viện là lời mô tả chưa từng được render.

Kết quả: một card có thể mục, thiếu field, hoặc mô tả dài 6 s trong khi shot dùng nó chỉ 2 s — và không có gì báo. Đây là mở rộng trực tiếp của pattern `check-sfx` đã có trong repo, không phải cơ chế mới.

## What Changes

- Định nghĩa hợp đồng front matter cho **mọi** card, cùng chuẩn với card âm thanh (8 card đã đúng chuẩn này) (đã là bản "v2" của thư viện): field bắt buộc `name`, `summary`, `use`, `energy` (từ vựng đóng), `seconds` (số), cộng `kind` cho card đặc biệt; `length`/`energy` dạng văn xuôi được giữ thành `lengthNote`/`energyNote` để không mất thông tin.
- `bun run cards`: validate toàn bộ thư viện card (front matter, `name` ↔ tên file, trùng tên giữa các nhóm, `seconds` là số dương, `energy` thuộc từ vựng, `source` nếu có phải là URL), exit 1 khi có vi phạm. `--coverage` in bảng card ↔ demo. `--index` sinh `docs/shots/README.md`.
- Script một lần `bun run cards --backfill` suy `seconds`/`energy` từ văn xuôi hiện có và ghi lại, để 161 card chuyển động được nâng cấp cơ học (8 card âm thanh đã đúng chuẩn) (diff review một lần) thay vì sửa tay.
- `docs/shots/README.md`: index theo nhóm (tên, một dòng, năng lượng, độ dài, có demo hay không), sinh từ front matter; `bun run check` fail nếu index lệch (y như `check-sfx` giữ code ↔ docs khớp).
- Storyboard dùng `seconds` của card: shot có `card` ngắn hơn `seconds` của card → cảnh báo (§9: motion phải có chỗ để đọc).
- Giữ `check-sfx` nguyên trạng cho card âm thanh (nó kiểm thêm code `Sfx.tsx`); `bun run cards` không lặp lại phần so với code, chỉ kiểm phần front matter dùng chung.

**BREAKING** (với chính thư viện, không với video đang render): 10 card thiếu front matter và mọi card có `seconds`/`energy` sai dạng sẽ fail `bun run cards` cho tới khi backfill xong.

## Capabilities

### New Capabilities

- `shot-library`: thư viện card chuyển động — hợp đồng front matter máy kiểm được, index sinh tự động, độ phủ demo đo được, và ràng buộc thời lượng giữa card và shot dùng nó.

### Modified Capabilities

(none)

## Impact

- Mới: `scripts/cards.ts`, `scripts/lib/cards.ts`, `docs/shots/README.md` (sinh ra), test `scripts/lib/cards.test.ts`.
- Sửa: 161 file card chuyển động trong `docs/shots/**` (front matter, do backfill), `scripts/lib/storyboard.ts` + `scripts/lib/checks/storyboard.ts` (rule thời lượng card), `package.json` (`cards`, và `check` thêm bước), `docs/storyboard.md` (nói về `seconds` của card), `README.md` (Commands).
- Không đổi: `src/shared/**`, `src/anim/**`, gallery code (chỉ đọc để đối chiếu coverage), `check-sfx` hiện có.
- Phụ thuộc: change `unify-verification-checks` cho `CheckResult`/`codes` nếu rule card được đưa vào lint (task 4.3); nếu change đó chưa xong, rule nằm trong `bun run cards` và `bun run storyboard` trước.
