# lai-suat-thuc: Lãi 5,4% không phải là 5,4%

> Video mới, không thay thế video nào cũ (§13).

## The idea in one sentence

Sau khi xem, người xem nói được: "Lãi tiết kiệm 5,4% một năm, sau khi trừ lạm phát, sức mua thật chỉ tăng khoảng 2%."

Câu hỏi hook đặt ra (payoff trả lời): con số 5,4% trên bảng lãi suất nói lên điều gì về số tiền thật sự tăng thêm của bạn?

## Flow

- **Chosen:** E, the picture lies. Bức tranh quen (con số 5,4% trên bảng lãi suất) được vẽ ra, rồi đo lại: lạm phát ăn mất phần lớn, lãi thực chỉ còn khoảng 2%.
- **Rejected shape:** A, ba lý do. Chỉ có một phép trừ, không có ba trụ.
- **Rejected shape:** D, side-by-side. Hai thanh đúng tỉ lệ vẫn dùng ở cảnh gap, nhưng cấu trúc truyện là "số trên bảng nói gì" (E), không phải so hai vật ngang hàng.
- Thay cho số đếm bằng giọng nói: hai con số đo (5,40% · 3,31%), khoảng cách (≈2 triệu), định nghĩa lãi thực.
- Khoảnh khắc (§3c rule 6): bảng lãi suất Vietcombank hiệu lực 1/11/2026 với con số 5,40% (f-0013). Là một bảng số, không phải người.

## Visuals per scene

`visual` in `narration.json`: ["text-as-image", "illustrated-scene"]

Một thế giới tối, mọi thứ vẽ bằng SVG trong mã màu bảng; không ảnh, không ảnh chụp màn hình (§5).

| Scene | What the voice says (gist) | On screen | Visual type | On-frame text (data only) | Answers which question |
| --- | --- | --- | --- | --- | --- |
| hook | gửi 100 triệu, 12 tháng, lãi 5,4% | chồng tờ tiền vẽ, ánh ấm, đẩy vào chậm | illustrated-scene | — | tiền mọc bao nhiêu mỗi năm? |
| picture | 5,4% là lãi danh nghĩa | bảng số 5,4%/năm, vòng tay vẽ quanh, chip DANH NGHĨA | text-as-image | 5,4%/năm + kicker DANH NGHĨA | con số đó nói điều gì? |
| number | CPI 2025 tăng 3,31% | thanh 5,4% đầy, miếng gạch đỏ trườn vào ăn | illustrated-scene | — | phần nào bị ăn? |
| gap | lãi thực ≈ 2% | hai thanh đúng tỉ lệ (CompareBars) | text-as-image | lãi danh nghĩa · lãi thực | khoảng cách thật bao nhiêu? |
| payoff | lãi thực = danh nghĩa − lạm phát kỳ vọng | chữ 5,4% bị gạch, thay bằng ≈2% (StrikeReplace) | text-as-image | LÃI THỰC · 5,4% → ≈2% | số nào là số thật? |
| share | gửi cho người tính lời bằng số bảng | cảnh hook quay lại, một tờ sáng, zoom ra | illustrated-scene | — | (gửi đi) |

Chữ trên hình ở 3/6 cảnh (§7c).

## Facts

| Fact id | Claim (short) | Status | Scene | Caveat / must pre-empt |
| --- | --- | --- | --- | --- |
| f-0013 | Vietcombank 12 tháng = 5,40%/năm, hiệu lực 1/11/2026 | verified | hook, picture | đọc từ trang tổng hợp ghi nguồn Vietcombank; trang chính thức render bằng JS, cần screenshot trước khi đăng |
| f-0014 | CPI cả năm 2025 = 3,31% | verified | number | — |
| f-0015 | CPI 2024 = 3,63% | verified | (cut) | không dùng; 2025 là năm chính |
| f-0016 | lãi thực = lãi danh nghĩa − lạm phát kỳ vọng | verified | picture, payoff | nguồn nói lạm phát kỳ vọng, video dùng CPI thực tế (cách tính gần đúng); dạng cộng, không phải công thức Fisher chính xác |
| f-0017 | 100 triệu gửi 5,40%, lạm phát 3,31% ⇒ sức mua thêm ≈ 2 triệu/năm | verified | gap, payoff | số học từ f-0013/f-0014, không phải số đo |

Facts considered and cut: lãi kỳ hạn 24 tháng 5,5% (không phải kỳ hạn 12 tháng, dễ đọc nhầm); CPI 2024 (chỉ để so sánh).

## Images, footage, music

| Asset | Source id | Licence | Attribution required? | On-frame provenance | Status |
| --- | --- | --- | --- | --- | --- |
| (không có ảnh/clip) | — | — | — | — | checked |

Music bed and its licence on every platform you post to (§8b): chưa có ở bản cắt v1.

## Voice

vieneu "Ngọc Huyền" (nữ), tempo 1, pause line 0.5 / scene 0.9. Không có tên riêng cần `pronounce`. Không strong words.

## Posted

| Platform | Date | Link | Visibility | Title used |
| --- | --- | --- | --- | --- |
| | | | | |
