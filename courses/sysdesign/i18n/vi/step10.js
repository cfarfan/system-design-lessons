// Tiếng Việt: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "polling-vs-push": {
    "title": "Polling, long polling, WebSocket",
    "summary": "Một app chat phải hiện tin nhắn của Ben trên điện thoại của Ana; so sánh hỏi mỗi 2 s, chờ trên đường dây, và giữ một socket mở.",
    "nodes": {
      "ana": {
        "label": "Điện thoại Ana",
        "sub": "đang mở chat"
      },
      "srv": {
        "label": "Chat server",
        "sub": "giữ tin nhắn mới"
      },
      "ben": {
        "label": "Ben",
        "sub": "viết \"đang tới\""
      },
      "pick": {
        "label": "Chọn cái nào?",
        "sub": "ít cập nhật: poll · feed: SSE · chat: WebSocket"
      }
    },
    "edges": {
      "b-s": "gửi",
      "ask": "có gì mới?",
      "ans": "không có",
      "ws": "WebSocket"
    },
    "steps": [
      {
        "title": "Server biết, điện thoại thì không",
        "text": [
          "Ben gửi Ana \"đang tới\". Tin nhắn tới chat server. Điện thoại của Ana chưa hề biết.",
          "HTTP thuần chỉ cho client hỏi. Vậy làm sao tin đi từ server tới client? Đó là bài toán <b>push</b>."
        ],
        "metrics": [
          {
            "label": "Đang online",
            "value": "1M"
          }
        ],
        "flows": [
          "tin"
        ]
      },
      {
        "title": "Polling: hỏi mỗi 2 giây",
        "text": [
          "Với <b>polling</b>, điện thoại hỏi \"có gì mới không?\" mỗi 2 s. Gần như mọi câu trả lời là \"không có\".",
          "Đó là 30 request mỗi phút mỗi người dùng, mỗi cái kèm đầy đủ HTTP header, và tin nhắn vẫn chờ tới 2 s mới được thấy."
        ],
        "takeaway": "Polling đơn giản và lãng phí.",
        "metrics": [
          {
            "label": "Request / phút",
            "value": "30"
          },
          {
            "label": "Rỗng",
            "value": "29 trên 30"
          },
          {
            "label": "Độ trễ",
            "value": "≤ 2 s"
          }
        ],
        "flows": [
          "GET",
          "rỗng"
        ]
      },
      {
        "title": "Long polling: hỏi, rồi chờ",
        "text": [
          "Với <b>long polling</b>, server giữ request mở tới khi có tin nhắn hoặc qua 30 s. Tin của Ben được gửi đi ngay, rồi điện thoại hỏi lại.",
          "Ít câu trả lời rỗng hơn hẳn, nhưng mỗi tin nhắn vẫn tốn một request mới."
        ],
        "labels": {
          "ask": "giữ ≤ 30 s",
          "ans": "tin"
        },
        "metrics": [
          {
            "label": "Request / phút",
            "value": "≈ 2"
          },
          {
            "label": "Độ trễ",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET (giữ)",
          "tin",
          "tin"
        ]
      },
      {
        "title": "WebSocket: một đường dây, luôn mở",
        "text": [
          "<b>WebSocket</b> nâng một kết nối HTTP thành kênh hai chiều luôn mở. Bên nào cũng có thể gửi một frame nhỏ bất cứ lúc nào.",
          "Tin của Ben được đẩy tới Ana ngay khi tới, không cần request nào."
        ],
        "takeaway": "Push nghĩa là kết nối đã có sẵn.",
        "metrics": [
          {
            "label": "Request / phút",
            "value": "0"
          },
          {
            "label": "Kết nối",
            "value": "1"
          },
          {
            "label": "Độ trễ",
            "value": "< 100 ms"
          }
        ],
        "flows": [
          "tin",
          "đang tới"
        ]
      },
      {
        "title": "Chi phí chuyển sang kết nối mở",
        "text": [
          "Không gì miễn phí: 1M người online nghĩa là 1M socket mở. Mỗi cái giữ bộ nhớ trên server, và các server đó phải sống sót qua deploy và các cơn bão kết nối lại.",
          "Các đội chạy <b>connection gateway</b> riêng, khoảng 50k socket mỗi máy."
        ],
        "subs": {
          "srv": "1M socket, 20 máy"
        },
        "metrics": [
          {
            "label": "Socket mở",
            "value": "1M"
          },
          {
            "label": "Máy gateway",
            "value": "20"
          }
        ],
        "flows": [
          "ping"
        ]
      },
      {
        "title": "Chọn theo tần suất có tin mới",
        "text": [
          "Cập nhật vài phút một lần: polling là đủ. Chỉ từ server tới client, như tỉ số trực tiếp: <b>Server-Sent Events</b> (SSE) qua HTTP thuần. Hai chiều và nói nhiều, như chat hay game: WebSocket.",
          "Long polling vẫn là phương án dự phòng khi không gì khác đi qua được."
        ],
        "takeaway": "Chọn kênh theo traffic, không theo trào lưu.",
        "flows": [
          "đang gõ…",
          "đã xem"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một dashboard chứng khoán hiện giá thay đổi mỗi giây; người dùng không bao giờ gửi gì lại. Kênh nào hợp nhất?",
        "options": [
          "Polling mỗi 30 s",
          "Server-Sent Events",
          "Mỗi tab một WebSocket cộng polling dự phòng",
          "Thông báo qua email"
        ],
        "why": "Cập nhật đi một chiều, từ server tới client. SSE stream chúng qua HTTP thuần, đơn giản hơn socket hai chiều."
      },
      {
        "q": "100,000 người dùng poll mỗi 2 s. Khoảng bao nhiêu request mỗi giây đổ vào server?",
        "options": [
          "2,000",
          "50,000",
          "200,000",
          "100,000"
        ],
        "why": "Mỗi người gửi 0.5 request mỗi giây, nên 100,000 × 0.5 = 50,000 mỗi giây, phần lớn là rỗng."
      }
    ]
  },
  "fan-out": {
    "title": "Fan-out lúc ghi hay lúc đọc",
    "summary": "Dựng feed cho mỗi follower khi bài được viết, hay khi feed được đọc; người có 200 follower và người nổi tiếng có 30M cần câu trả lời khác nhau.",
    "nodes": {
      "mia": {
        "label": "Sara",
        "sub": "200 follower"
      },
      "star": {
        "label": "Ngôi sao pop",
        "sub": "30M follower"
      },
      "post": {
        "label": "Post service",
        "sub": "lưu, rồi fan-out"
      },
      "feeds": {
        "label": "Feed cache",
        "sub": "mỗi người một danh sách"
      },
      "posts": {
        "label": "Bảng posts",
        "sub": "mỗi bài một lần"
      },
      "leo": {
        "label": "Leo",
        "sub": "theo dõi 300"
      }
    },
    "edges": {
      "m-p": "đăng",
      "p-f": "đẩy id",
      "p-d": "lưu",
      "f-l": "feed",
      "s-p": "đăng",
      "d-l": "gộp lúc đọc"
    },
    "steps": [
      {
        "title": "Feed phải mở nhanh",
        "text": [
          "Leo theo dõi 300 tài khoản. Khi mở app, feed của anh phải hiện trong dưới 200 ms, bài mới nhất lên đầu.",
          "Sara, một người anh theo dõi, vừa đăng ảnh. Mỗi bài được lưu một lần trong bảng posts."
        ],
        "metrics": [
          {
            "label": "Mục tiêu feed",
            "value": "< 200 ms"
          },
          {
            "label": "Leo theo dõi",
            "value": "300"
          }
        ],
        "flows": [
          "ảnh",
          "ảnh"
        ]
      },
      {
        "title": "Fan-out on write",
        "text": [
          "Với <b>fan-out on write</b>, post service đẩy id của bài mới vào danh sách feed của từng người trong 200 follower của Sara, ngay lập tức.",
          "Đó là thêm việc lúc ghi, làm một lần, ở nền."
        ],
        "subs": {
          "feeds": "id của Sara trong 200 danh sách"
        },
        "metrics": [
          {
            "label": "Ghi mỗi bài",
            "value": "200"
          }
        ],
        "flows": [
          "ảnh",
          "id"
        ]
      },
      {
        "title": "Đọc chỉ là một lần tra",
        "text": [
          "Khi Leo mở app, feed của anh đã dựng sẵn. Server đọc một danh sách từ cache và trả về.",
          "Đọc xảy ra thường xuyên hơn đăng bài rất nhiều, nên dời việc sang lúc ghi là đáng."
        ],
        "takeaway": "Tính sẵn những gì được đọc thường xuyên.",
        "metrics": [
          {
            "label": "Tải feed",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "top 50"
        ]
      },
      {
        "title": "Rồi một người nổi tiếng đăng bài",
        "text": [
          "Một ngôi sao pop với 30M follower đăng bài. Fan-out on write giờ nghĩa là 30M lần cập nhật danh sách cho một bài.",
          "Việc đó mất vài phút, làm ngập cache, và fan theo dõi cô thấy bài muộn. Đây là <b>celebrity problem</b>."
        ],
        "subs": {
          "feeds": "30M danh sách cần cập nhật"
        },
        "metrics": [
          {
            "label": "Ghi mỗi bài",
            "value": "30M"
          },
          {
            "label": "Fan cuối thấy sau",
            "value": "≈ 4 phút"
          }
        ],
        "flows": [
          "bài",
          "id"
        ]
      },
      {
        "title": "Fan-out on read cho số ít",
        "text": [
          "Với tài khoản vượt một ngưỡng, ví dụ 100k follower, bỏ qua fan-out. Bài được lưu một lần.",
          "Khi Leo mở feed, server lấy các bài gần đây từ vài người nổi tiếng anh theo dõi và gộp vào. Đây là <b>fan-out on read</b>."
        ],
        "subs": {
          "feeds": "chỉ người dùng thường"
        },
        "metrics": [
          {
            "label": "Ghi mỗi bài",
            "value": "1"
          },
          {
            "label": "Đọc thêm",
            "value": "+15 ms"
          }
        ],
        "flows": [
          "bài",
          "bài",
          "3 ngôi sao"
        ]
      },
      {
        "title": "Feed lai",
        "text": [
          "Feed của Leo giờ là danh sách tính sẵn cộng một lần gộp nhỏ các bài của người nổi tiếng lúc đọc. Người dùng thường được đọc rẻ; người nổi tiếng được ghi rẻ.",
          "Kiểu <b>hybrid</b> này là thứ các mạng xã hội lớn thực sự chạy."
        ],
        "takeaway": "Push cho số đông, pull cho số ít người nổi tiếng.",
        "metrics": [
          {
            "label": "Tải feed",
            "value": "≈ 20 ms"
          }
        ],
        "flows": [
          "danh sách",
          "ngôi sao"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một app chat nhóm: mỗi kênh tối đa 50 thành viên và tin nhắn được đọc nhiều lần. Cách nào hợp?",
        "options": [
          "Fan-out on read cho mọi kênh",
          "Fan-out on write vào danh sách của từng thành viên",
          "Hybrid với ngưỡng người nổi tiếng",
          "Không feed: thành viên poll database"
        ],
        "why": "Khán giả nhỏ, có giới hạn khiến fan-out lúc ghi rẻ, và mỗi lần đọc chỉ còn là một lần tra."
      },
      {
        "q": "Vì sao bài của người nổi tiếng dùng fan-out on read?",
        "options": [
          "Người nổi tiếng đăng bài nhiều hơn người khác",
          "Một bài sẽ kích hoạt hàng triệu lần ghi feed",
          "Follower của họ phần lớn không hoạt động",
          "Bài của họ lớn hơn"
        ],
        "why": "Chi phí lúc ghi tăng theo số follower. Vượt một ngưỡng thì gộp bài của họ lúc follower đọc sẽ rẻ hơn."
      }
    ]
  }
});
