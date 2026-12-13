# Design

## Context

See proposal.md - Why. Hiện trạng:

- `scripts/lib/facts.ts`: `Source` có `kind?`, `licence?`, `attribution?`, `modified?`; `ASSET_KINDS = ["image","footage","voice","music","sfx","font"]`; validate: asset có kind mà thiếu `licence` → error; thiếu `url` (trừ "own …") → warn. `docs/facts/sources.json` hiện có 10 bản ghi: 5 `music`, 1 `image`, 4 không kind.
- `Fact.usedIn: [{video, scenes}]` là cầu duy nhất từ video → fact → source. Không có `usedIn` trên source.
- `out/<id>/pinned-comment.txt` do agent viết theo §11b "generate credits from the ledger, never retype them" — kỷ luật, không có check. `preview.ts` chỉ kiểm file tồn tại/không rỗng.
- `docs/soul/03-visuals.md` §5: "Licence order (applies to every visual type)" + "No fake headlines, documents or interfaces standing in for a point" — chưa nói gì về ảnh sinh.
- 3 card trong `docs/shots/` đã nhắc ảnh AI như gợi ý thực dụng (proposal dẫn 1).

## Goals / Non-Goals

**Goals:**
- Không thể ghi một ảnh AI vào ledger mà không khai model/ngày/use, và không thể dùng nó làm bằng chứng.
- Dòng khai báo + credit trong file sẽ đăng được đối chiếu tự động với ledger.
- Luật viết một chỗ (§5), dữ liệu một chỗ (ledger), check một chỗ.

**Non-Goals:**
- Không gọi model sinh ảnh/video (không API, không key, không tải model). Kit vẫn chỉ nhận file.
- Không phán đoán "ảnh này trông như AI" — không có detector, và không cần: `origin` là khai báo của người.
- Không đặt luật pháp lý thay cho luật của nền tảng/quốc gia; §5 nói nguyên tắc, bảng nền tảng ở §11b nói yêu cầu cụ thể.
- Không chặn ảnh sinh trong `illustrated-scene` (đó là chỗ nó hữu ích nhất).

## Decisions

**1. `origin` là field của source, không phải `kind` mới.**
`kind` đang nói loại media (`image`, `footage`, …) và được dùng ở 3 chỗ (`validateLedger`, README, preview). Thêm `kind: "image-generated"` sẽ làm mọi chỗ kiểm `kind === "image"` sai và trộn hai chiều dữ liệu.
`origin` bắt buộc khi `kind ∈ {image, footage}`; giá trị `captured | stock | generated`. Bản ghi cũ thiếu `origin` → **error** (không warn), vì đây là luật licence (tag **[hard]** trong SOUL). Chi phí migration thực tế = **1 bản ghi**: ledger có 10 source, nhưng 5 là `music`, 4 là nguồn chữ không có `kind`, và chỉ `s-0002` (Sentinel-2, CC BY 4.0) là `image`.

Kiểm "record contradicts itself" phải kiểm được bằng máy: **có** `generator` mà `origin` là `captured`/`stock` → error; **không có** `generator` mà `origin: generated` → error. Không dùng tiêu chí mơ hồ kiểu "thiếu capturing context" vì không có field nào định nghĩa nó.

**2. `generated` kéo theo `generator` và `use`.**

```json
{
  "id": "s-0011",
  "kind": "image",
  "origin": "generated",
  "generator": {"provider": "…", "model": "…", "date": "2026-12-10"},
  "use": "background",
  "licence": "output of <provider> under its commercial terms of 2026-11-01; no third-party material prompted",
  "url": "https://…/terms",
  "publisher": "…",
  "accessed": "2026-12-10",
  "modified": "cropped, colour-graded"
}
```
`use` ∈ `texture | background | empty-shot | illustration`. Không có `use: "evidence"` — luật "không làm bằng chứng" thể hiện bằng việc **không tồn tại giá trị đó** cộng với rule 3 dưới đây. Lý do thêm `use`: một ảnh nền và một ảnh minh hoạ có rủi ro khác nhau, và `use` cho phép báo cáo "video này đang dựa vào ảnh sinh ở mức nào".

