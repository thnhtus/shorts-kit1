# venus-quay-nguoc: Sao Kim quay ngược, và ai thật sự lật nó

> Chủ đề được chọn ngẫu nhiên cho lượt chạy pipeline này. Video mới, không thay thế
> video nào cũ (§13).

## The idea in one sentence

Sau khi xem, người xem nói được: "Sao Kim quay ngược không cần một vụ va chạm khổng
lồ; thủy triều và thủy triều khí quyển đã đảo vòng quay của nó."

Câu hỏi hook đặt ra (payoff trả lời): nếu Mặt Trời mọc ở hướng tây trên sao Kim, thì
điều gì đã lật một hành tinh?

## Flow

- **Chosen:** E, the picture lies. Chủ đề đi từ một bức tranh quen thuộc (thiên thạch
  đập lật) đến thực đo (vòng quay 243 ngày) và một động cơ khác (thủy triều, thủy
  triều khí quyển). Hai "ảo giác" làm luỹ cấu trúc rõ.
- **Rejected shape:** A, ba lý do. Không có ba lý do độc lập; chỉ có một cơ chế và
  nhiều lực tác động. Đánh số sẽ bịa cấu trúc.
- **Rejected shape:** B, biên niên sử. Các mốc 1962 chỉ một mốc đo đạc, không phải
  chuỗi sự kiện; làm biên niên sử sẽ dãy dài.
- Thay cho số đếm bằng giọng nói: mốc thời gian (1962), hai con số đo (243 · 225),
  trạng thái cuối (bốn trạng thái, hai quay ngược).
- Khoảnh khắc (§3c rule 6): ra-đa của JPL xuyên qua lớp mây để đo vòng quay (f-0007).
  Là một lần quan sát, không phải người; chủ đề thiên văn không có con người.

## Visuals per scene

`visual` in `narration.json`: ["text-as-image", "globe"]

Một thế giới giữ được: quả cầu sao Kim (globe) xoay ngược, đường mây vòng quanh
nhanh hơn hành tinh; chữ dữ liệu đặt trên cùng hình (§5g).

| Scene | What the voice says (gist) | On screen | Visual type | On-frame text (data only) | Answers which question |
| --- | --- | --- | --- | --- | --- |
| hook | Mặt Trời mọc hướng tây; cả hành tinh quay ngược | quả cầu sao Kim, Mặt Trời mọc bên trái (tây) | globe | MẶT TRỜI MỌC Ở HƯỚNG TÂY | (đặt câu hỏi) |
| picture | giả thuyết thiên thạch; nhưng không cần va chạm | một mảnh thiên thạch bay, gạch chéo | illustrated-scene | GIẢ THUYẾT · KHÔNG CẦN VA CHẠM | ai lật nó? |
| number | 1962 ra-đa JPL; 243 ngày; 225 ngày; 117 ngày | hai thanh đo 243 và 225 | text-as-image | 243 · 225 · 117 | vòng quay đo được bằng số nào? |
| gap | thủy triều + ma sát lõi/lớp phủ → chậm, dừng, đảo | quả cầu chậm dần, rồi đảo mũi tên | globe | (không chữ) | điều gì có thể đảo nó? |
| payoff | khí quyển nóng tạo lực xoay ngược; mây 4 ngày | lớp mây vòng quanh sao Kim, mũi tên ngược | globe | MÂY 4 NGÀY · HAI TRẠNG THÁI QUAY NGƯỢC | cơ chế thật là gì? |
| share | gửi cho người vẫn tin thiên thạch | quả cầu + dòng chữ | globe | (không chữ) | (gửi đi) |

Chữ trên hình ở 3/6 cảnh (§7c).

## Facts

| Fact id | Claim (short) | Status | Scene | Caveat / must pre-empt |
| --- | --- | --- | --- | --- |
| f-0005 | quay ngược, Mặt Trời mọc hướng tây | verified | hook | — |
| f-0006 | 243.0 ngày quay một vòng vs 224.7 ngày một năm | verified | number | "ngày dài hơn năm" là ngày sao bán sinh, không phải ngày Mặt Trời |
| f-0007 | 1962, ra-đa JPL đo được vòng quay | verified | number | — |
| f-0008 | mây vòng quanh ~4 ngày, cùng chiều | verified | payoff | — |
| f-0009 | giả thuyết thiên thạch | contested | picture | phải nói rõ: không cần va chạm vẫn đến cùng trạng thái |
| f-0010 | thủy triều + ma sát lõi/lớp phủ tự đảo được; bốn trạng thái cuối, hai quay ngược | verified (review) | gap, payoff | nguồn là bài tổng quan, không phải bản dịch mô phỏng |
| f-0011 | Mặt Trời ở trên chân trời 117 ngày Trái Đất | verified | number | — |
| f-0012 | thủy triều nhiệt khí quyển tạo mô-men xoay | verified | payoff | cơ chế, chưa đo trực tiếp |

Facts considered and cut: độ dày khí quyển / áp suất bề mặt (không cần cho luận
điểm; nếu nói sẽ thành thông số rác), số lượng thiên thạch (không có nguồn đo được
cho câu này).

## Images, footage, music

Không dùng ảnh ngoài: toàn bộ hình vẽ bằng Remotion (globe + text-as-image), không
có licence ảnh ngoài, không có attribution. Mosaic vệ tinh (nếu dùng) theo
docs/visuals/satellite-map.md, đã kiểm tra nguồn trong facts nếu có.

Music bed: không dùng nhạc (§8b), chỉ giọng nói, để nhịp đọc làm nhịp video.

## Voice

Engine `vieneu`, giọng `Ngọc Huyền` (nữ, tiếng Việt), tempo 1, pause line 0.5 s /
scene 0.9 s, outroHold 3 s. Không có tên cần `pronounce`. Không dùng strong words
(§1b).

## Posted

| Platform | Date | Link | Visibility | Title used |
| --- | --- | --- | --- | --- |
| — | — | — | — | chưa đăng |
