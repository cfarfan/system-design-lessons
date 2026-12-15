// Tiếng Việt: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cap-partition": {
    "title": "CAP: khi mạng bị chia cắt",
    "summary": "Hai data center mất liên kết với nhau, và bạn phải chọn: từ chối ghi, hoặc nhận ghi ở cả hai bên rồi hòa giải sau.",
    "nodes": {
      "rule": {
        "label": "Chọn theo loại dữ liệu",
        "sub": "tiền → từ chối (C) · like → nhận (A)"
      },
      "east": {
        "label": "Bản East",
        "sub": "số dư $100"
      },
      "west": {
        "label": "Bản West",
        "sub": "số dư $100"
      },
      "ue": {
        "label": "Người dùng East",
        "sub": "gửi lệnh ghi"
      },
      "uw": {
        "label": "Người dùng West",
        "sub": "gửi lệnh ghi"
      }
    },
    "edges": {
      "rep": "replication",
      "cut": "đứt liên kết",
      "heal": "nối lại",
      "ue-e": "ghi",
      "uw-w": "ghi"
    },
    "groups": {
      "g-east": "Data center East",
      "g-west": "Data center West"
    },
    "steps": [
      {
        "title": "Hai bản sao, luôn đồng bộ",
        "text": [
          "Một ngân hàng giữ bản sao mỗi tài khoản ở hai data center. Mỗi lần ghi vào bản gần nhất và được <b>replicate</b> sang bản kia qua đường riêng, nên cả hai luôn hiện $100."
        ],
        "metrics": [
          {
            "label": "Bản sao",
            "value": "2"
          },
          {
            "label": "Liên kết",
            "value": "thông"
          }
        ],
        "flows": [
          "ghi",
          "sao chép"
        ]
      },
      {
        "title": "Liên kết giữa hai bên bị cắt",
        "text": [
          "Một sợi cáp quang bị đứt chia đôi mạng. Cả hai data center vẫn chạy và vẫn nhận traffic, nhưng không nói chuyện được với nhau. Đó là <b>network partition</b>.",
          "Partition không phải chuyện tùy chọn: ở quy mô lớn nó sẽ xảy ra. Câu hỏi duy nhất là mỗi bên làm gì tiếp."
        ],
        "metrics": [
          {
            "label": "Liên kết",
            "value": "đứt"
          }
        ],
        "callout": "Không liên lạc được East. Nó chết, hay chỉ ở xa?"
      },
      {
        "title": "Lựa chọn 1: giữ nhất quán, từ chối ghi",
        "text": [
          "West không xác nhận được East đã nhận gì, nên nó từ chối ghi cho tới khi liên kết thông lại. Người muốn rút $80 nhận lỗi thay vì một số dư có thể sai.",
          "Đó là lựa chọn <b>CP</b>: luôn đúng, đôi khi không dùng được."
        ],
        "takeaway": "Consistent (CP): một câu trả lời đúng, nhưng vài người dùng thấy lỗi.",
        "subs": {
          "west": "chỉ đọc tới khi nối lại"
        },
        "metrics": [
          {
            "label": "Ghi ở West",
            "value": "từ chối"
          },
          {
            "label": "Số dư",
            "value": "luôn đúng"
          }
        ],
        "flows": [
          "-$80",
          "lỗi"
        ]
      },
      {
        "title": "Lựa chọn 2: giữ sẵn sàng, nhận ở cả hai bên",
        "text": [
          "Giờ hãy hình dung một bộ đếm like. Cả hai bên vẫn nhận like, nên không ai thấy lỗi, nhưng East và West giờ hiện số khác nhau.",
          "Đó là lựa chọn <b>AP</b>: luôn trả lời, đôi khi cũ."
        ],
        "takeaway": "Available (AP): mọi request đều được trả lời, các bản sao lệch nhau.",
        "subs": {
          "east": "like 1,041",
          "west": "like 1,038"
        },
        "metrics": [
          {
            "label": "Ghi",
            "value": "được nhận"
          },
          {
            "label": "Bản sao",
            "value": "lệch nhau"
          }
        ],
        "flows": [
          "+1",
          "+1"
        ]
      },
      {
        "title": "Liên kết lành lại: hòa giải",
        "text": [
          "Khi cáp được sửa, hai bên trao đổi phần đã lỡ và gộp lại. Like thì dễ gộp: cộng cả hai bên. Việc <b>reconciliation</b> này là cái giá của việc chọn availability."
        ],
        "subs": {
          "east": "like 1,044",
          "west": "like 1,044"
        },
        "metrics": [
          {
            "label": "Liên kết",
            "value": "thông"
          },
          {
            "label": "Bản sao",
            "value": "khớp lại"
          }
        ],
        "flows": [
          "+6",
          "+3"
        ]
      },
      {
        "title": "Chọn theo loại dữ liệu",
        "text": [
          "<b>CAP</b> (consistency, availability, partition tolerance) không phải một công tắc cho cả công ty. Số dư không bao giờ được sai thì chọn consistency; bộ đếm có thể lệch chốc lát thì chọn availability.",
          "Hãy hỏi: khi bị chia cắt, cái nào đau hơn, một lỗi hay một con số sai?"
        ],
        "takeaway": "Khi có partition, bạn giữ được consistency hoặc availability, không phải cả hai."
      }
    ],
    "quiz": [
      {
        "q": "Một partition chia đôi hai region của bạn. Service của bạn lưu đặt chỗ ghế máy bay. Lựa chọn nào hợp?",
        "options": [
          "Nhận đặt chỗ ở cả hai bên và gộp sau",
          "Từ chối đặt chỗ ở bên không liên lạc được bên kia",
          "Cứ nhận, rồi xóa lượt đặt mới hơn",
          "Tắt replication vĩnh viễn"
        ],
        "why": "Hai người giữ cùng một ghế còn tệ hơn một lỗi ngắn, nên ghế ngồi chọn consistency (CP)."
      },
      {
        "q": "Dữ liệu nào hợp nhất với lựa chọn available (AP)?",
        "options": [
          "Một lần chuyển khoản",
          "Tồn kho của món hàng cuối cùng",
          "Lượt xem của một video",
          "Một username duy nhất"
        ],
        "why": "Lượt xem có thể lệch chốc lát và dễ gộp bằng phép cộng; các thứ còn lại hỏng nếu hai bên bất đồng."
      }
    ]
  },
  "strong-vs-eventual": {
    "title": "Strong hay eventual consistency",
    "summary": "Một bình luận, ba bản sao trên ba châu lục: chờ tất cả (200 ms) hoặc trả lời ngay (8 ms) rồi để chúng theo kịp sau.",
    "nodes": {
      "you": {
        "label": "Bạn",
        "sub": "đăng bình luận"
      },
      "pri": {
        "label": "Primary",
        "sub": "Virginia"
      },
      "fra": {
        "label": "Frankfurt",
        "sub": "replica"
      },
      "tok": {
        "label": "Tokyo",
        "sub": "replica"
      },
      "friend": {
        "label": "Bạn bè",
        "sub": "đọc ở Tokyo"
      }
    },
    "edges": {
      "w": "ghi",
      "ack": "ack",
      "r1": "sao chép",
      "r2": "sao chép",
      "rd": "đọc"
    },
    "steps": [
      {
        "title": "Một lần ghi, ba bản sao",
        "text": [
          "Bạn đăng bình luận từ điện thoại. Lần ghi tới database <b>primary</b> ở Virginia (chính là leader ở bước 3), nơi giữ replica (các follower của nó) ở Frankfurt và Tokyo để người đọc ở đó nhận câu trả lời nhanh.",
          "Khi nào primary nên báo bạn \"đã lưu\"?"
        ],
        "metrics": [
          {
            "label": "Bản sao",
            "value": "3"
          }
        ],
        "flows": [
          "bình luận"
        ]
      },
      {
        "title": "Strong: chờ mọi bản sao",
        "text": [
          "Với <b>strong consistency</b>, primary gửi bình luận tới cả hai replica và chờ tới khi mỗi cái xác nhận. Chỉ khi đó nó mới ack bạn.",
          "Băng qua đại dương hai lần thì chậm: cú chạm của bạn mất 200 ms mới có phản hồi."
        ],
        "takeaway": "Strong: chỉ ack sau khi mọi bản sao đã có lần ghi.",
        "subs": {
          "fra": "đã có bình luận",
          "tok": "đã có bình luận"
        },
        "metrics": [
          {
            "label": "Thời gian ack",
            "value": "200 ms"
          }
        ],
        "flows": [
          "sao chép",
          "sao chép",
          "ok",
          null,
          "đã lưu"
        ]
      },
      {
        "title": "Phần thưởng: không ai đọc dữ liệu cũ",
        "text": [
          "Bạn của bạn ở Tokyo mở bài ngay lập tức. Tokyo đã có bình luận, vì ack đã chờ nó. Mọi người đọc, ở bất kỳ đâu, đều thấy lần ghi mới nhất."
        ],
        "metrics": [
          {
            "label": "Thời gian ack",
            "value": "200 ms"
          },
          {
            "label": "Đọc dữ liệu cũ",
            "value": "0"
          }
        ],
        "flows": [
          "đọc",
          "bình luận"
        ]
      },
      {
        "title": "Eventual: ack ngay, sao chép sau",
        "text": [
          "Với <b>eventual consistency</b>, primary lưu tại chỗ và ack bạn ngay. Các bản sao tới Frankfurt và Tokyo đi sau, ở nền.",
          "Cú chạm của bạn có phản hồi trong 8 ms."
        ],
        "subs": {
          "fra": "đang theo kịp",
          "tok": "đang theo kịp"
        },
        "metrics": [
          {
            "label": "Thời gian ack",
            "value": "8 ms"
          }
        ],
        "flows": [
          "đã lưu",
          "sao chép",
          "sao chép"
        ]
      },
      {
        "title": "Cái giá: một khoảng ngắn dữ liệu cũ",
        "text": [
          "Nếu bạn của bạn đọc ở Tokyo trong ~300 ms trước khi bản sao tới, bình luận chưa có ở đó. Một lát sau thì có. Các bản sao khớp nhau <b>rồi sẽ</b> khớp, không phải ngay lập tức."
        ],
        "takeaway": "Eventual: ack nhanh, nhưng người đọc có thể thấy dữ liệu cũ trong chốc lát.",
        "metrics": [
          {
            "label": "Thời gian ack",
            "value": "8 ms"
          },
          {
            "label": "Replication lag",
            "value": "~300 ms"
          }
        ],
        "flows": [
          "đọc",
          "chưa có"
        ]
      },
      {
        "title": "Ở giữa: đọc được lần ghi của chính mình",
        "text": [
          "Lần đọc cũ làm người ta khó chịu nhất là của chính họ: \"Tôi đăng rồi mà, nó đâu?\" <b>Read-your-writes</b> gửi lần đọc của bạn tới primary trong vài giây sau khi bạn ghi, nên bạn luôn thấy bình luận của mình.",
          "Bạn bè có thể vẫn trễ một chút, và không ai để ý."
        ],
        "takeaway": "Chọn đảm bảo yếu nhất mà người dùng không nhận ra.",
        "labels": {
          "w": "đọc",
          "ack": "mới"
        },
        "metrics": [
          {
            "label": "Thời gian ack",
            "value": "8 ms"
          },
          {
            "label": "Lần đọc của bạn",
            "value": "luôn mới"
          }
        ],
        "flows": [
          "đọc",
          "bình luận của bạn"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Một cửa hàng hiện \"còn 3 sản phẩm\" từ một replica eventually consistent. Rủi ro là gì?",
        "options": [
          "Ghi chậm đi",
          "Con số có thể cũ vài trăm mili giây",
          "Replica sẽ mất dữ liệu",
          "Người đọc thấy lỗi thay vì con số"
        ],
        "why": "Eventual consistency đổi độ mới lấy tốc độ: lần đọc có thể cũ chốc lát, nhưng vẫn có câu trả lời."
      },
      {
        "q": "Một người sửa profile, refresh, và thấy tên cũ. Đảm bảo nào sửa được việc này với chi phí thấp nhất?",
        "options": [
          "Strong consistency cho mọi lần đọc và ghi",
          "Read-your-writes cho người dùng đó",
          "Tắt replication",
          "TTL cache dài hơn"
        ],
        "why": "Chỉ người ghi cần thấy thay đổi ngay, nên định tuyến lần đọc của họ tới bản sao mới nhất và giữ phần còn lại nhanh."
      }
    ]
  },
  "bloom-filter": {
    "title": "Bloom filter: \"chắc chắn không có\"",
    "summary": "Một form đăng ký kiểm tra username đã bị lấy chưa mà không cần đọc database, chỉ dùng một dãy bit và ba hàm hash.",
    "nodes": {
      "user": {
        "label": "Form đăng ký",
        "sub": "tên này còn trống?"
      },
      "bf": {
        "label": "Bloom filter",
        "sub": "10 bit · 3 hash"
      },
      "db": {
        "label": "Users DB",
        "sub": "1B tên trên đĩa"
      },
      "b0": {
        "label": "0",
        "tag": "0"
      },
      "b1": {
        "label": "0",
        "tag": "1"
      },
      "b1on": {
        "label": "1",
        "tag": "1"
      },
      "b2": {
        "label": "0",
        "tag": "2"
      },
      "b2on": {
        "label": "1",
        "tag": "2"
      },
      "b3": {
        "label": "0",
        "tag": "3"
      },
      "b4": {
        "label": "0",
        "tag": "4"
      },
      "b4on": {
        "label": "1",
        "tag": "4"
      },
      "b5": {
        "label": "0",
        "tag": "5"
      },
      "b6": {
        "label": "0",
        "tag": "6"
      },
      "b7": {
        "label": "0",
        "tag": "7"
      },
      "b7on": {
        "label": "1",
        "tag": "7"
      },
      "b8": {
        "label": "0",
        "tag": "8"
      },
      "b8on": {
        "label": "1",
        "tag": "8"
      },
      "b9": {
        "label": "0",
        "tag": "9"
      },
      "rule": {
        "label": "Có số 0 → chắc chắn trống",
        "sub": "toàn 1 → có thể đã lấy: hỏi DB"
      }
    },
    "edges": {
      "u-db": "đã lấy?",
      "u-bf": "tên",
      "bf-db": "chỉ khi có thể"
    },
    "groups": {
      "g-bits": "Mảng bit trong bộ nhớ"
    },
    "steps": [
      {
        "title": "Mỗi phím gõ đều chạm đĩa",
        "text": [
          "Một form đăng ký kiểm tra \"username này đã bị lấy chưa?\" trong lúc bạn gõ. Với 1 tỉ người dùng, mỗi lần kiểm tra là một lần đọc database trên đĩa, và phần lớn tên người ta thử thực ra còn trống.",
          "Đọc nhiều thế chỉ để biết \"không\"."
        ],
        "metrics": [
          {
            "label": "Kiểm tra / s",
            "value": "20,000"
          },
          {
            "label": "Đọc DB / lần",
            "value": "1"
          }
        ],
        "flows": [
          "\"zoe\"?",
          "trống"
        ]
      },
      {
        "title": "Một dãy bit và vài hàm hash",
        "text": [
          "Đặt một <b>Bloom filter</b> trước database: một dãy bit, ban đầu toàn 0, cộng 3 hàm hash. Mỗi hàm hash biến một cái tên thành một vị trí bit.",
          "Ở đây nó rất nhỏ, 10 bit, để bạn quan sát được."
        ],
        "metrics": [
          {
            "label": "Bit đã bật",
            "value": "0 trên 10"
          }
        ],
        "flows": [
          "tên"
        ]
      },
      {
        "title": "Thêm \"ana\" bật ba bit",
        "text": [
          "Khi \"ana\" đăng ký, ba hàm hash cho vị trí 1, 4 và 7. Filter lật các bit đó thành 1. Nó không bao giờ lưu chính cái tên, chỉ lưu bit."
        ],
        "metrics": [
          {
            "label": "Bit đã bật",
            "value": "3 trên 10"
          }
        ],
        "flows": [
          "ana",
          null,
          null
        ],
        "callout": "ana → 1, 4, 7"
      },
      {
        "title": "\"bob\" dùng chung một bit",
        "text": [
          "\"bob\" hash ra 2, 4 và 8. Bit 4 đã là 1 từ \"ana\", nên các tên <b>chồng lên nhau</b> trong mảng. Sự chồng lấn đó giữ filter nhỏ, và cũng khiến nó không chắc chắn."
        ],
        "metrics": [
          {
            "label": "Bit đã bật",
            "value": "5 trên 10"
          }
        ],
        "flows": [
          "bob",
          null,
          null
        ],
        "callout": "bob → 2, 4, 8"
      },
      {
        "title": "\"zoe\": một số 0 nghĩa là chắc chắn trống",
        "text": [
          "Kiểm tra \"zoe\" cho 1, 5 và 8. Bit 5 vẫn là 0, nên chưa ai tên \"zoe\" từng được thêm vào. Câu trả lời là <b>chắc chắn không có</b>, không cần đọc database lần nào."
        ],
        "takeaway": "Chỉ một bit 0 là đủ chứng minh tên chưa từng được thêm.",
        "metrics": [
          {
            "label": "Đọc DB",
            "value": "0"
          },
          {
            "label": "Trả lời",
            "value": "trống"
          }
        ],
        "flows": [
          "zoe",
          null,
          null
        ],
        "callout": "zoe → 1, 5, 8 · bit 5 là 0"
      },
      {
        "title": "\"eve\": toàn 1 nghĩa là có thể",
        "text": [
          "\"eve\" hash ra 1, 2 và 7: đều đã bật, nhưng bởi \"ana\" và \"bob\", không phải \"eve\". Filter chỉ nói được \"có thể\", nên cái này đi tới database, nơi trả lời là trống. Đó là <b>false positive</b>: một lần đọc phí, không bao giờ là câu trả lời sai."
        ],
        "metrics": [
          {
            "label": "Đọc DB",
            "value": "1"
          },
          {
            "label": "Trả lời",
            "value": "trống"
          }
        ],
        "flows": [
          "eve",
          null,
          null,
          "kiểm tra"
        ],
        "callout": "eve → 1, 2, 7 · toàn 1 → có thể"
      },
      {
        "title": "Ở quy mô thật",
        "text": [
          "Với 1 tỉ tên, khoảng 9.6 tỉ bit (~1.2 GB RAM) và 7 hàm hash cho <b>tỉ lệ false positive</b> 1%. Vậy 99 trên 100 tên trống được trả lời từ bộ nhớ, và database chỉ thấy các trường hợp \"có thể\"."
        ],
        "takeaway": "Bloom filter: \"không\" là chắc chắn, \"có\" là có thể, đáng kiểm tra.",
        "subs": {
          "bf": "1B tên · 7 hash"
        },
        "metrics": [
          {
            "label": "Bộ nhớ",
            "value": "~1.2 GB"
          },
          {
            "label": "False positive",
            "value": "1%"
          },
          {
            "label": "Đọc DB tiết kiệm",
            "value": "99%"
          }
        ],
        "flows": [
          "tên",
          "1%"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bloom filter nói một URL KHÔNG nằm trong danh sách trang malware đã biết. Bạn chắc chắn đến mức nào?",
        "options": [
          "Khoảng 99%, tỉ lệ false positive",
          "Chắc chắn: một bit 0 nghĩa là nó chưa từng được thêm",
          "Không chắc chút nào cho tới khi kiểm tra database",
          "Tùy số hàm hash khớp"
        ],
        "why": "Bloom filter không có false negative. Thêm một URL sẽ bật mọi bit của nó, nên một số 0 trong đó chứng minh nó chưa từng được thêm."
      },
      {
        "q": "Tỉ lệ false positive của filter đã bò từ 1% lên 20%. Nhiều khả năng chuyện gì đã xảy ra?",
        "options": [
          "Một hàm hash bị hỏng",
          "Số mục được thêm vượt xa kích thước thiết kế, nên phần lớn bit giờ là 1",
          "Có mục bị xóa khỏi filter",
          "Database chậm đi"
        ],
        "why": "Khi mảng đầy dần số 1, ngày càng nhiều lần tra thấy mọi bit của chúng đã được mục khác bật. Hãy định cỡ filter theo số lượng dự kiến, hoặc dựng lại lớn hơn."
      }
    ]
  }
});
