# Tasks

## 1. Ledger: origin, generator, use

- [ ] 1.1 Mở rộng `Source` trong `scripts/lib/facts.ts` với `origin?`, `generator?: {provider, model, date}`, `use?`; thêm hằng `ORIGINS = ["captured","stock","generated"]`, `GENERATED_USES = ["texture","background","empty-shot","illustration"]`; xác minh: `bunx tsc --noEmit` xanh.
- [ ] 1.2 Thêm validate: `kind ∈ {image, footage}` mà thiếu `origin` → error; `origin` ngoài danh sách → error; `origin: "generated"` thiếu `generator` (đủ 3 field) hoặc thiếu `use`/`use` lạ → error; `origin: "generated"` mà có `attribution` dạng tên nhiếp ảnh gia → error "record contradicts itself"; xác minh: `bun run facts` fail trên một bản ghi thử trong `/tmp`, xanh trên ledger thật sau task 1.3.
- [ ] 1.3 Viết lại `docs/facts/sources.json`: thêm `origin: "stock"` cho `s-0002` (Sentinel-2 cloudless 2016 qua EOxCloudless, CC BY 4.0 — ảnh của bên thứ ba, không phải kit tự chụp), giữ nguyên 5 `music` và 4 nguồn chữ (không có `kind`); xác minh: `bun run facts` 0 error, `python3 -m json.tool` parse được, và `python3 -c "import json;print([s['id'] for s in json.load(open('docs/facts/sources.json')) if s.get('kind') in ('image','footage') and not s.get('origin')])"` in ra `[]`.
- [ ] 1.4 Cập nhật `docs/facts/README.md`: bảng field thêm `origin`/`generator`/`use`, phần "What validation checks" thêm 4 luật mới, ví dụ một record `generated` đầy đủ, và câu "mọi asset dùng trong video phải có mặt trong ledger, kể cả ảnh nền"; xác minh: đọc lại thấy đủ 4 mục, ví dụ parse được.

## 2. Luật dùng và nghĩa vụ khai báo

- [ ] 2.1 Tạo `scripts/lib/licensing.ts`: `EVIDENCE_VISUALS = ["archive-plate","news-photo","talking-head"]`, `videoAssets(id, ledger)` (truy `facts[].usedIn[].video === id` → `sources[]`), `checkGeneratedUse(ctx)` trả lỗi khi video dẫn asset `generated` mà có scene mang visual type bằng chứng; xác minh: unit test trong `scripts/lib/licensing.test.ts` với một ledger giả + narration giả → 1 lỗi đúng tên scene/asset.
- [ ] 2.2 `checkDisclosure(fileText, assets)`: bắt buộc có dòng khai báo (regex vi/en) khi có asset `generated`; `checkCredits(fileText, assets)` so `attribution` verbatim, warn khi credit thừa; xác minh: 5 case test (thiếu khai báo, có khai báo, thiếu credit, đủ credit, credit thừa) xanh trong `bun test scripts/lib/licensing.test.ts`.
- [ ] 2.3 Nối vào lint: nếu `unify-verification-checks` đã xong → trả `CheckResult` với `code: "licensing.generated-as-evidence"`, `"licensing.disclosure-missing"`, `"licensing.credit-missing"`, `"licensing.credit-unused"`, mỗi kết quả kèm `stage: "pre"` và `rule` (§5 / §11b) vì hai field đó bắt buộc; nếu chưa → gọi trong `lint.ts` như một nhóm rule mới; xác minh: `bun run lint example` không có lỗi mới (example không dùng asset generated), và một video thử có asset generated thiếu khai báo → đúng 1 error.
- [ ] 2.4 Chỉ chạy check hand-off khi file tồn tại (như các rule hand-off khác); nếu chưa có `pinned-comment.txt` thì không báo thiếu credit (tránh đỏ mọi video chưa hand-off); xác minh: video chưa có file → 0 lỗi licensing; có file thiếu dòng → 1 lỗi.

## 3. Luật và tài liệu

- [ ] 3.1 `docs/soul/03-visuals.md` §5: thêm mục "Generated imagery" — được dùng cho gì, không được làm bằng chứng, không dùng trong 3 visual type bằng chứng, phải khai báo, phải ghi model/ngày/use vào ledger; xác minh: mục tồn tại, mỗi khẳng định khớp một requirement trong spec.
- [ ] 3.2 `docs/soul/08-cover-and-handoff.md` §11b: thêm dòng khai báo AI vào mẫu `pinned-comment.txt` và bảng nền tảng (TikTok / YouTube / Reels) nói nền tảng nào bắt buộc bật nhãn trong app; xác minh: bảng có 3 dòng, mẫu pinned comment có chỗ cho dòng khai báo.
- [ ] 3.3 `docs/shots/opening/letterspace-materialize.md` (và 2 card khác nhắc ảnh AI): sửa câu gợi ý để trỏ `docs/soul/03-visuals.md` §5 "Generated imagery"; xác minh: grep "AI-generated" trong `docs/shots` chỉ còn các câu có trỏ §5.

## 4. Skills

- [ ] 4.1 `.claude/skills/sk-facts/SKILL.md`: thêm bước "asset hình ảnh: khai `origin`, và nếu `generated` thì `generator` + `use`" kèm ví dụ 3 dòng; xác minh: đọc lại thấy bước này nằm trong phần ghi ledger.
- [ ] 4.2 `.claude/skills/sk-handoff/SKILL.md`: thêm bước "sinh credit + dòng khai báo từ ledger bằng id, không gõ lại; kiểm bằng `bun run lint <id>` trước khi dán"; xác minh: đọc lại thấy bước này và câu "never retype" vẫn còn.

## 5. Kiểm tra cuối

- [ ] 5.1 Thêm fixture test cho 2 rule mới **trước** khi trông đợi dữ liệu thật (hôm nay không video nào dẫn `s-0002` và `out/example/` không có `pinned-comment.txt`, nên rule sẽ vào repo mà chưa từng chạy): `tests`/`scripts/lib/licensing.test.ts` dựng ledger giả + pinned comment giả cho 4 case (thiếu khai báo, đủ khai báo, thiếu credit CC BY, credit thừa); xác minh: `bun test scripts/lib/licensing.test.ts` xanh và 4 case cho đúng level.
- [ ] 5.2 Dựng một video thử trong `/tmp` (hoặc dùng video nháp) với ledger giả: asset `generated`, một scene `illustrated-scene` và một scene `news-photo`; xác minh: lint báo đúng 1 error `generated-as-evidence` nêu scene `news-photo`; đổi scene đó sang `illustrated-scene` → 0 error.
- [ ] 5.3 Thêm `pinned-comment.txt` cho video thử: (a) thiếu dòng khai báo → error; (b) thêm dòng khai báo → hết error; (c) thêm asset CC BY có `attribution` vào ledger và dẫn qua fact, không dán chuỗi đó → error in đúng chuỗi cần dán; dán vào → hết.
- [ ] 5.4 `bun run facts && bun run check && bun run lint example`; xác minh: cả ba xanh, và `git status` không có file lạ.
