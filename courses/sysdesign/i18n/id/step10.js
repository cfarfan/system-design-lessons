// Bahasa Indonesia: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "polling-vs-push": {
    "title": "Polling, long polling, WebSocket",
    "summary": "Sebuah app chat harus menampilkan pesan Ben di ponsel Ana; bandingkan bertanya setiap 2 s, menunggu di jalur, dan menjaga socket tetap terbuka.",
    "nodes": {
      "ana": {
        "label": "Ponsel Ana",
        "sub": "chat terbuka"
      },
      "srv": {
        "label": "Chat server",
        "sub": "memegang pesan baru"
      },
      "ben": {
        "label": "Ben",
        "sub": "menulis \"otw\""
      },
      "pick": {
        "label": "Yang mana?",
        "sub": "update jarang: poll · feed: SSE · chat: WebSocket"
      }
    },
    "edges": {
      "b-s": "kirim",
      "ask": "ada kabar?",
      "ans": "tidak ada",
      "ws": "WebSocket"
    },
    "steps": [
      {
        "title": "Server tahu, ponsel tidak",
        "text": [
          "Ben mengirim \"otw\" ke Ana. Pesannya sampai di chat server. Ponsel Ana belum tahu apa-apa.",
          "HTTP biasa hanya membiarkan client bertanya. Jadi bagaimana kabar bergerak dari server ke client? Itulah masalah <b>push</b>."
        ],
        "metrics": [
          {
            "label": "User online",
            "value": "1M"
          }
        ],
        "flows": [
          "pesan"
        ]
      },
      {
        "title": "Polling: tanya setiap 2 detik",
        "text": [
          "Dengan <b>polling</b>, ponsel bertanya \"ada yang baru?\" setiap 2 s. Hampir setiap jawaban adalah \"tidak ada\".",
          "Itu 30 request per menit per user, masing-masing dengan header HTTP lengkap, dan pesan tetap menunggu hingga 2 s untuk terlihat."
        ],
        "takeaway": "Polling itu sederhana dan boros.",
        "metrics": [
          {
            "label": "Request / mnt",
            "value": "30"
          },
          {
            "label": "Kosong",
            "value": "29 dari 30"
          },
          {
            "label": "Jeda",
            "value": "≤ 2 s"
          }
        ],
        "flows": [
          "GET",
          "kosong"
        ]
      },
      {
        "title": "Long polling: tanya, lalu tunggu",
        "text": [
          "Dengan <b>long polling</b>, server menahan request tetap terbuka sampai pesan datang atau 30 s berlalu. Pesan Ben langsung dikirim, lalu ponsel bertanya lagi.",
          "Jawaban kosong jauh lebih sedikit, tapi setiap pesan tetap butuh request baru."
        ],
        "labels": {
          "ask": "ditahan ≤ 30 s",
          "ans": "pesan"
        },
        "metrics": [
          {
            "label": "Request / mnt",
            "value": "≈ 2"
          },
          {
            "label": "Jeda",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET (ditahan)",
          "pesan",
          "pesan"
        ]
      },
      {
        "title": "WebSocket: satu jalur, tetap terbuka",
        "text": [
          "<b>WebSocket</b> meng-upgrade satu koneksi HTTP menjadi kanal dua arah yang tetap terbuka. Sisi mana pun bisa mengirim frame kecil kapan saja.",
          "Pesan Ben di-push ke Ana begitu tiba, tanpa request sama sekali."
        ],
        "takeaway": "Push berarti koneksinya sudah ada.",
        "metrics": [
          {
            "label": "Request / mnt",
            "value": "0"
          },
          {
            "label": "Koneksi",
            "value": "1"
          },
          {
            "label": "Jeda",
            "value": "< 100 ms"
          }
        ],
        "flows": [
          "pesan",
          "otw"
        ]
      },
      {
        "title": "Biayanya pindah ke koneksi yang terbuka",
        "text": [
          "Tak ada yang gratis: 1M user online berarti 1M socket terbuka. Masing-masing memakan memori di server, dan server itu harus bertahan saat deploy dan badai reconnect.",
          "Tim menjalankan <b>connection gateway</b> khusus, sekitar 50k socket per mesin."
        ],
        "subs": {
          "srv": "1M socket, 20 mesin"
        },
        "metrics": [
          {
            "label": "Socket terbuka",
            "value": "1M"
          },
          {
            "label": "Mesin gateway",
            "value": "20"
          }
        ],
        "flows": [
          "ping"
        ]
      },
      {
        "title": "Pilih berdasarkan seberapa sering ada kabar",
        "text": [
          "Update setiap beberapa menit: polling sudah cukup. Hanya server ke client, seperti skor live: <b>Server-Sent Events</b> (SSE) lewat HTTP biasa. Dua arah dan ramai, seperti chat atau game: WebSocket.",
          "Long polling tetap jadi cadangan saat tak ada yang lain bisa tembus."
        ],
        "takeaway": "Cocokkan kanal dengan traffic-nya, bukan dengan tren.",
        "flows": [
          "mengetik…",
          "dibaca"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dashboard saham menampilkan harga yang berubah tiap detik; user tak pernah mengirim apa pun balik. Kanal mana yang paling cocok?",
        "options": [
          "Polling setiap 30 s",
          "Server-Sent Events",
          "WebSocket per tab plus polling sebagai cadangan",
          "Notifikasi email"
        ],
        "why": "Update mengalir satu arah, dari server ke client. SSE men-stream-nya lewat HTTP biasa, lebih sederhana dari socket dua arah."
      },
      {
        "q": "100,000 user melakukan polling setiap 2 s. Kira-kira berapa request per detik yang menghantam server?",
        "options": [
          "2,000",
          "50,000",
          "200,000",
          "100,000"
        ],
        "why": "Setiap user mengirim 0.5 request per detik, jadi 100,000 × 0.5 = 50,000 per detik, kebanyakan kosong."
      }
    ]
  },
  "fan-out": {
    "title": "Fan-out saat write vs saat read",
    "summary": "Bangun feed setiap follower saat post ditulis, atau saat feed dibaca; user dengan 200 follower dan selebriti dengan 30M butuh jawaban berbeda.",
    "nodes": {
      "mia": {
        "label": "Sara",
        "sub": "200 follower"
      },
      "star": {
        "label": "Bintang pop",
        "sub": "30M follower"
      },
      "post": {
        "label": "Service post",
        "sub": "simpan, lalu fan-out"
      },
      "feeds": {
        "label": "Cache feed",
        "sub": "satu list per user"
      },
      "posts": {
        "label": "Tabel posts",
        "sub": "setiap post, sekali"
      },
      "leo": {
        "label": "Leo",
        "sub": "follow 300"
      }
    },
    "edges": {
      "m-p": "post",
      "p-f": "push id",
      "p-d": "simpan",
      "f-l": "feed",
      "s-p": "post",
      "d-l": "gabung saat read"
    },
    "steps": [
      {
        "title": "Feed harus terbuka cepat",
        "text": [
          "Leo mem-follow 300 akun. Saat ia membuka app, feed-nya harus muncul dalam kurang dari 200 ms, post terbaru di atas.",
          "Sara, salah satu yang ia follow, baru saja memposting foto. Setiap post disimpan sekali di tabel posts."
        ],
        "metrics": [
          {
            "label": "Target feed",
            "value": "< 200 ms"
          },
          {
            "label": "Leo follow",
            "value": "300"
          }
        ],
        "flows": [
          "foto",
          "foto"
        ]
      },
      {
        "title": "Fan-out on write",
        "text": [
          "Dengan <b>fan-out on write</b>, service post mendorong id post baru ke list feed setiap 200 follower Sara, saat itu juga.",
          "Itu kerja ekstra saat write, dilakukan sekali, di latar belakang."
        ],
        "subs": {
          "feeds": "id Sara di 200 list"
        },
        "metrics": [
          {
            "label": "Write per post",
            "value": "200"
          }
        ],
        "flows": [
          "foto",
          "id"
        ]
      },
      {
        "title": "Membaca cukup satu lookup",
        "text": [
          "Saat Leo membuka app, feed-nya sudah jadi. Server membaca satu list dari cache dan mengembalikannya.",
          "Read terjadi jauh lebih sering daripada post, jadi memindahkan kerja ke waktu write itu sepadan."
        ],
        "takeaway": "Hitung lebih dulu apa yang sering dibaca.",
        "metrics": [
          {
            "label": "Muat feed",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "top 50"
        ]
      },
      {
        "title": "Lalu seorang selebriti memposting",
        "text": [
          "Seorang bintang pop dengan 30M follower memposting. Fan-out on write kini berarti 30M update list untuk satu post.",
          "Itu butuh beberapa menit, membanjiri cache, dan fans yang mem-follow-nya melihatnya terlambat. Inilah <b>masalah selebriti</b>."
        ],
        "subs": {
          "feeds": "30M list diperbarui"
        },
        "metrics": [
          {
            "label": "Write per post",
            "value": "30M"
          },
          {
            "label": "Fan terakhir lihat",
            "value": "≈ 4 mnt"
          }
        ],
        "flows": [
          "post",
          "id"
        ]
      },
      {
        "title": "Fan-out on read untuk segelintir akun",
        "text": [
          "Untuk akun di atas threshold, misalnya 100k follower, lewati fan-out. Post-nya disimpan sekali.",
          "Saat Leo membuka feed, server mengambil post terbaru dari beberapa selebriti yang ia follow dan menggabungkannya. Inilah <b>fan-out on read</b>."
        ],
        "subs": {
          "feeds": "hanya user biasa"
        },
        "metrics": [
          {
            "label": "Write per post",
            "value": "1"
          },
          {
            "label": "Read ekstra",
            "value": "+15 ms"
          }
        ],
        "flows": [
          "post",
          "post",
          "3 bintang"
        ]
      },
      {
        "title": "Feed hybrid",
        "text": [
          "Feed Leo kini adalah list yang sudah dihitung plus sedikit penggabungan post selebriti saat read. User biasa mendapat read yang murah; selebriti mendapat write yang murah.",
          "<b>Hybrid</b> inilah yang sebenarnya dijalankan jejaring sosial besar."
        ],
        "takeaway": "Push untuk kebanyakan, pull untuk segelintir yang terkenal.",
        "metrics": [
          {
            "label": "Muat feed",
            "value": "≈ 20 ms"
          }
        ],
        "flows": [
          "list",
          "bintang"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah app chat tim: setiap channel punya maksimal 50 anggota dan pesan dibaca berkali-kali. Pendekatan mana yang cocok?",
        "options": [
          "Fan-out on read untuk setiap channel",
          "Fan-out on write ke list setiap anggota",
          "Hybrid dengan threshold selebriti",
          "Tanpa feed: anggota melakukan polling ke database"
        ],
        "why": "Audiens yang kecil dan terbatas membuat fan-out saat write murah, dan setiap read menjadi satu lookup."
      },
      {
        "q": "Kenapa post selebriti memakai fan-out on read?",
        "options": [
          "Selebriti memposting lebih sering dari yang lain",
          "Satu post akan memicu jutaan write feed",
          "Follower mereka kebanyakan tidak aktif",
          "Post mereka lebih besar"
        ],
        "why": "Biaya saat write tumbuh dengan jumlah follower. Di atas threshold, lebih murah menggabungkan post mereka saat follower membaca."
      }
    ]
  }
});
