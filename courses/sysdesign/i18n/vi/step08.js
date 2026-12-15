// Tiếng Việt: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "leader-election": {
    "title": "Bầu leader",
    "summary": "Ba node database thống nhất một leader; khi nó crash, leader mới được bầu trong khoảng 300 ms và term tăng từ 4 lên 5.",
    "nodes": {
      "cl": {
        "label": "App server",
        "sub": "gửi lệnh ghi"
      },
      "a": {
        "label": "Node A",
        "sub": "LEADER · term 4"
      },
      "b": {
        "label": "Node B",
        "sub": "follower · term 4"
      },
      "c": {
        "label": "Node C",
        "sub": "follower · term 4"
      }
    },
    "edges": {
      "cl-a": "ghi",
      "a-b": "heartbeat",
      "a-c": "heartbeat",
      "b-c": "xin phiếu",
      "cl-b": "ghi",
      "b-a": "heartbeat"
    },
    "steps": [
      {
        "title": "Đúng một node nhận ghi",
        "text": [
          "Một database chạy trên ba node. Để tránh hai node nhận các lần ghi xung đột, chúng thống nhất một <b>leader</b> duy nhất. Chỉ Node A nhận ghi; B và C chép theo những gì nó làm.",
          "Mỗi nhiệm kỳ leader có một số, gọi là term. Hiện tại là term 4."
        ],
        "metrics": [
          {
            "label": "Term",
            "value": "4"
          },
          {
            "label": "Leader",
            "value": "A"
          }
        ],
        "flows": [
          "ghi"
        ]
      },
      {
        "title": "\"Tôi vẫn ở đây,\" mỗi 50 ms",
        "text": [
          "Leader gửi <b>heartbeat</b> tới mỗi follower mỗi 50 ms. Mỗi follower chạy một bộ hẹn giờ, đặt ngẫu nhiên từ 150 tới 300 ms, khởi động lại sau mỗi heartbeat. Chừng nào nhịp tim còn tới, không ai bắt đầu bầu cử."
        ],
        "metrics": [
          {
            "label": "Heartbeat",
            "value": "mỗi 50 ms"
          },
          {
            "label": "Timeout",
            "value": "150–300 ms"
          }
        ],
        "flows": [
          "nhịp",
          "nhịp"
        ]
      },
      {
        "title": "Leader crash",
        "text": [
          "Node A mất điện. Heartbeat ngừng. Lệnh ghi bắt đầu thất bại. Bộ hẹn giờ ngẫu nhiên của B tình cờ ngắn hơn, 180 ms, nên B nhận ra trước.",
          "Hẹn giờ ngẫu nhiên là cố ý: nó khiến hai follower khó bắt đầu bầu cử cùng một lúc."
        ],
        "subs": {
          "a": "đã crash"
        },
        "metrics": [
          {
            "label": "Leader",
            "value": "không có"
          }
        ],
        "callout": "180 ms không có heartbeat. Leader mất rồi?"
      },
      {
        "title": "B xin phiếu ở term 5",
        "text": [
          "B tăng term lên 5, tự bầu cho mình, và xin phiếu của C. C chưa bầu ở term 5, nên đồng ý. Hai trên ba là <b>đa số</b>, nên B thắng.",
          "Một node chỉ được bầu một lần mỗi term, nên không bao giờ có hai leader thắng cùng một term."
        ],
        "subs": {
          "b": "ứng viên · term 5",
          "c": "bầu B · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Phiếu",
            "value": "2 / 3"
          }
        ],
        "flows": [
          "bầu? term 5",
          "có"
        ]
      },
      {
        "title": "Leader mới trong khoảng 300 ms",
        "text": [
          "B giờ là leader của term 5. Nó bắt đầu gửi heartbeat cho C, và các app server gửi lệnh ghi tới B. Từ lúc crash tới khi có leader mới mất khoảng 300 ms."
        ],
        "takeaway": "Lỡ heartbeat kích hoạt bầu cử; đa số chọn leader mới.",
        "subs": {
          "b": "LEADER · term 5",
          "c": "follower · term 5"
        },
        "labels": {
          "b-c": "heartbeat"
        },
        "metrics": [
          {
            "label": "Failover",
            "value": "~300 ms"
          },
          {
            "label": "Leader",
            "value": "B"
          }
        ],
        "flows": [
          "nhịp",
          "ghi"
        ]
      },
      {
        "title": "Leader cũ quay lại",
        "text": [
          "A khởi động lại, vẫn tin mình lãnh đạo term 4. Tin nhắn đầu tiên nó nhận từ B mang term 5. <b>Term</b> cao hơn luôn thắng, nên A rút lui và thành follower. Không có <b>split brain</b> (hai node cùng làm leader và cùng nhận ghi)."
        ],
        "takeaway": "Term giúp một leader lỗi thời tự biết mình đã lỗi thời.",
        "subs": {
          "a": "follower · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Leader",
            "value": "1"
          }
        ],
        "flows": [
          "term 5"
        ],
        "callout": "Term 5 > term 4 của tôi. Tôi rút lui."
      }
    ],
    "quiz": [
      {
        "q": "Vì sao một cụm thường có số node lẻ, như 3 hoặc 5?",
        "options": [
          "Số lẻ hash tốt hơn",
          "Đa số cần hơn một nửa, và thêm một node để thành số chẵn tốn chi phí mà không chịu thêm được lỗi nào",
          "Leader phải nằm ở giữa",
          "Heartbeat chỉ chạy với số lẻ"
        ],
        "why": "3 node sống sót qua 1 lỗi (đa số 2); 4 node vẫn chỉ sống sót qua 1 (đa số 3). Node thứ 4 không thêm gì cho availability."
      },
      {
        "q": "Mạng bị chia làm leader cũ đứng một mình một bên và hai follower ở bên kia. Chuyện gì xảy ra?",
        "options": [
          "Cả hai bên giữ một leader và nhận ghi",
          "Hai follower bầu leader mới với term cao hơn; leader cũ đơn độc không đạt được đa số",
          "Không gì cả cho tới khi mạng lành",
          "Leader cũ thắng vì nó có trước"
        ],
        "why": "Chỉ bên có đa số mới bầu được leader hay commit lệnh ghi. Node bị cô lập có thể tưởng mình đang lãnh đạo, nhưng không thể khiến 2 trên 3 đồng ý."
      }
    ]
  },
  "fencing-token": {
    "title": "Lock cần fencing token",
    "summary": "Một worker bị đóng băng bởi lần dừng garbage collection vẫn tiếp tục ghi sau khi lock hết hạn; token đánh số giúp storage từ chối lần ghi lỗi thời.",
    "nodes": {
      "w1": {
        "label": "Worker 1",
        "sub": "sửa hóa đơn 812"
      },
      "w2": {
        "label": "Worker 2",
        "sub": "đang chờ lock"
      },
      "lock": {
        "label": "Lock service",
        "sub": "lock trên hóa đơn 812"
      },
      "st": {
        "label": "File storage",
        "sub": "hóa đơn 812"
      }
    },
    "edges": {
      "w1-l": "xin lock",
      "w2-l": "xin lock",
      "w1-s": "ghi",
      "w2-s": "ghi"
    },
    "steps": [
      {
        "title": "Mỗi lúc một người ghi",
        "text": [
          "Hai worker có thể tạo lại hóa đơn 812, nhưng mỗi lúc chỉ một được ghi. Worker 1 hỏi lock service và nhận lock dưới dạng <b>lease</b>: có hiệu lực 10 s, để một worker crash không giữ nó mãi."
        ],
        "subs": {
          "lock": "W1 giữ · 10 s"
        },
        "metrics": [
          {
            "label": "Lease",
            "value": "10 s"
          }
        ],
        "flows": [
          "xin lock",
          "của bạn, 10 s"
        ]
      },
      {
        "title": "Worker 1 bị đóng băng",
        "text": [
          "Ngay sau khi lấy lock, Worker 1 gặp một <b>lần dừng garbage collection</b> 15 giây: cả process ngừng lại, không biết thời gian đang trôi. Tới mốc 10 s, lease hết hạn."
        ],
        "subs": {
          "w1": "dừng GC · 15 s",
          "lock": "lease hết hạn"
        },
        "metrics": [
          {
            "label": "Dừng",
            "value": "15 s"
          },
          {
            "label": "Lease",
            "value": "hết hạn"
          }
        ],
        "callout": "Đóng băng. Vẫn tưởng mình giữ lock."
      },
      {
        "title": "Worker 2 lấy lock và ghi",
        "text": [
          "Lock đang trống, nên Worker 2 lấy được, đúng như phải thế. Nó ghi phiên bản mới của hóa đơn vào storage. Tới đây, mọi thứ đều đúng."
        ],
        "subs": {
          "lock": "W2 giữ",
          "st": "bản của W2",
          "w2": "giữ lock"
        },
        "metrics": [
          {
            "label": "Người giữ lock",
            "value": "Worker 2"
          }
        ],
        "flows": [
          "xin lock",
          "của bạn",
          "ghi"
        ]
      },
      {
        "title": "Worker 1 tỉnh dậy và ghi đè",
        "text": [
          "Lần dừng của Worker 1 kết thúc. Theo góc nhìn của nó chưa có giây nào trôi qua, nên nó ghi nốt. Storage nhận và ghi đè bản của Worker 2: một <b>lost update</b>. Riêng lock không chặn được một client không biết mình đã mất lock."
        ],
        "takeaway": "Lease có thể hết hạn trong lúc người giữ đang bị dừng, và người giữ sẽ không biết.",
        "subs": {
          "w1": "tỉnh, vẫn \"có\" lock",
          "st": "bị W1 ghi đè"
        },
        "metrics": [
          {
            "label": "Dữ liệu",
            "value": "hỏng"
          }
        ],
        "flows": [
          "ghi lỗi thời"
        ]
      },
      {
        "title": "Cho mỗi lock một con số",
        "text": [
          "Cách sửa: mỗi lần lock service cấp lock, nó phát một <b>fencing token</b>, một con số chỉ tăng. Worker 1 nhận 33; Worker 2 nhận 34. Mỗi lần ghi mang token của nó, và storage nhớ token cao nhất đã thấy."
        ],
        "subs": {
          "w1": "token 33",
          "w2": "token 34",
          "lock": "token kế: 35",
          "st": "cao nhất đã thấy: 34"
        },
        "metrics": [
          {
            "label": "Worker 1",
            "value": "#33"
          },
          {
            "label": "Worker 2",
            "value": "#34"
          }
        ],
        "flows": [
          "#34",
          "ghi #34"
        ]
      },
      {
        "title": "Lần ghi lỗi thời bị dội lại",
        "text": [
          "Worker 1 tỉnh dậy và ghi với token 33. Storage đã thấy 34, nên 33 là <b>token cũ</b>: bị từ chối. Bản của Worker 2 an toàn, và Worker 1 biết mình đã mất lock."
        ],
        "takeaway": "Storage, không phải client, thực thi lock: từ chối mọi token thấp hơn token cao nhất đã thấy.",
        "metrics": [
          {
            "label": "Kiểm token",
            "value": "33 < 34"
          },
          {
            "label": "Dữ liệu",
            "value": "an toàn"
          }
        ],
        "flows": [
          "ghi #33",
          "từ chối"
        ],
        "callout": "33 < 34: từ chối"
      }
    ],
    "quiz": [
      {
        "q": "Storage thấy fencing token 51 gần nhất. Nó nhận lần ghi nào?",
        "options": [
          "Lần ghi với token 50 tới muộn",
          "Lần ghi với token 52",
          "Mọi lần ghi khi lock còn tồn tại",
          "Lần ghi không token từ người đang giữ lock"
        ],
        "why": "Token chỉ tăng. Token cao hơn tới từ lần cấp lock mới hơn; token thấp hơn tới từ người giữ đã mất lock."
      },
      {
        "q": "Vì sao lease dài hơn (ví dụ 60 s) không giải quyết được vấn đề client bị dừng?",
        "options": [
          "Có giải quyết được, miễn là lần dừng GC ngắn",
          "Một lần dừng, mạng chậm hay đồng hồ nhảy luôn có thể kéo dài hơn mọi lease",
          "Lease dài hơn không được phép",
          "Worker sẽ hết bộ nhớ"
        ],
        "why": "Không có giới hạn trên cho việc một process có thể đứng bao lâu. Chỉ kiểm tra ở phía storage mới chắc chắn bắt được người giữ lỗi thời."
      }
    ]
  },
  "gossip": {
    "title": "Gossip lan truyền tin tức",
    "summary": "Không có registry trung tâm, mỗi node báo cho hai peer ngẫu nhiên mỗi giây; tin một node đã chết tới được 1,000 node trong khoảng 10 vòng.",
    "nodes": {
      "n8": {
        "label": "N8"
      },
      "n1": {
        "label": "N1"
      },
      "n2": {
        "label": "N2"
      },
      "n3": {
        "label": "N3"
      },
      "n4": {
        "label": "N4"
      },
      "n5": {
        "label": "N5"
      },
      "n6": {
        "label": "N6"
      },
      "n7": {
        "label": "N7"
      },
      "rule": {
        "label": "1,000 node → ~10 vòng",
        "sub": "mỗi vòng gấp đôi số người biết"
      }
    },
    "edges": {
      "n1-n8": "ping"
    },
    "steps": [
      {
        "title": "Ai còn sống? Không ai quản cả",
        "text": [
          "Một cụm storage không có registry thành viên trung tâm. Mỗi node giữ <b>danh sách thành viên</b> riêng: peer nào còn sống. Khi một node chết, mọi node phải biết, mà không có server nào báo cho tất cả.",
          "Đây là 8 node; cụm thật có 1,000."
        ],
        "metrics": [
          {
            "label": "Node",
            "value": "8"
          },
          {
            "label": "Server trung tâm",
            "value": "không có"
          }
        ]
      },
      {
        "title": "N1 nhận ra N8 đã mất",
        "text": [
          "N8 crash. N1 ping nó, không nhận được trả lời sau vài lần thử, và đánh dấu nó đã chết: đó là <b>failure detection</b>. Lúc này chỉ N1 biết. Tự gửi tin cho cả 999 node khác sẽ biến N1 thành điểm nghẽn trong một cụm lớn."
        ],
        "metrics": [
          {
            "label": "Biết N8 chết",
            "value": "1 / 7"
          }
        ],
        "flows": [
          "ping"
        ],
        "callout": "N8: không trả lời ×3 → chết"
      },
      {
        "title": "Vòng 1: báo cho hai peer ngẫu nhiên",
        "text": [
          "Mỗi giây một lần, mọi node chọn ngẫu nhiên 2 peer và chia sẻ tin của mình. Đây là <b>gossip</b>, như tin đồn trong một bữa tiệc. N1 tình cờ chọn N3 và N6."
        ],
        "metrics": [
          {
            "label": "Vòng",
            "value": "1"
          },
          {
            "label": "Biết N8 chết",
            "value": "3 / 7"
          }
        ],
        "flows": [
          "N8 chết",
          "N8 chết"
        ]
      },
      {
        "title": "Vòng 2: tin đồn gấp đôi",
        "text": [
          "Giờ ba node cùng gossip. N1 báo N2, N3 báo N4, N6 báo N7. N3 cũng chọn N2, người đã nghe rồi: một tin nhắn phí, và vậy cũng không sao. Số người biết gần như <b>gấp đôi</b> mỗi vòng."
        ],
        "metrics": [
          {
            "label": "Vòng",
            "value": "2"
          },
          {
            "label": "Biết N8 chết",
            "value": "6 / 7"
          }
        ],
        "flows": [
          "N8 chết",
          null,
          null,
          null
        ]
      },
      {
        "title": "Vòng 3: ai cũng biết",
        "text": [
          "Ở vòng 3, N4 báo N5, node cuối cùng. Mọi node còn sống giờ đã đánh dấu N8 chết và ngừng gửi traffic tới nó: cụm đã <b>hội tụ</b>. Không node nào gửi quá 2 tin mỗi vòng, và không node nào đặc biệt."
        ],
        "takeaway": "Gossip: không cần điều phối viên, ít traffic mỗi node, mà tin vẫn tới được mọi người.",
        "metrics": [
          {
            "label": "Vòng",
            "value": "3"
          },
          {
            "label": "Biết N8 chết",
            "value": "7 / 7"
          }
        ],
        "flows": [
          "N8 chết"
        ]
      },
      {
        "title": "Vì sao nó mở rộng được: O(log N) vòng",
        "text": [
          "Gấp đôi mỗi vòng nghĩa là số vòng cần tăng theo <b>log₂ N</b>. Với 1,000 node là khoảng 10 vòng, tức khoảng 10 giây nếu mỗi giây một vòng. Mỗi node vẫn chỉ gửi 2 tin mỗi giây, dù cụm lớn tới đâu. Cassandra và Consul lan truyền thành viên theo cách này."
        ],
        "takeaway": "Gossip tới N node trong O(log N) vòng với khối lượng việc không đổi mỗi node.",
        "metrics": [
          {
            "label": "Node",
            "value": "1,000"
          },
          {
            "label": "Vòng",
            "value": "~10"
          },
          {
            "label": "Tin / node / s",
            "value": "2"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một cụm tăng từ 1,000 lên 1,000,000 node. Giờ tin cần khoảng bao nhiêu vòng gossip?",
        "options": [
          "Khoảng 10, như cũ",
          "Khoảng 20",
          "Khoảng 10,000",
          "Khoảng 1,000,000"
        ],
        "why": "Số vòng tăng theo log₂ N: log₂ 1,000 ≈ 10 và log₂ 1,000,000 ≈ 20. Gấp nghìn lần node chỉ tốn gấp đôi số vòng."
      },
      {
        "q": "Trade-off chính của gossip so với một server trung tâm phát thay đổi cho tất cả là gì?",
        "options": [
          "Gossip cần một leader",
          "Tin mất vài vòng mới tới và một số tin bị trùng",
          "Gossip không chạy được với hơn 100 node",
          "Mỗi node phải nói chuyện với mọi node khác mỗi vòng"
        ],
        "why": "Gossip từ bỏ việc giao tin tức thì, chính xác để đổi lấy việc không có điểm lỗi duy nhất và tải mỗi node thấp, đều đặn."
      }
    ]
  }
});
