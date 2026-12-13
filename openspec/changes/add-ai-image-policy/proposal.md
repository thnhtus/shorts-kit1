# Proposal

## Why

Luật licence của kit được viết rất kỹ nhưng chỉ cho ảnh **thu được**: `docs/soul/03-visuals.md` §5 đặt thứ tự PD/CC0 → CC BY → (hỏi) CC BY-SA → không bao giờ CC BY-NC, cấm "scan không rõ licence", cấm "headline/tài liệu/giao diện giả đứng thay cho một luận điểm"; `docs/facts/` bắt mọi asset (`kind` ∈ `image|footage|voice|music|sfx|font`, `scripts/lib/facts.ts:45`) phải có `licence`, và `bun run facts` fail nếu thiếu.

Ảnh **do AI sinh** không nằm trong hệ đó. Hôm nay kit đã khuyên dùng nó — `docs/shots/opening/letterspace-materialize.md`: "for real use real footage / an AI-generated empty shot is recommended" — nhưng:

- Không có `kind`/field nào để ghi một asset là ảnh sinh: `image` không phân biệt ảnh chụp với ảnh sinh, nên licence ghi gì cũng được, và `kind: image` + `licence: "CC0"` là lời khai sai.
- Không có luật dùng: ảnh sinh thay được ảnh thật trong `archive-plate`/`news-photo` (đúng chỗ §5 cấm "tài liệu giả"), không ai chặn.
- Không có nghĩa vụ khai báo: TikTok/YouTube yêu cầu khai nội dung AI khi mô phỏng người/sự kiện thật; `pinned-comment.txt` là chỗ duy nhất có thể chứa dòng đó, và không có gì kiểm.
- `pinned-comment.txt` được viết tay từ ledger (§11b "generate credits from the ledger, never retype them") nhưng không có check: một asset CC BY được dùng mà credit thiếu thì im lặng.

Đây là khoảng trống policy, không phải thiếu tính năng render — nên sửa ở tầng luật + ledger + một check.

## What Changes

- Ledger: thêm field `origin: "captured" | "stock" | "generated"` cho asset `image`/`footage` (bắt buộc — hôm nay chỉ 1 bản ghi thuộc diện này), và khi `generated` thì bắt buộc thêm `generator: {provider, model, date}` + `use: "texture" | "background" | "empty-shot" | "illustration"`; `bun run facts` fail nếu thiếu. Không dùng `kind` mới, vì `kind` đang nói loại media, không nói nguồn gốc.
- Luật dùng trong §5: ảnh sinh **không** được là bằng chứng về một sự kiện, người, tài liệu hay headline thật; không dùng trong visual type `archive-plate`, `news-photo`, `talking-head`; được dùng cho texture/nền/empty shot/minh hoạ trong `illustrated-scene`, `text-as-image`, `3d-explainer`, `b-roll` (khi là nền).
- Check mới: video có scene với visual type thuộc nhóm bằng chứng mà ledger của video dẫn một asset `generated` → error; asset `generated` có `use: "evidence"` (hoặc thiếu `use`) → error.
- Khai báo: video dùng asset `generated` phải có dòng khai báo trong `out/<id>/pinned-comment.txt` (và trong caption theo bảng nền tảng ở §11b) → lint error nếu thiếu.
- Credit từ ledger: mọi asset có `attribution` (CC BY/CC BY-SA) mà video dẫn qua fact phải xuất hiện verbatim trong `pinned-comment.txt` → lint error nếu thiếu (biến kỷ luật §11b thành check).
- Tài liệu: `docs/soul/03-visuals.md` §5 (luật dùng + khai báo), `docs/facts/README.md` (field mới + bảng `use`), `docs/soul/08-cover-and-handoff.md` §11b (dòng khai báo AI + bảng nền tảng nào bắt buộc), `sk-facts`/`sk-handoff` (bước khai).

## Capabilities

### New Capabilities

- `imagery-licensing`: nguồn gốc của mọi asset hình ảnh là dữ liệu bắt buộc trong ledger, ảnh do AI sinh có luật dùng và nghĩa vụ khai báo kiểm được, và credit dẫn từ ledger được đối chiếu với file hand-off.

### Modified Capabilities

(none)

## Impact

- Mới: `scripts/lib/licensing.ts` (+ test), rule trong `scripts/lib/checks/handoff.ts` hoặc `facts.ts` (tuỳ change `unify-verification-checks`).
- Sửa: `scripts/lib/facts.ts` (field + validate), `docs/facts/sources.json` (**chỉ 1 bản ghi cần `origin`**: `s-0002` `kind: image`, Sentinel-2 CC BY 4.0 → `origin: "stock"`; 5 bản ghi `music` không bắt buộc, 4 bản ghi không `kind` đều là nguồn chữ (NASA, 2 paper, 1 sách)), `docs/facts/README.md`, `docs/soul/03-visuals.md`, `docs/soul/08-cover-and-handoff.md`, `scripts/lint.ts`, `.claude/skills/sk-facts/SKILL.md`, `.claude/skills/sk-handoff/SKILL.md`.
- Không đổi: pipeline render, `src/shared/**`; kit **không** gọi model sinh ảnh nào — asset vẫn do người đưa vào.
- Phụ thuộc: nếu `unify-verification-checks` chưa xong, rule nằm trong `bun run facts` + một bước trong `bun run lint` như hiện tại; task ghi rõ thứ tự.
