# Tasks

## 1. Schema, loader, scaffold

- [ ] 1.1 Tạo `docs/lang/README.md`: pack là gì, `measured`/`extends`, quy tắc một câu "số đổi theo ngôn ngữ → docs/lang, còn lại → thresholds.json", và giới hạn "không hỗ trợ ngôn ngữ không dấu cách (th/ja/zh)"; xác minh: đọc lại thấy đủ 4 ý.
- [ ] 1.2 Tạo `scripts/lib/lang.ts`: type `LangPack`, `loadLang(code)` (chuẩn hoá BCP-47, thử `xx-yy` → `xx`, merge `extends` nông theo `words`/`numbers`, mảng thay thế), `validatePack()` trả lỗi cho key thiếu/rỗng; xác minh: `bunx tsc --noEmit` xanh.
- [ ] 1.3 Viết `scripts/lib/lang.test.ts`: `vi-VN` → pack `vi`; pack thiếu file → lỗi có đường dẫn; mảng `bannedPhrases` rỗng → lỗi nêu tên key; `extends` override đúng một mảng; xác minh: `bun test scripts/lib/lang.test.ts` xanh với 4 case.
- [ ] 1.4 Tạo `scripts/lang.ts` với `--new <code>` (sinh pack 3 nhóm: `numbers` copy từ `en`, `words` rỗng, `punctuation` copy từ `en`, `measured: false`, `_doc` + `why`), `--check` (validate mọi pack), `--show <code>`; nối `"lang": "bun scripts/lang.ts"` vào `package.json`; xác minh: `bun run lang --new th` tạo `docs/lang/th.json` hợp lệ cú pháp, và in cảnh báo về segmenter.

## 2. Dựng `en.json` và `vi.json` từ dữ liệu hiện có

- [ ] 2.1 Viết script một lần (đặt trong `/tmp`, không commit) đọc `docs/soul/thresholds.json` và sinh `docs/lang/en.json` + `docs/lang/vi.json` từ 13 key hiện có, giữ nguyên `rule`/`why` đã có; xác minh: số cụm trong `en.json` khớp số cụm đang có (`bannedPhrases` 51, `intensifiers` 8, …), in bảng đối chiếu ra màn hình.
- [ ] 2.2 Review `vi.json` bằng tay: mọi danh sách phải là cụm tiếng Việt thật (dùng các video `vi` đã có trong `src/videos/*/narration.json` làm nguồn), `numbers` giữ giá trị hiện tại; xác minh: mỗi danh sách có ít nhất 1 cụm lấy từ kịch bản thật hoặc từ `docs/soul/01`, và `bun run lang --check` xanh.
- [ ] 2.3 Đặt `measured` đúng sự thật: `en` theo ghi chú hiện có trong thresholds (`median` đo trên 1.266 câu Shorts), `vi` để `false` nếu chưa đo; xác minh: đọc file thấy `measured` khớp với `why` đã ghi.

## 3. Nối vào lint, bỏ dữ liệu ngôn ngữ khỏi thresholds

- [ ] 3.1 Chụp output lint hiện tại cho một video `en` (`example`) và một video `vi` (`venus-quay-nguoc` hoặc `lai-suat-thuc`) vào `/tmp/lint-before-<id>.txt`; xác minh: hai file tồn tại và có số dòng đếm được.
- [ ] 3.2 Trong `lint.ts` (hoặc `scripts/lib/checks/story.ts` nếu `unify-verification-checks` đã xong): gọi `loadLang(narration.language)` một lần, truyền `lang` xuống; thay mọi `T.bannedPhrases as string[]`, `T.intensifiers`, `T.pronounOpeners`, `T.universalWords`, `T.silentPunctuation`, `T.bannedMarks`, `T.hookOnlyPhrases`, `T.sourceOnlyEndings`, `T.strongWords`, và 5 ngưỡng câu bằng giá trị trong pack; xác minh: `bun run lint example` khớp `/tmp/lint-before-example.txt`, và video `vi` khớp `/tmp/lint-before-<id>.txt` (hoặc chỉ khác các dòng đã ghi lý do).
- [ ] 3.3 Thay chỗ đọc `n.language.split("-")[0]` cho CTA bằng `lang.words.ctaPhrases`; xác minh: lint trên video `vi` dùng cụm CTA tiếng Việt (thử bằng cách thêm tay một cụm CTA vào dòng cuối của bản copy tạm, kiểm có warn).
- [ ] 3.4 Xoá **24 key** phụ thuộc ngôn ngữ (13 danh sách + 11 ngưỡng số) khỏi `docs/soul/thresholds.json` trong cùng commit với 3.2, và sửa `_doc` của file (đang tự định nghĩa là "Machine-readable half of the SOUL rules" — sau change chỉ còn nửa không phụ thuộc ngôn ngữ, nửa kia ở `docs/lang/`); xác minh: `python3 -c "import json;d=json.load(open('docs/soul/thresholds.json'));print([k for k in d if k in ('bannedPhrases','intensifiers','footageFillers','sentenceOpeners','silentPunctuation')])"` in ra `[]`.
- [ ] 3.5 Error khi thiếu pack: video khai `language: "th"` (thử trên bản copy trong `/tmp` hoặc sửa tạm rồi trả lại) → lint báo `no language pack for "th": create docs/lang/th.json`; xác minh: output chứa đúng tên file cần tạo, không rơi về luật tiếng Anh.
- [ ] 3.6 Warn khi `measured: false`: lint trên video `vi` với `vi.json` `measured:false` → đúng 1 warn trỏ `docs/lessons/style-measurement.md`; xác minh: đếm số dòng warn đó = 1, và khi đặt `measured:true` (thử tạm) → 0.

