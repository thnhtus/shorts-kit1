# Design

## Context

See proposal.md - Why. Hiện trạng:

- `docs/lessons/` có 2 file `.md` thuần văn xuôi, không front matter; `docs/lessons/for-you-distribution.md` chứa số liệu (6 video 1.095–7.358 view; 19 video 0–22 view) nhưng ở dạng bảng markdown.
- `SOUL.md` §"Change log" ở cuối file (dòng 183+), mỗi dòng do `sk-improve` ghi: date, rule, old, new, why.
- `sk-improve` "After the user posts": hỏi số liệu, đọc screenshot, so với video cùng flow, rồi đổi luật. Không có bước lưu số liệu.
- `docs/pipeline.json` đã là nguồn dữ liệu cho bước pipeline; `docs/facts/` là mẫu "ledger + validator + README" đáng bắt chước cho số liệu kênh (nhưng §9 không áp dụng: số liệu kênh không phải claim khoa học).
- Mỗi video đã có sẵn dữ liệu kế hoạch để ghép: `narration.json` (`flow`, `visual`, `language`), `video.json` (`format`, `mode`), `out/<id>/caption.txt`, `voice.json` (`duration`).

## Goals / Non-Goals

**Goals:**
- Số liệu đăng bài tồn tại ở dạng đếm được, ghép được, và luôn kèm `n`.
- Một chỗ duy nhất nói "kênh này học được gì" và nó truy được ngược về video.
- Không đổi cách làm video; đây là vòng đo, không phải vòng sản xuất.

**Non-Goals:**
- Không scrape API nền tảng, không OAuth, không đọc analytics tự động (SKILL đã cấm; change này giữ nguyên).
- Không dự đoán view, không chấm điểm kịch bản bằng số.
- Không thay `docs/lessons/*.md` hiện có bằng JSON; văn xuôi ở lại, chỉ thêm front matter.
- Không đưa số liệu kênh vào fact ledger (hai hệ khác nhau: claim phải verify vs số đo của chính kênh).

## Decisions

**1. Một file một video, `docs/results/<id>.json`.**
Một file lớn dễ conflict và không review được; một file/video khớp cách `src/videos/<id>/` đang tổ chức, và cho phép `git log docs/results/<id>.json` kể lịch sử đo. `<id>` mặc định = id video; video không do kit làm (đăng tay, video cũ) dùng id tự do + `"external": {"reason": "..."}`.

**2. Hình dạng bản ghi (schema do `scripts/lib/results.ts` validate).**

```
{
  "id": "venus-quay-nguoc",
  "platform": "tiktok",                  // tiktok | youtube-shorts | reels | youtube-long
  "url": "https://...",
  "postedAt": "2026-12-01",
  "measuredAt": "2026-12-08",
  "source": "screenshot",                // hand-entered | screenshot
  "metrics": {
    "views": 4200,
    "avgWatchSeconds": 22.4,             // tuỳ chọn
    "retentionPct": 41.2,                // tuỳ chọn, 0..100
    "likes": 180, "shares": 22, "comments": 9,
    "feedSharePct": 94                   // tuỳ chọn: % traffic từ For You / Shorts feed
  },
  "notes": "hook 3 s đầu bị rớt",
  "lessons": ["for-you-distribution"]    // tuỳ chọn: slug lesson
}
```
`metrics.views` bắt buộc; các số còn lại tuỳ chọn nhưng ít nhất một trong `avgWatchSeconds|retentionPct|likes|shares|comments` phải có (để bản ghi không chỉ là "bao nhiêu view"). Lý do: một con số view không đủ để học gì.

**3. `--new <id>` sinh nháp, người điền số.**
Lệnh đọc `narration.json`/`video.json`/`out/<id>/caption.txt` để điền `id/platform` mặc định (platform suy từ `format`+`mode`: portrait+short → `tiktok` là mặc định, người sửa) và **không** điền `metrics` — để trống với `null` và validator coi là "draft" (chưa tính vào báo cáo). Lý do: tách rõ "đã tạo nháp" và "đã có số"; draft không làm nhiễu báo cáo, và agent không thể vô tình bịa số.