**3. Rule "không dùng làm bằng chứng" kiểm qua visual type của scene.**
Cầu nối: `facts[].usedIn[].video` → video; `facts[].sources[]` → source có `origin: "generated"`. Tập visual type bằng chứng: `archive-plate`, `news-photo`, `talking-head` (3 type mà §5 định nghĩa là "a real artefact / images of the event itself / a filmed take"). Video vừa dẫn asset generated vừa có scene mang một trong 3 type đó → **error** nêu video, scene, asset id.
Giới hạn phải nói thật: nếu ảnh sinh chưa được dẫn qua một fact nào thì cầu này không thấy nó — vì vậy rule 4 (khai báo) là lưới thứ hai, và `docs/facts/README.md` ghi "mọi asset dùng trong video phải có mặt trong ledger, kể cả ảnh nền".
Thay thế đã cân nhắc: quét `public/` để tìm file ảnh không có trong ledger (không biết file nào được dùng ở scene nào — `staticFile` là chuỗi động); hoặc để người tự khai trong `storyboard.json` (thêm field cho 170 shot, không ai điền đủ).

**4. Khai báo và credit kiểm trên file hand-off.**
Trong `out/<id>/pinned-comment.txt` (và `caption.txt` nếu nền tảng yêu cầu — bảng ở §11b):
- có asset `generated` được dẫn → phải có một dòng khớp `/AI[- ]generated|tạo bằng AI|hình minh hoạ do AI/i`; thiếu → error nêu asset.
- mọi source có `attribution` và được video dẫn (qua fact) → chuỗi `attribution` phải xuất hiện **verbatim** trong file; thiếu → error in ra đúng chuỗi cần dán.
- credit có mà video không dẫn asset đó → warn (đúng bài học §11b: một cổng từng đòi credit cho track không còn dùng).
Kiểm trên file thật, không kiểm trên ý định — vì file này là thứ được dán lên nền tảng.

**5. Nền tảng nào bắt buộc khai báo: bảng trong docs, không phải code.**
§11b thêm bảng: TikTok (AI-generated content label, bắt buộc khi mô phỏng thật), YouTube (altered/synthetic disclosure trong Studio), Reels (label). Code không cố mô hình hoá luật của từng nền tảng: mức tối thiểu là **luôn có dòng khai báo trong pinned comment** khi có asset generated; nền tảng nào cần thêm thì người đăng bật nhãn trong app.
Lý do: luật nền tảng đổi; nhúng vào code là tạo một nguồn sự thật thứ hai sẽ mục.

**6. Vị trí code.**
`scripts/lib/licensing.ts` chứa: `EVIDENCE_VISUALS`, `GENERATED_USES`, `videoAssets(id, ledger)` (truy qua `facts[].usedIn`), `checkDisclosure()`, `checkCredits()` — trả `CheckResult[]` nếu `unify-verification-checks` đã xong, ngược lại trả `{level, message}[]`. Phần validate field của source nằm trong `scripts/lib/facts.ts` (nơi đã có luật ledger), không tách đôi.

## Risks / Trade-offs

- [Rủi ro] `origin` bắt buộc làm `bun run facts` đỏ ngay sau change → Giảm thiểu: task migration thêm `origin` cho 10 bản ghi hiện có trong cùng commit với schema (1 `image` cần quyết định thật: đó là ảnh gì, `captured` hay `generated`).
- [Rủi ro] Cầu "video → asset" yếu (phải có fact) → Giảm thiểu: ghi rõ trong `docs/facts/README.md`; rule khai báo là lưới thứ hai; nếu sau này có `usedIn` trên source thì siết được (để change khác).
- [Rủi ro] Kiểm bằng regex dòng khai báo dễ lách/lệch ngôn ngữ → Giảm thiểu: chấp nhận (đây là khai báo cho người đọc, không phải pháp lý); regex đa ngôn ngữ vi/en và task có case thử.
- [Đánh đổi] Thêm nghĩa vụ giấy tờ cho một tính năng đang tiện → chấp nhận: đó là toàn bộ điểm của luật licence trong kit; §5 đã là **[hard]**.
- [Rủi ro] Người dùng thấy phiền vì bị bắt khai ảnh AI là "của mình" → Giảm thiểu: `use: "illustration"` + licence "own, generated" là đường hợp lệ ngắn nhất, ghi ví dụ trong `docs/facts/README.md`.

## Migration Plan

1. Thêm `origin`/`generator`/`use` vào type + validate, viết lại 10 bản ghi hiện có (chỉ 1 bản ghi `image` phải quyết định nguồn gốc).
2. `scripts/lib/licensing.ts` + check khai báo/credit, nối vào lint (hoặc `bun run facts` nếu lint chưa refactor).
3. Cập nhật §5 và §11b + `docs/facts/README.md`.
4. Cập nhật `sk-facts` (bước ghi asset) và `sk-handoff` (bước sinh credit/khai báo từ ledger).
5. Rollback: bước 1 là commit riêng (schema + data); bước 2 là commit riêng (check). Revert bước 2 là luật ngừng thi hành nhưng dữ liệu không hỏng.

## Open Questions

None. `usedIn` trên source (để cầu video → asset mạnh hơn) là change riêng nếu cần.
