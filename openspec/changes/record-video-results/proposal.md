# Proposal

## Why

Kit biết rất nhiều về lúc **làm** video và gần như không biết gì về lúc **đăng**. `docs/lessons/` có 2 file rất tốt nhưng là văn xuôi: `for-you-distribution.md` ghi hiện tượng "6 video 1.095–7.358 view, 19 video 0–22 view" mà không có bản ghi máy đọc được nào phía sau; `style-measurement.md` là phương pháp đo nhưng không có nơi lưu kết quả đo. `sk-improve` ("After the user posts") yêu cầu user dán số liệu, agent đọc rồi **kể lại** — sau đó không có gì ở lại repo ngoài một dòng change log.

Ba hệ quả:

- Không trả lời được câu hỏi rẻ nhất mà kênh nào cũng hỏi: "flow nào đang làm tốt, với bao nhiêu mẫu?" — vì số liệu không tồn tại ở dạng đếm được.
- Một thay đổi ngưỡng không truy được về bằng chứng: change log ghi "old → new, why", nhưng "why" không bắt buộc trỏ tới số liệu nào.
- Không ai biết `docs/lessons/một-file` đã đổi những luật nào, nên không biết lần sau đọc lại thì phải kiểm cái gì.

## What Changes

- `docs/results/<id>.json`: một bản ghi cho mỗi video đã đăng — nền tảng, ngày đăng, ngày đo, các số đo (views, retention %, average watch, likes/shares/comments, share traffic từ feed), và `source: "hand-entered" | "screenshot"`. Không bao giờ do agent tự lấy.
- `bun run results --new <id>`: sinh bản ghi nháp từ `narration.json` (flow, visual types, mode), `video.json` (format/mode) và `out/<id>/caption.txt` (tiêu đề đã đăng) — chỉ số đo là để trống cho người điền.
- `bun run results`: validate toàn bộ bản ghi rồi in báo cáo nhóm theo flow / visual type / mode / dải độ dài, kèm **n** mỗi nhóm; nhóm dưới ngưỡng mẫu tối thiểu thì in "not enough data" thay vì một con số trung bình.
- `docs/lessons/*.md` nhận front matter có cấu trúc: `date`, `videos` (id đã có bản ghi), `rules` (§ hoặc key `thresholds.*`), `verdict`. `bun run results` validate luôn front matter này: video được dẫn phải có bản ghi, rule được dẫn phải tồn tại.
- Change log của `SOUL.md`: mỗi dòng đổi luật SHOULD trỏ tới một lesson hoặc một phép đo; `bun run results` cảnh báo dòng không trỏ tới đâu (warn, không phải error — một số thay đổi là do taste, hợp lệ).
- `sk-improve`: thêm bước "ghi số liệu vào `docs/results/<id>.json`" trước khi rút ra kết luận, và bước "ghi lesson kèm front matter" khi kết luận đủ chắc để đổi luật.

## Capabilities

### New Capabilities

- `channel-results`: một bản ghi số đo cho mỗi video đã đăng, ghép được với kế hoạch của video để báo cáo theo nhóm có kể mẫu, và lesson/đổi luật truy được về bằng chứng.

### Modified Capabilities

(none)

## Impact

- Mới: `docs/results/README.md`, `scripts/results.ts`, `scripts/lib/results.ts`, `scripts/lib/lessons.ts`, `scripts/lib/results.test.ts`, `docs/results/_template.json`.
- Sửa: `.claude/skills/sk-improve/SKILL.md` (bước ghi số liệu + lesson), `docs/lessons/*.md` (thêm front matter cho 2 file hiện có), `SOUL.md` (một dòng trong change log nói cách trỏ bằng chứng), `package.json` (`results`), `README.md` (Layout + Commands), `docs/soul/thresholds.json` (thêm `resultsMinSample`).
- Không đổi: `src/**`, pipeline render, `docs/facts/**` (số liệu kênh không phải claim phải verify trong ledger — nhưng nếu một video nói về chính kênh, luật §9 vẫn áp dụng).
- Quyền riêng tư: số liệu kênh là dữ liệu của chủ kênh; `docs/results/` mặc định được commit (repo cá nhân) nhưng README nói rõ ai clone kit nên xoá/thay, và không có trường nào bắt buộc phải là số công khai.