## 4. Chặn tái phát và tài liệu

- [ ] 4.1 Thêm kiểm tra "thresholds.json không chứa dữ liệu ngôn ngữ": không key nào có giá trị là object mà mọi value là mảng chuỗi và key là tên ngôn ngữ 2 ký tự; nối vào `bun run check` (hoặc mở rộng `scripts/check-thresholds.ts` của change kia nếu đã có); xác minh: thêm tay `"demo": {"value": {"en": ["a"], "vi": ["b"]}}` → check fail; xoá → xanh.
- [ ] 4.2 Cập nhật `README.md`: mục "Languages" (pack ở đâu, `bun run lang --new`, giới hạn segmenter), và Requirements nói ngôn ngữ mặc định lấy từ pack nào; xác minh: grep thấy `docs/lang`, `bun run lang --new`, và câu giới hạn.
- [ ] 4.3 Cập nhật `docs/soul/01-voice-and-structure.md` (§3b: ngưỡng câu đọc từ pack của `language`) và `02-narration-engine.md` (§4: engine + ngôn ngữ); xác minh: cả hai file có câu trỏ `docs/lang/<code>.json`.
- [ ] 4.4 Cập nhật `.claude/skills/sk-improve/SKILL.md` (6 chỗ trỏ `thresholds.json`, trong đó dòng 33 nói rõ "sentence-length keys"): đổi sang "ngưỡng câu → `docs/lang/<code>.json`, còn lại → `thresholds.json`", và sửa bảng "A rule lives in two halves" thành ba nơi; xác minh: `grep -n thresholds.json .claude/skills/sk-improve/SKILL.md` không còn chỗ nào nói ngưỡng câu nằm ở đó.
- [ ] 4.5 Chạy `bun run lint --all` (nếu có) và `bun run check`; xác minh: không có error mới so với trước change, và `bun run lang --check` xanh cho mọi pack.

## 5. Kiểm tra cuối

- [ ] 5.1 `bun run lang --new fr` trong /tmp (hoặc tạo rồi xoá) → pack sinh ra dùng được: đổi `language` của một video nháp sang `fr` và thấy lint báo lỗi "bannedPhrases is empty" chứ không im lặng; xác minh: thông điệp nêu đúng tên key.
- [ ] 5.2 Bảng đối chiếu cuối: `bun run lang --show en` và `--show vi` in ra số cụm mỗi danh sách; xác minh: khớp với bản `thresholds.json` trước khi xoá (dùng `git show HEAD:docs/soul/thresholds.json`).
- [ ] 5.3 `bun run check && bun run lint example && bun run lint lai-suat-thuc`; xác minh: tất cả exit 0 hoặc chỉ còn cảnh báo đã có từ trước change.

## Workflow follow-up

- Segmenter cho ngôn ngữ không dấu cách (th/ja/zh) là change riêng, cần `scripts/lib/text.ts` biết tách từ.
- Đo lại `numbers` cho `vi` theo `docs/lessons/style-measurement.md`, rồi đặt `measured: true` — việc của người làm kênh, không phải của change này.
