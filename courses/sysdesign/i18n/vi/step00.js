// Tiếng Việt: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "interview-framework": {
    "title": "Kế hoạch 45 phút",
    "summary": "Một ứng viên nhận đề \"thiết kế app chia sẻ ảnh\" và dùng 45 phút theo bảy bước cố định thay vì vẽ ô vuông lung tung.",
    "nodes": {
      "ask": {
        "label": "\"Thiết kế app chia sẻ ảnh\"",
        "sub": "toàn bộ đề bài"
      },
      "req": {
        "label": "Yêu cầu",
        "sub": "~5 phút · tính năng, quy mô",
        "tag": "bước 1"
      },
      "est": {
        "label": "Ước lượng",
        "sub": "~5 phút · số ước chừng",
        "tag": "bước 2"
      },
      "api": {
        "label": "API",
        "sub": "~4 phút · các lời gọi",
        "tag": "bước 3"
      },
      "data": {
        "label": "Data model",
        "sub": "~3 phút · các bảng",
        "tag": "bước 4"
      },
      "hld": {
        "label": "Thiết kế tổng thể",
        "sub": "~10 phút · ô và mũi tên",
        "tag": "bước 5"
      },
      "deep": {
        "label": "Đào sâu",
        "sub": "~13 phút · một phần khó",
        "tag": "bước 6"
      },
      "bott": {
        "label": "Điểm nghẽn",
        "sub": "~5 phút · cái gì hỏng",
        "tag": "bước 7"
      }
    },
    "edges": {},
    "groups": {
      "agree": "Phần 1 · Thống nhất bài toán · ~17 phút",
      "design": "Phần 2 · Thiết kế và bảo vệ · ~28 phút"
    },
    "steps": [
      {
        "title": "Một đề mơ hồ, 45 phút",
        "text": [
          "Người phỏng vấn nói một câu: \"Thiết kế một app chia sẻ ảnh.\" Rồi đồng hồ bắt đầu chạy.",
          "Lỗi thường gặp là vẽ server ngay phút đầu. Một <b>framework</b> cố định gồm bảy bước cho bạn biết làm gì tiếp theo, để bạn không bao giờ đứng hình hay lạc đề."
        ],
        "takeaway": "Buổi phỏng vấn kiểm tra cách bạn tư duy, không phải một đáp án đúng.",
        "metrics": [
          {
            "label": "Đồng hồ",
            "value": "0 / 45 phút"
          }
        ]
      },
      {
        "title": "Bước 1: chính xác là ta xây gì?",
        "text": [
          "Hỏi trước khi thiết kế. Tính năng nào quan trọng: upload, feed, follow? Bao nhiêu người dùng? Ảnh mới hiện ra trễ vài giây có sao không?",
          "Những câu trả lời này là <b>yêu cầu</b>: app làm gì, và phải nhanh, ổn định đến mức nào."
        ],
        "metrics": [
          {
            "label": "Đồng hồ",
            "value": "5 / 45 phút"
          }
        ],
        "flows": [
          "câu hỏi"
        ],
        "callout": "Trả lời: upload, feed, follow. 10M người dùng/ngày."
      },
      {
        "title": "Bước 2: số ước chừng",
        "text": [
          "Đổi số người dùng thành request mỗi giây và dung lượng mỗi năm. Phần <b>ước lượng</b> này mất vài phút với số tròn.",
          "Nó cho bạn biết một database là đủ hay cần cache và nhiều server."
        ],
        "subs": {
          "est": "~2,300 lượt đọc/s, 730 TB/năm"
        },
        "metrics": [
          {
            "label": "Đồng hồ",
            "value": "10 / 45 phút"
          }
        ],
        "flows": [
          "10M người dùng"
        ]
      },
      {
        "title": "Bước 3–4: các lời gọi và các bảng",
        "text": [
          "Viết vài lời gọi <b>API</b> mà app cần, như <code>uploadPhoto</code> và <code>getFeed</code>, rồi các bảng phía sau: users, photos, follows.",
          "Giờ bạn và người phỏng vấn đã thống nhất bài toán. Khoảng 17 phút đã trôi qua, và vậy là ổn."
        ],
        "takeaway": "Phần 1 kết thúc khi cả hai đồng ý cần xây cái gì.",
        "metrics": [
          {
            "label": "Đồng hồ",
            "value": "17 / 45 phút"
          }
        ],
        "flows": [
          "phạm vi",
          "lời gọi"
        ]
      },
      {
        "title": "Bước 5: bức tranh tổng thể",
        "text": [
          "Vẽ <b>thiết kế tổng thể</b>: client, load balancer, app server, database, nơi lưu ảnh, cache. Dẫn một lần upload và một request feed đi qua nó.",
          "Giữ nó đơn giản. Mỗi ô phải đáp ứng một yêu cầu từ bước 1."
        ],
        "metrics": [
          {
            "label": "Đồng hồ",
            "value": "27 / 45 phút"
          }
        ],
        "flows": [
          "bảng"
        ]
      },
      {
        "title": "Bước 6: đào sâu một phần khó",
        "text": [
          "Chọn phần khó nhất với app này, thường là phần người phỏng vấn hỏi tới. Với ảnh, đó là dựng feed thật nhanh.",
          "Phần <b>đào sâu</b> này là lúc bạn so sánh các lựa chọn và giải thích trade-off bạn chọn."
        ],
        "metrics": [
          {
            "label": "Đồng hồ",
            "value": "40 / 45 phút"
          }
        ],
        "flows": [
          "feed"
        ],
        "callout": "Dựng feed lúc ghi hay lúc đọc?"
      },
      {
        "title": "Bước 7: cái gì hỏng trước?",
        "text": [
          "Kết thúc bằng cách gọi tên các <b>điểm nghẽn</b>: một database duy nhất, một tài khoản người nổi tiếng nóng, một region chậm. Nói bạn sẽ sửa từng cái thế nào.",
          "Bảy bước, 45 phút, và người phỏng vấn đã thấy mọi quyết định của bạn."
        ],
        "takeaway": "Thống nhất bài toán (~17 phút), rồi thiết kế và bảo vệ nó (~28 phút).",
        "metrics": [
          {
            "label": "Đồng hồ",
            "value": "45 / 45 phút"
          }
        ],
        "flows": [
          "rủi ro"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bạn được yêu cầu \"thiết kế một app chat.\" Bạn làm gì trong năm phút đầu?",
        "options": [
          "Vẽ server và database bạn dùng ở công ty cũ",
          "Hỏi tính năng nào quan trọng và có bao nhiêu người dùng",
          "Giải thích chi tiết WebSocket hoạt động thế nào",
          "Tính ngay dung lượng mỗi năm"
        ],
        "why": "Yêu cầu đi trước: mọi con số và ô vuông sau đó đều phụ thuộc vào việc bạn xây gì và cho bao nhiêu người."
      },
      {
        "q": "Đang phút 30 và người phỏng vấn hỏi tin nhắn được giao thế nào khi người nhận offline. Đây là bước nào?",
        "options": [
          "Yêu cầu",
          "Data model",
          "Đào sâu"
        ],
        "why": "Phần đào sâu lấy một phần khó của thiết kế và xem xét chi tiết các lựa chọn cùng trade-off của nó."
      }
    ]
  },
  "back-of-envelope": {
    "title": "Tính nhẩm mặt sau phong bì",
    "summary": "Đổi \"10 triệu người dùng mỗi ngày\" thành lượt đọc mỗi giây và terabyte mỗi năm, rồi để hai con số đó chọn các khối cần dùng.",
    "nodes": {
      "users": {
        "label": "Người dùng/ngày",
        "sub": "10M, mỗi người 20 lượt xem"
      },
      "avg": {
        "label": "Đọc trung bình",
        "sub": "?"
      },
      "peak": {
        "label": "Đọc lúc đỉnh",
        "sub": "?"
      },
      "cache": {
        "label": "Cache + replica",
        "sub": "phục vụ lượt đọc"
      },
      "ups": {
        "label": "Upload",
        "sub": "1M ảnh mỗi ngày"
      },
      "day": {
        "label": "Mỗi ngày",
        "sub": "?"
      },
      "year": {
        "label": "Mỗi năm",
        "sub": "?"
      },
      "obj": {
        "label": "Object storage",
        "sub": "chứa ảnh"
      }
    },
    "edges": {
      "u-a": "÷ 86,400 s",
      "a-p": "× 5",
      "u-d": "× 2 MB",
      "d-y": "× 365"
    },
    "steps": [
      {
        "title": "Hai con số từ yêu cầu",
        "text": [
          "Người phỏng vấn nói: mỗi ngày 10 triệu người dùng app, mỗi người xem khoảng 20 ảnh, và tổng cộng họ upload 1 triệu ảnh.",
          "Phép tính nhanh, làm tròn trên các số này gọi là ước lượng <b>back-of-the-envelope</b>. Bạn cần đúng bậc độ lớn, không cần số chính xác."
        ],
        "metrics": [
          {
            "label": "Người dùng/ngày",
            "value": "10M"
          },
          {
            "label": "Upload / ngày",
            "value": "1M"
          }
        ]
      },
      {
        "title": "Mỗi ngày → mỗi giây",
        "text": [
          "10M người dùng × 20 lượt xem = 200M lượt đọc mỗi ngày. Một ngày có 86,400 giây; làm tròn thành <b>~100,000</b> để tính nhẩm.",
          "200M ÷ 86,400 ≈ 2,300 lượt đọc mỗi giây, tính trung bình."
        ],
        "subs": {
          "avg": "≈ 2,300 / s"
        },
        "metrics": [
          {
            "label": "Đọc trung bình",
            "value": "≈ 2,300 / s"
          }
        ],
        "flows": [
          "200M/ngày"
        ]
      },
      {
        "title": "Tính cho giờ cao điểm",
        "text": [
          "Traffic không đều: buổi tối và sự kiện lớn mang tới các đợt tăng vọt. Một <b>peak factor</b> khoảng 5× là phỏng đoán an toàn khi không ai cho bạn số.",
          "Vậy hệ thống phải chịu được khoảng 12,000 lượt đọc mỗi giây."
        ],
        "takeaway": "Tính theo lúc đỉnh, không theo trung bình.",
        "subs": {
          "peak": "≈ 12,000 / s"
        },
        "metrics": [
          {
            "label": "Trung bình",
            "value": "2,300 / s"
          },
          {
            "label": "Đỉnh",
            "value": "≈ 12,000 / s"
          }
        ],
        "flows": [
          "2,300/s"
        ]
      },
      {
        "title": "Dung lượng mỗi năm",
        "text": [
          "Mỗi ảnh khoảng 2 MB. 1M ảnh × 2 MB = 2 TB dữ liệu mới mỗi ngày.",
          "Nhân 365 ngày ra khoảng 730 TB mỗi năm. Mức <b>tăng dung lượng</b> đó vượt xa những gì một đĩa database chứa nổi."
        ],
        "subs": {
          "day": "2 TB",
          "year": "≈ 730 TB"
        },
        "metrics": [
          {
            "label": "Dữ liệu mới/ngày",
            "value": "2 TB"
          },
          {
            "label": "Mỗi năm",
            "value": "≈ 730 TB"
          }
        ],
        "flows": [
          "1M ảnh",
          "2 TB"
        ]
      },
      {
        "title": "Con số chọn linh kiện",
        "text": [
          "12,000 lượt đọc/s là quá nhiều cho một database, nên bạn thêm cache và read replica. 730 TB file mỗi năm thuộc về object storage, không phải các dòng trong database.",
          "Chỉ có 12 lượt upload mỗi giây, nên app này <b>nặng về đọc</b>: khoảng 200 lượt đọc cho mỗi lượt ghi."
        ],
        "takeaway": "Số ước chừng biến một đề mơ hồ thành các khối cụ thể.",
        "metrics": [
          {
            "label": "Đọc : ghi",
            "value": "≈ 200 : 1"
          }
        ],
        "flows": [
          "12k/s",
          "730 TB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một service nhận 50M request mỗi ngày. Trung bình khoảng bao nhiêu mỗi giây?",
        "options": [
          "≈ 50 / s",
          "≈ 580 / s",
          "≈ 5,800 / s",
          "≈ 50,000 / s"
        ],
        "why": "Chia cho ~86,400 giây trong một ngày (≈ 100,000 khi tính nhẩm): 50M ÷ 86,400 ≈ 580 mỗi giây."
      },
      {
        "q": "Ước lượng cho thấy 300 TB video mới mỗi năm và 5,000 lượt đọc/s. Con số dung lượng cho bạn biết điều gì trước tiên?",
        "options": [
          "Lưu file trong object storage, không phải trong database",
          "Thêm app server",
          "Dùng ngôn ngữ lập trình nhanh hơn"
        ],
        "why": "Hàng trăm terabyte file lớn thuộc về object storage rẻ và dễ mở rộng; database chỉ giữ metadata."
      }
    ]
  }
});
