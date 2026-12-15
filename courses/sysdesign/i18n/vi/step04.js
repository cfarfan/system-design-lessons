// Tiếng Việt: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "range-vs-hash": {
    "title": "Range vs hash sharding",
    "summary": "Chia người dùng theo khoảng id giữ các id gần nhau ở cùng chỗ nhưng dồn mọi người đăng ký mới vào shard cuối; hash id thì rải họ đều.",
    "nodes": {
      "app": {
        "label": "App",
        "sub": "100M người dùng"
      },
      "router": {
        "label": "Shard router",
        "sub": "chia theo khoảng id"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "id 0–25M"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "id 25M–50M"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "id 50M–75M"
      },
      "s4": {
        "label": "Shard 4",
        "sub": "id 75M+ (mới nhất)"
      }
    },
    "edges": {
      "a-r": "theo user id"
    },
    "steps": [
      {
        "title": "Quá lớn cho một máy",
        "text": [
          "Một app mạng xã hội có 100 triệu người dùng, nhiều hơn mức một database lưu và phục vụ nổi. Nên bạn chia bảng thành bốn phần, mỗi phần trên một máy riêng.",
          "Mỗi phần là một <b>shard</b>. Một router nhỏ quyết định shard nào giữ người dùng nào."
        ],
        "metrics": [
          {
            "label": "Người dùng",
            "value": "100M"
          },
          {
            "label": "Shard",
            "value": "4"
          }
        ],
        "flows": [
          "user 42",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Range sharding: hàng xóm ở cùng nhau",
        "text": [
          "Ý tưởng đầu tiên: cho mỗi shard một khoảng id, 0–25M, 25M–50M và cứ thế. Đó là <b>range sharding</b>.",
          "Query \"người dùng 1,000 tới 2,000\" chỉ chạm một shard, rất tốt cho scan và báo cáo."
        ],
        "metrics": [
          {
            "label": "Shard được hỏi",
            "value": "1"
          }
        ],
        "flows": [
          "id 1k–2k",
          "id 1k–2k"
        ]
      },
      {
        "title": "Cái bẫy: mọi người dùng mới đều vào shard cuối",
        "text": [
          "Id tăng theo thời gian đăng ký, nên mọi người dùng mới có id trên 75M. Mọi lượt đăng ký, cùng các tài khoản mới năng động phía sau, đều dồn vào shard 4.",
          "Một shard cháy trong khi ba shard ngồi chơi: một <b>hot spot</b>."
        ],
        "subs": {
          "s1": "id 0–25M · yên",
          "s2": "id 25M–50M · yên",
          "s3": "id 50M–75M · yên",
          "s4": "mọi lượt đăng ký"
        },
        "metrics": [
          {
            "label": "Ghi vào shard 4",
            "value": "100%"
          }
        ],
        "flows": [
          "đăng ký",
          "id mới"
        ]
      },
      {
        "title": "Hash sharding: xáo trộn, rồi chia",
        "text": [
          "Thay vào đó, router cho id qua một hàm hash và lấy kết quả mod 4. Id 100M và 100M+1 rơi vào các shard chẳng liên quan.",
          "<b>Hash sharding</b> này rải lượt đăng ký mới đều nhau, nên không shard nào bị nóng."
        ],
        "takeaway": "Hash cắt đứt liên hệ giữa thứ tự key và shard, nên tải được rải đều.",
        "subs": {
          "router": "hash(id) mod 4",
          "s1": "≈ 25% người dùng",
          "s2": "≈ 25% người dùng",
          "s3": "≈ 25% người dùng",
          "s4": "≈ 25% người dùng"
        },
        "metrics": [
          {
            "label": "Ghi mỗi shard",
            "value": "≈ 25%"
          }
        ],
        "flows": [
          "đăng ký",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Cái giá: query theo khoảng phải hỏi tất cả",
        "text": [
          "Giờ \"người dùng 1,000 tới 2,000\" nằm rải khắp bốn shard. Router phải hỏi từng cái và gộp kết quả: một query <b>scatter-gather</b>.",
          "Chọn range khi bạn hay scan theo khoảng; chọn hash khi tải đều là quan trọng nhất."
        ],
        "takeaway": "Range giữ hàng xóm ở cùng nhau; hash giữ tải đều. Hiếm khi có cả hai.",
        "metrics": [
          {
            "label": "Shard được hỏi",
            "value": "4"
          }
        ],
        "flows": [
          "id 1k–2k",
          null,
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một app shard dữ liệu cảm biến theo khoảng timestamp. Điều gì nhiều khả năng sẽ hỏng?",
        "options": [
          "Dữ liệu cũ sẽ bị mất",
          "Mọi lần ghi hiện tại đều vào shard giữ \"bây giờ\", biến nó thành hot spot",
          "Query cho một ngày sẽ cần mọi shard",
          "Hash sẽ quá chậm"
        ],
        "why": "Thời gian chỉ đi tới, nên với range sharding mọi giá trị mới đều rơi vào khoảng mới nhất trên một shard."
      },
      {
        "q": "Bạn hash-shard đơn hàng theo order_id. Query nào trở nên đắt?",
        "options": [
          "Lấy đơn #8812",
          "Mọi đơn có id từ 5,000 tới 6,000",
          "Chèn một đơn mới"
        ],
        "why": "Hash rải các id gần nhau khắp các shard, nên query theo khoảng phải hỏi mọi shard rồi gộp."
      }
    ]
  },
  "consistent-hashing": {
    "title": "Consistent hashing",
    "summary": "Mở rộng cụm cache từ 4 lên 5 node làm khoảng 80% key phải dời với hash mod N, nhưng chỉ khoảng 20% khi key và node nằm trên một vòng.",
    "nodes": {
      "keys": {
        "label": "Key",
        "sub": "100M mục trong cache"
      },
      "how": {
        "label": "Quy tắc vòng",
        "sub": "hash key ra một điểm, đi theo chiều kim đồng hồ tới node kế"
      },
      "router": {
        "label": "Router",
        "sub": "hash(key) mod 4",
        "tag": "router"
      },
      "A": {
        "label": "Node A",
        "sub": "25% key"
      },
      "B": {
        "label": "Node B",
        "sub": "25% key"
      },
      "C": {
        "label": "Node C",
        "sub": "25% key"
      },
      "D": {
        "label": "Node D",
        "sub": "25% key"
      },
      "E": {
        "label": "Node E",
        "sub": "mới"
      },
      "E2": {
        "label": "Node E",
        "sub": "mới"
      },
      "cmp": {
        "label": "Thêm node thứ 5",
        "sub": "mod N: ~80% dời · vòng: ~20%"
      }
    },
    "edges": {
      "k-r": "key 7"
    },
    "steps": [
      {
        "title": "Cách hiển nhiên: hash mod N",
        "text": [
          "Một cụm cache có 4 node. Để tìm node của một key, hash key rồi lấy số dư: <b>hash mod N</b>.",
          "Key 7 → 7 mod 4 = 3 → node D. Đơn giản, nhanh và đều."
        ],
        "metrics": [
          {
            "label": "Node",
            "value": "4"
          }
        ],
        "flows": [
          "key 7",
          "key 7"
        ]
      },
      {
        "title": "Thêm một node và gần như mọi thứ dời đi",
        "text": [
          "Traffic tăng, nên bạn thêm node E. Giờ là mod 5, và key 7 → 7 mod 5 = 2 → một node khác. Phần lớn key cũng vậy.",
          "Khoảng 80% key bị <b>xáo lại</b> cùng lúc: cache bỗng gần như trống và database lãnh đủ."
        ],
        "subs": {
          "router": "hash(key) mod 5"
        },
        "metrics": [
          {
            "label": "Key bị dời",
            "value": "~80%"
          },
          {
            "label": "Cache hit rate",
            "value": "sụp đổ"
          }
        ],
        "flows": [
          "dời",
          null,
          null,
          null,
          null
        ],
        "callout": "key 7: mod 4 → D, mod 5 → C"
      },
      {
        "title": "Đặt key và node lên một vòng",
        "text": [
          "Làm lại với 4 node. Hash mỗi node ra một điểm trên vòng tròn, và hash mỗi key lên cùng vòng tròn đó.",
          "Key thuộc về node đầu tiên theo chiều kim đồng hồ tính từ điểm của nó. Vòng tròn đó là <b>hash ring</b>; mỗi node sở hữu cung ngay trước nó."
        ],
        "subs": {
          "A": "giữ cung D→A",
          "B": "giữ cung A→B",
          "C": "giữ cung B→C",
          "D": "giữ cung C→D"
        },
        "metrics": [
          {
            "label": "Node",
            "value": "4"
          }
        ],
        "flows": [
          "key 7",
          "key 12"
        ]
      },
      {
        "title": "Thêm node E: chỉ một cung đổi chủ",
        "text": [
          "Node E rơi vào giữa A và B. Key trên cung từ A tới E giờ dừng ở E thay vì đi tiếp tới B.",
          "Mọi key khác ở nguyên chỗ cũ. Chỉ khoảng 1/N số key dời đi, tất cả từ một <b>node hàng xóm</b>."
        ],
        "takeaway": "Trên vòng, thêm một node chỉ dời key của một cung.",
        "subs": {
          "E2": "nhận cung A→E",
          "B": "giữ cung E→B"
        },
        "metrics": [
          {
            "label": "Key bị dời",
            "value": "~20%"
          },
          {
            "label": "Node bị chạm",
            "value": "2 trên 5"
          }
        ],
        "flows": [
          "key 12",
          "key khác"
        ]
      },
      {
        "title": "Làm mịn vòng bằng virtual node",
        "text": [
          "Khi ít node, các cung có thể không đều. Hệ thống thật đặt mỗi máy tại 100+ điểm trên vòng, gọi là <b>virtual node</b>, để mỗi máy nhận phần công bằng, rải đều.",
          "Cache như các client Memcached, và database như Cassandra và DynamoDB, đều dùng vòng này."
        ],
        "takeaway": "Consistent hashing cho cụm tăng hay giảm node trong khi phần lớn key nằm yên.",
        "subs": {
          "A": "~20% key",
          "B": "~20% key",
          "C": "~20% key",
          "D": "~20% key",
          "E2": "~20% key"
        },
        "metrics": [
          {
            "label": "mod N",
            "value": "~80% dời"
          },
          {
            "label": "Vòng",
            "value": "~20% dời"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một vòng có 10 node và bạn thêm node thứ 11. Khoảng bao nhiêu phần key bị dời?",
        "options": [
          "Khoảng 9%",
          "Khoảng 50%",
          "Khoảng 90%",
          "Không key nào"
        ],
        "why": "Chỉ key trên cung của node mới bị dời, khoảng 1/11 tổng số key (≈ 9%)."
      },
      {
        "q": "Vì sao hash mod N là lựa chọn tệ cho một cụm cache thường xuyên mở rộng?",
        "options": [
          "Hash quá chậm cho cache",
          "Đổi N sẽ ánh xạ lại phần lớn key, nên cache miss gần như mọi thứ cùng lúc",
          "Nó không xử lý được quá 4 node"
        ],
        "why": "Với mod N, một key chỉ giữ được node của nó do trùng hợp sau khi N đổi; miss hàng loạt sau đó tràn vào database."
      }
    ]
  },
  "hot-keys": {
    "title": "Hot key",
    "summary": "Bài đăng của người nổi tiếng kéo 50,000 lượt đọc mỗi giây vào một shard chỉ chịu được 10,000; cache key đó hoặc chia nó thành sub-key sẽ rải bớt sức nóng.",
    "nodes": {
      "fans": {
        "label": "Fan",
        "sub": "50k lượt đọc/s"
      },
      "app": {
        "label": "App server",
        "sub": "hash(key) → shard"
      },
      "cache": {
        "label": "Cache",
        "sub": "post:777 trong bộ nhớ"
      },
      "more": {
        "label": "+ shard 4–10",
        "sub": "tương tự"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "2k lượt đọc/s"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "giữ post:777"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "2k lượt đọc/s"
      }
    },
    "edges": {
      "f-a": "GET"
    },
    "steps": [
      {
        "title": "Một bài, một shard, 50,000 người đọc",
        "text": [
          "Một ngôi sao nhạc pop đăng ảnh. App của mọi fan đều đòi <code>post:777</code>, 50,000 lần mỗi giây.",
          "Hash gửi key đó tới một shard, nơi tối đa 10,000 lượt đọc mỗi giây. Một key phổ biến tới mức này là <b>hot key</b>."
        ],
        "metrics": [
          {
            "label": "Đọc trên shard 2",
            "value": "50k / s"
          },
          {
            "label": "Giới hạn shard",
            "value": "10k / s"
          }
        ],
        "flows": [
          "post:777",
          "50k/s"
        ]
      },
      {
        "title": "Thêm shard cũng chẳng giúp",
        "text": [
          "Shard 1 và 3 gần như rảnh với 2,000 lượt đọc mỗi giây. Tải trung bình vẫn ổn; chỉ là nó dồn vào một key.",
          "Sự <b>lệch tải</b> (skew) này là lý do thêm shard không giúp: cùng key vẫn hash về một chỗ."
        ],
        "subs": {
          "s2": "post:777 · 50k đọc/s"
        },
        "metrics": [
          {
            "label": "Shard 2",
            "value": "500%"
          },
          {
            "label": "Shard 1, 3",
            "value": "20%"
          }
        ],
        "flows": [
          "post:777",
          null,
          null
        ]
      },
      {
        "title": "Cách 1: cache hot key",
        "text": [
          "Giữ <code>post:777</code> trong cache bộ nhớ cạnh app server. Gần như mọi lần đọc được trả lời ở đó và không bao giờ tới shard.",
          "Với hot key nặng về đọc, <b>caching</b> là cách sửa đầu tiên và rẻ nhất."
        ],
        "takeaway": "Hấp thụ lượt đọc nóng ở cache trước khi nó tới database.",
        "subs": {
          "s2": "post:777 · 500 đọc/s"
        },
        "metrics": [
          {
            "label": "Cache hit",
            "value": "99%"
          },
          {
            "label": "Shard 2",
            "value": "500 / s"
          }
        ],
        "flows": [
          "99% hit",
          "miss"
        ]
      },
      {
        "title": "Cách 2: chia key thành sub-key",
        "text": [
          "Hoặc lưu mười bản: <code>post:777#0</code> tới <code>post:777#9</code>. Hash rải chúng qua mười shard, và mỗi lần đọc chọn ngẫu nhiên một bản.",
          "Với <b>key splitting</b> này, mỗi shard phục vụ khoảng 5,000 lượt đọc mỗi giây. Lần ghi giờ phải cập nhật cả mười bản."
        ],
        "subs": {
          "s1": "post:777#3 · 5k/s",
          "s2": "post:777#0 · 5k/s",
          "s3": "post:777#7 · 5k/s"
        },
        "metrics": [
          {
            "label": "Mỗi shard",
            "value": "5k / s"
          },
          {
            "label": "Bản sao",
            "value": "10"
          }
        ],
        "flows": [
          "#3",
          "#0",
          "#7"
        ]
      },
      {
        "title": "Chia key cũng sửa được ghi nóng",
        "text": [
          "Lượt like tới với tốc độ 30,000 mỗi giây; cache không hấp thụ được lần ghi. Chia bộ đếm thành mười bộ đếm con, cộng mỗi like vào một cái ngẫu nhiên, và cộng tổng khi đọc.",
          "Dùng cache cho đọc nóng và <b>sub-key</b> cho ghi nóng."
        ],
        "takeaway": "Một key nổi tiếng thắng mọi hàm hash; cache nó hoặc chia nó ra.",
        "subs": {
          "fans": "30k like/s",
          "s1": "likes#3 · 3k/s",
          "s2": "likes#0 · 3k/s",
          "s3": "likes#7 · 3k/s"
        },
        "labels": {
          "f-a": "like"
        },
        "metrics": [
          {
            "label": "Ghi mỗi shard",
            "value": "3k / s"
          }
        ],
        "flows": [
          "+1 like",
          "+1",
          "+1",
          "+1"
        ],
        "callout": "likes = tổng 10 bộ đếm con"
      }
    ],
    "quiz": [
      {
        "q": "Một đợt flash sale gửi 80,000 lượt đọc/s tới một key sản phẩm trên database đã shard. Bạn nên thử gì trước?",
        "options": [
          "Thêm shard",
          "Cache sản phẩm trong bộ nhớ trước database",
          "Chuyển từ hash sang range sharding",
          "Tăng dung lượng đĩa của shard"
        ],
        "why": "Thêm shard không giúp gì cho một key; cache hấp thụ các lần đọc lặp lại cùng giá trị một cách rẻ."
      },
      {
        "q": "Bộ đếm lượt xem của một video viral nhận 40,000 lần tăng mỗi giây. Vì sao cache không sửa được?",
        "options": [
          "Cache không lưu được số",
          "Tải là ghi; mỗi lần tăng vẫn phải được ghi lại, nên hãy chia bộ đếm thành sub-key",
          "Video quá lớn để cache"
        ],
        "why": "Cache giúp đọc. Ghi nóng cần được rải ra, ví dụ qua các bộ đếm con được cộng lại khi đọc."
      }
    ]
  }
});
