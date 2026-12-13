# Tasks

## 1. Bản ghi và validator

- [ ] 1.1 Tạo `docs/results/README.md` (mục đích, một file một video, ai điền số, `source` nghĩa là gì, ai clone kit nên xoá) và `docs/results/_template.json`; xác minh: đọc README thấy trả lời đủ 4 ý, template parse được bằng `python3 -m json.tool`.
- [ ] 1.2 Tạo `scripts/lib/results.ts`: type `ResultRecord`, `loadResults()`, `validateResults()` (một bản ghi/video, `views` bắt buộc, ít nhất một chỉ số chất lượng, date hợp lệ, `platform` thuộc danh sách, `source` bắt buộc, video không tồn tại phải có `external.reason`, `measuredAt` quá 90 ngày sau `postedAt` → warn); xác minh: `bunx tsc --noEmit` xanh.
- [ ] 1.3 Viết `scripts/lib/results.test.ts`: thiếu views, hai bản ghi cùng id, `source` lạ, video không tồn tại không có `external`, `measuredAt` trước `postedAt`; xác minh: `bun test scripts/lib/results.test.ts` xanh với 5 case.
- [ ] 1.4 Tạo `scripts/results.ts` với `--new <id>` (sinh `docs/results/<id>.json` nháp: platform suy từ `video.json`, url/postedAt/metrics để null), `--check` (mặc định: validate), `--report`; nối `"results": "bun scripts/results.ts"` vào `package.json`; xác minh: `bun run results --new lai-suat-thuc` tạo file nháp parse được, và `bun run results` báo "1 draft, 0 measured".

## 2. Ghép với kế hoạch video

- [ ] 2.1 Thêm `joinPlan(record)`: đọc `narration.json` (`flow`, `visual`), `video.json` (`format`, `mode`), `voice.json` (`duration`) cho video nội bộ; trả `{flow, visuals[], mode, format, seconds}`; xác minh: với `venus-quay-nguoc` in ra đúng flow/visual đang có trong `narration.json`.
- [ ] 2.2 Đánh dấu bản ghi stale khi `narration.json`/`video.json` sửa sau `measuredAt` (so `mtime`), in cột `stale` trong báo cáo; xác minh: touch `narration.json` của một video đã có bản ghi → báo cáo hiện `stale: plan changed`.
- [ ] 2.3 Thêm key `resultsMinSample` (mặc định 3) vào `docs/soul/thresholds.json` kèm `rule`/`why`, và đọc nó trong `scripts/lib/results.ts` bằng `T.resultsMinSample` (không hard-code 3) — nếu không, `check-thresholds` của change `unify-verification-checks` sẽ báo key chết; xác minh: `bun run lint example` vẫn xanh, `bun run results --report` in "need 3", và `bun run check` (khi change kia đã archive) không báo `resultsMinSample`.

## 3. Báo cáo

- [ ] 3.1 `bun run results --report`: bảng theo flow, theo visual type, theo mode — mỗi dòng `n`, median views, median retention (nếu có), danh sách id; dùng median không mean; xác minh: với 2 bản ghi mẫu (tạo tay trong /tmp hoặc tạm) báo cáo in đúng `n=1` từng nhóm và "not enough data".
- [ ] 3.2 Nhóm dưới `resultsMinSample` in "not enough data (n=X, need Y)" thay cho số trung bình; xác minh: tăng mẫu lên 3 (bản ghi tạm) → số trung bình xuất hiện kèm `n=3`.
- [ ] 3.3 In riêng danh sách draft (chưa có metrics) và bản ghi external; xác minh: draft không xuất hiện trong bảng nhóm, có mặt trong mục "drafts".
- [ ] 3.4 `--json` cho báo cáo (dùng lại được ở nơi khác); xác minh: `bun run results --report --json | python3 -m json.tool` parse được và có `groups` + `drafts`.

## 4. Lesson và change log

- [ ] 4.1 Tạo `scripts/lib/lessons.ts`: parse front matter của `docs/lessons/*.md` (`date`, `videos[]`, `external[]`, `rules[]`, `verdict`), validate: mỗi id trong `videos` phải có bản ghi, mỗi mục `external` chỉ cần nhãn không rỗng, rule dạng `§N` phải tồn tại trong `SOUL.md`/`docs/soul/*.md`, `thresholds.<key>` phải có trong `thresholds.json`; xác minh: `bun run results` fail trên một lesson sửa tay trỏ tới video kit không có bản ghi (thử trong /tmp rồi trả lại), và **không** fail khi 25 video kia nằm trong `external`.
- [ ] 4.2 Thêm front matter cho 2 lesson hiện có: `for-you-distribution.md` dùng `external` cho 25 video của kênh khác (không bịa id kit), `style-measurement.md` khai `external` cho các kênh đã đo + `rules` là các key §3b/§3d thật; xác minh: `bun run results` 0 error cho cả 2 file.
- [ ] 4.3 Validator change log: đọc mục `## Change log` trong `SOUL.md`, warn dòng không chứa `lesson:`/`measure:`/`taste:`; xác minh: `bun run results` warn đúng số dòng cũ chưa có bằng chứng (đếm tay khớp), 0 error.
- [ ] 4.4 Thêm vào `SOUL.md`: một dòng quy ước ở đầu mục Change log nói 3 nhãn `lesson:`/`measure:`/`taste:` và ví dụ; xác minh: đọc lại thấy quy ước + ví dụ, `bun run results` không tăng warn.

## 5. Nối vào sk-improve và kiểm tra cuối

- [ ] 5.1 Sửa `.claude/skills/sk-improve/SKILL.md` mục "After the user posts": bước 1 = ghi số vào `docs/results/<id>.json` (`bun run results --new`, điền tay), bước 2 = `bun run results --report` để so nhóm có `n`, bước cuối = nếu kết luận đủ chắc, viết `docs/lessons/<slug>.md` có front matter; xác minh: đọc lại skill thấy 3 bước này và câu "agent không tự lấy số liệu" vẫn còn.
- [ ] 5.2 Cập nhật `README.md`: mục Commands thêm `bun run results`, mục Layout thêm `docs/results/`; xác minh: grep thấy cả hai.
- [ ] 5.3 Chạy toàn bộ: `bun run results && bun run check && bun run lint --all` (nếu có); xác minh: tất cả exit 0 trên repo sạch, và `bun run results --report` in được bảng có `n` cho ít nhất các video đã có bản ghi.

## Workflow follow-up

- Nhập tự động từ file export nền tảng (`--import <csv>`, `source: "export"`) là change riêng.
- Đo lại sau khi áp dụng ngưỡng mới (`measure:` trong change log) để vòng lặp khép kín — làm khi có video thứ 2-3 theo luật mới.
