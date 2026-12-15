// Tiếng Việt: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cache-aside": {
    "title": "Cache-aside: hit và miss",
    "summary": "Một cửa hàng đặt cache cạnh database: app xem cache trước và ghi vào cache khi miss, nên phần lớn trang sản phẩm không bao giờ chạm tới database.",
    "nodes": {
      "shop": {
        "label": "Khách hàng",
        "sub": "mở sản phẩm 42"
      },
      "app": {
        "label": "App server",
        "sub": "code của bạn"
      },
      "cache": {
        "label": "Cache",
        "sub": "trong bộ nhớ · trống",
        "tag": "redis"
      },
      "db": {
        "label": "Database",
        "sub": "trên đĩa · 40 ms"
      }
    },
    "edges": {
      "s-a": "GET /product/42",
      "a-c": "get p:42",
      "c-a": "miss",
      "a-d": "SELECT",
      "d-a": "dòng"
    },
    "steps": [
      {
        "title": "Mỗi lượt xem trang đều chạm database",
        "text": [
          "Một cửa hàng online hiển thị trang sản phẩm. Mỗi lượt xem chạy một query mất khoảng 40 ms trên database.",
          "Với 2,000 lượt xem mỗi giây, database làm hết mọi việc, và cùng những sản phẩm phổ biến bị đọc đi đọc lại. Dữ liệu lặp lại đó là <b>dữ liệu nóng</b>."
        ],
        "metrics": [
          {
            "label": "Đọc DB",
            "value": "40 ms"
          },
          {
            "label": "Tải DB",
            "value": "2,000 / s"
          }
        ],
        "flows": [
          "GET",
          "query",
          "dòng"
        ]
      },
      {
        "title": "Hỏi cache trước",
        "text": [
          "Thêm một cache: key-value store nhanh trong bộ nhớ. Với <b>cache-aside</b>, chính app xem cache trước khi tới database.",
          "Cache chưa từng thấy sản phẩm 42, nên câu trả lời là miss."
        ],
        "flows": [
          "p:42?",
          "miss"
        ],
        "callout": "p:42 → (không có gì)"
      },
      {
        "title": "Khi miss: đọc DB, rồi ghi vào cache",
        "text": [
          "Sau một lần miss, app đọc dòng từ database như trước, rồi ghi một bản sao vào cache.",
          "Bước <b>fill</b> này là thứ làm request tiếp theo nhanh."
        ],
        "subs": {
          "cache": "trong bộ nhớ · đã lưu p:42"
        },
        "labels": {
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Request này",
            "value": "~42 ms"
          }
        ],
        "flows": [
          "query",
          "dòng",
          "set p:42"
        ]
      },
      {
        "title": "Lượt xem tiếp theo là hit",
        "text": [
          "Một khách khác mở sản phẩm 42. Cache có sẵn, nên app trả về ngay: một <b>cache hit</b>.",
          "Bộ nhớ trả lời trong khoảng 1 ms. Database hoàn toàn không bị chạm tới."
        ],
        "labels": {
          "a-c": "get p:42",
          "c-a": "hit"
        },
        "metrics": [
          {
            "label": "Cache hit",
            "value": "1 ms"
          },
          {
            "label": "Đọc DB",
            "value": "40 ms"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "hit"
        ]
      },
      {
        "title": "Hit rate 90% giảm tải DB 10×",
        "text": [
          "Sản phẩm phổ biến nằm lại trong cache, nên 9 trên 10 lượt xem là hit. Tỉ lệ đó là <b>hit rate</b>.",
          "Chỉ 10% miss tới được database: 200 query mỗi giây thay vì 2,000."
        ],
        "takeaway": "Xem cache, lùi về database, ghi vào cache trên đường về.",
        "subs": {
          "db": "trên đĩa · 200 / s"
        },
        "metrics": [
          {
            "label": "Hit rate",
            "value": "90%"
          },
          {
            "label": "Tải DB",
            "value": "200 / s"
          }
        ],
        "flows": [
          "90% hit",
          "10% miss"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Với cache-aside, ai ghi giá trị vào cache sau một lần miss?",
        "options": [
          "Database, tự động",
          "Code của ứng dụng",
          "Trình duyệt của người dùng",
          "Không ai: cache vẫn trống"
        ],
        "why": "Trong cache-aside, cache là bị động: app đọc database khi miss và tự đặt kết quả vào cache."
      },
      {
        "q": "Một database nhận 5,000 lượt đọc/s. Bạn thêm cache với hit rate 80%. Còn bao nhiêu lượt đọc/s tới database?",
        "options": [
          "4,000",
          "1,000",
          "500"
        ],
        "why": "Chỉ miss mới tới database: 20% của 5,000 = 1,000 lượt đọc mỗi giây."
      }
    ]
  },
  "cache-invalidation": {
    "title": "Dữ liệu cũ và TTL",
    "summary": "Một cửa hàng giảm giá từ $20 xuống $15, nhưng bản sao trong cache vẫn hiện $20 cho tới khi TTL hết hạn hoặc app xóa nó lúc ghi.",
    "nodes": {
      "admin": {
        "label": "Admin cửa hàng",
        "sub": "sửa giá"
      },
      "shop": {
        "label": "Khách hàng",
        "sub": "xem sản phẩm 42"
      },
      "app": {
        "label": "App server",
        "sub": "cache-aside"
      },
      "cache": {
        "label": "Cache",
        "sub": "p:42 = $20 · TTL 60 s",
        "tag": "redis"
      },
      "db": {
        "label": "Database",
        "sub": "p:42 = $20"
      }
    },
    "edges": {
      "ad-a": "giá mới",
      "s-a": "GET",
      "a-s": "giá",
      "a-c": "get p:42",
      "c-a": "hit",
      "a-d": "UPDATE",
      "d-a": "dòng"
    },
    "steps": [
      {
        "title": "Giá trong cache với TTL 60 giây",
        "text": [
          "Sản phẩm 42 giá $20, và cache giữ một bản sao. Mỗi key trong cache có một <b>TTL</b> (time to live): sau 60 giây cache tự bỏ nó.",
          "Khách lấy giá từ bộ nhớ trong 1 ms."
        ],
        "metrics": [
          {
            "label": "Giá",
            "value": "$20"
          },
          {
            "label": "TTL",
            "value": "60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ]
      },
      {
        "title": "Admin giảm giá còn $15",
        "text": [
          "Đợt sale bắt đầu. Admin đặt giá $15, và app ghi nó vào database, <b>source of truth</b>.",
          "Không ai báo cho cache. Nó vẫn giữ $20 thêm tối đa 60 giây."
        ],
        "subs": {
          "db": "p:42 = $15"
        },
        "metrics": [
          {
            "label": "Database",
            "value": "$15"
          },
          {
            "label": "Cache",
            "value": "$20"
          }
        ],
        "flows": [
          "$15",
          "UPDATE $15"
        ]
      },
      {
        "title": "Khách vẫn thấy $20",
        "text": [
          "Khách tiếp theo hit cache và nhận $20. Bản sao đã sống lâu hơn thay đổi: nó đã <b>cũ</b> (stale).",
          "Khách thấy một giá trên trang và giá khác lúc thanh toán. Ticket hỗ trợ kéo tới."
        ],
        "metrics": [
          {
            "label": "Cũ trong",
            "value": "tới 60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ],
        "callout": "Trang: $20. Thanh toán: $15?"
      },
      {
        "title": "Cách 1: chờ TTL hết",
        "text": [
          "Sau 60 giây key <b>hết hạn</b>. Lần đọc tiếp theo miss, app tải $15 từ database và ghi lại vào cache.",
          "TTL ngắn hơn nghĩa là ít cũ hơn nhưng nhiều miss hơn. TTL chính là mức cũ mà bạn chấp nhận."
        ],
        "takeaway": "TTL giới hạn thời gian một bản sao cũ được sống.",
        "subs": {
          "cache": "p:42 = $15 · TTL 60 s"
        },
        "labels": {
          "c-a": "miss",
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Tệ nhất",
            "value": "cũ 60 s"
          }
        ],
        "flows": [
          "miss",
          "đọc",
          "$15",
          "set $15"
        ]
      },
      {
        "title": "Cách 2: xóa key mỗi lần ghi",
        "text": [
          "Tốt hơn: khi app ghi giá mới, nó cũng xóa key trong cache. Đây là <b>invalidation</b> lúc ghi.",
          "Lần sau giá đổi thành $12, bản sao cũ biến mất ngay trong cùng request."
        ],
        "subs": {
          "db": "p:42 = $12",
          "cache": "đã xóa p:42"
        },
        "labels": {
          "a-d": "UPDATE",
          "a-c": "DEL p:42"
        },
        "metrics": [
          {
            "label": "Database",
            "value": "$12"
          },
          {
            "label": "Cache",
            "value": "trống"
          }
        ],
        "flows": [
          "$12",
          "UPDATE $12",
          "DEL p:42"
        ]
      },
      {
        "title": "Lần đọc tiếp theo nhận giá mới",
        "text": [
          "Khách tiếp theo miss, app đọc $12 và ghi vào cache. Độ cũ giảm từ tối đa 60 s xuống gần như <b>bằng không</b>.",
          "Vẫn giữ TTL, làm lưới an toàn phòng khi có lần xóa thất bại."
        ],
        "takeaway": "Xóa lúc ghi để dữ liệu mới; giữ TTL làm chốt chặn.",
        "subs": {
          "cache": "p:42 = $12 · TTL 60 s"
        },
        "labels": {
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Cũ trong",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET",
          "đọc",
          "$12",
          "set $12",
          "$12"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Cache của bạn chỉ dùng TTL 10 phút. Một người dùng đổi tên hiển thị. Trường hợp tệ nhất là gì?",
        "options": [
          "Tên cũ hiện thêm tối đa 10 phút",
          "Tên mới bị mất",
          "Cache bị crash",
          "Database giữ tên cũ"
        ],
        "why": "Database có tên mới ngay; bản sao trong cache có thể tiếp tục hiện tên cũ cho tới khi TTL hết hạn."
      },
      {
        "q": "Vì sao vẫn giữ TTL dù đã xóa key mỗi lần ghi?",
        "options": [
          "Nó làm cache hit nhanh hơn",
          "Nó khiến không cần database nữa",
          "Nếu có lần xóa thất bại, bản sao cũ vẫn hết hạn"
        ],
        "why": "Lệnh xóa có thể bị mất (crash, lỗi mạng). TTL đảm bảo mọi bản sao cũ rồi cũng chết."
      }
    ]
  },
  "cdn-edge": {
    "title": "CDN: phục vụ từ edge",
    "summary": "Một khách ở Lima tải ảnh từ server ở Virginia; một CDN edge ở Lima giữ bản sao, nên chỉ request đầu tiên phải đi xa.",
    "nodes": {
      "user": {
        "label": "Khách hàng",
        "sub": "điện thoại ở Lima"
      },
      "more": {
        "label": "Thêm khách",
        "sub": "cùng thành phố"
      },
      "edge": {
        "label": "CDN edge",
        "sub": "cache trống",
        "tag": "edge server"
      },
      "origin": {
        "label": "Origin",
        "sub": "photo.jpg"
      }
    },
    "edges": {
      "u-o": "6,000 km",
      "u-e": "GET",
      "e-o": "chỉ lần đầu",
      "m-e": "GET"
    },
    "groups": {
      "lima": "Lima, Peru",
      "va": "Virginia, Mỹ"
    },
    "steps": [
      {
        "title": "Mỗi ảnh băng qua cả một châu lục",
        "text": [
          "Một cửa hàng online chạy server ở Virginia. Server đó là <b>origin</b>: nó giữ bản gốc của mọi ảnh sản phẩm.",
          "Một khách ở Lima tải trang có 30 ảnh. Mỗi request đi khoảng 6,000 km rồi quay về."
        ],
        "metrics": [
          {
            "label": "Khứ hồi",
            "value": "180 ms"
          },
          {
            "label": "Ảnh / trang",
            "value": "30"
          }
        ],
        "flows": [
          "GET",
          "ảnh"
        ]
      },
      {
        "title": "Đặt một server gần người dùng",
        "text": [
          "CDN (content delivery network) chạy server ở hàng trăm thành phố. Server gần khách nhất là <b>edge server</b>.",
          "Request của khách giờ tới Lima, cách vài km, thay vì Virginia."
        ],
        "metrics": [
          {
            "label": "Khoảng cách",
            "value": "~10 km"
          }
        ],
        "flows": [
          "GET"
        ]
      },
      {
        "title": "Request đầu tiên tới origin",
        "text": [
          "Edge chưa từng thấy <code>photo.jpg</code>, nên nó lấy từ Virginia, giữ một bản sao, rồi chuyển tiếp. Đây là <b>pull</b> CDN: nó tự lấp đầy theo nhu cầu.",
          "Khách đầu tiên này vẫn phải chờ chuyến đi xa."
        ],
        "subs": {
          "edge": "đã cache photo.jpg"
        },
        "metrics": [
          {
            "label": "Request đầu",
            "value": "~195 ms"
          }
        ],
        "flows": [
          "GET",
          "miss",
          "ảnh",
          "ảnh"
        ]
      },
      {
        "title": "Mọi request sau ở lại địa phương",
        "text": [
          "Lần sau, edge đã có ảnh và trả lời ngay: một <b>edge hit</b>.",
          "15 ms thay vì 180 ms. Với trang có 30 ảnh, đó là khác biệt giữa tức thì và ì ạch."
        ],
        "takeaway": "Khoảng cách là latency: phục vụ file từ thành phố người dùng đang ở.",
        "metrics": [
          {
            "label": "Edge hit",
            "value": "15 ms"
          },
          {
            "label": "Origin",
            "value": "180 ms"
          }
        ],
        "flows": [
          "GET",
          "ảnh"
        ]
      },
      {
        "title": "Origin gần như không hay biết",
        "text": [
          "Hàng nghìn khách ở Lima giờ lấy ảnh từ edge. Origin chỉ gửi nó một lần.",
          "Việc <b>offload</b> này là lợi ích thứ hai: origin phục vụ mỗi file khoảng một lần mỗi thành phố, không phải mỗi lượt khách."
        ],
        "takeaway": "CDN là cache cho file, đặt gần người dùng: trang nhanh hơn và origin nhàn hơn.",
        "metrics": [
          {
            "label": "Hit ở edge",
            "value": "99%"
          },
          {
            "label": "Tải origin",
            "value": "1 mỗi file"
          }
        ],
        "flows": [
          "GET",
          "GET",
          "ảnh",
          "ảnh"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một trang video thêm CDN. Request nào vẫn chậm?",
        "options": [
          "Mọi request từ nơi xa",
          "Request đầu tiên cho một video ở mỗi edge",
          "Request cho video phổ biến",
          "Không có: CDN làm mọi request nhanh"
        ],
        "why": "Pull CDN lấp đầy theo nhu cầu: request đầu tiên cho một file ở một edge đi tới origin; các lần sau được phục vụ tại chỗ."
      },
      {
        "q": "Nội dung nào hưởng lợi nhiều nhất từ CDN?",
        "options": [
          "Số dư ngân hàng riêng của một người dùng",
          "Ảnh sản phẩm được hàng triệu người xem",
          "Mật khẩu dùng một lần"
        ],
        "why": "CDN tỏa sáng với file mà nhiều người yêu cầu và hiếm khi thay đổi, như ảnh, video và script."
      }
    ]
  }
});
