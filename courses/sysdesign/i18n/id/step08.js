// Bahasa Indonesia: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "leader-election": {
    "title": "Leader election",
    "summary": "Tiga node database sepakat pada satu leader; saat ia crash, leader baru terpilih dalam sekitar 300 ms dan term naik dari 4 ke 5.",
    "nodes": {
      "cl": {
        "label": "App server",
        "sub": "kirim write"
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
      "cl-a": "write",
      "a-b": "heartbeat",
      "a-c": "heartbeat",
      "b-c": "minta suara",
      "cl-b": "write",
      "b-a": "heartbeat"
    },
    "steps": [
      {
        "title": "Tepat satu node menerima write",
        "text": [
          "Sebuah database berjalan di tiga node. Agar dua node tak menerima write yang saling bertentangan, mereka sepakat pada satu <b>leader</b>. Hanya Node A yang menerima write; B dan C menyalin apa yang ia lakukan.",
          "Setiap periode kepemimpinan punya nomor, yaitu term. Saat ini term 4."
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
          "write"
        ]
      },
      {
        "title": "\"Aku masih di sini,\" setiap 50 ms",
        "text": [
          "Leader mengirim <b>heartbeat</b> ke setiap follower setiap 50 ms. Setiap follower menjalankan timer, diatur ke nilai acak antara 150 dan 300 ms, yang restart di setiap heartbeat. Selama denyut datang, tak ada yang memulai election."
        ],
        "metrics": [
          {
            "label": "Heartbeat",
            "value": "tiap 50 ms"
          },
          {
            "label": "Timeout",
            "value": "150–300 ms"
          }
        ],
        "flows": [
          "denyut",
          "denyut"
        ]
      },
      {
        "title": "Leader crash",
        "text": [
          "Node A kehilangan daya. Heartbeat berhenti. Write mulai gagal. Timer acak B kebetulan lebih pendek, 180 ms, jadi B yang sadar duluan.",
          "Timer acak itu disengaja: membuat kecil kemungkinan dua follower memulai election di saat yang sama."
        ],
        "subs": {
          "a": "crash"
        },
        "metrics": [
          {
            "label": "Leader",
            "value": "tidak ada"
          }
        ],
        "callout": "Tak ada heartbeat selama 180 ms. Leader hilang?"
      },
      {
        "title": "B meminta suara di term 5",
        "text": [
          "B menaikkan term ke 5, memilih dirinya sendiri, dan meminta suara C. C belum memilih di term 5, jadi ia bilang ya. Dua dari tiga adalah <b>mayoritas</b>, jadi B menang.",
          "Sebuah node hanya bisa memilih sekali per term, jadi dua leader tak pernah bisa menang di term yang sama."
        ],
        "subs": {
          "b": "kandidat · term 5",
          "c": "pilih B · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Suara",
            "value": "2 / 3"
          }
        ],
        "flows": [
          "suara? term 5",
          "ya"
        ]
      },
      {
        "title": "Leader baru dalam sekitar 300 ms",
        "text": [
          "B kini leader term 5. Ia mulai mengirim heartbeat ke C, dan app server mengirim write mereka ke B. Dari crash sampai leader baru butuh sekitar 300 ms."
        ],
        "takeaway": "Heartbeat yang hilang memicu election; mayoritas memilih leader baru.",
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
          "denyut",
          "write"
        ]
      },
      {
        "title": "Leader lama kembali",
        "text": [
          "A reboot, masih yakin ia memimpin term 4. Pesan pertama dari B membawa term 5. <b>Term</b> yang lebih tinggi selalu menang, jadi A mundur dan menjadi follower. Tak ada <b>split brain</b> (dua node sama-sama bertindak sebagai leader dan menerima write)."
        ],
        "takeaway": "Term membuat leader basi sadar bahwa ia sudah basi.",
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
        "callout": "Term 5 > term 4-ku. Aku mundur."
      }
    ],
    "quiz": [
      {
        "q": "Kenapa cluster biasanya punya jumlah node ganjil, seperti 3 atau 5?",
        "options": [
          "Angka ganjil lebih baik untuk hashing",
          "Mayoritas butuh lebih dari separuh, dan node genap tambahan menambah biaya tanpa menoleransi lebih banyak kegagalan",
          "Leader harus berada di tengah",
          "Heartbeat hanya bekerja dengan jumlah ganjil"
        ],
        "why": "3 node bertahan dari 1 kegagalan (mayoritas 2); 4 node tetap hanya bertahan dari 1 (mayoritas 3). Node ke-4 tak menambah apa pun untuk availability."
      },
      {
        "q": "Network split membuat leader lama sendirian di satu sisi dan dua follower di sisi lain. Apa yang terjadi?",
        "options": [
          "Kedua sisi punya leader dan menerima write",
          "Dua follower memilih leader baru dengan term lebih tinggi; leader lama yang sendirian tak bisa mencapai mayoritas",
          "Tidak ada apa-apa sampai jaringan pulih",
          "Leader lama menang karena ia yang pertama"
        ],
        "why": "Hanya sisi dengan mayoritas yang bisa memilih leader atau commit write. Node yang terisolasi mungkin merasa memimpin, tapi tak bisa membuat 2 dari 3 setuju."
      }
    ]
  },
  "fencing-token": {
    "title": "Lock butuh fencing token",
    "summary": "Worker yang membeku karena pause garbage collection terus menulis setelah lock-nya kedaluwarsa; token bernomor membuat storage menolak write yang basi.",
    "nodes": {
      "w1": {
        "label": "Worker 1",
        "sub": "edit invoice 812"
      },
      "w2": {
        "label": "Worker 2",
        "sub": "menunggu lock"
      },
      "lock": {
        "label": "Lock service",
        "sub": "lock invoice 812"
      },
      "st": {
        "label": "File storage",
        "sub": "invoice 812"
      }
    },
    "edges": {
      "w1-l": "acquire",
      "w2-l": "acquire",
      "w1-s": "write",
      "w2-s": "write"
    },
    "steps": [
      {
        "title": "Satu penulis pada satu waktu",
        "text": [
          "Dua worker bisa membuat ulang invoice 812, tapi hanya satu yang boleh menulisnya pada satu waktu. Worker 1 meminta ke lock service dan mendapat lock sebagai <b>lease</b>: berlaku 10 s, jadi worker yang crash tak bisa memegangnya selamanya."
        ],
        "subs": {
          "lock": "dipegang W1 · 10 s"
        },
        "metrics": [
          {
            "label": "Lease",
            "value": "10 s"
          }
        ],
        "flows": [
          "acquire",
          "milikmu, 10 s"
        ]
      },
      {
        "title": "Worker 1 membeku",
        "text": [
          "Tepat setelah mendapat lock, Worker 1 kena <b>pause garbage collection</b> 15 detik: seluruh proses berhenti, tak sadar waktu berlalu. Di detik ke-10 lease-nya kedaluwarsa."
        ],
        "subs": {
          "w1": "GC pause · 15 s",
          "lock": "lease habis"
        },
        "metrics": [
          {
            "label": "Pause",
            "value": "15 s"
          },
          {
            "label": "Lease",
            "value": "habis"
          }
        ],
        "callout": "Membeku. Masih merasa memegang lock."
      },
      {
        "title": "Worker 2 mengambil lock dan menulis",
        "text": [
          "Lock-nya bebas, jadi Worker 2 mendapatkannya, sebagaimana mestinya. Ia menulis versi baru invoice ke storage. Sejauh ini, semuanya benar."
        ],
        "subs": {
          "lock": "dipegang W2",
          "st": "versi dari W2",
          "w2": "memegang lock"
        },
        "metrics": [
          {
            "label": "Pemegang lock",
            "value": "Worker 2"
          }
        ],
        "flows": [
          "acquire",
          "milikmu",
          "write"
        ]
      },
      {
        "title": "Worker 1 bangun dan menimpa",
        "text": [
          "Pause Worker 1 berakhir. Dari sudut pandangnya tak ada waktu yang berlalu, jadi ia menyelesaikan write-nya. Storage menerimanya dan menimpa versi Worker 2: sebuah <b>lost update</b>. Lock saja tak bisa menghentikan client yang tak tahu ia sudah kehilangan lock."
        ],
        "takeaway": "Lease bisa kedaluwarsa saat pemegangnya sedang pause, dan pemegangnya tak akan tahu.",
        "subs": {
          "w1": "bangun, merasa \"punya\" lock",
          "st": "ditimpa oleh W1"
        },
        "metrics": [
          {
            "label": "Data",
            "value": "rusak"
          }
        ],
        "flows": [
          "write basi"
        ]
      },
      {
        "title": "Beri setiap lock sebuah nomor",
        "text": [
          "Perbaikannya: setiap kali lock service memberi lock, ia membagikan <b>fencing token</b>, angka yang hanya bisa naik. Worker 1 dapat 33; Worker 2 dapat 34. Setiap write membawa token-nya, dan storage mengingat yang tertinggi yang pernah dilihat."
        ],
        "subs": {
          "w1": "token 33",
          "w2": "token 34",
          "lock": "token berikutnya: 35",
          "st": "tertinggi: 34"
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
          "write #34"
        ]
      },
      {
        "title": "Write basi terpental",
        "text": [
          "Worker 1 bangun dan menulis dengan token 33. Storage sudah melihat 34, jadi 33 adalah <b>token basi</b>: ditolak. Versi Worker 2 aman, dan Worker 1 tahu bahwa ia kehilangan lock."
        ],
        "takeaway": "Storage, bukan client, yang menegakkan lock: tolak token apa pun yang lebih rendah dari yang tertinggi.",
        "metrics": [
          {
            "label": "Cek token",
            "value": "33 < 34"
          },
          {
            "label": "Data",
            "value": "aman"
          }
        ],
        "flows": [
          "write #33",
          "ditolak"
        ],
        "callout": "33 < 34: ditolak"
      }
    ],
    "quiz": [
      {
        "q": "Storage terakhir melihat fencing token 51. Write mana yang ia terima?",
        "options": [
          "Write dengan token 50 yang datang terlambat",
          "Write dengan token 52",
          "Write apa pun selama lock ada",
          "Write tanpa token dari pemegang lock saat ini"
        ],
        "why": "Token hanya bertambah. Token lebih tinggi berasal dari pemberian lock yang lebih baru; yang lebih rendah berasal dari pemegang yang sudah kehilangan lock."
      },
      {
        "q": "Kenapa lease yang lebih panjang (misalnya 60 s) tidak menyelesaikan masalah client yang pause?",
        "options": [
          "Menyelesaikan, asal GC pause-nya singkat",
          "Pause, jaringan lambat, atau lompatan jam selalu bisa melampaui lease apa pun",
          "Lease yang lebih panjang tidak diizinkan",
          "Worker akan kehabisan memori"
        ],
        "why": "Tak ada batas atas berapa lama sebuah proses bisa macet. Hanya pengecekan di sisi storage yang pasti menangkap pemegang yang basi."
      }
    ]
  },
  "gossip": {
    "title": "Gossip menyebarkan kabar",
    "summary": "Tanpa registry pusat, setiap node memberi tahu dua peer acak per detik; kabar bahwa sebuah node mati sampai ke 1,000 node dalam sekitar 10 putaran.",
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
        "label": "1,000 node → ~10 putaran",
        "sub": "tiap putaran, yang tahu jadi 2×"
      }
    },
    "edges": {
      "n1-n8": "ping"
    },
    "steps": [
      {
        "title": "Siapa yang hidup? Tak ada yang memimpin",
        "text": [
          "Sebuah cluster storage tak punya registry anggota pusat. Setiap node menyimpan <b>daftar anggota</b> sendiri: peer mana yang hidup. Saat satu mati, setiap node harus tahu, tanpa server yang memberi tahu semua orang.",
          "Di sini ada 8 node; cluster nyata punya 1,000."
        ],
        "metrics": [
          {
            "label": "Node",
            "value": "8"
          },
          {
            "label": "Server pusat",
            "value": "tidak ada"
          }
        ]
      },
      {
        "title": "N1 sadar bahwa N8 hilang",
        "text": [
          "N8 crash. N1 melakukan ping, tak mendapat jawaban setelah beberapa kali coba, dan menandainya mati: inilah <b>failure detection</b>. Saat ini hanya N1 yang tahu. Mengirim kabar ke 999 node lain sendirian akan menjadikan N1 bottleneck di cluster besar."
        ],
        "metrics": [
          {
            "label": "Tahu N8 mati",
            "value": "1 / 7"
          }
        ],
        "flows": [
          "ping"
        ],
        "callout": "N8: tak membalas ×3 → mati"
      },
      {
        "title": "Putaran 1: beri tahu dua peer acak",
        "text": [
          "Sekali per detik, setiap node memilih 2 peer secara acak dan membagikan kabarnya. Inilah <b>gossip</b>, seperti gosip di sebuah pesta. N1 kebetulan memilih N3 dan N6."
        ],
        "metrics": [
          {
            "label": "Putaran",
            "value": "1"
          },
          {
            "label": "Tahu N8 mati",
            "value": "3 / 7"
          }
        ],
        "flows": [
          "N8 mati",
          "N8 mati"
        ]
      },
      {
        "title": "Putaran 2: gosip berlipat ganda",
        "text": [
          "Sekarang tiga node bergosip sekaligus. N1 memberi tahu N2, N3 memberi tahu N4, N6 memberi tahu N7. N3 juga memilih N2, yang sudah dengar: pesan yang sia-sia, dan itu tidak apa-apa. Jumlah yang tahu kira-kira <b>berlipat dua</b> setiap putaran."
        ],
        "metrics": [
          {
            "label": "Putaran",
            "value": "2"
          },
          {
            "label": "Tahu N8 mati",
            "value": "6 / 7"
          }
        ],
        "flows": [
          "N8 mati",
          null,
          null,
          null
        ]
      },
      {
        "title": "Putaran 3: semua tahu",
        "text": [
          "Di putaran 3, N4 memberi tahu N5, yang terakhir. Setiap node hidup kini menandai N8 mati dan berhenti mengirim traffic ke sana: cluster sudah <b>konvergen</b>. Tak ada node yang mengirim lebih dari 2 pesan per putaran, dan tak ada node yang istimewa."
        ],
        "takeaway": "Gossip: tanpa koordinator, sedikit traffic per node, dan kabarnya tetap sampai ke semua.",
        "metrics": [
          {
            "label": "Putaran",
            "value": "3"
          },
          {
            "label": "Tahu N8 mati",
            "value": "7 / 7"
          }
        ],
        "flows": [
          "N8 mati"
        ]
      },
      {
        "title": "Kenapa bisa scale: O(log N) putaran",
        "text": [
          "Berlipat dua setiap putaran berarti jumlah putaran yang dibutuhkan tumbuh seperti <b>log₂ N</b>. Untuk 1,000 node itu sekitar 10 putaran, jadi sekitar 10 detik dengan satu putaran per detik. Setiap node tetap hanya mengirim 2 pesan per detik, berapa pun ukuran cluster-nya. Cassandra dan Consul menyebarkan keanggotaan dengan cara ini."
        ],
        "takeaway": "Gossip menjangkau N node dalam O(log N) putaran dengan kerja konstan per node.",
        "metrics": [
          {
            "label": "Node",
            "value": "1,000"
          },
          {
            "label": "Putaran",
            "value": "~10"
          },
          {
            "label": "Pesan / node / s",
            "value": "2"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah cluster tumbuh dari 1,000 ke 1,000,000 node. Kira-kira berapa putaran gossip yang kini dibutuhkan kabar?",
        "options": [
          "Sekitar 10, sama saja",
          "Sekitar 20",
          "Sekitar 10,000",
          "Sekitar 1,000,000"
        ],
        "why": "Putaran tumbuh mengikuti log₂ N: log₂ 1,000 ≈ 10 dan log₂ 1,000,000 ≈ 20. Node seribu kali lebih banyak hanya butuh putaran dua kali lipat."
      },
      {
        "q": "Apa trade-off utama gossip dibandingkan server pusat yang menyiarkan perubahan?",
        "options": [
          "Gossip butuh leader",
          "Kabar butuh beberapa putaran dan sebagian pesan duplikat",
          "Gossip tak bisa bekerja dengan lebih dari 100 node",
          "Setiap node harus bicara dengan semua node lain setiap putaran"
        ],
        "why": "Gossip melepas pengiriman instan dan persis demi tak ada single point of failure dan beban rendah yang stabil per node."
      }
    ]
  }
});
