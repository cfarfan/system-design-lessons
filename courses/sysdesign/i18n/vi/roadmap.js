// Tiếng Việt: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Buổi phỏng vấn",
      "phase": "Định khung",
      "intro": [
        "Phỏng vấn system design là 45 phút để cho thấy cách bạn tư duy, không phải bài kiểm tra tìm một đáp án đúng duy nhất. Một **framework** cố định giúp bạn không chìm vào chi tiết quá sớm.",
        "• Phần đầu: thống nhất bài toán gồm yêu cầu, số liệu ước lượng, API và dữ liệu.",
        "• Phần lớn thời gian: chính thiết kế, một phần đào sâu và các điểm nghẽn.",
        "• Phép tính nhẩm (request mỗi giây, dung lượng mỗi năm) quyết định bạn cần những khối nào."
      ]
    },
    "step-1": {
      "title": "Caching & CDN",
      "phase": "Khối cơ bản",
      "intro": [
        "Đọc từ bộ nhớ nhanh hơn hàng chục lần so với một truy vấn database qua mạng. Một **cache** giữ dữ liệu nóng ở gần để database bớt việc.",
        "• Cache-aside: xem cache trước, nếu miss thì đọc database rồi ghi vào cache.",
        "• Mọi bản sao trong cache đều có thể cũ đi; TTL và invalidation quyết định bạn chấp nhận cũ đến mức nào.",
        "• CDN là cache cho file, đặt ở các thành phố gần người dùng."
      ]
    },
    "step-2": {
      "title": "Load Balancing",
      "phase": "Khối cơ bản",
      "intro": [
        "Một server rồi sẽ hết CPU. **Load balancer** chia request cho nhiều server giống nhau và ngừng gửi traffic tới server đang chết.",
        "• Thuật toán: round-robin, least connections, hash theo người dùng.",
        "• Health check và heartbeat phát hiện server chết trong vài giây.",
        "• Gateway và reverse proxy gom auth, rate limit và routing vào một chỗ."
      ]
    },
    "step-3": {
      "title": "Index & Replication",
      "phase": "Dữ liệu lớn",
      "intro": [
        "Database chậm đi theo hai cách: đọc quá nhiều, hoặc một máy gánh toàn bộ tải. **Index** sửa cái đầu; **replication** chia việc đọc và sống sót khi một máy chết.",
        "• Index là bản sao đã sắp xếp của một cột, trỏ tới các dòng.",
        "• Follower chép các lần ghi của leader, chậm hơn một chút: độ trễ đó là replication lag.",
        "• Quorum (đọc R, ghi W trên N bản sao) đánh đổi tốc độ lấy độ mới."
      ]
    },
    "step-4": {
      "title": "Sharding",
      "phase": "Dữ liệu lớn",
      "intro": [
        "Khi dữ liệu không còn vừa một máy, bạn chia nó ra: mỗi **shard** giữ một phần key. Phần khó là chọn cách chia.",
        "• Range sharding giữ các key gần nhau ở cùng chỗ nhưng có thể tạo hot spot.",
        "• Hash sharding rải key đều; consistent hashing giữ phần lớn key tại chỗ khi thêm node.",
        "• Một key nổi tiếng (người nổi tiếng, flash sale) vẫn có thể làm quá tải một shard."
      ]
    },
    "step-5": {
      "title": "Consistency",
      "phase": "Dữ liệu lớn",
      "intro": [
        "Khi có bản sao trên nhiều máy, một lần đọc có thể thấy dữ liệu cũ. **Consistency model** nói người đọc được phép thấy gì, còn CAP nói bạn mất gì khi mạng bị chia cắt.",
        "• Strong consistency: mọi lần đọc thấy lần ghi mới nhất, đổi lại là latency.",
        "• Eventual consistency: các bản sao sớm khớp nhau, và đọc nhanh.",
        "• Bloom filter trả lời \"chắc chắn không có ở đây\" mà gần như không tốn bộ nhớ."
      ]
    },
    "step-6": {
      "title": "Queue & Stream",
      "phase": "Bất đồng bộ",
      "intro": [
        "Không phải việc gì cũng phải xong trong lúc người dùng chờ. **Message queue** cho producer nhanh giao việc cho consumer chậm hơn, và hấp thụ các đợt tăng đột biến.",
        "• Producer trả về ngay; worker xử lý queue theo tốc độ của mình.",
        "• Backpressure bảo producer chậm lại trước khi queue tràn.",
        "• Batch job xử lý dữ liệu hôm qua; stream xử lý từng event ngay khi nó tới."
      ]
    },
    "step-7": {
      "title": "Bảo vệ hệ thống",
      "phase": "Độ tin cậy",
      "intro": [
        "Lỗi và lũ request là chuyện thường ở quy mô lớn. Các pattern này ngăn một client xấu hay một service chậm kéo sập mọi thứ.",
        "• Rate limiting giới hạn số lần một client được gọi bạn.",
        "• Circuit breaker ngừng gọi một service cứ lỗi mãi.",
        "• Idempotency key làm retry an toàn, để một khoản thanh toán không bao giờ bị trừ hai lần."
      ]
    },
    "step-8": {
      "title": "Phối hợp",
      "phase": "Độ tin cậy",
      "intro": [
        "Đôi khi phải có đúng một máy làm một việc: làm leader, giữ lock, chạy cron. **Coordination** là cách các máy thống nhất đó là ai, kể cả khi vài máy crash.",
        "• Leader election chọn một node và thay nó khi heartbeat ngừng.",
        "• Distributed lock cần fencing token, nếu không một client bị tạm dừng có thể làm hỏng dữ liệu.",
        "• Gossip lan tin thành viên từ node này sang node khác mà không cần server trung tâm."
      ]
    },
    "step-9": {
      "title": "Đừng mất dữ liệu",
      "phase": "Độ tin cậy",
      "intro": [
        "Crash có thể xảy ra giữa bất kỳ hai dòng code nào. Các pattern này đảm bảo một lần ghi hoặc xong trọn vẹn, hoặc được hoàn tác an toàn.",
        "• Write-ahead log ghi lại thay đổi trước khi áp dụng, để khi phục hồi có thể chạy lại.",
        "• Outbox pattern lưu event trong cùng transaction với dữ liệu.",
        "• Saga chia một transaction lớn thành các bước, mỗi bước có một thao tác hoàn tác."
      ]
    },
    "step-10": {
      "title": "Đẩy tới client",
      "phase": "Thời gian thực",
      "intro": [
        "Chat, feed và tỉ số trực tiếp cần server báo cho client khi có gì mới. Cách bạn **push** quyết định latency và chi phí.",
        "• Polling hỏi đi hỏi lại; long polling thì chờ; WebSocket và SSE giữ một kết nối mở.",
        "• Feed có thể được dựng khi bài được viết (fan-out on write) hoặc khi được đọc (fan-out on read).",
        "• Người nổi tiếng với hàng triệu follower thường đi đường lúc đọc."
      ]
    },
    "step-11": {
      "title": "Thiết kế kinh điển",
      "phase": "Ghép lại",
      "intro": [
        "Giờ hãy ghép các khối lại. Mỗi câu hỏi kinh điển phần lớn là hai ba pattern dùng cho đúng, và buổi phỏng vấn xoay quanh việc chọn đúng pattern và giải thích vì sao.",
        "• TinyURL: sinh ID, key-value store và cache.",
        "• Chat: WebSocket, nơi lưu tin nhắn và xác nhận đã nhận.",
        "• Feed và typeahead: fan-out và kết quả tính sẵn."
      ]
    },
    "step-12": {
      "title": "Thiết kế khó",
      "phase": "Ghép lại",
      "intro": [
        "Câu hỏi cấp chuyên gia thêm một điểm khó: vật thể di chuyển, một biển người mua, hoặc tiền không bao giờ được mất. Pattern vẫn vậy; trade-off thì gắt hơn.",
        "• Ghép chuyến xe: geo index của tài xế, cập nhật vài giây một lần.",
        "• Flash sale: một queue đứng trước lượng hàng giới hạn chặt.",
        "• Thanh toán: idempotency, ledger và reconciliation."
      ]
    }
  }
});
