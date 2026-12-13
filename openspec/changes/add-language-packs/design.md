# Design

## Context

See proposal.md - Why. Hiện trạng:

- `docs/soul/thresholds.json` (76 key) trộn hai loại: số vật lý/không phụ thuộc ngôn ngữ (loudness, safe zone px, `musicUnderVoiceDb`, `resultsMinSample`, …) và dữ liệu ngôn ngữ (24 key: 13 danh sách + 11 ngưỡng số).
- `scripts/lib/thresholds.ts` flatten `{value, rule, why}` → `key → value`, có `ruleOf(key)` trả §. `lint.ts` đọc `T.<key>` khắp nơi; chỉ một chỗ đọc `n.language` (CTA của footage, dòng ~318: `(n.language ?? "en").split("-")[0]`).
- `scripts/lib/text.ts` tokenize theo khoảng trắng (`text.split(/\s+/)`), Unicode-aware cho dấu câu — đúng cho vi/en, sai cho ngôn ngữ không dấu cách.
- `narration.json` có `language` (BCP-47); lint warn nếu thiếu (dòng 56).
- `docs/lessons/style-measurement.md` đã là phương pháp đo ngưỡng câu; change này chỉ trỏ tới nó.

## Goals / Non-Goals

**Goals:**
- Thêm ngôn ngữ = thêm một file, không sửa code.
- Không còn luật tiếng Anh áp lên video tiếng khác mà không ai biết.
- Nói rõ "ngưỡng này đã đo trên ngôn ngữ này chưa".

**Non-Goals:**
- Không thêm segmenter cho ngôn ngữ không dấu cách (th/ja/zh): tokenize vẫn theo khoảng trắng; `docs/lang/README.md` ghi rõ giới hạn này và change sau mới làm.
- Không dịch tài liệu luật (`docs/soul/*`) sang ngôn ngữ khác; luật vẫn viết tiếng Anh, dữ liệu mới tách theo ngôn ngữ.
- Không đổi engine TTS, không đổi caption hai ngôn ngữ (§7e).
- Không tự "đoán" ngôn ngữ từ nội dung; `narration.language` là khai báo.

## Decisions

**1. Vị trí và hình dạng pack: `docs/lang/<code>.json`.**

```json
{
  "_doc": "Luật đọc pack, giới hạn (không có segmenter), cách đo số.",
  "code": "vi",
  "name": "Vietnamese",
  "measured": false,
  "extends": null,
  "words": {
    "fillers": ["ừm", "ừ", "ờ", "..."],
    "ctaPhrases": ["theo dõi", "đăng ký", "..."],
    "whisperHallucinations": ["ghiền mì gõ", "..."],
    "sentenceOpeners": ["và", "thì", "nhưng", "..."],
    "bannedPhrases": ["let's dive in", "..."],
    "intensifiers": ["really", "..."],
    "hookOnlyPhrases": ["hello", "xin chào mọi người", "..."],
    "pronounOpeners": ["it", "nó", "..."],
    "universalWords": ["everyone", "ai cũng", "..."],
    "sourceOnlyEndings": ["recalls", "theo"],
    "strongWords": {"max": 0, "words": [], "allowedScenes": ["hook", "payoff"]},
  },
  "punctuation": {
    "silent": [",", ";", ":", "—", "–"],
    "banned": [":", "—", "–", " - ", "etc."]
  },
  "numbers": {
    "maxWordsPerSentence": 25,
    "medianWordsPerSentence": 16,
    "shortSentenceMaxWords": 7,
    "shortSentenceMaxShare": 0.13,
    "veryShortSentenceMaxShare": 0.04,
    "maxDatesPerScene": 2,
    "maxDatesPerVideo": 8,
    "maxParallelRun": 3,
    "repeatGramSize": 4,
    "maxSilentInLongSentence": 0,
    "intensifiersMax": 1
  },
  "why": { "medianWordsPerSentence": "…" }
}
```
Lý do đặt `docs/lang/` (không phải `scripts/`): đây là dữ liệu của kênh, người sửa là người làm nội dung, cùng loại với `docs/soul/`. `_doc`/`why` giữ tinh thần "số phải có lý do" của `thresholds.json`. Thay thế đã cân nhắc: một file `docs/lang.json` chứa mọi ngôn ngữ (file 500 dòng khó review, conflict khi hai người sửa hai ngôn ngữ); hoặc để nguyên trong `thresholds.json` với key `lang.*` (vẫn trộn hai loại dữ liệu, đúng cái đang gây lỗi).

**2. `extends` cho biến thể vùng.**
`pt-BR` không có pack → thử `pt-br` → `pt` → báo lỗi. Pack biến thể có thể `extends: "pt"` và chỉ override phần khác (ví dụ `bannedPhrases`). Merge nông theo nhóm `words`/`numbers`, mảng **thay thế** không cộng dồn (cộng dồn tạo danh sách không ai đọc hết). Thay thế: chỉ hỗ trợ đúng base code (đơn giản hơn nhưng ép copy cả pack cho một khác biệt nhỏ).

