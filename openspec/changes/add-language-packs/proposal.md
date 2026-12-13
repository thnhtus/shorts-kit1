# Proposal

## Why

Kit nhận hai ngôn ngữ nhưng không có chỗ nào nói "ngôn ngữ" là gì. Dữ liệu phụ thuộc ngôn ngữ đang **nhét inline trong `docs/soul/thresholds.json`**, trộn với số liệu vật lý:

- 4 key dạng bản đồ `{en: [...], vi: [...]}`: `footageFillers`, `footageCtaPhrases`, `whisperHallucinations`, `sentenceOpeners`.
- 9 key là danh sách **chỉ tiếng Anh**: `bannedPhrases` (50 cụm), `intensifiers`, `hookOnlyPhrases`, `bannedMarks`, `silentPunctuation`, `pronounOpeners`, `universalWords`, `sourceOnlyEndings`, `strongWords.words`.
- 5 key số là ngưỡng **đo trên một ngôn ngữ**: `maxWordsPerSentence`, `medianWordsPerSentence`, `shortSentenceMaxWords/Share`, `veryShortSentenceMaxShare` — `lint.ts` tự thú nhận khi in cảnh báo: "measured in another language; re-measure yours".

`lint.ts` chỉ đọc `language` **một lần** (dòng ~318, cho CTA của footage); mọi luật còn lại chạy với danh sách tiếng Anh bất kể video nói tiếng gì. Vậy một kênh tiếng Việt hôm nay đang được chấm điểm bằng cụm cấm tiếng Anh, và muốn thêm tiếng thứ ba thì phải sửa **24 key** (13 danh sách + 11 ngưỡng số) ở 3 định dạng khác nhau, không có chỗ nào ghi "đã xong".

## What Changes

- Thêm `docs/lang/<code>.json`, một pack cho mỗi ngôn ngữ, ba nhóm: `words` (10 danh sách từ), `punctuation` (dấu im lặng, dấu cấm — tách riêng vì chúng là ký tự, không phải từ), `numbers` (11 ngưỡng đo riêng cho ngôn ngữ), kèm `measured: true|false`.
- `scripts/lib/lang.ts`: `loadLang(code)` theo BCP-47 (lấy phần base: `vi-VN` → `vi`), hỗ trợ `extends` cho biến thể vùng; `narration.language` quyết định pack.
- Di chuyển **24 key** `vi`/`en` hiện có ra `docs/lang/vi.json` và `docs/lang/en.json`; `thresholds.json` chỉ còn số **không phụ thuộc ngôn ngữ** (thời lượng, loudness, safe zone, hình học caption, evidence level…), và `_doc` của nó được sửa lại cho đúng phạm vi mới.
- Missing/incomplete pack là **lỗi nêu tên file**, không im lặng rơi về tiếng Anh: video nói `th` mà chưa có `docs/lang/th.json` → lint nói rõ phải tạo file nào.
- Pack khai `measured: false` (dùng số mặc định của kit) → lint warn một lần: ngưỡng câu chưa đo trên ngôn ngữ này, kèm link `docs/lessons/style-measurement.md`.
- `bun run lang --new <code>`: sinh pack rỗng đúng khoá + `_doc` nói rõ từng danh sách để làm gì và cách đo số.

## Capabilities

### New Capabilities

- `language-packs`: mỗi ngôn ngữ là một pack dữ liệu khai báo được (danh sách từ + ngưỡng câu + mức tin cậy), luật lint đọc pack theo `language` của video, và thiếu/sai pack là lỗi nói rõ chứ không âm thầm dùng luật tiếng Anh.

### Modified Capabilities

(none)

## Impact

- Mới: `docs/lang/README.md`, `docs/lang/en.json`, `docs/lang/vi.json`, `scripts/lang.ts`, `scripts/lib/lang.ts`, `scripts/lib/lang.test.ts`.
- Sửa: `docs/soul/thresholds.json` (bỏ 24 key phụ thuộc ngôn ngữ, sửa `_doc`), `.claude/skills/sk-improve/SKILL.md` (6 chỗ đang trỏ `thresholds.json` cho ngưỡng câu — dòng 29/33/49/90/95/97/109), `scripts/lint.ts` (đọc pack thay vì key phẳng), `scripts/lib/thresholds.ts` (nếu cần `ruleOf` cho key đã chuyển), `scripts/lib/checks/story.ts` (nếu change `unify-verification-checks` đã xong), `README.md` (thêm một mục "Languages"), `docs/soul/01-voice-and-structure.md` + `02-narration-engine.md` (nói ngôn ngữ lấy từ đâu), `package.json` (`lang`).
- Không đổi: `src/**`, engine TTS, pipeline.
- Giới hạn đã biết: `scripts/lib/text.ts` tokenize theo khoảng trắng, nên ngôn ngữ không có dấu cách (th, ja, zh) cần segmenter — **ngoài phạm vi** change này, ghi rõ trong `docs/lang/README.md`.
