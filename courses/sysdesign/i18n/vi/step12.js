// Tiếng Việt: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-ride-matching": {
    "title": "Thiết kế ghép chuyến xe",
    "summary": "Tài xế báo vị trí mỗi 4 s vào một geohash index; một khách ở trung tâm được ghép với một trong 3 tài xế trong bán kính 1 km.",
    "nodes": {
      "drv": {
        "label": "Tài xế",
        "sub": "GPS mỗi 4 s"
      },
      "loc": {
        "label": "Location service",
        "sub": "lat/long → ô"
      },
      "cw": {
        "label": "9q8yv",
        "sub": "0 tài xế"
      },
      "cc": {
        "label": "9q8yy",
        "sub": "2 tài xế"
      },
      "ce": {
        "label": "9q8yz",
        "sub": "1 tài xế"
      },
      "rider": {
        "label": "Khách",
        "sub": "trung tâm, 6:05 pm"
      },
      "match": {
        "label": "Matching service",
        "sub": "tìm, xếp hạng, mời"
      }
    },
    "edges": {
      "d-l": "vị trí",
      "l-c": "cập nhật",
      "l-e": "đã dời",
      "r-m": "yêu cầu",
      "m-c": "gần đây?",
      "m-e": "ô lân cận",
      "m-d": "mời"
    },
    "groups": {
      "geo": "geo index"
    },
    "steps": [
      {
        "title": "Một cơn lũ cập nhật nhỏ xíu",
        "text": [
          "Một app gọi xe cỡ thành phố có 1M tài xế đang hoạt động. Mỗi điện thoại gửi vị trí 4 giây một lần.",
          "Đó là <b>250k lần ghi vị trí mỗi giây</b>, mỗi cái chỉ có ý nghĩa trong vài giây. Một bảng database thường với index trên lat/long sẽ chảy ra."
        ],
        "metrics": [
          {
            "label": "Tài xế",
            "value": "1M"
          },
          {
            "label": "Cập nhật",
            "value": "250k / s"
          }
        ],
        "flows": [
          "lat, long"
        ]
      },
      {
        "title": "Cắt bản đồ thành ô",
        "text": [
          "<b>Geohash</b> biến lat/long thành một chuỗi ngắn; các điểm gần nhau có chung prefix. Sáu ký tự đặt tên cho một ô khoảng 1.2 km × 0.6 km.",
          "Location service đặt mỗi tài xế vào tập của ô họ đang ở, giữ trong bộ nhớ (ví dụ Redis)."
        ],
        "takeaway": "Tìm gần đây trở thành \"nhìn vào vài ô này\".",
        "subs": {
          "cc": "3 tài xế"
        },
        "flows": [
          "tài xế 42"
        ],
        "callout": "37.7793, −122.4193 → 9q8yy"
      },
      {
        "title": "Ô thay đổi liên tục",
        "text": [
          "Tài xế 42 băng qua đường sang ô kế: xóa khỏi 9q8yy, thêm vào 9q8yz. Mỗi mục còn có <b>time to live</b> 10 s, nên điện thoại nào im lặng sẽ tự rơi ra.",
          "Ở đây không giữ lịch sử; các chuyến đi được ghi log ở chỗ khác."
        ],
        "subs": {
          "cc": "2 tài xế",
          "ce": "1 tài xế"
        },
        "metrics": [
          {
            "label": "TTL mỗi mục",
            "value": "10 s"
          }
        ],
        "flows": [
          "tài xế 42"
        ]
      },
      {
        "title": "Một khách gọi xe",
        "text": [
          "Một khách ở trung tâm bấm \"Đặt xe\". <b>Matching service</b> nhận vị trí của cô và tính ô của cô: 9q8yy, một trong những ô bận nhất thành phố lúc 6 giờ tối."
        ],
        "metrics": [
          {
            "label": "Yêu cầu",
            "value": "≈ 2k / s"
          }
        ],
        "flows": [
          "9q8yy"
        ]
      },
      {
        "title": "Tìm trong ô và các ô lân cận",
        "text": [
          "Khách có thể đứng gần mép ô, nên service đọc ô của cô và 8 <b>ô lân cận</b> xung quanh.",
          "Kết quả là 3 tài xế trong 1 km. Nó xếp hạng theo thời gian lái thật, không phải khoảng cách đường chim bay."
        ],
        "metrics": [
          {
            "label": "Ứng viên",
            "value": "3 trong 1 km"
          },
          {
            "label": "ETA tốt nhất",
            "value": "3 phút"
          }
        ],
        "flows": [
          "đọc",
          "đọc",
          "2",
          "1"
        ]
      },
      {
        "title": "Mời từng tài xế một",
        "text": [
          "Tài xế tốt nhất nhận một <b>lời mời</b> với 15 giây để nhận, và bị khóa để không khách nào khác được mời cùng xe đó. Nếu từ chối hoặc hết giờ, tài xế kế tiếp được mời.",
          "Tài xế 42 nhận; khách thấy xe trên bản đồ."
        ],
        "metrics": [
          {
            "label": "Thời gian nhận",
            "value": "15 s"
          },
          {
            "label": "Thời gian ghép",
            "value": "≈ 4 s"
          }
        ],
        "flows": [
          "mời",
          "nhận",
          "xe tới sau 3 phút"
        ]
      },
      {
        "title": "Toàn bộ thiết kế",
        "text": [
          "Đường ghi: tài xế stream vị trí vào geohash index trong bộ nhớ, với TTL ngắn. Đường đọc: ô của khách cộng các ô lân cận, xếp hạng theo ETA, mời kèm lock.",
          "Shard index theo thành phố hoặc vùng; khu trung tâm đông có thể chia thành ô nhỏ hơn."
        ],
        "takeaway": "Biến \"ai đang ở gần tôi?\" thành việc tra vài ô đã biết.",
        "flows": [
          "gps",
          "cập nhật",
          "yêu cầu",
          "đọc"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Vì sao matching service đọc cả 8 ô lân cận ngoài ô của khách?",
        "options": [
          "Để rải tải qua các server",
          "Một tài xế cách 50 m có thể nằm ở ô kế khi khách đứng gần mép",
          "Ô lân cận giữ lịch sử của tài xế",
          "Geohash bắt buộc đọc 9 ô"
        ],
        "why": "Ranh giới ô là tùy ý. Kiểm tra vòng xung quanh bắt được tài xế gần ở bên kia ranh giới."
      },
      {
        "q": "Một ô trung tâm có 400 tài xế giờ cao điểm và việc tìm kiếm chậm đi. Cách sửa hợp lý là gì?",
        "options": [
          "Dùng geohash dài hơn (ô nhỏ hơn) ở khu đông",
          "Bảo tài xế cập nhật mỗi 60 s",
          "Chuyển index sang database quan hệ",
          "Trả tài xế đầu tiên tìm được"
        ],
        "why": "Cỡ ô nên theo mật độ. Ô nhỏ hơn ở trung tâm giữ mỗi lần tra nhỏ; ngoại ô vắng có thể dùng ô lớn hơn."
      }
    ]
  },
  "design-flash-sale": {
    "title": "Thiết kế flash sale vé",
    "summary": "1M fan muốn 50k ghế lúc 10:00: một phòng chờ, một bộ đếm tồn kho nguyên tử và giữ chỗ 10 phút giúp đợt bán công bằng và không bao giờ bán lố.",
    "nodes": {
      "fans": {
        "label": "Fan",
        "sub": "1M lúc 10:00"
      },
      "room": {
        "label": "Phòng chờ",
        "sub": "cho vào 2,000/s"
      },
      "api": {
        "label": "Booking service",
        "sub": "bán ghế"
      },
      "stock": {
        "label": "Bộ đếm ghế",
        "sub": "còn 50,000"
      },
      "holds": {
        "label": "Giữ chỗ",
        "sub": "hết hạn sau 10 phút"
      },
      "pay": {
        "label": "Thanh toán",
        "sub": "$90 một ghế"
      }
    },
    "edges": {
      "f-a": "Mua!",
      "f-r": "xếp hàng",
      "r-a": "tới lượt",
      "a-s": "DECR",
      "a-h": "giữ ghế",
      "h-p": "trả tiền"
    },
    "steps": [
      {
        "title": "1M người, một nút, 50k ghế",
        "text": [
          "Một tour diễn sân vận động mở bán lúc 10:00. Một triệu fan bấm \"Mua\" trong cùng hai giây cho 50,000 ghế.",
          "Gửi thẳng tới booking service, đó là một <b>thundering herd</b>: 500k request mỗi giây, timeout, và fan tức giận bấm lại."
        ],
        "metrics": [
          {
            "label": "Fan",
            "value": "1M"
          },
          {
            "label": "Ghế",
            "value": "50,000"
          },
          {
            "label": "Đỉnh",
            "value": "500k req/s"
          }
        ],
        "flows": [
          "mua"
        ]
      },
      {
        "title": "Một phòng chờ ảo",
        "text": [
          "Đặt một <b>phòng chờ</b> phía trước. Mỗi fan nhận một chỗ trong hàng và một trang hiện vị trí của mình; phòng cho vào 2,000 người mỗi giây.",
          "Booking service chỉ thấy mức tải nó chịu được, và hàng chờ công bằng: ai tới trước phục vụ trước."
        ],
        "takeaway": "Biến đợt tăng vọt thành một hàng đều đặn.",
        "metrics": [
          {
            "label": "Tải booking",
            "value": "2,000 / s"
          }
        ],
        "flows": [
          "xếp hàng",
          "kế tiếp"
        ],
        "callout": "Bạn là #412,881. Khoảng 3 phút."
      },
      {
        "title": "Không bao giờ bán lố: một bộ đếm nguyên tử",
        "text": [
          "Tồn kho nằm trong một bộ đếm, ví dụ trong Redis. Mỗi người mua chạy một <b>atomic decrement</b>: kết quả ≥ 0, bạn có ghế; dưới 0, hết vé.",
          "Hai người mua không bao giờ lấy được cùng một ghế cuối, và không giữ lock nào."
        ],
        "subs": {
          "stock": "còn 49,999"
        },
        "metrics": [
          {
            "label": "Bán lố",
            "value": "0"
          }
        ],
        "flows": [
          "DECR",
          "49,999"
        ]
      },
      {
        "title": "Giữ ghế, bắt đầu đếm giờ",
        "text": [
          "Người mua giờ có một <b>chỗ giữ</b>: ghế được giữ, hết hạn sau 10 phút. Không ai khác lấy được trong lúc đó.",
          "Fan thấy đồng hồ đếm ngược và tới bước thanh toán."
        ],
        "flows": [
          "giữ A17"
        ],
        "callout": "Ghế A17 · hết hạn 10:14"
      },
      {
        "title": "Trả tiền trước khi hết giờ",
        "text": [
          "Thanh toán trừ $90. Khi thanh toán thành công, chỗ giữ thành vé chính thức.",
          "Thanh toán có thể mất một phút và có thể thất bại; chỗ giữ làm việc đó an toàn, vì ghế không bị bán hai lần cũng không bị mất."
        ],
        "subs": {
          "holds": "A17 → vé"
        },
        "flows": [
          "$90",
          "đã trả"
        ]
      },
      {
        "title": "Chỗ giữ hết hạn quay lại để bán",
        "text": [
          "Khoảng 1 trên 5 fan không bao giờ trả tiền. Khi chỗ giữ hết hạn, service tăng bộ đếm lại và ghế quay về cho những người còn trong hàng.",
          "Vì vậy chỗ giữ phải <b>ngắn</b>: giữ lâu sẽ khóa ghế khỏi người mua thật."
        ],
        "subs": {
          "stock": "+1 bán lại",
          "holds": "10,000 hết hạn"
        },
        "labels": {
          "a-s": "INCR"
        },
        "metrics": [
          {
            "label": "Bỏ dở",
            "value": "≈ 20%"
          },
          {
            "label": "Bán lại",
            "value": "10,000"
          }
        ],
        "flows": [
          "hết hạn",
          "INCR"
        ]
      },
      {
        "title": "Toàn bộ thiết kế",
        "text": [
          "Phòng chờ để nắn đợt tăng vọt, bộ đếm nguyên tử cho tính đúng, chỗ giữ ngắn có hạn để tồn kho không bao giờ bị kẹt, và thanh toán sau cùng.",
          "Hết vé sau 25 phút; không ghế nào bị bán hai lần."
        ],
        "takeaway": "Cho đám đông xếp hàng, giảm nguyên tử, giữ chỗ thật ngắn.",
        "subs": {
          "stock": "còn 0",
          "holds": "50,000 vé"
        },
        "labels": {
          "a-s": "DECR"
        },
        "metrics": [
          {
            "label": "Hết vé",
            "value": "25 phút"
          },
          {
            "label": "Bán lố",
            "value": "0"
          }
        ],
        "flows": [
          "xếp hàng",
          "kế tiếp",
          "DECR",
          "giữ",
          "trả tiền"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Hai người mua đọc \"còn 1 ghế\" từ database cùng lúc và cả hai ghi \"còn 0\". Sai ở đâu?",
        "options": [
          "Phòng chờ cho vào quá nhiều người",
          "Đọc-rồi-ghi không nguyên tử; một atomic decrement duy nhất sẽ chỉ trao ghế cho một người",
          "Thời gian giữ chỗ quá ngắn",
          "Thanh toán chạy trước khi giữ chỗ"
        ],
        "why": "Đọc và ghi tách rời cho phép hai request đan xen. Atomic decrement (hoặc update có điều kiện) gộp việc kiểm tra và thay đổi thành một bước."
      },
      {
        "q": "Vì sao chỗ giữ ghế hết hạn sau 10 phút thay vì 24 giờ?",
        "options": [
          "Redis không lưu key lâu hơn được",
          "Chỗ giữ bị bỏ dở sẽ giữ ghế khỏi những fan sẵn sàng trả tiền",
          "Thanh toán mất đúng 10 phút",
          "Để giảm dung lượng lưu trữ"
        ],
        "why": "Chỗ giữ là lock tạm trên hàng khan hiếm. Hết hạn ngắn trả ghế chưa thanh toán về hàng chờ trong lúc nhu cầu vẫn còn."
      }
    ]
  },
  "design-payments": {
    "title": "Thiết kế hệ thống thanh toán",
    "summary": "Một đơn $30 được trừ đúng một lần: idempotency key, lời gọi tới nhà cung cấp thanh toán, webhook, ledger kép và reconciliation mỗi đêm.",
    "nodes": {
      "shop": {
        "label": "Checkout",
        "sub": "đơn #5521 · $30"
      },
      "pay": {
        "label": "Payment service",
        "sub": "giữ trạng thái thanh toán"
      },
      "idem": {
        "label": "Idempotency key",
        "sub": "key → kết quả"
      },
      "psp": {
        "label": "Nhà cung cấp thẻ",
        "sub": "PSP, vd. Stripe"
      },
      "ledger": {
        "label": "Ledger",
        "sub": "chỉ ghi thêm"
      },
      "recon": {
        "label": "Reconciliation",
        "sub": "job mỗi đêm"
      }
    },
    "edges": {
      "s-p": "trả $30",
      "p-i": "key đã thấy?",
      "p-x": "trừ tiền",
      "x-p": "webhook",
      "p-l": "2 bút toán",
      "l-r": "sổ của ta",
      "x-r": "file quyết toán"
    },
    "steps": [
      {
        "title": "Lần retry trừ tiền hai lần",
        "text": [
          "Một khách trả $30 cho đơn #5521. Request bị timeout do mạng điện thoại chập chờn, nên app retry.",
          "Nếu lần đầu thực ra đã thành công, một service ngây thơ sẽ trừ thẻ <b>hai lần</b>. Trong thanh toán, \"ít nhất một lần\" là lỗi."
        ],
        "metrics": [
          {
            "label": "Đơn",
            "value": "$30"
          },
          {
            "label": "Đã trừ",
            "value": "$60"
          }
        ],
        "flows": [
          "trả $30",
          "retry $30"
        ]
      },
      {
        "title": "Mỗi ý định một key",
        "text": [
          "Checkout tạo một <b>idempotency key</b> một lần cho mỗi đơn và gửi nó trong mọi lần thử. Service lưu mỗi key kèm kết quả.",
          "Lần retry với cùng key nhận lại câu trả lời đã lưu; không có lần trừ thứ hai."
        ],
        "takeaway": "Cùng key, cùng kết quả, một lần trừ.",
        "subs": {
          "idem": "k-5521 → đã trừ"
        },
        "metrics": [
          {
            "label": "Đã trừ",
            "value": "$30"
          }
        ],
        "flows": [
          "key k-5521",
          "k-5521?",
          "đã xong"
        ]
      },
      {
        "title": "Gọi nhà cung cấp thanh toán",
        "text": [
          "Service ghi khoản thanh toán là <b>pending</b>, rồi nhờ nhà cung cấp thẻ (nhà cung cấp dịch vụ thanh toán, hay PSP) trừ $30, chuyển kèm cùng key để nhà cung cấp cũng lọc trùng.",
          "Nhà cung cấp nói chuyện với các mạng thẻ và ngân hàng; việc đó có thể mất vài giây."
        ],
        "subs": {
          "pay": "thanh toán: pending"
        },
        "metrics": [
          {
            "label": "Gọi nhà cung cấp",
            "value": "≈ 1.5 s"
          }
        ],
        "flows": [
          "trừ $30"
        ]
      },
      {
        "title": "Webhook xác nhận",
        "text": [
          "Câu trả lời cuối cùng tới dưới dạng một <b>webhook</b> có chữ ký: \"thanh toán thành công\". Webhook có thể tới muộn, hai lần hoặc sai thứ tự, nên service chỉ xử lý mỗi event id một lần.",
          "Chỉ khi đó khoản thanh toán mới được đánh dấu thành công."
        ],
        "subs": {
          "pay": "thanh toán: thành công"
        },
        "flows": [
          "thành công"
        ],
        "callout": "evt_88f · payment.succeeded · $30.00"
      },
      {
        "title": "Ghi cả hai vế vào ledger",
        "text": [
          "Tiền được ghi trong một <b>double-entry ledger</b>: mỗi lần dịch chuyển là hai dòng triệt tiêu nhau. Ghi nợ khách $30, ghi có merchant $30.",
          "Dòng không bao giờ bị sửa; hoàn tiền là hai dòng mới. Tổng mọi dòng luôn bằng không."
        ],
        "takeaway": "Nếu tổng không bằng không, có gì đó sai.",
        "subs": {
          "ledger": "tổng bút toán = $0"
        },
        "metrics": [
          {
            "label": "Ghi nợ",
            "value": "$30"
          },
          {
            "label": "Ghi có",
            "value": "$30"
          },
          {
            "label": "Số dư",
            "value": "$0"
          }
        ],
        "flows": [
          "−$30 khách",
          "+$30 merchant"
        ]
      },
      {
        "title": "Đối chiếu với nhà cung cấp mỗi đêm",
        "text": [
          "Mỗi đêm một job <b>reconciliation</b> so ledger với file quyết toán của nhà cung cấp, từng dòng một.",
          "Phần lớn các đêm mọi thứ khớp. Bất kỳ khác biệt nào, như một khoản trừ nhà cung cấp có mà ledger thiếu, được gắn cờ cho người xem xét."
        ],
        "subs": {
          "recon": "gắn cờ 1 chỗ lệch"
        },
        "metrics": [
          {
            "label": "Khớp",
            "value": "120,000"
          },
          {
            "label": "Cần xem",
            "value": "1"
          }
        ],
        "flows": [
          "120,000 dòng",
          "120,001 dòng"
        ]
      },
      {
        "title": "Toàn bộ thiết kế",
        "text": [
          "Idempotency key chặn trừ tiền hai lần, nhà cung cấp chuyển tiền, webhook xác nhận, double-entry ledger ghi lại, và reconciliation chứng minh.",
          "Ở đây tính đúng thắng tốc độ: mọi bước đều retry an toàn được."
        ],
        "takeaway": "Tiền đúng một lần = idempotency + ledger + reconciliation.",
        "subs": {
          "recon": "khớp hết"
        },
        "flows": [
          "trả",
          "trừ tiền",
          "ok",
          "bút toán"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một client retry thanh toán với idempotency key MỚI mỗi lần. Chuyện gì xảy ra?",
        "options": [
          "Service vẫn phát hiện bản trùng",
          "Mỗi lần retry trông như một khoản thanh toán mới và có thể bị trừ lần nữa",
          "Nhà cung cấp từ chối tất cả",
          "Ledger tự sửa"
        ],
        "why": "Key định danh ý định. Nó phải được tạo một lần mỗi đơn và dùng lại ở mọi lần retry, nếu không việc lọc trùng không chạy được."
      },
      {
        "q": "Một khoản hoàn $30 được phát hành. Double-entry ledger ghi nó thế nào?",
        "options": [
          "Xóa hai dòng ban đầu",
          "Sửa dòng của khách thành $0",
          "Thêm hai dòng mới: ghi có khách $30, ghi nợ merchant $30",
          "Thêm một dòng: −$30"
        ],
        "why": "Ledger chỉ ghi thêm và luôn cân bằng. Điều chỉnh là các cặp bút toán mới, nên lịch sử vẫn đầy đủ và tổng vẫn bằng không."
      }
    ]
  }
});
