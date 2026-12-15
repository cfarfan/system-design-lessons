// Tiếng Việt: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "token-bucket": {
    "title": "Rate limiting bằng token bucket",
    "summary": "Một bucket 10 token, nạp lại 5 token mỗi giây, cho client bùng nổ một chút, rồi giữ nó ở mức 5 request mỗi giây.",
    "nodes": {
      "cl": {
        "label": "App client",
        "sub": "một API key"
      },
      "lim": {
        "label": "Rate limiter",
        "sub": "ở gateway"
      },
      "api": {
        "label": "Orders API",
        "sub": "việc thật"
      },
      "refill": {
        "label": "Nạp lại",
        "sub": "+5 token/s"
      },
      "t0": {
        "label": ""
      },
      "t1": {
        "label": ""
      },
      "t2": {
        "label": ""
      },
      "t3": {
        "label": ""
      },
      "t4": {
        "label": ""
      },
      "t5": {
        "label": ""
      },
      "t6": {
        "label": ""
      },
      "t7": {
        "label": ""
      },
      "t8": {
        "label": ""
      },
      "t9": {
        "label": ""
      },
      "rule": {
        "label": "Burst ≤ 10 · trung bình ≤ 5/s",
        "sub": "cỡ bucket · tốc độ nạp"
      }
    },
    "edges": {
      "c-l": "request",
      "l-a": "cho qua",
      "take": "lấy 1",
      "fill": "thêm"
    },
    "groups": {
      "g-bucket": "Bucket · tối đa 10"
    },
    "steps": [
      {
        "title": "Mỗi client một bucket",
        "text": [
          "Một API public cho mỗi client một <b>token bucket</b>: tối đa 10 token, nạp lại 5 mỗi giây. Ban đầu nó đầy.",
          "Limiter kiểm tra bucket trước khi bất kỳ request nào tới API thật."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "10 / 10"
          },
          {
            "label": "Nạp lại",
            "value": "5/s"
          }
        ]
      },
      {
        "title": "Mỗi request tiêu một token",
        "text": [
          "Một request tới. Limiter lấy một token khỏi bucket và cho request đi qua. Còn lại chín token.",
          "Không cần bộ đếm chung mỗi giây, không cần canh đồng hồ: chỉ cần \"còn token không?\""
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "9 / 10"
          }
        ],
        "flows": [
          "req",
          "token",
          "ok"
        ]
      },
      {
        "title": "Một đợt 20 request rút cạn bucket",
        "text": [
          "Giờ một script lỗi bắn 20 request cùng lúc. 10 cái đầu mỗi cái tìm được một token và đi qua. Đây là mức cho phép <b>burst</b>: đợt tăng ngắn thì không sao."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "0 / 10"
          },
          {
            "label": "Đã qua",
            "value": "10"
          }
        ],
        "flows": [
          "20 req",
          null,
          "10 ok"
        ]
      },
      {
        "title": "Bucket rỗng: 429",
        "text": [
          "10 request còn lại thấy bucket rỗng. Limiter trả <code>429 Too Many Requests</code> ngay, và Orders API không bao giờ thấy chúng. Client được báo khi nào thử lại."
        ],
        "takeaway": "Không token, không request: bị từ chối trước khi tốn bất cứ thứ gì.",
        "metrics": [
          {
            "label": "Token",
            "value": "0 / 10"
          },
          {
            "label": "Bị từ chối",
            "value": "10"
          }
        ],
        "flows": [
          "req",
          "429"
        ],
        "callout": "429 · Retry-After: 1"
      },
      {
        "title": "Một giây sau: có lại 5 token",
        "text": [
          "Bucket <b>nạp lại</b> đều đặn 5 token mỗi giây, không bao giờ quá 10. Sau một giây, 5 lần retry có thể đi qua; sau hai giây bucket đầy trở lại."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "5 / 10"
          },
          {
            "label": "Đầy lại sau",
            "value": "1 s"
          }
        ],
        "flows": [
          "+5"
        ]
      },
      {
        "title": "Hai con số, hai lời hứa",
        "text": [
          "Cỡ bucket quyết định một đợt burst được lớn tới đâu; tốc độ nạp quyết định mức trung bình lâu dài. Client giữ ở 5 request mỗi giây không bao giờ thấy 429. Client bắn ồ ạt được qua 10, rồi 5 mỗi giây."
        ],
        "takeaway": "Token bucket: dung lượng = burst cho phép, tốc độ nạp = trung bình cho phép.",
        "metrics": [
          {
            "label": "Burst",
            "value": "10"
          },
          {
            "label": "Duy trì",
            "value": "5/s"
          }
        ],
        "flows": [
          "5/s",
          null,
          "+5/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một bucket chứa 100 token và nạp 10 mỗi giây. Client nghỉ một phút, rồi gửi 150 request cùng lúc. Bao nhiêu cái qua ngay?",
        "options": [
          "10",
          "100",
          "150",
          "600"
        ],
        "why": "Bucket không bao giờ chứa quá dung lượng của nó, dù client chờ bao lâu. 100 cái qua; số còn lại nhận 429 cho tới khi token được nạp lại."
      },
      {
        "q": "Bạn muốn cho phép trung bình 1,000 request mỗi phút nhưng không cho một client gửi cả 1,000 trong giây đầu. Bạn chỉnh gì?",
        "options": [
          "Tăng tốc độ nạp",
          "Thu nhỏ dung lượng bucket, giữ tốc độ nạp",
          "Bỏ bucket và đếm theo phút",
          "Thêm API server"
        ],
        "why": "Dung lượng giới hạn burst; tốc độ nạp đặt mức trung bình. Bucket nhỏ hơn với cùng tốc độ nạp giữ trung bình và hạn chế đợt tăng."
      }
    ]
  },
  "circuit-breaker": {
    "title": "Circuit breaker",
    "summary": "Một nhà cung cấp thanh toán chậm chiếm hết thread checkout với timeout 5 s, cho tới khi một breaker ngừng gọi nó và fail nhanh.",
    "nodes": {
      "ck": {
        "label": "Checkout service",
        "sub": "xử lý đơn"
      },
      "th": {
        "label": "Thread pool",
        "sub": "15 / 200 bận"
      },
      "br": {
        "label": "Circuit breaker",
        "sub": "CLOSED · cho qua"
      },
      "pv": {
        "label": "Nhà cung cấp thanh toán",
        "sub": "trả lời trong 300 ms"
      },
      "fb": {
        "label": "Fallback",
        "sub": "\"Đang chờ thanh toán, sẽ email bạn\""
      }
    },
    "edges": {
      "ck-pv": "trừ tiền",
      "ck-br": "trừ tiền",
      "br-pv": "gọi"
    },
    "steps": [
      {
        "title": "Một dependency khỏe mạnh",
        "text": [
          "Checkout của một shop online gọi nhà cung cấp thanh toán bên ngoài cho mỗi đơn. Ngày thường nó trả lời trong 300 ms, và chỉ 15 trên 200 thread xử lý request bận cùng lúc."
        ],
        "metrics": [
          {
            "label": "Nhà cung cấp",
            "value": "300 ms"
          },
          {
            "label": "Thread bận",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "trừ tiền",
          "ok"
        ]
      },
      {
        "title": "Nhà cung cấp chậm lại, và kéo bạn theo",
        "text": [
          "Nhà cung cấp gặp ngày tệ: lời gọi giờ treo cho tới timeout 5 s của bạn. Mỗi lời gọi đang chờ giữ một thread, nên chỉ vài giây sau cả 200 đều kẹt. Kể cả trang không dính tới thanh toán cũng không tải được.",
          "Một dependency chậm kéo sập cả shop: một <b>cascading failure</b>."
        ],
        "subs": {
          "pv": "treo tới timeout 5 s",
          "th": "200 / 200 bận"
        },
        "metrics": [
          {
            "label": "Nhà cung cấp",
            "value": "timeout 5 s"
          },
          {
            "label": "Thread bận",
            "value": "200 / 200"
          }
        ],
        "flows": [
          "trừ tiền",
          "timeout 5 s"
        ]
      },
      {
        "title": "Đặt một breaker trên đường đi",
        "text": [
          "Bọc lời gọi trong một <b>circuit breaker</b>. Nó đếm các kết quả gần đây. Sau 5 lỗi liên tiếp nó ngắt: trạng thái chuyển từ CLOSED sang OPEN, như cầu chì trong nhà bạn."
        ],
        "takeaway": "Breaker theo dõi lỗi và ngắt trước khi hết thread.",
        "subs": {
          "br": "5 lỗi → OPEN"
        },
        "metrics": [
          {
            "label": "Lỗi liên tiếp",
            "value": "5 / 5"
          }
        ],
        "flows": [
          "lỗi"
        ]
      },
      {
        "title": "Open: fail nhanh, khỏi gọi luôn",
        "text": [
          "Khi OPEN, breaker từ chối lời gọi thanh toán trong 1 ms mà không chạm tới nhà cung cấp. Checkout hiện một <b>fallback</b>: đơn được lưu là \"đang chờ thanh toán\" và thử lại sau. Thread được giải phóng, và phần còn lại của shop vẫn chạy."
        ],
        "subs": {
          "br": "OPEN · từ chối trong 1 ms",
          "th": "12 / 200 bận"
        },
        "metrics": [
          {
            "label": "Thời gian trả lời",
            "value": "1 ms"
          },
          {
            "label": "Thread bận",
            "value": "12 / 200"
          }
        ],
        "flows": [
          "trừ tiền",
          "fail nhanh"
        ]
      },
      {
        "title": "Half-open: gửi một request thử",
        "text": [
          "Sau 30 s breaker chuyển sang <b>HALF-OPEN</b> và cho một lời gọi thử đi qua. Mọi người khác vẫn nhận lỗi nhanh. Nếu lần thử thất bại, breaker mở thêm 30 s nữa."
        ],
        "subs": {
          "br": "HALF-OPEN · 1 lần thử",
          "pv": "trả lời trong 300 ms"
        },
        "metrics": [
          {
            "label": "Mở trong",
            "value": "30 s"
          }
        ],
        "flows": [
          "thử",
          "300 ms ok"
        ],
        "callout": "Chờ 30 s, rồi chỉ thử một lời gọi"
      },
      {
        "title": "Khỏe lại: đóng mạch",
        "text": [
          "Lần thử thành công, nên breaker đóng lại và traffic chạy bình thường. Shop sống sót qua sự cố với lỗi nhanh thay vì một trang web đứng hình, và phục hồi mà không ai phải bật công tắc."
        ],
        "takeaway": "Closed → open khi lỗi → half-open sau một lúc → closed khi lần thử chạy được.",
        "subs": {
          "br": "CLOSED · cho qua",
          "th": "15 / 200 bận"
        },
        "metrics": [
          {
            "label": "Nhà cung cấp",
            "value": "300 ms"
          },
          {
            "label": "Thread bận",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "trừ tiền",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Service gợi ý sản phẩm bắt đầu timeout. Trang sản phẩm chờ nó và cả site chậm đi. Circuit breaker trên lời gọi đó làm gì?",
        "options": [
          "Làm service gợi ý nhanh hơn",
          "Retry mỗi lời gọi 3 lần để rốt cuộc thành công",
          "Ngừng gọi nó một lúc và hiện trang không có gợi ý",
          "Khởi động lại service gợi ý"
        ],
        "why": "Breaker không sửa được dependency; nó hạn chế thiệt hại bằng cách fail nhanh và cho bạn phục vụ fallback."
      },
      {
        "q": "Vì sao breaker chỉ cho MỘT request đi qua ở trạng thái half-open?",
        "options": [
          "Để kiểm tra phục hồi mà không dội traffic vào một service có thể vẫn còn ốm",
          "Vì nhà cung cấp chỉ nhận một request",
          "Để tiết kiệm tiền gọi API",
          "Vì half-open nghĩa là một nửa traffic"
        ],
        "why": "Một service đang chật vật có thể bị đánh gục lần nữa bởi cả một đợt traffic. Một lần dò cho bạn biết đã an toàn để mở cửa lại chưa."
      }
    ]
  },
  "idempotency-keys": {
    "title": "Idempotency key làm retry an toàn",
    "summary": "Một lần trừ $49 thành công nhưng phản hồi bị mất; app retry, và một key đảm bảo thẻ chỉ bị trừ một lần.",
    "nodes": {
      "app": {
        "label": "App mua sắm",
        "sub": "trên tàu hỏa"
      },
      "api": {
        "label": "Payments API",
        "sub": "server của bạn"
      },
      "card": {
        "label": "Mạng thẻ",
        "sub": "chuyển tiền"
      },
      "ks": {
        "label": "Key store",
        "sub": "key → kết quả đã lưu"
      },
      "rule": {
        "label": "Cùng key → cùng kết quả",
        "sub": "key giữ trong 24 h"
      }
    },
    "edges": {
      "a-p": "trả $49",
      "p-c": "trừ tiền",
      "p-k": "key?"
    },
    "steps": [
      {
        "title": "Trừ tiền xong, phản hồi bị mất",
        "text": [
          "Bạn bấm \"Trả $49\" trên tàu. Server trừ thẻ thành công, nhưng tàu vào hầm và phản hồi không bao giờ tới điện thoại. App chỉ thấy một <b>timeout</b>.",
          "Đã trả hay chưa? App không biết được."
        ],
        "metrics": [
          {
            "label": "Đã trừ",
            "value": "$49"
          }
        ],
        "flows": [
          "$49",
          "trừ tiền",
          "ok",
          "mất"
        ],
        "callout": "Request bị timeout. Thử lại?"
      },
      {
        "title": "Retry mù quáng trừ hai lần",
        "text": [
          "App làm điều hợp lý là retry. Server thấy thứ trông như một khoản thanh toán hoàn toàn mới và trừ thẻ lần nữa. Khách trả $98 cho một đơn và gọi tổng đài."
        ],
        "takeaway": "Mạng có thể hỏng sau khi việc đã xong, nên retry là không tránh được.",
        "metrics": [
          {
            "label": "Đã trừ",
            "value": "$98"
          }
        ],
        "flows": [
          "retry $49",
          "trừ tiền"
        ]
      },
      {
        "title": "Gửi kèm một key trong request",
        "text": [
          "Cách sửa: khi bạn bấm Trả, app tạo một <b>idempotency key</b> ngẫu nhiên cho lần mua này và gửi nó trong mọi lần thử. Server tra key trước. Key mới: trừ thẻ và lưu kết quả dưới key đó."
        ],
        "subs": {
          "ks": "7f3a → đã trừ $49"
        },
        "metrics": [
          {
            "label": "Đã trừ",
            "value": "$49"
          }
        ],
        "flows": [
          "key 7f3a",
          "mới?",
          "trừ tiền",
          "lưu"
        ],
        "callout": "Idempotency-Key: 7f3a…"
      },
      {
        "title": "Lần retry tìm thấy key",
        "text": [
          "Phản hồi lại bị mất, nên app retry với cùng key. Server tìm thấy 7f3a trong store và trả lại kết quả đã lưu. Nó không bao giờ gọi mạng thẻ, nên khách vẫn chỉ trả $49 một lần."
        ],
        "takeaway": "Cùng key, cùng kết quả: retry trở thành một lần phát lại vô hại.",
        "metrics": [
          {
            "label": "Đã trừ",
            "value": "$49"
          },
          {
            "label": "Lần gọi thẻ",
            "value": "1"
          }
        ],
        "flows": [
          "retry 7f3a",
          "tra cứu",
          "thấy",
          "đã trả $49"
        ]
      },
      {
        "title": "Retry thoải mái",
        "text": [
          "Giờ app có thể retry bao nhiêu lần tùy thích. Key sống 24 giờ, đủ lâu cho mọi lần retry. Một thao tác cho cùng kết quả dù chạy bao nhiêu lần là <b>idempotent</b>."
        ],
        "metrics": [
          {
            "label": "Retry",
            "value": "3"
          },
          {
            "label": "Đã trừ",
            "value": "$49"
          }
        ],
        "flows": [
          "retry",
          "đã trả $49"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Idempotency key nên được tạo ở đâu?",
        "options": [
          "Trên server, cho mỗi request nó nhận",
          "Trên client, một lần cho mỗi hành động của người dùng, dùng lại ở mọi lần retry",
          "Trên client, mới cho mỗi lần retry",
          "Bởi mạng thẻ"
        ],
        "why": "Key phải định danh ý định (\"lần mua này\"), nên client tạo nó một lần và gửi cùng key ở mọi lần retry."
      },
      {
        "q": "Request nào đã idempotent sẵn mà không cần key?",
        "options": [
          "POST /charge amount=49",
          "PUT /users/42/email = \"a@b.com\"",
          "POST /orders",
          "POST /counter/increment"
        ],
        "why": "Đặt một giá trị thành cùng một thứ hai lần vẫn để lại cùng trạng thái. Tạo, trừ tiền hay tăng đếm đều đổi trạng thái mỗi lần gọi."
      }
    ]
  }
});