**4. Báo cáo: nhóm + n + ngưỡng mẫu.**
`bun run results` in bảng theo flow và theo visual type: `flow A | n=4 | median views 12.4k | median retention 41%`; n < `resultsMinSample` (key mới trong `thresholds.json`, mặc định 3) → `not enough data (n=2, need 3)`. Key này được **`scripts/lib/results.ts` đọc** (`T.resultsMinSample`) — bắt buộc, vì `check-thresholds` của change `unify-verification-checks` sẽ fail nếu một key trong `thresholds.json` không được code nào đọc. Dùng **median**, không mean (một video viral làm mean vô nghĩa — chính bài học của `for-you-distribution.md`).
Thay thế đã cân nhắc: lưu một file CSV tổng (không review được, conflict), hoặc để số liệu trong lesson (không đếm được, không ghép được).

**5. Lesson có front matter, giữ nguyên phần văn xuôi.**

```
---
date: 2026-12-08
videos: [venus-quay-nguoc, lai-suat-thuc]      # video kit đã làm → phải có bản ghi
external: ["tiktok:@kenh-cu (25 video, 2026-11)"]  # video kit KHÔNG làm → chỉ cần nhãn + lý do
rules: ["§3b", "thresholds.medianWordsPerSentence"]
verdict: "median 16 chữ đúng hơn cho niche này"
---
# (nội dung cũ giữ nguyên)
```
`rules` chấp nhận `§N` (kiểm tồn tại trong SOUL/docs/soul) và `thresholds.<key>` (kiểm tồn tại trong `thresholds.json`). Lý do: đây là mắt xích còn thiếu giữa "lesson" và "luật đã đổi".

`external` là bắt buộc phải có vì lesson hiện tại (`for-you-distribution.md`) dựa trên **25 video của một kênh khác**: chúng không có id trong `src/videos/`, không thể có `docs/results/<id>.json`, và nếu validator bắt mọi id trong `videos` phải có bản ghi thì chính task 4.2 sẽ fail. Nhãn tự do + lý do là đủ, vì điều cần giữ là "bằng chứng đến từ đâu", không phải giả vờ nó là video của kit.

**6. Change log có bằng chứng, mức warn.**
Quy ước dòng: `2026-12-08 §3b medianWordsPerSentence 16 → 14 — lesson:style-measurement` hoặc `— taste: user muốn giọng khô hơn`. Validator: dòng trong §"Change log" mà không chứa `lesson:` / `measure:` / `taste:` → warn. Warn chứ không error: đổi luật theo taste là hợp lệ, và lịch sử cũ (trước change này) sẽ vi phạm — không được làm đỏ repo.

**7. Không có API, có `source`.**
`source` bắt buộc để người đọc biết số liệu đến từ đâu. Mọi ngả tự động đều nằm ngoài phạm vi: nếu sau này muốn nhập từ file export của TikTok/YouTube, đó là parser thêm vào `--import <file.csv>` với `source: "export"` — để change khác.

## Risks / Trade-offs

- [Rủi ro] Repo cá nhân đăng số liệu kênh công khai → Giảm thiểu: `docs/results/README.md` nói rõ đây là dữ liệu riêng của chủ kênh, ai lấy kit nên xoá; không thêm gì vào `public/`.
- [Rủi ro] Số liệu nhập sai/không nhất quán (view hôm nay khác tuần sau) → Giảm thiểu: `measuredAt` bắt buộc + một bản ghi/video (đo lại thì sửa bản ghi và ghi `notes`); validator cảnh báo khi `measuredAt` sau `postedAt` quá 90 ngày.
- [Rủi ro] Báo cáo nhóm tạo cảm giác chắc chắn giả → Giảm thiểu: luôn in `n`, median thay mean, và câu "not enough data" dưới ngưỡng.
- [Đánh đổi] Thêm một bước cho `sk-improve` (ghi số trước khi kết luận) → chấp nhận: đó chính là điểm của change này.
- [Rủi ro] Front matter lesson trùng thông tin với văn xuôi → Giảm thiểu: front matter chỉ chứa khoá máy đọc (date, videos, rules, verdict), không lặp nội dung.

## Migration Plan

1. `scripts/lib/results.ts` + validator + `--new` (draft không tính vào báo cáo).
2. Thêm front matter cho 2 lesson hiện có, chạy validate (dự kiến fail vì chưa có bản ghi → thêm bản ghi cho video cũ nếu có, hoặc bỏ id không kiểm chứng được).
3. Báo cáo nhóm + `resultsMinSample`.
4. Change log: thêm dòng hướng dẫn quy ước + warn cho dòng cũ (không sửa lịch sử).
5. `sk-improve`: thêm 2 bước.
6. Rollback: xoá `docs/results/` và script là hết; không ảnh hưởng pipeline.

## Open Questions

None. Nhập tự động từ file export của nền tảng (`--import`) là change riêng, không đổi spec/approach/breakdown ở đây.