**3. Không fallback im lặng — nhưng có "thiếu danh sách" vs "thiếu pack".**
- Không có file pack → **error**: `no language pack for "th": create docs/lang/th.json (bun run lang --new th)`.
- Có file nhưng mảng bắt buộc rỗng → **error** nêu tên key: "bannedPhrases is empty: an empty list silently enforces nothing" (đúng tinh thần kit: luật rỗng là luật chết).
- `measured: false` → **warn** một dòng cho mỗi video: "sentence thresholds are not measured for vi; see docs/lessons/style-measurement.md".

**4. `thresholds.json` chỉ còn số không phụ thuộc ngôn ngữ.**
Di chuyển 24 key (13 danh sách + 11 ngưỡng số) sang pack; xoá khỏi `thresholds.json`. `scripts/lib/thresholds.ts` giữ nguyên API (`loadThresholds`, `ruleOf`) cho key còn lại. Rule nào cần dữ liệu ngôn ngữ thì nhận qua `loadLang(code)` — truyền `lang` vào `CheckContext` nếu `unify-verification-checks` đã xong, nếu chưa thì `lint.ts` gọi `loadLang()` một lần ở đầu và truyền xuống các hàm hiện có.
Hệ quả cần xử lý: `scripts/check-thresholds.ts` (change kia) sẽ thấy key biến mất — không sao; nhưng nếu change kia chưa có, không có gì phải sửa.

**5. Số mặc định khi chưa đo: lấy từ pack `en` nhưng phải khai báo.**
`bun run lang --new <code>` sinh pack với `numbers` = bản sao `en` và `measured: false`, các mảng `words` **rỗng** (bắt người điền; riêng nhóm `punctuation` copy từ `en` vì phần lớn là ký tự Latin, và `_doc` nói rõ nên xem lại). Lý do: bắt đầu từ số có thật rồi đo lại tốt hơn bắt đầu từ 0; nhưng `measured: false` ngăn ai đó tưởng số 16 từ là đã đúng cho tiếng Thái.

**6. Từ điển thuật ngữ và phát âm ở lại `narration.json`.**
`pronounce`/`spelling` là dữ liệu của từng video (§4), không phải của ngôn ngữ. Pack chỉ giữ danh sách luật.

## Risks / Trade-offs

- [Rủi ro] Di chuyển 24 key làm lint đổi hành vi ngoài ý muốn → Giảm thiểu: golden fixture của `unify-verification-checks` (nếu có) hoặc chụp output lint trước khi sửa; sau khi sửa, `bun run lint` trên `example` (en) và một video `vi` phải khớp từng dòng.
- [Rủi ro] `vi.json` được tạo bằng cách copy danh sách tiếng Anh và dịch máy → luật sai mà vẫn "đủ" → Giảm thiểu: `docs/lang/README.md` và `_doc` trong pack nói rõ danh sách phải là cụm thật của ngôn ngữ đó; task review riêng cho `vi.json` (đối chiếu với `docs/soul/01` và các video `vi` đã làm).
- [Rủi ro] Ngôn ngữ không dấu cách bị chặn ở tokenizer mà không ai đọc Non-Goals → Giảm thiểu: `bun run lang --new th` in cảnh báo "spaceless languages need a segmenter (not supported yet)" thay vì im lặng.
- [Đánh đổi] Thêm một lớp gián tiếp (`loadLang`) cho mọi rule → chấp nhận: một biến `lang` trong ngữ cảnh, và nó thay 5 lần `T.x as Record<string,string[]>` hiện có.
- [Rủi ro] Hai file (thresholds + lang) khó biết số nào ở đâu → Giảm thiểu: quy tắc một câu trong README ("number that changes with language → docs/lang; anything else → thresholds.json") và check nhỏ: `thresholds.json` không được chứa key có giá trị là bản đồ 2+ ngôn ngữ (chính là 4 key hôm nay).

## Migration Plan

1. Viết schema + `loadLang` + `--new`, chưa nối vào lint.
2. Tạo `en.json`/`vi.json` từ dữ liệu hiện có (bằng script một lần để không gõ tay 200 cụm), review `vi.json`.
3. Nối `lint.ts` (và `checks/story.ts` nếu có), so output với fixture; xoá 24 key khỏi `thresholds.json` trong cùng commit.
4. Thêm check "thresholds không chứa bản đồ ngôn ngữ".
5. Tài liệu: `docs/lang/README.md`, README mục Languages, §1/§4 nói `language` lấy pack.
6. Rollback: bước 2-3 là hai commit; revert bước 3 là quay lại trạng thái cũ vì `thresholds.json` được phục hồi cùng commit.

## Open Questions

None. Segmenter cho ngôn ngữ không dấu cách là change riêng.
