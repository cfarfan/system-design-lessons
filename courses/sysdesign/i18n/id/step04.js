// Bahasa Indonesia: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "range-vs-hash": {
    "title": "Range vs hash sharding",
    "summary": "Memecah user berdasarkan rentang id menjaga yang berdekatan tetap bersama tapi mengirim setiap pendaftar baru ke shard terakhir; hashing id menyebarnya merata.",
    "nodes": {
      "app": {
        "label": "App",
        "sub": "100M user"
      },
      "router": {
        "label": "Shard router",
        "sub": "pecah per rentang id"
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
        "sub": "id 75M+ (terbaru)"
      }
    },
    "edges": {
      "a-r": "per user id"
    },
    "steps": [
      {
        "title": "Terlalu besar untuk satu mesin",
        "text": [
          "Sebuah app sosial punya 100 juta user, lebih dari yang bisa disimpan dan dilayani satu database. Jadi kamu memecah tabel menjadi empat bagian, masing-masing di mesinnya sendiri.",
          "Setiap bagian adalah <b>shard</b>. Router kecil menentukan shard mana yang memegang user mana."
        ],
        "metrics": [
          {
            "label": "User",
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
        "title": "Range sharding: yang berdekatan tetap bersama",
        "text": [
          "Ide pertama: beri setiap shard satu potong id, 0–25M, 25M–50M, dan seterusnya. Itulah <b>range sharding</b>.",
          "Query untuk \"user 1,000 sampai 2,000\" hanya menyentuh satu shard, bagus untuk scan dan laporan."
        ],
        "metrics": [
          {
            "label": "Shard ditanya",
            "value": "1"
          }
        ],
        "flows": [
          "id 1k–2k",
          "id 1k–2k"
        ]
      },
      {
        "title": "Jebakannya: setiap user baru mendarat di shard terakhir",
        "text": [
          "Id bertambah seiring waktu daftar, jadi setiap user baru mendapat id di atas 75M. Semua pendaftaran, dan akun baru yang sibuk di baliknya, menghantam shard 4.",
          "Satu shard terbakar sementara tiga lainnya menganggur: <b>hot spot</b>."
        ],
        "subs": {
          "s1": "id 0–25M · sepi",
          "s2": "id 25M–50M · sepi",
          "s3": "id 50M–75M · sepi",
          "s4": "semua user baru"
        },
        "metrics": [
          {
            "label": "Write di shard 4",
            "value": "100%"
          }
        ],
        "flows": [
          "daftar",
          "id baru"
        ]
      },
      {
        "title": "Hash sharding: acak dulu, lalu pecah",
        "text": [
          "Sebagai gantinya, router menjalankan id lewat fungsi hash dan mengambil hasilnya mod 4. Id 100M dan 100M+1 mendarat di shard yang tak berhubungan.",
          "<b>Hash sharding</b> ini menyebar pendaftar baru secara merata, jadi tak ada shard yang kepanasan."
        ],
        "takeaway": "Hashing memutus hubungan antara urutan key dan shard, jadi beban tersebar merata.",
        "subs": {
          "router": "hash(id) mod 4",
          "s1": "≈ 25% user",
          "s2": "≈ 25% user",
          "s3": "≈ 25% user",
          "s4": "≈ 25% user"
        },
        "metrics": [
          {
            "label": "Write per shard",
            "value": "≈ 25%"
          }
        ],
        "flows": [
          "daftar",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Harganya: query rentang bertanya ke semua",
        "text": [
          "Sekarang \"user 1,000 sampai 2,000\" tersebar di keempat shard. Router harus bertanya ke masing-masing dan menggabungkan jawabannya: query <b>scatter-gather</b>.",
          "Pilih range kalau kamu sering scan rentang; pilih hash kalau beban merata paling penting."
        ],
        "takeaway": "Range menjaga yang berdekatan tetap bersama; hash menjaga beban merata. Jarang bisa dapat keduanya.",
        "metrics": [
          {
            "label": "Shard ditanya",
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
        "q": "Sebuah app men-shard bacaan sensor berdasarkan rentang timestamp. Apa yang paling mungkin salah?",
        "options": [
          "Bacaan lama akan hilang",
          "Semua write saat ini pergi ke shard yang memegang \"sekarang\", menjadikannya hot spot",
          "Query untuk satu hari akan butuh semua shard",
          "Hashing akan terlalu lambat"
        ],
        "why": "Waktu hanya bergerak maju, jadi dengan range sharding setiap bacaan baru mendarat di rentang terbaru di satu shard."
      },
      {
        "q": "Kamu men-hash-shard order berdasarkan order_id. Query mana yang jadi mahal?",
        "options": [
          "Ambil order #8812",
          "Semua order dengan id antara 5,000 dan 6,000",
          "Insert order baru"
        ],
        "why": "Hashing menyebar id yang berdekatan ke berbagai shard, jadi query rentang harus bertanya ke setiap shard lalu menggabungkan."
      }
    ]
  },
  "consistent-hashing": {
    "title": "Consistent hashing",
    "summary": "Menambah cluster cache dari 4 ke 5 node memindahkan sekitar 80% key dengan hash mod N, tapi hanya sekitar 20% saat key dan node duduk di sebuah ring.",
    "nodes": {
      "keys": {
        "label": "Key",
        "sub": "100M item di cache"
      },
      "how": {
        "label": "Aturan ring",
        "sub": "hash key ke satu titik, jalan searah jarum jam ke node berikutnya"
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
        "sub": "baru"
      },
      "E2": {
        "label": "Node E",
        "sub": "baru"
      },
      "cmp": {
        "label": "Menambah node ke-5",
        "sub": "mod N: ~80% pindah · ring: ~20%"
      }
    },
    "edges": {
      "k-r": "key 7"
    },
    "steps": [
      {
        "title": "Cara yang jelas: hash mod N",
        "text": [
          "Sebuah cluster cache punya 4 node. Untuk menemukan node sebuah key, hash key-nya dan ambil sisa baginya: <b>hash mod N</b>.",
          "Key 7 → 7 mod 4 = 3 → node D. Sederhana, cepat, dan merata."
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
        "title": "Tambah satu node dan hampir semuanya pindah",
        "text": [
          "Traffic bertambah, jadi kamu menambah node E. Sekarang mod 5, dan key 7 → 7 mod 5 = 2 → node yang berbeda. Hal yang sama terjadi pada sebagian besar key.",
          "Sekitar 80% key <b>teracak ulang</b> sekaligus: cache tiba-tiba hampir kosong dan database yang kena getahnya."
        ],
        "subs": {
          "router": "hash(key) mod 5"
        },
        "metrics": [
          {
            "label": "Key pindah",
            "value": "~80%"
          },
          {
            "label": "Hit rate cache",
            "value": "anjlok"
          }
        ],
        "flows": [
          "pindah",
          null,
          null,
          null,
          null
        ],
        "callout": "key 7: mod 4 → D, mod 5 → C"
      },
      {
        "title": "Taruh key dan node di sebuah ring",
        "text": [
          "Mulai lagi dengan 4 node. Hash setiap node ke satu titik di lingkaran, dan hash setiap key ke lingkaran yang sama.",
          "Sebuah key milik node pertama searah jarum jam dari titiknya. Lingkaran itu adalah <b>hash ring</b>; setiap node memiliki busur tepat sebelum dirinya."
        ],
        "subs": {
          "A": "pemilik busur D→A",
          "B": "pemilik busur A→B",
          "C": "pemilik busur B→C",
          "D": "pemilik busur C→D"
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
        "title": "Tambah node E: hanya satu busur berpindah tangan",
        "text": [
          "Node E mendarat di antara A dan B. Key di busur dari A ke E kini berhenti di E, bukan lanjut berjalan ke B.",
          "Semua key lain tetap di tempatnya. Hanya sekitar 1/N key yang pindah, semuanya dari satu <b>tetangga</b>."
        ],
        "takeaway": "Di sebuah ring, menambah node hanya memindahkan key dari satu busur.",
        "subs": {
          "E2": "ambil busur A→E",
          "B": "pemilik busur E→B"
        },
        "metrics": [
          {
            "label": "Key pindah",
            "value": "~20%"
          },
          {
            "label": "Node tersentuh",
            "value": "2 dari 5"
          }
        ],
        "flows": [
          "key 12",
          "lainnya"
        ]
      },
      {
        "title": "Meratakan ring dengan virtual node",
        "text": [
          "Dengan sedikit node, busur bisa tidak rata. Sistem nyata menaruh setiap mesin di 100+ titik di ring, disebut <b>virtual node</b>, jadi setiap mesin mendapat bagian yang adil dan tersebar merata.",
          "Cache seperti client Memcached, dan database seperti Cassandra dan DynamoDB, memakai ring ini."
        ],
        "takeaway": "Consistent hashing membuat cluster bisa membesar atau mengecil sementara sebagian besar key tetap di tempat.",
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
            "value": "~80% pindah"
          },
          {
            "label": "Ring",
            "value": "~20% pindah"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah ring punya 10 node dan kamu menambah yang ke-11. Kira-kira berapa porsi key yang pindah?",
        "options": [
          "Sekitar 9%",
          "Sekitar 50%",
          "Sekitar 90%",
          "Tidak ada"
        ],
        "why": "Hanya key di busur node baru yang pindah, sekitar 1/11 dari semua key (≈ 9%)."
      },
      {
        "q": "Kenapa hash mod N pilihan buruk untuk cluster cache yang sering bertambah?",
        "options": [
          "Hashing terlalu lambat untuk cache",
          "Mengubah N memetakan ulang sebagian besar key, jadi cache miss hampir semuanya sekaligus",
          "Tidak bisa menangani lebih dari 4 node"
        ],
        "why": "Dengan mod N, sebuah key tetap di node-nya hanya kebetulan setelah N berubah; miss massal lalu membanjiri database."
      }
    ]
  },
  "hot-keys": {
    "title": "Hot key",
    "summary": "Postingan seorang selebriti menarik 50,000 read per detik ke satu shard yang hanya sanggup 10,000; cache untuk key itu atau memecahnya jadi sub-key menyebarkan panasnya.",
    "nodes": {
      "fans": {
        "label": "Fans",
        "sub": "50k read/s"
      },
      "app": {
        "label": "App server",
        "sub": "hash(key) → shard"
      },
      "cache": {
        "label": "Cache",
        "sub": "post:777 di memori"
      },
      "more": {
        "label": "+ shard 4–10",
        "sub": "cerita sama"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "2k read/s"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "memegang post:777"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "2k read/s"
      }
    },
    "edges": {
      "f-a": "GET"
    },
    "steps": [
      {
        "title": "Satu post, satu shard, 50,000 pembaca",
        "text": [
          "Seorang bintang pop memposting foto. App setiap fan meminta <code>post:777</code>, 50,000 kali per detik.",
          "Hashing mengirim satu key itu ke satu shard, yang mentok di 10,000 read per detik. Satu key yang sepopuler ini disebut <b>hot key</b>."
        ],
        "metrics": [
          {
            "label": "Read di shard 2",
            "value": "50k / s"
          },
          {
            "label": "Batas shard",
            "value": "10k / s"
          }
        ],
        "flows": [
          "post:777",
          "50k/s"
        ]
      },
      {
        "title": "Tambah shard tidak membantu",
        "text": [
          "Shard 1 dan 3 nyaris menganggur di 2,000 read per detik. Rata-rata bebannya baik; hanya saja menumpuk di satu key.",
          "<b>Skew</b> inilah alasan menambah shard tak membantu: key yang sama tetap di-hash ke satu tempat."
        ],
        "subs": {
          "s2": "post:777 · 50k read/s"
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
        "title": "Solusi 1: cache hot key-nya",
        "text": [
          "Simpan <code>post:777</code> di cache memori di samping app server. Hampir setiap read dijawab di sana dan tak pernah sampai ke shard.",
          "Untuk hot key yang berat read, <b>caching</b> adalah solusi pertama dan termurah."
        ],
        "takeaway": "Serap read yang panas di cache sebelum sampai ke database.",
        "subs": {
          "s2": "post:777 · 500 read/s"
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
        "title": "Solusi 2: pecah key jadi sub-key",
        "text": [
          "Atau simpan sepuluh salinan: <code>post:777#0</code> sampai <code>post:777#9</code>. Hashing menyebarnya ke sepuluh shard, dan setiap read memilih salinan acak.",
          "Dengan <b>key splitting</b> ini, setiap shard melayani sekitar 5,000 read per detik. Write kini harus memperbarui kesepuluh salinan."
        ],
        "subs": {
          "s1": "post:777#3 · 5k/s",
          "s2": "post:777#0 · 5k/s",
          "s3": "post:777#7 · 5k/s"
        },
        "metrics": [
          {
            "label": "Per shard",
            "value": "5k / s"
          },
          {
            "label": "Salinan",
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
        "title": "Memecah juga mengatasi write yang panas",
        "text": [
          "Like di post itu datang 30,000 per detik; cache tak bisa menyerap write. Pecah counter-nya jadi sepuluh sub-counter, tambahkan setiap like ke salah satu secara acak, dan jumlahkan saat membaca.",
          "Pakai cache untuk read yang panas dan <b>sub-key</b> untuk write yang panas."
        ],
        "takeaway": "Satu key terkenal mengalahkan fungsi hash apa pun; cache atau pecah key itu.",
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
            "label": "Write per shard",
            "value": "3k / s"
          }
        ],
        "flows": [
          "+1 like",
          "+1",
          "+1",
          "+1"
        ],
        "callout": "likes = jumlah 10 sub-counter"
      }
    ],
    "quiz": [
      {
        "q": "Sebuah flash sale mengirim 80,000 read/s ke satu key produk di database yang di-shard. Apa yang sebaiknya kamu coba pertama?",
        "options": [
          "Tambah lebih banyak shard",
          "Cache produk itu di memori di depan database",
          "Ganti dari hash ke range sharding",
          "Perbesar disk shard-nya"
        ],
        "why": "Lebih banyak shard tak membantu satu key; cache menyerap read berulang dari nilai yang sama dengan murah."
      },
      {
        "q": "Counter view pada satu video viral menerima 40,000 increment per detik. Kenapa cache tidak mengatasinya?",
        "options": [
          "Cache tidak bisa menyimpan angka",
          "Bebannya adalah write; setiap increment tetap harus dicatat, jadi pecah counter-nya jadi sub-key",
          "Videonya terlalu besar untuk di-cache"
        ],
        "why": "Cache membantu read. Write yang panas perlu disebar, misalnya ke sub-counter yang dijumlahkan saat read."
      }
    ]
  }
});
