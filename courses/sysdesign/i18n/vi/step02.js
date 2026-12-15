// Tiếng Việt: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "Chia tải",
    "summary": "Load balancer chia request cho ba server; round-robin chạy tốt cho tới khi một server bị kẹt với các báo cáo chậm, và least connections sửa được việc đó.",
    "nodes": {
      "users": {
        "label": "Người dùng",
        "sub": "900 request/s"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "một địa chỉ"
      },
      "s1": {
        "label": "Server 1",
        "sub": "rảnh"
      },
      "s2": {
        "label": "Server 2",
        "sub": "rảnh"
      },
      "s3": {
        "label": "Server 3",
        "sub": "rảnh"
      }
    },
    "edges": {
      "u-l": "request"
    },
    "steps": [
      {
        "title": "Ba server sau một địa chỉ",
        "text": [
          "Một server không còn theo kịp, nên bạn chạy ba bản giống hệt nhau. Người dùng vẫn gọi một địa chỉ: <b>load balancer</b>.",
          "Nó nhận mọi request và chọn một server cho từng cái."
        ],
        "metrics": [
          {
            "label": "Traffic",
            "value": "900 / s"
          },
          {
            "label": "Server",
            "value": "3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Round-robin: lần lượt",
        "text": [
          "Quy tắc đơn giản nhất là <b>round-robin</b>: request 1 tới server 1, request 2 tới server 2, request 3 tới server 3, rồi bắt đầu lại.",
          "Khi mọi request tốn công như nhau, mỗi server nhận đúng một phần ba công bằng."
        ],
        "subs": {
          "lb": "round-robin",
          "s1": "300/s · CPU 40%",
          "s2": "300/s · CPU 40%",
          "s3": "300/s · CPU 40%"
        },
        "metrics": [
          {
            "label": "Mỗi server",
            "value": "300 / s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3"
        ]
      },
      {
        "title": "Không phải request nào cũng tốn như nhau",
        "text": [
          "Vài request dựng báo cáo doanh số và mất 5 giây; phần lớn chỉ mất 20 ms. Vài báo cáo dồn lên server 2.",
          "Round-robin đếm lượt, không đếm <b>khối lượng việc</b>, nên nó vẫn chia cho server 2 một phần ba request mới trong khi server đó đang ngập."
        ],
        "subs": {
          "s1": "3 đang mở · CPU 35%",
          "s2": "12 đang mở · CPU 98%",
          "s3": "4 đang mở · CPU 40%"
        },
        "metrics": [
          {
            "label": "p99 (1% chậm nhất)",
            "value": "4 s"
          }
        ],
        "flows": [
          "báo cáo",
          "lượt kế",
          null,
          null
        ]
      },
      {
        "title": "Least connections: chọn server rảnh nhất",
        "text": [
          "Với <b>least connections</b>, load balancer theo dõi mỗi server còn đang xử lý bao nhiêu request và gửi request tiếp theo tới server có số thấp nhất.",
          "Server 2 không nhận gì mới cho tới khi theo kịp."
        ],
        "takeaway": "Round-robin đếm lượt; least connections đếm việc đang làm dở.",
        "subs": {
          "lb": "least connections"
        },
        "metrics": [
          {
            "label": "p99 (1% chậm nhất)",
            "value": "400 ms"
          }
        ],
        "flows": [
          "kế",
          "kế",
          null
        ],
        "callout": "đang mở: s1 3 · s2 12 · s3 4"
      },
      {
        "title": "Server 2 theo kịp và quay lại",
        "text": [
          "Các báo cáo xong, số của server 2 giảm, và nó bắt đầu nhận request trở lại. Quy tắc tự <b>thích nghi</b>.",
          "Dùng round-robin khi request tốn như nhau; dùng least connections khi chúng chênh lệch nhiều."
        ],
        "takeaway": "Chọn thuật toán theo mức chênh lệch chi phí giữa các request.",
        "subs": {
          "s1": "4 đang mở · CPU 45%",
          "s2": "3 đang mở · CPU 40%",
          "s3": "4 đang mở · CPU 45%"
        },
        "metrics": [
          {
            "label": "p99 (1% chậm nhất)",
            "value": "350 ms"
          },
          {
            "label": "Độ bận",
            "value": "đều"
          }
        ],
        "flows": [
          "kế",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một service chuyển mã video nhận job mất từ 2 giây tới 10 phút. Quy tắc load balancing nào hợp nhất?",
        "options": [
          "Round-robin",
          "Least connections",
          "Ngẫu nhiên",
          "Luôn là server đầu tiên"
        ],
        "why": "Khi chi phí job chênh lệch nhiều, gửi việc tới server có ít job dở dang nhất giúp tránh dồn job dài lên một máy."
      },
      {
        "q": "Vì sao round-robin chạy tốt cho một API chỉ đọc đơn giản, mỗi lời gọi mất ~10 ms?",
        "options": [
          "Vì request chi phí như nhau sẽ chia đều khi các server chỉ cần lần lượt",
          "Vì round-robin biết CPU của từng server",
          "Vì nó gửi mỗi người dùng tới cùng một server"
        ],
        "why": "Round-robin bỏ qua tải; điều đó ổn khi mọi request tốn gần như nhau, vì lượt bằng nhau nghĩa là việc bằng nhau."
      }
    ]
  },
  "health-checks": {
    "title": "Health check loại server chết",
    "summary": "Load balancer ping mỗi server 5 giây một lần; server nào lỡ 3 lần liên tiếp sẽ không nhận traffic cho tới khi khỏe lại.",
    "nodes": {
      "users": {
        "label": "Người dùng",
        "sub": "traffic đều đặn"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "kiểm tra mỗi 5 s"
      },
      "s1": {
        "label": "Server 1",
        "sub": "khỏe"
      },
      "s2": {
        "label": "Server 2",
        "sub": "khỏe"
      },
      "s3": {
        "label": "Server 3",
        "sub": "khỏe"
      },
      "rule": {
        "label": "Quy tắc",
        "sub": "lỡ 3 → loại · đạt 2 → vào lại"
      }
    },
    "edges": {
      "u-l": "request",
      "h-2": "/health"
    },
    "steps": [
      {
        "title": "Nếu một server chết thì sao?",
        "text": [
          "Load balancer chia request cho ba server. Nhưng server có thể crash, hết bộ nhớ hoặc treo.",
          "Load balancer không bao giờ kiểm tra là <b>mù</b>: nó vẫn gửi một phần ba người dùng tới một máy đã chết."
        ],
        "metrics": [
          {
            "label": "Khỏe",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Ping mỗi 5 giây",
        "text": [
          "Cứ 5 giây load balancer gọi <code>/health</code> trên mỗi server. Một \"200 OK\" nhanh nghĩa là còn sống và sẵn sàng.",
          "<b>Health check</b> đều đặn này là nhịp tim: im lặng nghĩa là có chuyện."
        ],
        "metrics": [
          {
            "label": "Kiểm tra mỗi",
            "value": "5 s"
          }
        ],
        "flows": [
          "ping",
          "200 OK",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Server 2 ngừng trả lời",
        "text": [
          "Server 2 hết bộ nhớ. Các lần kiểm tra timeout: lỡ một, hai, ba. Một câu trả lời chậm chưa đủ để hành động; ba lần liên tiếp vượt <b>ngưỡng</b>.",
          "Trong lúc đó, phần request người dùng của nó thất bại."
        ],
        "subs": {
          "s2": "không trả lời · lỡ 3"
        },
        "metrics": [
          {
            "label": "Thời gian phát hiện",
            "value": "15 s"
          },
          {
            "label": "Request lỗi",
            "value": "1 trên 3"
          }
        ],
        "flows": [
          "ping",
          "req"
        ],
        "callout": "timeout, timeout, timeout"
      },
      {
        "title": "Ra khỏi vòng xoay",
        "text": [
          "Load balancer đánh dấu server 2 không khỏe và đưa nó <b>ra khỏi vòng xoay</b>. Mọi request mới tới server 1 và 3.",
          "Nó vẫn ping server 2 ở nền, chờ server quay lại."
        ],
        "takeaway": "Người dùng hết thấy lỗi khi server chết ra khỏi vòng xoay.",
        "subs": {
          "s2": "ra khỏi vòng xoay"
        },
        "metrics": [
          {
            "label": "Khỏe",
            "value": "2 / 3"
          },
          {
            "label": "Request lỗi",
            "value": "0"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          "ping"
        ]
      },
      {
        "title": "Quay lại khi khỏe",
        "text": [
          "Server 2 khởi động lại và đạt hai lần kiểm tra liên tiếp. Load balancer đưa nó trở lại và traffic <b>phục hồi</b> về ba server, không ai phải gọi kỹ sư dậy lúc 3 giờ sáng."
        ],
        "takeaway": "Kiểm tra thường xuyên, hành động sau vài lần lỡ, và để server khỏe tự quay lại.",
        "subs": {
          "s2": "khỏe trở lại"
        },
        "metrics": [
          {
            "label": "Khỏe",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "200 OK",
          "req",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kiểm tra chạy mỗi 10 s và server bị loại sau 3 lần lỡ. Người dùng có thể gặp server chết trong khoảng bao lâu?",
        "options": [
          "Khoảng 1 giây",
          "Khoảng 30 giây",
          "Khoảng 10 phút",
          "Không bao giờ: loại ngay lập tức"
        ],
        "why": "Thời gian phát hiện ≈ chu kỳ kiểm tra × số lần lỡ cần thiết: 10 s × 3 = 30 s."
      },
      {
        "q": "Vì sao không loại server sau chỉ một lần lỡ?",
        "options": [
          "Sẽ tốn quá nhiều băng thông",
          "Một câu trả lời chậm có thể chỉ là trục trặc thoáng qua; loại ngay khiến server bị đá ra vào liên tục",
          "Load balancer chỉ đếm được tới ba"
        ],
        "why": "Ngưỡng vài lần lỡ lọc bỏ trục trặc ngắn, để server khỏe không bị đá ra chỉ vì một phản hồi chậm."
      }
    ]
  },
  "api-gateway": {
    "title": "Một cửa chính: API gateway",
    "summary": "Một app di động gọi ba service; API gateway kiểm tra đăng nhập, chặn lạm dụng và định tuyến từng lời gọi ở một chỗ, nên các service vẫn đơn giản.",
    "nodes": {
      "app": {
        "label": "App di động",
        "sub": "một trong 2M máy"
      },
      "gw": {
        "label": "API gateway",
        "sub": "api.shop.com",
        "tag": "gateway"
      },
      "users": {
        "label": "Users service",
        "sub": "auth · limit · logic"
      },
      "orders": {
        "label": "Orders service",
        "sub": "auth · limit · logic"
      },
      "pay": {
        "label": "Payments service",
        "sub": "auth · limit · logic"
      }
    },
    "edges": {
      "a-g": "HTTPS",
      "g-u": "/users",
      "g-o": "/orders",
      "g-p": "/payments"
    },
    "steps": [
      {
        "title": "Ba service, ba cửa chính",
        "text": [
          "Một app mua sắm nói chuyện với ba backend service. Mỗi cái đều mở ra internet, nên mỗi cái phải kiểm tra đăng nhập, chặn kẻ lạm dụng và ghi log lời gọi.",
          "Đó là cùng một đoạn code <b>cross-cutting</b> viết ba lần, theo ba cách hơi khác nhau."
        ],
        "metrics": [
          {
            "label": "Bản code auth",
            "value": "3"
          },
          {
            "label": "Địa chỉ public",
            "value": "3"
          }
        ],
        "flows": [
          "gọi",
          "gọi",
          "gọi"
        ]
      },
      {
        "title": "Đặt một cửa ở phía trước",
        "text": [
          "<b>API gateway</b> trở thành địa chỉ public duy nhất. Mọi lời gọi từ app đi qua nó trước.",
          "Các service lùi ra sau nó, vào mạng riêng, và chỉ giữ business logic của mình."
        ],
        "subs": {
          "users": "chỉ logic",
          "orders": "chỉ logic",
          "pay": "chỉ logic"
        },
        "metrics": [
          {
            "label": "Bản code auth",
            "value": "1"
          },
          {
            "label": "Địa chỉ public",
            "value": "1"
          }
        ],
        "flows": [
          "GET /orders",
          "GET /orders"
        ]
      },
      {
        "title": "Kiểm tra đăng nhập một lần",
        "text": [
          "Một lời gọi tới với token đã hết hạn. Gateway kiểm tra và trả \"401\" ngay: đây là <b>authentication</b> ở rìa.",
          "Orders service không bao giờ thấy lời gọi xấu và không cần code đăng nhập riêng."
        ],
        "flows": [
          "token cũ",
          "401"
        ],
        "callout": "401: token hết hạn"
      },
      {
        "title": "Giới hạn tốc độ gọi của một client",
        "text": [
          "Một bản app lỗi retry liên tục, 500 lời gọi mỗi phút. Gateway cho phép 100 lời gọi mỗi phút cho mỗi người dùng và từ chối phần còn lại. Đó là <b>rate limit</b>.",
          "Các service vẫn bình yên dù một client làm gì đi nữa."
        ],
        "metrics": [
          {
            "label": "Giới hạn",
            "value": "100 / phút"
          },
          {
            "label": "Bị chặn",
            "value": "400 / phút"
          }
        ],
        "flows": [
          "lần #101",
          "429",
          "lần #7"
        ],
        "callout": "429: quá 100 lời gọi/phút"
      },
      {
        "title": "Định tuyến mỗi path tới service của nó",
        "text": [
          "Lời gọi hợp lệ được chuyển tiếp theo path: <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Bảng <b>routing</b> này nằm ở một chỗ, nên bạn có thể tách hay dời một service mà không phải sửa app."
        ],
        "takeaway": "Một cửa chính làm auth, limit và routing một lần; service chỉ giữ logic của mình.",
        "flows": [
          "lời gọi",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Đội bạn thêm service thứ tư, \"reviews\". Khi đã có API gateway, app di động phải đổi gì?",
        "options": [
          "Cần địa chỉ của service mới và luồng đăng nhập riêng",
          "Không có gì mới: nó gọi /reviews trên cùng địa chỉ gateway",
          "Phải viết lại để nói chuyện với bốn server"
        ],
        "why": "Client chỉ biết gateway; thêm một route ở đó là lộ ra service mới mà không cần địa chỉ mới hay code auth trong app."
      },
      {
        "q": "Việc nào KHÔNG thuộc về API gateway?",
        "options": [
          "Kiểm tra access token",
          "Rate limit theo người dùng",
          "Định tuyến /orders tới orders service",
          "Tính thuế của một đơn hàng"
        ],
        "why": "Gateway lo các mối quan tâm cross-cutting; quy tắc nghiệp vụ như thuế nằm ở service sở hữu nó."
      }
    ]
  }
});
