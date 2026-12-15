// Bahasa Indonesia: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "Desain TinyURL",
    "summary": "Bangun pemendek link untuk 100M link baru per bulan: ID base62, key-value store, cache, dan redirect yang tepat.",
    "nodes": {
      "user": {
        "label": "Browser",
        "sub": "tempel URL panjang"
      },
      "api": {
        "label": "Service URL",
        "sub": "stateless, 6 mesin"
      },
      "est": {
        "label": "Hitungan kasar",
        "sub": "≈ 40 write/s · ≈ 4,000 read/s"
      },
      "ids": {
        "label": "Service ID",
        "sub": "blok 1,000 ID"
      },
      "kv": {
        "label": "Key-value store",
        "sub": "kode → URL panjang"
      },
      "cache": {
        "label": "Cache",
        "sub": "kode populer"
      }
    },
    "edges": {
      "u-a": "URL panjang",
      "a-u": "URL pendek",
      "i-a": "rentang ID",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Requirement dan angka dulu",
        "text": [
          "User menempel URL panjang dan mendapat yang pendek; siapa pun yang mengkliknya di-redirect. Perkirakan 100M link baru per bulan dan 100 klik per link yang dibuat.",
          "Itu sekitar 40 write dan 4,000 read per detik. Sistem yang <b>read-heavy</b>: optimalkan redirect-nya."
        ],
        "metrics": [
          {
            "label": "Link baru",
            "value": "100M / bulan"
          },
          {
            "label": "Read : write",
            "value": "100 : 1"
          }
        ],
        "flows": [
          "URL panjang"
        ]
      },
      {
        "title": "Kode pendek dari sebuah counter",
        "text": [
          "Ambil angka unik dan tulis dalam <b>base62</b> (0–9, a–z, A–Z). Tujuh karakter memberi 62⁷ ≈ 3.5 triliun kode, cukup untuk 2,900 tahun dengan laju ini.",
          "Service ID memberi setiap server satu blok 1,000 angka, jadi server tak pernah bentrok dan jarang bertanya."
        ],
        "takeaway": "Counter + base62: pendek, unik, tanpa cek tabrakan.",
        "subs": {
          "ids": "berikutnya: 125,000,002,000"
        },
        "metrics": [
          {
            "label": "Ruang kode",
            "value": "3.5 triliun"
          }
        ],
        "flows": [
          "1,000 ID"
        ],
        "callout": "125,000,001,234 → \"2crtgwa\""
      },
      {
        "title": "Simpan kode → URL di key-value store",
        "text": [
          "Setiap link adalah satu lookup per key, tanpa join. <b>Key-value store</b> seperti DynamoDB atau Cassandra cocok dan mudah di-shard per kode.",
          "Dengan ~500 byte per baris, link setahun sekitar 600 GB."
        ],
        "metrics": [
          {
            "label": "Storage / tahun",
            "value": "≈ 600 GB"
          }
        ],
        "flows": [
          "2crtgwa",
          "tiny.ly/2crtgwa"
        ]
      },
      {
        "title": "Redirect: 301 atau 302",
        "text": [
          "Sebuah klik mengirim <code>GET /2crtgwa</code>. Service mencari URL-nya dan menjawab dengan redirect.",
          "<b>301</b> (permanen) di-cache oleh browser, menghemat beban tapi menyembunyikan klik berulang. <b>302</b> (sementara) membawa setiap klik kembali, yang kamu mau untuk analitik klik."
        ],
        "subs": {
          "user": "mengklik link"
        },
        "labels": {
          "u-a": "klik",
          "a-u": "redirect",
          "a-k": "get"
        },
        "metrics": [
          {
            "label": "Read",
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
        "title": "Cache link yang populer",
        "text": [
          "Segelintir link mendapat sebagian besar klik: post viral bisa dapat jutaan dalam sejam. <b>Cache</b> seperti Redis di depan store menjawabnya dari memori.",
          "Cek cache dulu; saat miss, baca store dan isi cache."
        ],
        "subs": {
          "cache": "20% kode, 90% hit"
        },
        "metrics": [
          {
            "label": "Hit rate cache",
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
        "title": "Desain lengkapnya",
        "text": [
          "ID counter dalam base62, key-value store, cache untuk kode populer, dan 302 untuk analitik. Setiap bagian bisa scale out sendiri.",
          "Di wawancara, ucapkan angkanya keras-keras: angka itulah yang membenarkan setiap pilihan."
        ],
        "takeaway": "Estimasi dulu; sistem read-heavy hidup atau mati karena cache-nya.",
        "flows": [
          "klik",
          "hit",
          "302"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Tim marketing ingin menghitung setiap klik pada setiap link pendek. Status redirect mana yang harus dikembalikan service?",
        "options": [
          "301, supaya browser meng-cache-nya",
          "302, supaya setiap klik sampai ke service",
          "200 dengan isi halaman",
          "404 sampai link diverifikasi"
        ],
        "why": "301 diingat oleh browser, jadi klik berulang tak pernah sampai ke kamu. 302 tidak di-cache seperti itu, jadi kamu melihat setiap klik."
      },
      {
        "q": "Kenapa memberi setiap server URL satu blok ID, bukan membuatnya bertanya ke service ID untuk setiap link baru?",
        "options": [
          "Blok membuat kode lebih pendek",
          "Menghilangkan satu call jaringan per link dan menjaga ID tetap unik",
          "Membuat dua server bisa memakai ulang ID yang sama dengan aman",
          "Blok diwajibkan oleh base62"
        ],
        "why": "Satu request membeli 1,000 angka unik. Server bekerja secara lokal dan tak pernah bentrok, meski beberapa angka terbuang saat crash."
      }
    ]
  },
  "design-chat": {
    "title": "Desain app chat",
    "summary": "Ana mengirim pesan ke Ben saat Ben offline: gateway, message store, presence, push notification, dan tanda terima.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "ponsel, online"
      },
      "gwa": {
        "label": "Gateway A",
        "sub": "socket Ana"
      },
      "chat": {
        "label": "Service chat",
        "sub": "mengurutkan, simpan"
      },
      "store": {
        "label": "Message store",
        "sub": "per percakapan"
      },
      "pres": {
        "label": "Presence",
        "sub": "user → gateway"
      },
      "ben": {
        "label": "Ben",
        "sub": "ponsel, offline"
      },
      "push": {
        "label": "Push service",
        "sub": "APNs / FCM"
      },
      "gwb": {
        "label": "Gateway B",
        "sub": "socket Ben"
      }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "kirim",
      "c-s": "append",
      "c-p": "Ben di mana?",
      "c-n": "notifikasi",
      "n-b": "banner",
      "c-g": "antar",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Setiap ponsel menjaga socket tetap terbuka",
        "text": [
          "App Ana membuka WebSocket ke sebuah <b>gateway</b>, server yang tugasnya hanya memegang koneksi. Dengan 50M user online dan ~50k socket per mesin, itu sekitar 1,000 gateway.",
          "Ana mengetik \"Makan malam jam 8?\" dan menekan kirim."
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
          "Makan jam 8?",
          "pesan"
        ]
      },
      {
        "title": "Simpan sebelum yang lain",
        "text": [
          "Service chat memberi pesan sebuah <b>nomor urut</b> dalam percakapan dan menambahkannya ke message store, dipartisi per id percakapan.",
          "Baru setelah itu Ana melihat satu centang: terkirim. Pesannya tak bisa hilang lagi."
        ],
        "subs": {
          "store": "Ana–Ben: seq 812"
        },
        "metrics": [
          {
            "label": "Pesan / hari",
            "value": "20B"
          }
        ],
        "flows": [
          "seq 812",
          "✓ terkirim",
          "✓"
        ]
      },
      {
        "title": "Ben ada di mana sekarang?",
        "text": [
          "Service <b>presence</b> menyimpan peta dari setiap user ke gateway yang memegang socket-nya, diperbarui oleh heartbeat setiap 30 s.",
          "Untuk Ben, isinya: tak ada socket, terakhir dilihat 9:41."
        ],
        "subs": {
          "pres": "Ben: pergi sejak 9:41"
        },
        "flows": [
          "Ben?",
          "offline"
        ]
      },
      {
        "title": "Offline: beri notifikasi, jangan buang",
        "text": [
          "Pesan menunggu di store sebagai belum terantar. Service chat meminta <b>push service</b> Apple atau Google untuk menampilkan banner di ponsel Ben.",
          "Push hanya colekan; store-lah source of truth-nya."
        ],
        "takeaway": "Simpan dulu, push kemudian.",
        "flows": [
          "notifikasi",
          "Ana: Makan…"
        ]
      },
      {
        "title": "Ben online dan sinkron",
        "text": [
          "Ben membuka app. Ponselnya terhubung ke gateway B dan melaporkan nomor urut terakhir yang ia punya: 811.",
          "Service chat mengirim semua setelah 811 dari store, dan Ana mendapat centang kedua: <b>terantar</b>."
        ],
        "subs": {
          "ben": "ponsel, online",
          "pres": "Ben: gateway B"
        },
        "flows": [
          "sejak 811",
          "seq 812",
          "seq 812",
          "✓✓"
        ]
      },
      {
        "title": "Tanda baca mengalir balik",
        "text": [
          "Saat Ben membuka percakapan, app-nya mengirim <b>read receipt</b>: \"dibaca sampai 812\". Ia menempuh jalur yang sama secara terbalik dan centang Ana menjadi biru.",
          "Receipt juga pesan kecil, disimpan dan diantar dengan cara yang sama."
        ],
        "subs": {
          "ana": "lihat ✓✓ dibaca"
        },
        "flows": [
          "dibaca 812",
          "dibaca",
          "dibaca",
          "dibaca"
        ]
      },
      {
        "title": "Desain lengkapnya",
        "text": [
          "Gateway memegang socket, service chat mengurutkan dan menyimpan, presence tahu siapa di mana, push membangunkan ponsel offline, dan nomor urut membuat perangkat apa pun bisa menyusul.",
          "Setiap bagian scale sendiri: gateway per koneksi, store per percakapan."
        ],
        "takeaway": "Store yang durable + nomor urut = tak ada yang hilang, tak ada yang salah urutan.",
        "flows": [
          "pesan",
          "pesan",
          "pesan",
          "pesan"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ponsel Ben offline seharian. Bagaimana ia mendapatkan setiap pesan yang terlewat secara berurutan?",
        "options": [
          "Push service memutar ulang semua notifikasi",
          "Ia mengirim nomor urut terakhirnya dan mengambil semua setelahnya dari store",
          "Gateway B menyimpan pesan di memori",
          "Ponsel Ana mengirim ulang saat Ben online"
        ],
        "why": "Nomor urut per percakapan mengubah proses menyusul menjadi \"beri aku semua setelah N\" dari store yang durable."
      },
      {
        "q": "Kapan Ana sebaiknya melihat satu centang \"terkirim\"?",
        "options": [
          "Saat ponselnya menyerahkan pesan ke gateway",
          "Setelah pesan ditulis ke message store",
          "Saat ponsel Ben menerimanya",
          "Saat push notification ditampilkan"
        ],
        "why": "Terkirim berarti durable: begitu ada di store, pesan selamat dari crash dan akan diantar. Terantar dan dibaca datang kemudian."
      }
    ]
  },
  "design-news-feed": {
    "title": "Desain news feed",
    "summary": "Sara memposting foto dan 300 follower-nya melihatnya dalam hitungan detik: service post, queue, fan-out worker, cache feed, dan ranking.",
    "nodes": {
      "sara": {
        "label": "Sara",
        "sub": "300 follower"
      },
      "post": {
        "label": "Service post",
        "sub": "simpan baris post"
      },
      "blob": {
        "label": "Object storage",
        "sub": "foto + CDN"
      },
      "queue": {
        "label": "Queue",
        "sub": "event post baru"
      },
      "work": {
        "label": "Fan-out worker",
        "sub": "cari follower"
      },
      "cache": {
        "label": "Cache feed",
        "sub": "id post per user"
      },
      "feed": {
        "label": "Service feed",
        "sub": "baca, ranking"
      },
      "leo": {
        "label": "Leo",
        "sub": "seorang follower"
      }
    },
    "edges": {
      "s-p": "foto",
      "p-b": "upload",
      "p-q": "post baru",
      "q-w": "event",
      "w-c": "push id",
      "c-f": "id",
      "f-l": "feed"
    },
    "steps": [
      {
        "title": "Sara memposting foto",
        "text": [
          "Sara membagikan foto 3 MB dengan caption. 300 follower-nya, termasuk Leo, harus melihatnya di feed dalam beberapa detik.",
          "<b>Service post</b> menyimpan post-nya: penulis, caption, waktu. Mulai dari sana dan kembangkan desainnya satu bagian demi satu."
        ],
        "metrics": [
          {
            "label": "Follower",
            "value": "300"
          },
          {
            "label": "Target",
            "value": "< 5 s"
          }
        ],
        "flows": [
          "post"
        ]
      },
      {
        "title": "Foto masuk ke object storage",
        "text": [
          "Gambar 3 MB tidak pantas di database. Ia masuk ke <b>object storage</b> seperti S3, dilayani lewat CDN; baris post hanya menyimpan URL-nya.",
          "Database tetap kecil dan cepat, dan gambar dimuat dari server dekat setiap pembaca."
        ],
        "subs": {
          "post": "caption + URL foto"
        },
        "metrics": [
          {
            "label": "Baris post",
            "value": "≈ 1 KB"
          }
        ],
        "flows": [
          "3 MB"
        ]
      },
      {
        "title": "Jawab Sara sekarang, fan-out nanti",
        "text": [
          "Memperbarui 300 feed sebelum membalas akan membuat Sara menunggu. Sebagai gantinya service post menaruh event \"post baru\" di <b>queue</b> dan langsung kembali.",
          "Sara melihat \"Terposting\" dalam 80 ms; bagian lambatnya terjadi di latar belakang."
        ],
        "takeaway": "Lakukan seminimal mungkin di dalam request; antrekan sisanya.",
        "metrics": [
          {
            "label": "Sara menunggu",
            "value": "80 ms"
          }
        ],
        "flows": [
          "post 9001",
          "Terposting"
        ]
      },
      {
        "title": "Worker mencari follower",
        "text": [
          "<b>Fan-out worker</b> menarik event dari queue. Untuk post 9001 mereka memuat daftar follower Sara dari social graph: 300 id user.",
          "Tambah worker saat queue membesar; setiap event berdiri sendiri."
        ],
        "subs": {
          "work": "300 id follower"
        },
        "flows": [
          "post 9001"
        ]
      },
      {
        "title": "Dorong ke setiap feed",
        "text": [
          "Worker menaruh id post 9001 di depan list setiap follower di <b>cache feed</b>, satu list Redis per user yang dibatasi 800 id terbaru.",
          "Tiga ratus write kecil butuh total sekitar 2 detik."
        ],
        "subs": {
          "cache": "Leo: [9001, 8996, …]"
        },
        "metrics": [
          {
            "label": "Write",
            "value": "300"
          },
          {
            "label": "Di semua feed",
            "value": "≈ 2 s"
          }
        ],
        "flows": [
          "9001"
        ]
      },
      {
        "title": "Leo membuka app: baca dan ranking",
        "text": [
          "<b>Service feed</b> membaca list id Leo, memuat post dan URL fotonya, lalu me-ranking-nya: terbaru, teman dekat, kemungkinan berinteraksi.",
          "Foto Sara mendarat di dekat puncak feed Leo."
        ],
        "subs": {
          "leo": "melihat fotonya"
        },
        "metrics": [
          {
            "label": "Muat feed",
            "value": "≈ 60 ms"
          }
        ],
        "flows": [
          "GET /feed",
          "50 id",
          "terurut"
        ]
      },
      {
        "title": "Desain lengkapnya",
        "text": [
          "Jalur write: service post, object storage, queue, fan-out worker, cache feed. Jalur read: cache feed, service feed, ranking.",
          "Setiap jalur scale sendiri, dan selebriti beralih ke gabung-saat-read seperti di pelajaran fan-out."
        ],
        "takeaway": "Pecah feed menjadi jalur write dan jalur read; queue menghubungkan keduanya.",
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
        "q": "Fan-out worker tertinggal 10 menit saat ada acara besar. Apa hal pertama yang dilakukan?",
        "options": [
          "Buat service post memperbarui feed sendiri",
          "Tambah lebih banyak fan-out worker yang membaca queue",
          "Buang cache feed dan query database saat read",
          "Larang user memposting foto"
        ],
        "why": "Queue menyerap lonjakan dan event berdiri sendiri, jadi lebih banyak consumer menguras lebih cepat tanpa menyentuh jalur post."
      },
      {
        "q": "Kenapa baris post menyimpan URL foto, bukan gambarnya?",
        "options": [
          "Database tak bisa menyimpan data biner",
          "Blob besar membengkakkan database; object storage plus CDN melayaninya lebih murah dan lebih dekat",
          "URL dienkripsi",
          "Gambar akan merusak ranking"
        ],
        "why": "Jaga database tetap kecil dan panas. Byte dalam jumlah besar tempatnya di object storage, di-cache di edge oleh CDN."
      }
    ]
  },
  "design-typeahead": {
    "title": "Desain typeahead",
    "summary": "Mengetik \"sys\" harus memberi 5 saran dalam kurang dari 50 ms: trie dengan list top-5 yang dihitung lebih dulu, cache, dan rebuild per jam dari log query.",
    "nodes": {
      "user": {
        "label": "Kotak pencarian",
        "sub": "diketik \"sys\""
      },
      "api": {
        "label": "Service saran",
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
        "sub": "prefix populer"
      },
      "logs": {
        "label": "Log query",
        "sub": "setiap pencarian"
      },
      "build": {
        "label": "Pembangun trie",
        "sub": "batch, tiap jam"
      }
    },
    "edges": {
      "u-a": "ketikan",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get \"sys\"",
      "a-l": "dicari",
      "l-b": "hitungan",
      "b-t": "trie baru"
    },
    "groups": {
      "trie": "trie di memori"
    },
    "steps": [
      {
        "title": "Lima saran per ketikan",
        "text": [
          "Setiap ketikan mengirim prefix saat ini. Mengetik \"sys\" harus menampilkan 5 saran dalam kurang dari 50 ms, atau terasa lambat.",
          "Saat puncak itu sekitar <b>100k request per detik</b>, hampir semuanya read. Write (query populer baru) boleh tertinggal sejam."
        ],
        "metrics": [
          {
            "label": "Anggaran",
            "value": "< 50 ms"
          },
          {
            "label": "Puncak",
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
        "title": "Trie: satu node per prefix",
        "text": [
          "<b>Trie</b> menyimpan string berdasarkan karakternya: dari root ikuti \"s\", lalu \"y\", lalu \"s\". Setiap node mewakili satu prefix.",
          "Menyusuri tiga karakter butuh tiga langkah, berapa juta pun query yang tersimpan."
        ],
        "flows": [
          "s",
          "y",
          "s"
        ]
      },
      {
        "title": "Simpan jawabannya di node",
        "text": [
          "Mencari seluruh subtree di bawah \"sys\" akan lambat. Sebagai gantinya setiap node menyimpan <b>top 5</b> pelengkapan paling populer, dihitung lebih dulu.",
          "Menjawab kini cukup: jalan ke node, kembalikan list-nya."
        ],
        "takeaway": "Hitung jawabannya lebih dulu; jangan mencari saat request.",
        "metrics": [
          {
            "label": "Lookup",
            "value": "≈ 1 ms"
          }
        ],
        "flows": [
          "top 5"
        ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Cache prefix yang populer",
        "text": [
          "Prefix pendek seperti \"s\" atau \"sys\" diketik jutaan orang. <b>Cache</b> di depan menjawabnya tanpa menyentuh trie, dan browser bisa menyimpan hasilnya selama sejam.",
          "Trie-nya sendiri direplikasi di banyak server."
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
        "title": "Catat apa yang dicari orang",
        "text": [
          "Setiap pencarian yang selesai ditambahkan ke <b>log query</b>. Popularitas berasal dari hitungan ini, bukan dari ketikan.",
          "Logging bersifat fire-and-forget jadi tak pernah memperlambat respons."
        ],
        "subs": {
          "logs": "2B pencarian / hari"
        },
        "flows": [
          "system design"
        ]
      },
      {
        "title": "Bangun ulang per batch, tukar secara atomik",
        "text": [
          "Setiap jam sebuah <b>batch job</b> mengagregasi log, membangun ulang trie dengan list top-5 yang segar, dan server beralih ke salinan baru dalam satu langkah.",
          "Memperbarui hitungan secara live di setiap pencarian akan mengubah struktur read-only menjadi hotspot write."
        ],
        "metrics": [
          {
            "label": "Kesegaran",
            "value": "≤ 1 jam"
          }
        ],
        "flows": [
          "hitungan",
          "trie v2"
        ]
      },
      {
        "title": "Desain lengkapnya",
        "text": [
          "Jalur read: cache, lalu trie di memori yang node-nya menyimpan list top-5 yang sudah dihitung. Jalur write: log, agregasi per jam, rebuild dan tukar.",
          "Read yang cepat dibeli dengan saran yang sedikit basi, pertukaran yang bagus di sini."
        ],
        "takeaway": "Typeahead = jawaban yang dihitung lebih dulu, dilayani dari memori, disegarkan per batch.",
        "flows": [
          "sys",
          "hit",
          "top 5"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah istilah berita terkini mulai trending. Dengan rebuild per jam, kapan ia muncul di saran?",
        "options": [
          "Di ketikan berikutnya",
          "Setelah rebuild berikutnya, hingga sejam kemudian",
          "Tidak pernah, trie tak bisa berubah",
          "Hanya setelah cache dibersihkan manual"
        ],
        "why": "Update batch menukar kesegaran dengan read yang cepat dan sederhana. Tim yang butuh hitungan menit menambah lapisan real-time kecil untuk istilah trending."
      },
      {
        "q": "Kenapa menyimpan top 5 pelengkapan di setiap node trie?",
        "options": [
          "Untuk menghemat memori",
          "Agar request tak pernah perlu men-scan subtree di bawah prefix",
          "Karena trie hanya bisa punya 5 anak",
          "Agar rebuild lebih cepat"
        ],
        "why": "Men-scan semua pelengkapan dari prefix pendek bisa menyentuh jutaan node. List yang dihitung lebih dulu membuat setiap request cukup jalan singkat plus satu read."
      }
    ]
  }
});
