// Tiếng Việt: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "write-ahead-log": {
    "title": "Write-ahead log",
    "summary": "Một lần chuyển $100 bị cắt đôi vì mất điện, và một log được ghi trước sẽ ráp nó lại.",
    "nodes": {
      "app": {
        "label": "App ngân hàng",
        "sub": "$100 Ana → Ben"
      },
      "db": {
        "label": "Database",
        "sub": "áp dụng lệnh ghi"
      },
      "wal": {
        "label": "Write-ahead log",
        "sub": "file chỉ ghi thêm"
      },
      "pages": {
        "label": "Data page",
        "sub": "Ana $500 · Ben $200"
      },
      "power": {
        "label": "Mất điện",
        "sub": "giữa hai lần ghi"
      }
    },
    "edges": {
      "a-d": "chuyển",
      "d-p": "ghi",
      "d-w": "append + fsync",
      "w-p": "replay"
    },
    "steps": [
      {
        "title": "Một lần chuyển, hai lần ghi",
        "text": [
          "Ana gửi Ben $100. Với database, đó là hai thay đổi riêng trên đĩa: trừ $100 ở dòng của Ana, cộng $100 vào dòng của Ben.",
          "Cả hai phải xảy ra, hoặc không cái nào. Đĩa chỉ ghi được từng page một."
        ],
        "metrics": [
          {
            "label": "Tổng tiền",
            "value": "$700"
          }
        ],
        "flows": [
          "$100",
          "Ana −100",
          "Ben +100"
        ]
      },
      {
        "title": "Mất điện giữa chừng",
        "text": [
          "Lần ghi đầu xong: Ana giờ có $400. Rồi mất điện trước khi dòng của Ben được chạm tới.",
          "Sau khi khởi động lại, các page ghi Ana $400, Ben $200. <b>$100 đã biến mất</b>, và không gì trên đĩa cho biết chuyện gì đang diễn ra."
        ],
        "takeaway": "Crash có thể rơi vào giữa bất kỳ hai lần ghi nào.",
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Tổng tiền",
            "value": "$600"
          }
        ],
        "flows": [
          "Ana −100"
        ]
      },
      {
        "title": "Ghi ý định trước",
        "text": [
          "Giờ database trước tiên append một bản ghi vào <b>write-ahead log</b>: \"tx 77: Ana −100, Ben +100\". Nó ép bản ghi đó xuống đĩa bằng fsync.",
          "Ghi thêm vào cuối một file thì nhanh và chỉ là một lần ghi nhỏ."
        ],
        "subs": {
          "pages": "Ana $500 · Ben $200",
          "wal": "tx 77: Ana −100, Ben +100"
        },
        "metrics": [
          {
            "label": "Append log",
            "value": "≈ 0.1 ms"
          }
        ],
        "flows": [
          "tx 77"
        ]
      },
      {
        "title": "Commit, rồi mới chạm page",
        "text": [
          "Khi bản ghi log đã an toàn, lần chuyển được <b>commit</b>: app nhận \"OK\". Các data page được cập nhật sau đó, kể cả theo kiểu lười.",
          "Nếu chính lần ghi log thất bại, chưa có gì được hứa và chưa có gì thay đổi."
        ],
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Đã commit",
            "value": "tx 77"
          }
        ],
        "flows": [
          "OK",
          "Ana −100"
        ]
      },
      {
        "title": "Crash lần nữa, rồi replay",
        "text": [
          "Mất điện đúng vào thời điểm tệ đó. Khi khởi động lại, database đọc log và <b>replay</b> mọi bản ghi đã commit mà page chưa được cập nhật.",
          "Ben nhận được $100. Tiền lại khớp."
        ],
        "takeaway": "Ghi log trước, áp dụng sau, replay sau crash.",
        "subs": {
          "pages": "Ana $400 · Ben $300"
        },
        "metrics": [
          {
            "label": "Tổng tiền",
            "value": "$700"
          },
          {
            "label": "Bị mất",
            "value": "$0"
          }
        ],
        "flows": [
          "Ben +100"
        ]
      },
      {
        "title": "Ai cũng dùng mẹo này",
        "text": [
          "Postgres, MySQL, Kafka và các file system đều giữ write-ahead log. Một <b>checkpoint</b> định kỳ đẩy page xuống đĩa để có thể xóa các bản ghi log cũ.",
          "Cùng log đó cũng có thể được gửi tới replica: chúng replay nó để giữ đồng bộ."
        ],
        "takeaway": "Độ bền đến từ log, không phải từ các file dữ liệu.",
        "subs": {
          "wal": "cắt bớt ở checkpoint"
        },
        "flows": [
          "tx 78",
          "flush"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Database xác nhận \"đã lưu\" với client. Thứ gì phải có sẵn trên đĩa để lời hứa đó sống sót qua crash?",
        "options": [
          "Các data page đã cập nhật",
          "Bản ghi log của thay đổi",
          "Một bản backup đầy đủ của bảng",
          "Không gì cả, thay đổi nằm trong bộ nhớ tới checkpoint"
        ],
        "why": "Bản ghi log chính là lời hứa. Page có thể dựng lại từ nó bằng cách replay sau khi khởi động lại."
      },
      {
        "q": "Vì sao append vào log nhanh hơn cập nhật trực tiếp data page?",
        "options": [
          "Log chỉ được giữ trong RAM",
          "Log được nén",
          "Đó là một lần ghi tuần tự ở cuối file thay vì nhiều lần ghi rải rác",
          "Log bỏ qua fsync"
        ],
        "why": "Append tuần tự rẻ trên mọi loại đĩa; cập nhật page rải rác thì không. Vì vậy ghi log trước tốn rất ít."
      }
    ]
  },
  "outbox-pattern": {
    "title": "Outbox pattern",
    "summary": "Một đơn hàng được lưu nhưng email service không bao giờ hay biết; một bảng outbox trong cùng transaction lấp khoảng trống đó.",
    "nodes": {
      "svc": {
        "label": "Order service",
        "sub": "thanh toán"
      },
      "orders": {
        "label": "bảng orders",
        "sub": "#1042 · $58"
      },
      "outbox": {
        "label": "bảng outbox",
        "sub": "event cần gửi"
      },
      "broker": {
        "label": "Message broker",
        "sub": "Kafka topic"
      },
      "relay": {
        "label": "Relay",
        "sub": "poll mỗi 1 s"
      },
      "email": {
        "label": "Email service",
        "sub": "gửi biên nhận"
      }
    },
    "edges": {
      "s-o": "INSERT order",
      "s-b": "publish",
      "b-e": "đã tạo đơn",
      "s-x": "INSERT event",
      "x-r": "dòng chưa gửi",
      "r-b": "publish"
    },
    "groups": {
      "tx": "một DB transaction"
    },
    "steps": [
      {
        "title": "Lưu đơn, rồi báo cho mọi người",
        "text": [
          "Một shop lưu đơn #1042 vào database, rồi publish \"đã tạo đơn\" lên message broker. Email service lắng nghe và gửi biên nhận.",
          "Đó là hai lần ghi vào hai hệ thống khác nhau. Việc này gọi là <b>dual write</b>."
        ],
        "metrics": [
          {
            "label": "Đơn / ngày",
            "value": "40,000"
          }
        ],
        "flows": [
          "#1042",
          "event",
          "event"
        ]
      },
      {
        "title": "Cú crash ở giữa",
        "text": [
          "Database commit #1042. Một lát sau service khởi động lại trong lúc deploy, trước khi lời gọi publish chạy.",
          "Đơn tồn tại, nhưng email service không bao giờ biết. Đảo thứ tự hai lần ghi và bạn gặp lỗi ngược lại: biên nhận cho một đơn chưa từng được lưu."
        ],
        "takeaway": "Không transaction nào trải qua cả database lẫn broker.",
        "metrics": [
          {
            "label": "Event mất / ngày",
            "value": "≈ 12"
          }
        ],
        "flows": [
          "#1042"
        ],
        "callout": "Không có biên nhận cho #1042"
      },
      {
        "title": "Ghi event ngay cạnh đơn",
        "text": [
          "Thay vì publish, service chèn event vào một <b>bảng outbox</b> trong cùng database, bên trong cùng transaction với đơn.",
          "Cả hai dòng commit cùng nhau hoặc không dòng nào. Không còn khe hở nào để crash rơi vào."
        ],
        "takeaway": "Một database, một transaction, hai dòng.",
        "subs": {
          "outbox": "1042 · chưa gửi"
        },
        "metrics": [
          {
            "label": "Transaction",
            "value": "1"
          }
        ],
        "flows": [
          "#1042",
          "event"
        ]
      },
      {
        "title": "Một relay lo việc publish",
        "text": [
          "Một process <b>relay</b> nhỏ đọc các dòng chưa gửi từ outbox, publish từng dòng lên broker, rồi đánh dấu đã gửi.",
          "Nếu broker chết, các dòng cứ chờ. Email tới trễ vài giây thay vì không bao giờ tới."
        ],
        "subs": {
          "outbox": "1042 · đã gửi"
        },
        "metrics": [
          {
            "label": "Độ trễ",
            "value": "≈ 1 s"
          },
          {
            "label": "Event bị mất",
            "value": "0"
          }
        ],
        "flows": [
          "1042",
          "event",
          "event"
        ]
      },
      {
        "title": "Đôi khi hai lần",
        "text": [
          "Nếu relay crash sau khi publish nhưng trước khi đánh dấu đã gửi, nó publish event lần nữa sau khi khởi động lại. Việc giao là <b>at-least-once</b>.",
          "Nên email service giữ các event id đã xử lý và bỏ qua bản lặp."
        ],
        "takeaway": "Outbox + consumer idempotent = đúng một email.",
        "flows": [
          "1042",
          "1042 lần nữa"
        ],
        "callout": "Đã thấy 1042, bỏ qua"
      },
      {
        "title": "Toàn bộ pattern",
        "text": [
          "Ghi dữ liệu và event trong một transaction; để relay chuyển event ra ngoài. Vài đội thay relay polling bằng <b>change data capture</b>, đọc theo log của database."
        ],
        "takeaway": "Đừng bao giờ ghi vào hai hệ thống cùng lúc; ghi một lần, rồi relay.",
        "flows": [
          "event",
          "event",
          "event",
          "event"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một service cập nhật gói cước của người dùng trong Postgres và phải báo billing qua RabbitMQ. Với outbox pattern, điều gì xảy ra bên trong transaction database?",
        "options": [
          "Cập nhật gói và publish lên RabbitMQ",
          "Cập nhật gói và chèn một dòng \"đã đổi gói\" vào bảng outbox",
          "Chỉ cập nhật gói; billing poll bảng users",
          "Publish trước, rồi cập nhật gói nếu publish thành công"
        ],
        "why": "Chỉ những thứ trong cùng database mới commit nguyên tử được, nên event được lưu thành một dòng ở đó. Relay publish nó sau."
      },
      {
        "q": "Relay có thể publish một event hai lần. Điều gì làm việc đó vô hại?",
        "options": [
          "Consumer bỏ qua event id đã xử lý",
          "Broker tự xóa bản trùng",
          "Chạy hai relay thay vì một",
          "Đặt bảng outbox chỉ đọc"
        ],
        "why": "Outbox cho việc giao at-least-once. Consumer idempotent biến nó thành hiệu ứng chỉ xảy ra một lần."
      }
    ]
  },
  "saga": {
    "title": "Saga: hoàn tác thay vì rollback",
    "summary": "Một lần đặt chuyến đi trải qua service vé máy bay, khách sạn và thuê xe; khi xe thất bại, saga hủy khách sạn và chuyến bay.",
    "nodes": {
      "orch": {
        "label": "Trip service",
        "sub": "đặt trọn chuyến đi"
      },
      "flight": {
        "label": "Flight service",
        "sub": "database riêng"
      },
      "hotel": {
        "label": "Hotel service",
        "sub": "database riêng"
      },
      "car": {
        "label": "Car service",
        "sub": "database riêng"
      },
      "log": {
        "label": "Saga log",
        "sub": "bay ✓ khách sạn ✓ xe ✗ → hoàn tác"
      }
    },
    "edges": {
      "o-f": "đặt",
      "o-h": "đặt",
      "o-c": "đặt",
      "o-l": "ghi lại"
    },
    "steps": [
      {
        "title": "Một chuyến đi, ba database",
        "text": [
          "Một du khách đặt chuyến đi $1,240: vé máy bay, khách sạn và xe thuê. Mỗi thứ là một service riêng với database riêng.",
          "Một <b>distributed transaction</b> trên cả ba sẽ giữ lock ở từng nơi trong lúc chúng chờ nhau: chậm và mong manh."
        ],
        "metrics": [
          {
            "label": "Chuyến đi",
            "value": "$1,240"
          },
          {
            "label": "Service",
            "value": "3"
          }
        ]
      },
      {
        "title": "Bước 1: đặt vé máy bay",
        "text": [
          "<b>Saga</b> chia chuyến đi thành các bước cục bộ. Mỗi bước commit ngay trong service của nó.",
          "Flight service giữ ghế 14C và commit. Phần đó giờ đã là thật."
        ],
        "subs": {
          "flight": "ghế 14C · $620"
        },
        "flows": [
          "đặt",
          "OK"
        ]
      },
      {
        "title": "Bước 2: đặt khách sạn",
        "text": [
          "Tiếp theo, hotel service đặt hai đêm trong <b>local transaction</b> của riêng nó và cũng commit.",
          "Hai trên ba bước đã xong, và cả hai đã được ghi vào database của chúng. Không còn gì để \"rollback\" theo nghĩa thông thường."
        ],
        "subs": {
          "hotel": "2 đêm · $380"
        },
        "metrics": [
          {
            "label": "Đã commit",
            "value": "$1,000"
          }
        ],
        "flows": [
          "đặt",
          "OK"
        ]
      },
      {
        "title": "Bước 3 thất bại: hết xe",
        "text": [
          "Car service trả lời: hết xe. Chuyến đi không thể diễn ra, vậy mà du khách đã giữ một vé máy bay và một khách sạn họ sẽ không dùng. Đó là <b>lỗi một phần</b>."
        ],
        "subs": {
          "car": "0 xe ngày 3/5"
        },
        "metrics": [
          {
            "label": "Đã commit",
            "value": "$1,000"
          }
        ],
        "flows": [
          "đặt",
          "hết xe"
        ],
        "callout": "409: không còn xe"
      },
      {
        "title": "Hoàn tác bằng compensation",
        "text": [
          "Mỗi bước có một <b>compensating action</b>: một bước ngược lại hủy tác dụng của nó. Saga chạy chúng theo thứ tự ngược: hủy khách sạn, rồi hủy chuyến bay.",
          "Dữ liệu không hề được rollback; nó được hoàn tác bằng các lần ghi mới."
        ],
        "takeaway": "Saga không rollback; nó bù trừ.",
        "subs": {
          "hotel": "đã hủy · đã hoàn tiền",
          "flight": "đã hủy · đã hoàn tiền"
        },
        "labels": {
          "o-h": "hủy",
          "o-f": "hủy"
        },
        "metrics": [
          {
            "label": "Đã commit",
            "value": "$0"
          }
        ],
        "flows": [
          "hủy",
          "hủy"
        ]
      },
      {
        "title": "Nhớ mình đang ở đâu",
        "text": [
          "Trip service ghi từng bước vào saga log, để nếu crash giữa chừng nó có thể tiếp tục hoặc bù trừ sau khi khởi động lại. Một bộ điều phối trung tâm như vậy gọi là <b>orchestration</b>.",
          "Compensation phải retry được an toàn, và có những tác dụng (email đã gửi) chỉ có thể xin lỗi."
        ],
        "takeaway": "Mỗi bước: làm, ghi lại, và biết cách hoàn tác.",
        "metrics": [
          {
            "label": "Trạng thái cuối",
            "value": "không đặt gì"
          }
        ],
        "flows": [
          "đã hủy khách sạn",
          "đã hủy chuyến bay"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một saga đơn hàng đã giữ hàng, rồi trừ thẻ thất bại. Tiếp theo nên làm gì?",
        "options": [
          "Rollback database tồn kho về lúc trước khi có đơn",
          "Chạy compensation: nhả số hàng đã giữ",
          "Retry trừ tiền mãi cho tới khi được",
          "Để nguyên hàng đã giữ; job ban đêm sẽ phát hiện"
        ],
        "why": "Các bước trước đã commit. Saga hoàn tác chúng bằng compensating action rõ ràng, theo thứ tự ngược."
      },
      {
        "q": "Vì sao saga cần compensation idempotent?",
        "options": [
          "Để chúng chạy nhanh hơn",
          "Vì bộ điều phối có thể gửi lại lệnh hủy sau crash hoặc timeout",
          "Vì database cấm xóa dòng",
          "Để hai saga dùng chung một log"
        ],
        "why": "Sau crash, bộ điều phối không biết lệnh hủy đã tới chưa, nên nó gửi lại. Chạy hai lần phải có cùng tác dụng như một lần."
      }
    ]
  }
});
