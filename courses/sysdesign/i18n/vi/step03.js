// Tiếng Việt: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "db-index": {
    "title": "Index biến scan thành tra cứu",
    "summary": "Tìm một người dùng theo email trong 50 triệu dòng mất 8 giây khi scan và 3 ms khi có index, đổi lại là ghi chậm hơn một chút.",
    "nodes": {
      "app": {
        "label": "Login service",
        "sub": "tìm ana@y.com"
      },
      "t1": {
        "label": "#1 · bo@x.com"
      },
      "t2": {
        "label": "#2 · ana@y.com"
      },
      "t3": {
        "label": "#3 · cy@z.com"
      },
      "t4": {
        "label": "… thêm 49,999,996 …"
      },
      "t5": {
        "label": "#50M · zoe@q.com"
      },
      "ix": {
        "label": "Index email",
        "sub": "đã sắp: ana, bo, cy…",
        "tag": "b-tree"
      }
    },
    "edges": {
      "a-t1": "WHERE email = ?",
      "a-ix": "tra cứu",
      "ix-t2": "dòng #2"
    },
    "groups": {
      "tbl": "bảng users · 50M dòng"
    },
    "steps": [
      {
        "title": "Tìm một người trong 50 triệu",
        "text": [
          "Mỗi lần đăng nhập chạy <code>SELECT * FROM users WHERE email = ?</code>. Bảng có 50 triệu dòng, lưu theo thứ tự đăng ký, không theo email.",
          "Database không biết <b>ana@y.com</b> nằm ở đâu."
        ],
        "metrics": [
          {
            "label": "Dòng",
            "value": "50M"
          },
          {
            "label": "Đăng nhập",
            "value": "300 / s"
          }
        ],
        "flows": [
          "ana@y.com?"
        ]
      },
      {
        "title": "Không có trợ giúp: đọc mọi dòng",
        "text": [
          "Nên nó đọc dòng 1, dòng 2, dòng 3… tới cuối, vì có thể còn kết quả thứ hai. Đây là <b>full table scan</b>.",
          "Nó mất khoảng 8 giây và làm đĩa bận với mọi người khác."
        ],
        "metrics": [
          {
            "label": "Dòng đã đọc",
            "value": "50M"
          },
          {
            "label": "Thời gian",
            "value": "~8 s"
          }
        ],
        "flows": [
          null,
          null,
          null,
          "vẫn đang đọc"
        ]
      },
      {
        "title": "Dựng bản sao đã sắp xếp của một cột",
        "text": [
          "Một <b>index</b> trên <code>email</code> giữ mọi email theo thứ tự, mỗi email kèm số dòng của nó. Giống phần mục lục ở cuối sách.",
          "Dữ liệu đã sắp có thể tìm bằng cách chia đôi: 50M mục chỉ cần khoảng 26 bước."
        ],
        "metrics": [
          {
            "label": "Số bước tìm",
            "value": "~26"
          }
        ],
        "flows": [
          "ana@y.com?"
        ],
        "callout": "ana → #2 · bo → #1 · cy → #3 …"
      },
      {
        "title": "Nhảy thẳng tới dòng",
        "text": [
          "Mục trong index giữ một <b>con trỏ</b> tới dòng #2. Database đọc đúng dòng đó và không gì khác.",
          "Cùng query, cùng dữ liệu: 3 ms thay vì 8 giây."
        ],
        "takeaway": "Index đổi việc scan mọi dòng lấy một lần tìm ngắn cộng một lần đọc.",
        "metrics": [
          {
            "label": "Dòng đã đọc",
            "value": "1"
          },
          {
            "label": "Thời gian",
            "value": "~3 ms"
          }
        ],
        "flows": [
          "ana@y.com?",
          "#2"
        ]
      },
      {
        "title": "Cái giá: mỗi lần ghi phải cập nhật index",
        "text": [
          "Khi người dùng mới đăng ký, database ghi dòng và đồng thời chèn email vào index đúng vị trí đã sắp.",
          "Mỗi index thêm <b>chi phí ghi</b> này và chiếm dung lượng đĩa, nên hãy index các cột bạn tìm theo, không phải mọi cột."
        ],
        "takeaway": "Đọc nhanh hơn, ghi chậm hơn chút: index thứ bạn query.",
        "labels": {
          "a-t1": "INSERT",
          "a-ix": "thêm key"
        },
        "metrics": [
          {
            "label": "Cỡ index",
            "value": "~1.5 GB"
          },
          {
            "label": "Thêm mỗi lần ghi",
            "value": "+1 insert"
          }
        ],
        "flows": [
          "dòng mới",
          "chèn key"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Đơn hàng thường được tìm theo customer_id, nhưng bảng không có index trên cột đó. Mỗi lần tìm xảy ra điều gì?",
        "options": [
          "Một full table scan",
          "Một lần tra cứu index",
          "Query thất bại",
          "Chỉ đọc các dòng mới nhất"
        ],
        "why": "Không có index trên cột lọc, database phải kiểm tra mọi dòng để tìm hết kết quả."
      },
      {
        "q": "Một bảng nhận 50,000 insert/s và hiếm khi được đọc. Có người đề xuất index 8 cột. Rủi ro chính là gì?",
        "options": [
          "Đọc chậm đi",
          "Mỗi insert phải cập nhật thêm 8 index, làm chậm ghi và tốn đĩa",
          "Bảng không thể sắp xếp được nữa"
        ],
        "why": "Index tăng tốc đọc nhưng mỗi cái là thêm việc cho mỗi lần ghi; trên bảng ghi nhiều, chúng tốn hơn lợi."
      }
    ]
  },
  "leader-follower": {
    "title": "Leader, follower và replication lag",
    "summary": "Ghi tới một leader còn đọc tới các bản sao chậm 200 ms, nên người vừa sửa profile có thể đọc lại bản cũ.",
    "nodes": {
      "user": {
        "label": "Maya",
        "sub": "sửa profile"
      },
      "leader": {
        "label": "Leader",
        "sub": "nhận mọi lần ghi"
      },
      "f1": {
        "label": "Follower 1",
        "sub": "bản để đọc"
      },
      "f2": {
        "label": "Follower 2",
        "sub": "bản để đọc"
      }
    },
    "edges": {
      "u-l": "ghi",
      "l-f1": "sao chép",
      "l-f2": "sao chép",
      "u-f1": "đọc",
      "u-f2": "đọc"
    },
    "steps": [
      {
        "title": "Một leader nhận mọi lần ghi",
        "text": [
          "Một app mạng xã hội giữ profile trong một database, <b>leader</b>. Mọi thay đổi, như bio mới của Maya, được ghi vào đó.",
          "Nhưng 95% traffic là đọc, và một máy không phục vụ hết được."
        ],
        "metrics": [
          {
            "label": "Đọc",
            "value": "95%"
          },
          {
            "label": "Ghi",
            "value": "5%"
          }
        ],
        "flows": [
          "bio mới"
        ]
      },
      {
        "title": "Follower chép leader và phục vụ đọc",
        "text": [
          "Thêm hai <b>follower</b>: mỗi cái nhận luồng thay đổi của leader và áp dụng vào bản sao của mình.",
          "Lượt đọc được chia cho các follower, nên khả năng đọc tăng theo mỗi bản sao bạn thêm."
        ],
        "metrics": [
          {
            "label": "Bản để đọc",
            "value": "2"
          }
        ],
        "flows": [
          "thay đổi",
          "thay đổi",
          "đọc",
          "đọc"
        ]
      },
      {
        "title": "Bản sao tới hơi trễ",
        "text": [
          "Sao chép cần thời gian: thay đổi đi qua mạng và xếp hàng chờ. Follower 1 chậm hơn leader 200 ms.",
          "Độ trễ đó là <b>replication lag</b>. Thường nhỏ, nhưng nó tăng khi follower bận hoặc ở xa."
        ],
        "subs": {
          "f1": "chậm 200 ms"
        },
        "metrics": [
          {
            "label": "Lag",
            "value": "200 ms"
          }
        ],
        "flows": [
          "bio mới"
        ]
      },
      {
        "title": "Maya đọc profile cũ của mình",
        "text": [
          "Maya lưu bio mới và trang tải lại ngay. Lần tải lại là một lần đọc, gửi tới follower 1, nơi chưa nhận được thay đổi.",
          "Cô thấy bio cũ. Điều này phá vỡ <b>read-your-writes</b>: bạn luôn phải thấy thay đổi của chính mình."
        ],
        "flows": [
          "bio mới",
          "tải lại",
          "bio cũ",
          "bio mới"
        ],
        "callout": "\"Bio mới của tôi đâu rồi?\""
      },
      {
        "title": "Sửa: đọc dữ liệu của chính mình từ leader",
        "text": [
          "Trong vài giây sau khi Maya ghi, app gửi các lần đọc profile của chính cô tới leader, nơi luôn có dữ liệu mới nhất.",
          "Mọi người khác vẫn đọc từ follower. Quy tắc <b>read-from-leader</b> này sửa lỗi trong khi follower vẫn gánh phần lớn tải."
        ],
        "takeaway": "Follower mở rộng việc đọc nhưng bị trễ; gửi lần đọc mới của chính người dùng tới leader.",
        "labels": {
          "u-l": "ghi + đọc của mình"
        },
        "metrics": [
          {
            "label": "Đọc của mình",
            "value": "leader"
          },
          {
            "label": "Đọc khác",
            "value": "follower"
          }
        ],
        "flows": [
          "bio mới",
          "tải lại",
          "bio mới",
          "người khác"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một người đăng bình luận rồi refresh; bình luận biến mất, rồi một giây sau xuất hiện. Nguyên nhân khả dĩ nhất là gì?",
        "options": [
          "Lần ghi thất bại và được retry",
          "Lần refresh đọc từ một follower chưa theo kịp",
          "TTL của cache quá dài",
          "Load balancer làm rơi request"
        ],
        "why": "Replication lag: lần đọc tới follower trước khi thay đổi của leader tới được đó."
      },
      {
        "q": "Vì sao không gửi mọi lần đọc tới leader để tránh lag?",
        "options": [
          "Leader không trả lời được lần đọc",
          "Khi đó follower không thêm khả năng đọc nào và leader sẽ quá tải",
          "Đọc từ leader sẽ thấy cả các lần ghi chưa commit"
        ],
        "why": "Follower tồn tại để chia tải đọc; chỉ định tuyến tới leader những lần đọc buộc phải mới."
      }
    ]
  },
  "quorum": {
    "title": "Quorum cho đọc và ghi",
    "summary": "Với 3 bản sao, ghi vào 2 và đọc từ 2 luôn chạm tới lần ghi mới nhất, và vẫn chạy khi một bản sao chết.",
    "nodes": {
      "svc": {
        "label": "Cart service",
        "sub": "lưu giỏ hàng"
      },
      "rule": {
        "label": "Quy tắc: R + W > N",
        "sub": "N = 3 · W = 2 · R = 2"
      },
      "r1": {
        "label": "Replica A",
        "sub": "giỏ v1"
      },
      "r2": {
        "label": "Replica B",
        "sub": "giỏ v1"
      },
      "r3": {
        "label": "Replica C",
        "sub": "giỏ v1"
      }
    },
    "edges": {
      "s-1": "ghi",
      "s-2": "ghi",
      "s-3": "ghi"
    },
    "steps": [
      {
        "title": "Ba bản sao của mỗi giỏ hàng",
        "text": [
          "Một cửa hàng giữ mỗi giỏ hàng trên ba máy, nên hỏng một đĩa không mất gì. Mỗi bản sao là một <b>replica</b>; N = 3.",
          "Câu hỏi: cần bao nhiêu replica trả lời thì một lần ghi hay đọc mới được tính?"
        ],
        "metrics": [
          {
            "label": "Bản sao (N)",
            "value": "3"
          }
        ],
        "flows": [
          "v1",
          "v1",
          "v1"
        ]
      },
      {
        "title": "Ghi: chờ 2 trên 3",
        "text": [
          "Khách thêm đôi giày, tạo ra giỏ v2. Service gửi nó tới cả ba và báo thành công ngay khi hai cái xác nhận. W = 2 là <b>write quorum</b>.",
          "Replica C chậm và tạm thời lỡ mất nó."
        ],
        "subs": {
          "r1": "giỏ v2",
          "r2": "giỏ v2",
          "r3": "giỏ v1 (chậm)"
        },
        "metrics": [
          {
            "label": "Ack cần (W)",
            "value": "2 trên 3"
          }
        ],
        "flows": [
          "v2",
          "v2",
          "v2",
          "ok",
          "ok"
        ]
      },
      {
        "title": "Đọc: hỏi 2 trên 3, giữ bản mới nhất",
        "text": [
          "Để hiện giỏ, service đọc từ hai replica, R = 2: <b>read quorum</b>. Lần này nó hỏi B và C.",
          "B nói v2, C nói v1. Mỗi giá trị có số version, nên service giữ v2."
        ],
        "labels": {
          "s-1": "đọc",
          "s-2": "đọc",
          "s-3": "đọc"
        },
        "flows": [
          "đọc",
          "đọc",
          "v2",
          "v1"
        ],
        "callout": "v2 mới hơn v1: hiện v2"
      },
      {
        "title": "Vì sao luôn đúng: R + W > N",
        "text": [
          "Dù bạn đọc hai replica nào, ít nhất một trong số đó nằm trong hai cái đã nhận lần ghi, vì 2 + 2 = 4 lớn hơn 3.",
          "Sự <b>giao nhau</b> được đảm bảo đó nghĩa là mọi lần đọc quorum đều thấy lần ghi quorum mới nhất."
        ],
        "takeaway": "Nếu R + W > N, mọi lần đọc đều chạm lần ghi mới nhất.",
        "metrics": [
          {
            "label": "R + W",
            "value": "4"
          },
          {
            "label": "N",
            "value": "3"
          }
        ],
        "flows": [
          "đọc",
          "đọc",
          "v2",
          "v1"
        ]
      },
      {
        "title": "Một replica chết? Vẫn ổn",
        "text": [
          "Máy của replica C chết. Lần ghi vẫn có 2 ack từ A và B, lần đọc vẫn có 2 câu trả lời.",
          "Hệ thống vẫn chạy khi mất một bản sao: đó là <b>availability</b> mà quorum mua cho bạn."
        ],
        "subs": {
          "r1": "giỏ v3",
          "r2": "giỏ v3",
          "r3": "chết"
        },
        "labels": {
          "s-1": "ghi",
          "s-2": "ghi",
          "s-3": "ghi"
        },
        "metrics": [
          {
            "label": "Replica sống",
            "value": "2 / 3"
          },
          {
            "label": "Đọc + ghi",
            "value": "vẫn chạy"
          }
        ],
        "flows": [
          "v3",
          "v3",
          "ok",
          "ok"
        ]
      },
      {
        "title": "Núm vặn: W = 1, R = 1 nhanh hơn nhưng có thể cũ",
        "text": [
          "Chờ một replica thì nhanh hơn. Nhưng 1 + 1 = 2 không lớn hơn 3: lần ghi có thể vào A và lần đọc sau lại hỏi C, nơi chưa từng thấy nó.",
          "Quorum là một núm vặn <b>tùy chỉnh được</b> giữa tốc độ và độ mới."
        ],
        "takeaway": "Tăng R và W để có dữ liệu mới, giảm để nhanh; R + W > N là ranh giới.",
        "subs": {
          "r1": "giỏ v4",
          "r2": "giỏ v3",
          "r3": "giỏ v3",
          "rule": "N = 3 · W = 1 · R = 1"
        },
        "labels": {
          "s-3": "đọc"
        },
        "metrics": [
          {
            "label": "W + R",
            "value": "2 ≤ 3"
          },
          {
            "label": "Đọc dữ liệu cũ",
            "value": "có thể"
          }
        ],
        "flows": [
          "v4",
          "đọc",
          "v3 (cũ)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một hệ thống giữ N = 5 bản sao và ghi với W = 3. R nhỏ nhất là bao nhiêu để đảm bảo đọc thấy lần ghi mới nhất?",
        "options": [
          "R = 1",
          "R = 2",
          "R = 3",
          "R = 5"
        ],
        "why": "Bạn cần R + W > N: R + 3 > 5, nên R ít nhất là 3."
      },
      {
        "q": "Với N = 3, W = 2, R = 2, hai replica crash cùng lúc. Chuyện gì xảy ra?",
        "options": [
          "Mọi thứ vẫn chạy bình thường",
          "Ghi và đọc quorum thất bại cho tới khi một replica quay lại",
          "Đọc chạy nhưng trả dữ liệu ngẫu nhiên"
        ],
        "why": "Chỉ còn một replica, nên không thể có 2 ack ghi hay 2 câu trả lời đọc; quorum chịu được N − W lỗi khi ghi."
      }
    ]
  }
});
