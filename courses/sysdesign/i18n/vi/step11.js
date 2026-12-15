// Tiếng Việt: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "Thiết kế TinyURL",
    "summary": "Xây dịch vụ rút gọn link cho 100M link mới mỗi tháng: ID base62, key-value store, cache và kiểu redirect đúng.",
    "nodes": {
      "user": {
        "label": "Trình duyệt",
        "sub": "dán một URL dài"
      },
      "api": {
        "label": "URL service",
        "sub": "stateless, 6 máy"
      },
      "est": {
        "label": "Tính nhẩm",
        "sub": "≈ 40 ghi/s · ≈ 4,000 đọc/s"
      },
      "ids": {
        "label": "ID service",
        "sub": "khối 1,000 ID"
      },
      "kv": {
        "label": "Key-value store",
        "sub": "code → URL dài"
      },
      "cache": {
        "label": "Cache",
        "sub": "code nóng"
      }
    },
    "edges": {
      "u-a": "URL dài",
      "a-u": "URL ngắn",
      "i-a": "khoảng ID",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Yêu cầu và con số trước",
        "text": [
          "Người dùng dán URL dài và nhận URL ngắn; ai bấm vào sẽ được chuyển hướng. Dự kiến 100M link mới mỗi tháng và 100 lượt bấm cho mỗi link được tạo.",
          "Đó là khoảng 40 lần ghi và 4,000 lần đọc mỗi giây. Một hệ thống <b>nặng về đọc</b>: tối ưu phần redirect."
        ],
        "metrics": [
          {
            "label": "Link mới",
            "value": "100M / tháng"
          },
          {
            "label": "Đọc : ghi",
            "value": "100 : 1"
          }
        ],
        "flows": [
          "URL dài"
        ]
      },
      {
        "title": "Code ngắn từ một bộ đếm",
        "text": [
          "Lấy một số duy nhất và viết nó ở <b>base62</b> (0–9, a–z, A–Z). Bảy ký tự cho 62⁷ ≈ 3.5 nghìn tỉ code, đủ dùng 2,900 năm với tốc độ này.",
          "ID service cấp cho mỗi server một khối 1,000 số, nên các server không bao giờ trùng và hiếm khi phải hỏi."
        ],
        "takeaway": "Bộ đếm + base62: ngắn, duy nhất, không cần kiểm tra trùng.",
        "subs": {
          "ids": "kế: 125,000,002,000"
        },
        "metrics": [
          {
            "label": "Không gian code",
            "value": "3.5 nghìn tỉ"
          }
        ],
        "flows": [
          "1,000 ID"
        ],
        "callout": "125,000,001,234 → \"2crtgwa\""
      },
      {
        "title": "Lưu code → URL trong key-value store",
        "text": [
          "Mỗi link là một lần tra theo key, không join. Một <b>key-value store</b> như DynamoDB hay Cassandra là vừa và dễ shard theo code.",
          "Với ~500 byte mỗi dòng, một năm link là khoảng 600 GB."
        ],
        "metrics": [
          {
            "label": "Dung lượng / năm",
            "value": "≈ 600 GB"
          }
        ],
        "flows": [
          "2crtgwa",
          "tiny.ly/2crtgwa"
        ]
      },
      {
        "title": "Redirect: 301 hay 302",
        "text": [
          "Một cú bấm gửi <code>GET /2crtgwa</code>. Service tra URL và trả lời bằng một redirect.",
          "<b>301</b> (vĩnh viễn) được trình duyệt cache, đỡ tải nhưng giấu các lần bấm lặp lại. <b>302</b> (tạm thời) đưa mọi cú bấm quay về, đó là thứ bạn cần cho thống kê lượt bấm."
        ],
        "subs": {
          "user": "bấm vào link"
        },
        "labels": {
          "u-a": "bấm",
          "a-u": "redirect",
          "a-k": "get"
        },
        "metrics": [
          {
            "label": "Đọc",
            "value": "4,000 / s"
          }
        ],
        "flows": [
          "GET /2crtgwa",
          "get",
          "302"
        ]
      },
      {
        "title": "Cache các link nóng",
        "text": [
          "Vài link nhận phần lớn lượt bấm: một bài viral có thể nhận hàng triệu trong một giờ. Một <b>cache</b> như Redis trước store trả lời chúng từ bộ nhớ.",
          "Xem cache trước; nếu miss, đọc store và ghi vào cache."
        ],
        "subs": {
          "cache": "20% code, 90% hit"
        },
        "metrics": [
          {
            "label": "Cache hit rate",
            "value": "90%"
          },
          {
            "label": "Redirect",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "hit",
          "miss"
        ]
      },
      {
        "title": "Toàn bộ thiết kế",
        "text": [
          "ID từ bộ đếm ở base62, một key-value store, cache cho code nóng, và 302 cho thống kê. Mỗi phần tự scale out riêng.",
          "Trong buổi phỏng vấn, hãy nói to các con số: chúng biện minh cho từng lựa chọn."
        ],
        "takeaway": "Ước lượng trước; hệ thống nặng về đọc sống hay chết nhờ cache.",
        "flows": [
          "bấm",
          "hit",
          "302"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Marketing muốn đếm mọi lượt bấm trên mỗi link ngắn. Service nên trả mã redirect nào?",
        "options": [
          "301, để trình duyệt cache",
          "302, để mỗi lượt bấm tới được service",
          "200 kèm nội dung trang",
          "404 cho tới khi link được xác minh"
        ],
        "why": "301 được trình duyệt ghi nhớ, nên các lần bấm lặp không bao giờ tới bạn. 302 không bị cache kiểu đó, nên bạn thấy mọi lượt bấm."
      },
      {
        "q": "Vì sao cấp cho mỗi URL server một khối ID thay vì để nó hỏi ID service cho mỗi link mới?",
        "options": [
          "Khối làm code ngắn hơn",
          "Nó bỏ được một lời gọi mạng mỗi link và giữ ID duy nhất",
          "Nó cho hai server dùng lại cùng ID một cách an toàn",
          "Base62 bắt buộc phải dùng khối"
        ],
        "why": "Một request mua được 1,000 số duy nhất. Server làm việc tại chỗ và không bao giờ trùng, dù có phí vài số khi crash."
      }
    ]
  },
  "design-chat": {
    "title": "Thiết kế app chat",
    "summary": "Ana gửi tin cho Ben khi Ben đang offline: gateway, message store, presence, push notification và xác nhận.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "điện thoại, online"
      },
      "gwa": {
        "label": "Gateway A",
        "sub": "socket của Ana"
      },
      "chat": {
        "label": "Chat service",
        "sub": "xếp thứ tự và lưu"
      },
      "store": {
        "label": "Message store",
        "sub": "theo cuộc trò chuyện"
      },
      "pres": {
        "label": "Presence",
        "sub": "user → gateway"
      },
      "ben": {
        "label": "Ben",
        "sub": "điện thoại, offline"
      },
      "push": {
        "label": "Push service",
        "sub": "APNs / FCM"
      },
      "gwb": {
        "label": "Gateway B",
        "sub": "socket của Ben"
      }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "gửi",
      "c-s": "append",
      "c-p": "Ben ở đâu?",
      "c-n": "báo",
      "n-b": "banner",
      "c-g": "giao",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Mỗi điện thoại giữ một socket mở",
        "text": [
          "App của Ana mở một WebSocket tới một <b>gateway</b>, server chỉ có việc giữ kết nối. Với 50M người online và ~50k socket mỗi máy, cần khoảng 1,000 gateway.",
          "Ana gõ \"8 giờ ăn tối nhé?\" và bấm gửi."
        ],
        "metrics": [
          {
            "label": "Online",
            "value": "50M"
          },
          {
            "label": "Gateway",
            "value": "≈ 1,000"
          }
        ],
        "flows": [
          "8 giờ ăn tối?",
          "tin"
        ]
      },
      {
        "title": "Lưu nó trước mọi thứ khác",
        "text": [
          "Chat service gán cho tin nhắn một <b>sequence number</b> trong cuộc trò chuyện và append nó vào message store, được partition theo id cuộc trò chuyện.",
          "Chỉ khi đó Ana mới thấy một dấu tick: đã gửi. Tin nhắn không thể mất được nữa."
        ],
        "subs": {
          "store": "Ana–Ben: seq 812"
        },
        "metrics": [
          {
            "label": "Tin / ngày",
            "value": "20B"
          }
        ],
        "flows": [
          "seq 812",
          "✓ đã gửi",
          "✓"
        ]
      },
      {
        "title": "Ben đang ở đâu?",
        "text": [
          "Service <b>presence</b> giữ một bảng từ mỗi người dùng tới gateway đang giữ socket của họ, làm mới bằng heartbeat mỗi 30 s.",
          "Với Ben nó nói: không có socket, thấy lần cuối 9:41."
        ],
        "subs": {
          "pres": "Ben: vắng từ 9:41"
        },
        "flows": [
          "Ben?",
          "offline"
        ]
      },
      {
        "title": "Offline: báo, đừng bỏ",
        "text": [
          "Tin nhắn chờ trong store ở trạng thái chưa giao. Chat service nhờ <b>push service</b> của Apple hoặc Google hiện một banner trên điện thoại Ben.",
          "Push chỉ là cú hích; store mới là source of truth."
        ],
        "takeaway": "Lưu trước, push sau.",
        "flows": [
          "báo",
          "Ana: 8 giờ…"
        ]
      },
      {
        "title": "Ben online và đồng bộ",
        "text": [
          "Ben mở app. Điện thoại kết nối tới gateway B và báo sequence number cuối cùng nó có: 811.",
          "Chat service gửi mọi thứ sau 811 từ store, và Ana nhận dấu tick thứ hai: <b>đã giao</b>."
        ],
        "subs": {
          "ben": "điện thoại, online",
          "pres": "Ben: gateway B"
        },
        "flows": [
          "từ 811",
          "seq 812",
          "seq 812",
          "✓✓"
        ]
      },
      {
        "title": "Xác nhận đã đọc chạy ngược về",
        "text": [
          "Khi Ben mở cuộc trò chuyện, app gửi một <b>read receipt</b>: \"đã đọc tới 812\". Nó đi ngược cùng con đường và tick của Ana chuyển xanh.",
          "Receipt cũng là tin nhắn tí hon, được lưu và giao theo cùng cách."
        ],
        "subs": {
          "ana": "thấy ✓✓ đã đọc"
        },
        "flows": [
          "đọc 812",
          "đã đọc",
          "đã đọc",
          "đã đọc"
        ]
      },
      {
        "title": "Toàn bộ thiết kế",
        "text": [
          "Gateway giữ socket, chat service xếp thứ tự và lưu, presence biết ai ở đâu, push đánh thức điện thoại offline, và sequence number cho mọi thiết bị theo kịp.",
          "Mỗi phần scale riêng: gateway theo số kết nối, store theo số cuộc trò chuyện."
        ],
        "takeaway": "Store bền + sequence number = không mất gì, không sai thứ tự.",
        "flows": [
          "tin",
          "tin",
          "tin",
          "tin"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Điện thoại của Ben offline cả ngày. Làm sao nó nhận đủ mọi tin đã lỡ theo đúng thứ tự?",
        "options": [
          "Push service phát lại mọi thông báo",
          "Nó gửi sequence number cuối cùng và lấy mọi thứ sau đó từ store",
          "Gateway B đã đệm tin nhắn trong bộ nhớ",
          "Điện thoại của Ana gửi lại khi Ben online"
        ],
        "why": "Sequence number theo cuộc trò chuyện biến việc theo kịp thành \"cho tôi mọi thứ sau N\" từ store bền."
      },
      {
        "q": "Khi nào Ana nên thấy một dấu tick \"đã gửi\"?",
        "options": [
          "Khi điện thoại giao tin cho gateway",
          "Sau khi tin được ghi vào message store",
          "Khi điện thoại của Ben nhận được",
          "Khi push notification được hiện"
        ],
        "why": "Đã gửi nghĩa là đã bền: khi đã nằm trong store, nó sống sót qua crash và sẽ được giao. Đã giao và đã đọc tới sau."
      }
    ]
  },
  "design-news-feed": {
    "title": "Thiết kế news feed",
    "summary": "Sara đăng ảnh và 300 follower của cô thấy nó trong vài giây: post service, queue, fan-out worker, feed cache và ranking.",
    "nodes": {
      "sara": {
        "label": "Sara",
        "sub": "300 follower"
      },
      "post": {
        "label": "Post service",
        "sub": "lưu dòng bài đăng"
      },
      "blob": {
        "label": "Object storage",
        "sub": "ảnh + CDN"
      },
      "queue": {
        "label": "Queue",
        "sub": "event bài mới"
      },
      "work": {
        "label": "Fan-out worker",
        "sub": "tra follower"
      },
      "cache": {
        "label": "Feed cache",
        "sub": "id bài theo user"
      },
      "feed": {
        "label": "Feed service",
        "sub": "đọc, xếp hạng"
      },
      "leo": {
        "label": "Leo",
        "sub": "một follower"
      }
    },
    "edges": {
      "s-p": "ảnh",
      "p-b": "upload",
      "p-q": "bài mới",
      "q-w": "event",
      "w-c": "đẩy id",
      "c-f": "id",
      "f-l": "feed"
    },
    "steps": [
      {
        "title": "Sara đăng một bức ảnh",
        "text": [
          "Sara chia sẻ một ảnh 3 MB kèm chú thích. 300 follower của cô, trong đó có Leo, phải thấy nó trong feed trong vài giây.",
          "<b>Post service</b> lưu bài: tác giả, chú thích, thời gian. Bắt đầu từ đó và lớn dần thiết kế từng phần một."
        ],
        "metrics": [
          {
            "label": "Follower",
            "value": "300"
          },
          {
            "label": "Mục tiêu",
            "value": "< 5 s"
          }
        ],
        "flows": [
          "bài"
        ]
      },
      {
        "title": "Ảnh vào object storage",
        "text": [
          "Ảnh 3 MB không thuộc về database. Nó vào <b>object storage</b> như S3, phục vụ qua CDN; dòng bài đăng chỉ giữ URL của nó.",
          "Database vẫn nhỏ và nhanh, và ảnh tải từ server gần mỗi người đọc."
        ],
        "subs": {
          "post": "chú thích + URL ảnh"
        },
        "metrics": [
          {
            "label": "Dòng bài đăng",
            "value": "≈ 1 KB"
          }
        ],
        "flows": [
          "3 MB"
        ]
      },
      {
        "title": "Trả lời Sara ngay, fan-out sau",
        "text": [
          "Cập nhật 300 feed trước khi trả lời sẽ bắt Sara chờ. Thay vào đó post service đặt một event \"bài mới\" vào <b>queue</b> và trả về ngay.",
          "Sara thấy \"Đã đăng\" trong 80 ms; phần chậm diễn ra ở nền."
        ],
        "takeaway": "Làm tối thiểu trong request; đưa phần còn lại vào queue.",
        "metrics": [
          {
            "label": "Sara chờ",
            "value": "80 ms"
          }
        ],
        "flows": [
          "bài 9001",
          "Đã đăng"
        ]
      },
      {
        "title": "Worker tìm follower",
        "text": [
          "<b>Fan-out worker</b> lấy event từ queue. Với bài 9001 chúng tải danh sách follower của Sara từ social graph: 300 user id.",
          "Thêm worker khi queue phình ra; mỗi event độc lập với nhau."
        ],
        "subs": {
          "work": "300 id follower"
        },
        "flows": [
          "bài 9001"
        ]
      },
      {
        "title": "Đẩy vào từng feed",
        "text": [
          "Worker chèn id bài 9001 vào đầu danh sách của từng follower trong <b>feed cache</b>, mỗi người dùng một Redis list giới hạn 800 id mới nhất.",
          "Ba trăm lần ghi nhỏ mất tổng cộng khoảng 2 giây."
        ],
        "subs": {
          "cache": "Leo: [9001, 8996, …]"
        },
        "metrics": [
          {
            "label": "Lần ghi",
            "value": "300"
          },
          {
            "label": "Vào mọi feed",
            "value": "≈ 2 s"
          }
        ],
        "flows": [
          "9001"
        ]
      },
      {
        "title": "Leo mở app: đọc và xếp hạng",
        "text": [
          "<b>Feed service</b> đọc danh sách id của Leo, tải các bài và URL ảnh đó, rồi xếp hạng: mới, bạn thân, có khả năng tương tác.",
          "Ảnh của Sara nằm gần đầu feed của Leo."
        ],
        "subs": {
          "leo": "thấy bức ảnh"
        },
        "metrics": [
          {
            "label": "Tải feed",
            "value": "≈ 60 ms"
          }
        ],
        "flows": [
          "GET /feed",
          "50 id",
          "đã xếp"
        ]
      },
      {
        "title": "Toàn bộ thiết kế",
        "text": [
          "Đường ghi: post service, object storage, queue, fan-out worker, feed cache. Đường đọc: feed cache, feed service, ranking.",
          "Mỗi đường scale riêng, và người nổi tiếng chuyển sang gộp-lúc-đọc như trong bài fan-out."
        ],
        "takeaway": "Tách feed thành đường ghi và đường đọc; một queue nối chúng lại.",
        "flows": [
          "event",
          "event",
          "id",
          "id",
          "feed"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Fan-out worker bị tụt lại 10 phút trong một sự kiện lớn. Việc đầu tiên nên làm là gì?",
        "options": [
          "Bắt post service tự cập nhật feed",
          "Thêm fan-out worker đọc queue",
          "Bỏ feed cache và query database lúc đọc",
          "Cấm người dùng đăng ảnh"
        ],
        "why": "Queue hấp thụ đợt bùng và các event độc lập, nên thêm consumer xả nó nhanh hơn mà không đụng tới đường đăng bài."
      },
      {
        "q": "Vì sao dòng bài đăng lưu URL ảnh thay vì chính bức ảnh?",
        "options": [
          "Database không lưu được dữ liệu nhị phân",
          "Blob lớn làm phình database; object storage cộng CDN phục vụ chúng rẻ hơn và gần hơn",
          "URL được mã hóa",
          "Ảnh sẽ làm hỏng ranking"
        ],
        "why": "Giữ database nhỏ và nóng. Khối byte lớn thuộc về object storage, được CDN cache ở edge."
      }
    ]
  },
  "design-typeahead": {
    "title": "Thiết kế typeahead",
    "summary": "Gõ \"sys\" phải trả 5 gợi ý trong dưới 50 ms: một trie với danh sách top 5 tính sẵn, một cache, và dựng lại mỗi giờ từ query log.",
    "nodes": {
      "user": {
        "label": "Ô tìm kiếm",
        "sub": "đã gõ \"sys\""
      },
      "api": {
        "label": "Suggest service",
        "sub": "≈ 100k req/s"
      },
      "c1": {
        "label": "s"
      },
      "c2": {
        "label": "sy"
      },
      "c3": {
        "label": "sys"
      },
      "cache": {
        "label": "Cache",
        "sub": "prefix nóng"
      },
      "logs": {
        "label": "Query log",
        "sub": "mọi lần tìm"
      },
      "build": {
        "label": "Trie builder",
        "sub": "batch, mỗi giờ"
      }
    },
    "edges": {
      "u-a": "phím gõ",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get \"sys\"",
      "a-l": "đã tìm",
      "l-b": "số đếm",
      "b-t": "trie mới"
    },
    "groups": {
      "trie": "trie trong bộ nhớ"
    },
    "steps": [
      {
        "title": "Năm gợi ý mỗi phím gõ",
        "text": [
          "Mỗi phím gõ gửi prefix hiện tại. Gõ \"sys\" phải hiện 5 gợi ý trong dưới 50 ms, nếu không sẽ thấy giật.",
          "Lúc cao điểm là khoảng <b>100k request mỗi giây</b>, gần như toàn đọc. Ghi (truy vấn phổ biến mới) có thể trễ một giờ."
        ],
        "metrics": [
          {
            "label": "Ngân sách",
            "value": "< 50 ms"
          },
          {
            "label": "Đỉnh",
            "value": "100k req/s"
          }
        ],
        "flows": [
          "s",
          "sy",
          "sys"
        ]
      },
      {
        "title": "Trie: mỗi prefix một node",
        "text": [
          "<b>Trie</b> lưu chuỗi theo từng ký tự: từ gốc đi theo \"s\", rồi \"y\", rồi \"s\". Mỗi node đại diện cho một prefix.",
          "Đi ba ký tự mất ba bước, dù lưu bao nhiêu triệu truy vấn đi nữa."
        ],
        "flows": [
          "s",
          "y",
          "s"
        ]
      },
      {
        "title": "Lưu câu trả lời ngay tại node",
        "text": [
          "Tìm cả cây con dưới \"sys\" sẽ chậm. Thay vào đó mỗi node giữ <b>top 5</b> cách hoàn thành phổ biến nhất, tính sẵn từ trước.",
          "Trả lời giờ chỉ là: đi tới node, trả danh sách của nó."
        ],
        "takeaway": "Tính sẵn câu trả lời; đừng tìm lúc có request.",
        "metrics": [
          {
            "label": "Tra cứu",
            "value": "≈ 1 ms"
          }
        ],
        "flows": [
          "top 5"
        ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Cache các prefix nóng",
        "text": [
          "Prefix ngắn như \"s\" hay \"sys\" được hàng triệu người gõ. Một <b>cache</b> phía trước trả lời chúng mà không chạm tới trie, và trình duyệt có thể giữ kết quả một giờ.",
          "Bản thân trie được replicate trên nhiều server."
        ],
        "metrics": [
          {
            "label": "Cache hit",
            "value": "85%"
          },
          {
            "label": "p99",
            "value": "20 ms"
          }
        ],
        "flows": [
          "sys"
        ]
      },
      {
        "title": "Ghi lại những gì người ta tìm",
        "text": [
          "Mỗi lần tìm hoàn tất được append vào <b>query log</b>. Độ phổ biến đến từ các số đếm này, không phải từ phím gõ.",
          "Ghi log theo kiểu fire-and-forget nên không bao giờ làm chậm phản hồi."
        ],
        "subs": {
          "logs": "2B lần tìm / ngày"
        },
        "flows": [
          "system design"
        ]
      },
      {
        "title": "Dựng lại theo batch, hoán đổi nguyên tử",
        "text": [
          "Mỗi giờ một <b>batch job</b> tổng hợp log, dựng lại trie với danh sách top 5 mới, và các server chuyển sang bản mới trong một bước.",
          "Cập nhật số đếm trực tiếp ở mỗi lần tìm sẽ biến một cấu trúc chỉ đọc thành điểm nóng ghi."
        ],
        "metrics": [
          {
            "label": "Độ mới",
            "value": "≤ 1 h"
          }
        ],
        "flows": [
          "số đếm",
          "trie v2"
        ]
      },
      {
        "title": "Toàn bộ thiết kế",
        "text": [
          "Đường đọc: cache, rồi một trie trong bộ nhớ với các node giữ danh sách top 5 tính sẵn. Đường ghi: log, tổng hợp mỗi giờ, dựng lại và hoán đổi.",
          "Đọc nhanh được mua bằng gợi ý hơi cũ, một trao đổi tốt ở đây."
        ],
        "takeaway": "Typeahead = câu trả lời tính sẵn, phục vụ từ bộ nhớ, làm mới theo batch.",
        "flows": [
          "sys",
          "hit",
          "top 5"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một cụm từ tin nóng bắt đầu trending. Với dựng lại mỗi giờ, khi nào nó xuất hiện trong gợi ý?",
        "options": [
          "Ở phím gõ tiếp theo",
          "Sau lần dựng lại kế tiếp, muộn nhất một giờ",
          "Không bao giờ, trie không đổi được",
          "Chỉ sau khi xóa cache bằng tay"
        ],
        "why": "Cập nhật theo batch đổi độ mới lấy việc đọc nhanh, đơn giản. Đội nào cần độ mới tính bằng phút sẽ thêm một lớp real-time nhỏ cho cụm từ trending."
      },
      {
        "q": "Vì sao lưu top 5 cách hoàn thành ở mọi node trie?",
        "options": [
          "Để tiết kiệm bộ nhớ",
          "Để request không bao giờ phải scan cây con dưới prefix",
          "Vì trie chỉ chứa được 5 con",
          "Để dựng lại nhanh hơn"
        ],
        "why": "Scan mọi cách hoàn thành của một prefix ngắn có thể chạm tới hàng triệu node. Danh sách tính sẵn biến mỗi request thành một quãng đi ngắn cộng một lần đọc."
      }
    ]
  }
});
