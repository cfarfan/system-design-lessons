// Tiếng Việt: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "queue-spike": {
    "title": "Queue hấp thụ đợt tăng vọt",
    "summary": "Ngày Black Friday 5,000 đơn/s đổ vào các worker chỉ xử lý được 1,000/s; một queue biến sự quá tải thành một lúc chờ ngắn.",
    "nodes": {
      "shop": {
        "label": "Khách mua",
        "sub": "Black Friday"
      },
      "api": {
        "label": "Checkout API",
        "sub": "nhận đơn"
      },
      "q": {
        "label": "Queue đơn hàng",
        "sub": "trống"
      },
      "wk": {
        "label": "Worker",
        "sub": "1,000 đơn/s"
      }
    },
    "edges": {
      "s-a": "thanh toán",
      "a-w": "gọi và chờ",
      "a-q": "enqueue",
      "q-w": "lấy"
    },
    "steps": [
      {
        "title": "Đợt tăng: đơn gấp 5× sức worker",
        "text": [
          "Nửa đêm Black Friday, khách gửi 5,000 đơn mỗi giây. Worker trừ tiền thẻ và giữ hàng chỉ xử lý được 1,000/s.",
          "Nếu API gọi thẳng chúng và chờ, 4 trên 5 request bị timeout và khách thấy lỗi."
        ],
        "metrics": [
          {
            "label": "Đổ vào",
            "value": "5,000/s"
          },
          {
            "label": "Năng lực",
            "value": "1,000/s"
          },
          {
            "label": "Lỗi",
            "value": "80%"
          }
        ],
        "flows": [
          "đơn",
          "đơn",
          "timeout"
        ]
      },
      {
        "title": "Thả đơn vào queue và trả lời ngay",
        "text": [
          "Đặt một <b>message queue</b> ở giữa. API ghi đơn vào queue, mất một mili giây, và báo ngay cho khách \"đã nhận đơn\".",
          "Không ai phải chờ phần chậm nữa."
        ],
        "takeaway": "Producer trả về ngay; việc được làm sau.",
        "subs": {
          "q": "đơn đang chờ"
        },
        "metrics": [
          {
            "label": "Phản hồi",
            "value": "30 ms"
          },
          {
            "label": "Lỗi",
            "value": "0%"
          }
        ],
        "flows": [
          "đơn",
          "đơn",
          "đã nhận"
        ]
      },
      {
        "title": "Worker lấy theo tốc độ của mình",
        "text": [
          "Worker lấy đơn khỏi queue nhanh hết mức có thể, 1,000 mỗi giây, không hơn. Chúng không hề thấy đợt tăng; chúng chỉ thấy một queue chẳng bao giờ trống.",
          "Sự tách rời này gọi là <b>decoupling</b>: mỗi bên chạy theo tốc độ riêng."
        ],
        "metrics": [
          {
            "label": "Tốc độ xả",
            "value": "1,000/s"
          }
        ],
        "flows": [
          "đơn"
        ]
      },
      {
        "title": "Trong lúc đó queue phình ra",
        "text": [
          "Vào 5,000/s, ra 1,000/s: queue tăng thêm 4,000 đơn mỗi giây. Sau đợt tăng 5 phút nó giữ 1.2 triệu đơn. <b>Backlog</b> đó chính là phần quá tải, được cất an toàn thay vì biến thành lỗi."
        ],
        "subs": {
          "q": "1.2M đang chờ"
        },
        "metrics": [
          {
            "label": "Vào",
            "value": "5,000/s"
          },
          {
            "label": "Ra",
            "value": "1,000/s"
          },
          {
            "label": "Backlog",
            "value": "1.2M"
          }
        ],
        "flows": [
          "5,000/s",
          "1,000/s"
        ]
      },
      {
        "title": "Đợt tăng hết, queue cạn dần",
        "text": [
          "Sau nửa đêm traffic giảm còn 200 đơn/s. Worker vẫn chạy 1,000/s, nên backlog giảm 800 mỗi giây và hết sau khoảng 25 phút. Mọi đơn đều được giữ; chỉ vài email xác nhận tới muộn hơn."
        ],
        "takeaway": "Queue biến đợt tăng thành độ trễ thay vì lỗi. Khi queue đã hấp thụ đỉnh, hãy tính worker theo mức trung bình.",
        "subs": {
          "q": "trống trở lại"
        },
        "metrics": [
          {
            "label": "Backlog",
            "value": "0"
          },
          {
            "label": "Xả xong sau",
            "value": "~25 phút"
          },
          {
            "label": "Đơn bị mất",
            "value": "0"
          }
        ],
        "flows": [
          "200/s",
          null,
          "1,000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Lượt upload video profile tăng vọt gấp 10× mỗi tối. Mỗi lần chuyển mã mất 30 s. Một queue trước các transcoder cho bạn điều gì?",
        "options": [
          "Chuyển mã mỗi video nhanh hơn",
          "Upload trả về ngay, chuyển mã xong muộn hơn một chút",
          "Không cần worker chuyển mã nào nữa",
          "Đảm bảo backlog không bao giờ tăng"
        ],
        "why": "Queue không làm việc nhanh hơn; nó tách việc nhận việc khỏi việc làm việc, nên đợt tăng trở thành một lúc chờ."
      },
      {
        "q": "Đơn tới với tốc độ 1,500/s cả ngày và worker xử lý 1,000/s. Có queue thì sao?",
        "options": [
          "Nó hấp thụ phần chênh lệch mãi mãi",
          "Backlog tăng không ngừng; bạn cần thêm worker",
          "Worker tự tăng tốc cho khớp",
          "Đơn bị xử lý sai thứ tự"
        ],
        "why": "Queue chỉ làm mượt các đợt bùng. Nếu đầu vào trung bình vượt tốc độ xả, backlog tăng cho tới khi có gì đó hỏng."
      }
    ]
  },
  "backpressure": {
    "title": "Backpressure",
    "summary": "Bộ import catalog đẩy 3,000 mục/s vào một queue chỉ xả 1,000/s; giới hạn 100k và một \"429 thử lại sau\" giữ cho broker sống.",
    "nodes": {
      "imp": {
        "label": "Bộ import catalog",
        "sub": "gửi 3,000 mục/s"
      },
      "api": {
        "label": "Ingest API",
        "sub": "nhận các mục"
      },
      "q": {
        "label": "Queue broker",
        "sub": "RAM 16 GB"
      },
      "wk": {
        "label": "Worker",
        "sub": "1,000 mục/s"
      },
      "lim": {
        "label": "Giới hạn: 100,000 mục",
        "sub": "đầy → từ chối việc mới"
      }
    },
    "edges": {
      "i-a": "mục",
      "a-q": "enqueue",
      "q-w": "lấy"
    },
    "steps": [
      {
        "title": "Producer chạy nhanh hơn consumer",
        "text": [
          "Mỗi đêm, các shop đối tác (<b>producer</b>) upload catalog: 3,000 mục mỗi giây. Worker resize ảnh và index các mục (<b>consumer</b>) chỉ làm được 1,000/s.",
          "Queue hấp thụ phần chênh lệch, thêm 2,000 mục mỗi giây, và cứ thế phình ra."
        ],
        "subs": {
          "q": "2M đang chờ · tăng dần"
        },
        "metrics": [
          {
            "label": "Vào",
            "value": "3,000/s"
          },
          {
            "label": "Ra",
            "value": "1,000/s"
          },
          {
            "label": "Queue",
            "value": "+2,000/s"
          }
        ],
        "flows": [
          "3,000/s",
          null,
          "1,000/s"
        ]
      },
      {
        "title": "Queue không giới hạn chỉ hoãn cú sập",
        "text": [
          "Mỗi mục chiếm 2 KB. Sau khoảng một giờ, 8 triệu mục đang chờ làm đầy cả 16 GB bộ nhớ của broker và nó crash, mất sạch những gì đang giữ.",
          "Queue <b>không giới hạn</b> không xóa được quá tải; nó giấu quá tải cho tới khi nổ tung."
        ],
        "takeaway": "Mọi queue đều cần giới hạn kích thước.",
        "subs": {
          "q": "hết bộ nhớ · chết"
        },
        "metrics": [
          {
            "label": "RAM đã dùng",
            "value": "16 / 16 GB"
          },
          {
            "label": "Mục bị mất",
            "value": "8M"
          }
        ],
        "flows": [
          "mục"
        ]
      },
      {
        "title": "Cho queue một giới hạn",
        "text": [
          "Biến nó thành <b>bounded queue</b>: tối đa 100,000 mục, khoảng 200 MB. Đó là 100 giây việc cho worker: đủ để làm mượt một đợt bùng, đủ nhỏ để không bao giờ đe dọa bộ nhớ."
        ],
        "subs": {
          "q": "tối đa 100,000 mục"
        },
        "metrics": [
          {
            "label": "Giới hạn",
            "value": "100,000"
          },
          {
            "label": "Bộ nhớ",
            "value": "~200 MB"
          }
        ]
      },
      {
        "title": "Đầy rồi? Nói \"chưa được\"",
        "text": [
          "Năm mươi giây sau khi bắt đầu upload, queue đầy. Thay vì nhận thêm, API trả <code>429 Too Many Requests</code> kèm gợi ý thử lại sau. Việc đẩy ngược về phía người gửi đó gọi là <b>backpressure</b>."
        ],
        "subs": {
          "q": "đầy · 100,000"
        },
        "metrics": [
          {
            "label": "Queue",
            "value": "100k / 100k"
          },
          {
            "label": "Bị từ chối",
            "value": "2,000/s"
          }
        ],
        "flows": [
          "mục",
          "429"
        ],
        "callout": "429 Too Many Requests, thử lại sau 5 s"
      },
      {
        "title": "Producer chậm lại, không gì hỏng",
        "text": [
          "Bộ import <b>back off</b>: chờ 5 giây rồi thử lại, nên tốc độ thực của chúng giảm xuống mức worker theo kịp. Upload xong muộn hơn, nhưng mọi mục đều tới và broker vẫn khỏe."
        ],
        "takeaway": "Backpressure đẩy việc chờ về phía bên chịu được: người gửi.",
        "subs": {
          "imp": "chậm lại còn 1,000/s",
          "q": "ổn định"
        },
        "metrics": [
          {
            "label": "Vào",
            "value": "1,000/s"
          },
          {
            "label": "Ra",
            "value": "1,000/s"
          },
          {
            "label": "Mục bị mất",
            "value": "0"
          }
        ],
        "flows": [
          "1,000/s",
          null,
          "1,000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Queue của pipeline log cứ phình ra giờ cao điểm và broker đã crash hai lần. Cách nào sửa tận gốc?",
        "options": [
          "Cho broker gấp đôi bộ nhớ",
          "Giới hạn queue và bắt producer chậm lại hoặc bỏ log ít giá trị khi queue đầy",
          "Khởi động lại broker mỗi giờ",
          "Thêm một queue không giới hạn thứ hai phía trước"
        ],
        "why": "Thêm bộ nhớ chỉ mua thêm thời gian. Một giới hạn cộng tín hiệu ngược về producer giữ đầu vào khớp với sức xử lý của consumer."
      }
    ]
  },
  "batch-vs-stream": {
    "title": "Batch vs stream",
    "summary": "Một ngân hàng phát hiện thẻ bị đánh cắp hoặc trong báo cáo gian lận ngày mai, hoặc 2 giây sau giao dịch đáng ngờ.",
    "nodes": {
      "pay": {
        "label": "Thanh toán thẻ",
        "sub": "40M giao dịch/ngày"
      },
      "lake": {
        "label": "Data lake",
        "sub": "giao dịch hôm nay"
      },
      "job": {
        "label": "Job ban đêm",
        "sub": "chạy lúc 02:00"
      },
      "rep": {
        "label": "Báo cáo",
        "sub": "xong lúc 09:00"
      },
      "st": {
        "label": "Event stream",
        "sub": "mỗi giao dịch một event"
      },
      "chk": {
        "label": "Bộ kiểm tra gian lận",
        "sub": "chấm điểm từng giao dịch"
      },
      "blk": {
        "label": "Khóa thẻ",
        "sub": "đã gửi SMS"
      }
    },
    "edges": {
      "p-l": "ghi thêm",
      "l-j": "đọc hết",
      "p-s": "publish",
      "s-c": "event"
    },
    "groups": {
      "g-batch": "Batch · mỗi đêm một lần",
      "g-stream": "Stream · từng event"
    },
    "steps": [
      {
        "title": "Một thẻ bị đánh cắp lúc 14:02",
        "text": [
          "Một ngân hàng xử lý 40 triệu giao dịch thẻ mỗi ngày. Lúc 14:02 một thẻ từ Lisbon bỗng bị trừ $900 ở một nước khác. Mọi giao dịch được ghi thêm vào data lake.",
          "Ngân hàng phát hiện nhanh đến đâu?"
        ],
        "metrics": [
          {
            "label": "Giao dịch / ngày",
            "value": "40M"
          }
        ],
        "flows": [
          "$900",
          "giao dịch"
        ],
        "callout": "14:02 · $900 · thẻ từ Lisbon dùng ở nước ngoài"
      },
      {
        "title": "Batch: xử lý cả ngày một lượt",
        "text": [
          "Lúc 02:00 một job <b>batch</b> đọc toàn bộ 40 triệu giao dịch hôm qua một lượt và tìm các mẫu. Nó đơn giản, rẻ, và thấy mọi thứ cùng lúc."
        ],
        "metrics": [
          {
            "label": "Dòng đã đọc",
            "value": "40M"
          },
          {
            "label": "Thời gian job",
            "value": "45 phút"
          }
        ],
        "flows": [
          "40M dòng"
        ]
      },
      {
        "title": "Báo cáo tới vào sáng hôm sau",
        "text": [
          "Báo cáo gian lận xong lúc 09:00. Nó gắn cờ đúng thẻ, nhưng 19 giờ sau giao dịch đầu tiên. Khi đó kẻ trộm đã mua thêm 14 lần.",
          "Câu trả lời batch thì đầy đủ, nhưng luôn nói về quá khứ. Độ trễ đó gọi là <b>latency</b>, và ở đây nó tốn tiền."
        ],
        "takeaway": "Batch: rẻ và kỹ, nhưng chậm hàng giờ.",
        "metrics": [
          {
            "label": "Phát hiện sau",
            "value": "19 h"
          },
          {
            "label": "Giao dịch gian lận",
            "value": "15 · $6,300"
          }
        ],
        "flows": [
          "gắn cờ"
        ]
      },
      {
        "title": "Stream: publish mỗi giao dịch ngay khi xảy ra",
        "text": [
          "Giờ mỗi giao dịch còn được publish lên một event stream ngay lúc được duyệt. Bộ kiểm tra gian lận đọc stream liên tục, từng event một. Đây là <b>stream processing</b>."
        ],
        "metrics": [
          {
            "label": "Event / s",
            "value": "~460"
          }
        ],
        "flows": [
          "giao dịch",
          "giao dịch"
        ]
      },
      {
        "title": "Bị khóa 2 giây sau",
        "text": [
          "Bộ kiểm tra so giao dịch $900 với lịch sử gần đây của thẻ: một giờ trước ở Lisbon, giờ ở nước ngoài. Nó chấm là gian lận và khóa thẻ trong 2 giây. Giao dịch tiếp theo bị từ chối."
        ],
        "takeaway": "Stream: hành động với từng event trong vài giây.",
        "metrics": [
          {
            "label": "Phát hiện sau",
            "value": "2 s"
          },
          {
            "label": "Giao dịch gian lận",
            "value": "1 · $900"
          }
        ],
        "flows": [
          "$900",
          null,
          "khóa"
        ]
      },
      {
        "title": "Phần lớn công ty chạy cả hai",
        "text": [
          "Stream quyết định ngay với chút ngữ cảnh nó có. Batch ban đêm vẫn chạy: nó dựng lại báo cáo, tìm các mẫu chậm trên hàng triệu thẻ, và huấn luyện lại model mà bộ kiểm tra dùng."
        ],
        "takeaway": "Stream cho quyết định không chờ được, batch cho câu trả lời cần mọi thứ.",
        "subs": {
          "rep": "xu hướng + model"
        },
        "metrics": [
          {
            "label": "Stream",
            "value": "vài giây"
          },
          {
            "label": "Batch",
            "value": "hàng giờ, toàn cảnh"
          }
        ],
        "flows": [
          "event",
          "cả ngày"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một app gọi xe cần (a) giá tăng theo nhu cầu phản ứng ngay lập tức và (b) bảng thu nhập tháng của tài xế. Cái nào hợp?",
        "options": [
          "Batch cho cả hai",
          "Stream cho (a), batch cho (b)",
          "Batch cho (a), stream cho (b)",
          "Stream cho cả hai, batch đã lỗi thời"
        ],
        "why": "Giá tăng vô dụng nếu trễ hàng giờ; bảng tháng cần mọi chuyến cùng lúc và chờ được. Chọn công cụ theo độ mới mà câu trả lời cần."
      }
    ]
  }
});
