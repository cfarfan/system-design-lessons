// Bahasa Indonesia: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "Membagi beban",
    "summary": "Load balancer membagi request ke tiga server; round-robin bekerja sampai satu server tertimpa laporan lambat, dan least connections memperbaikinya.",
    "nodes": {
      "users": {
        "label": "User",
        "sub": "900 request/s"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "satu alamat"
      },
      "s1": {
        "label": "Server 1",
        "sub": "idle"
      },
      "s2": {
        "label": "Server 2",
        "sub": "idle"
      },
      "s3": {
        "label": "Server 3",
        "sub": "idle"
      }
    },
    "edges": {
      "u-l": "request"
    },
    "steps": [
      {
        "title": "Tiga server di balik satu alamat",
        "text": [
          "Satu server tak lagi sanggup, jadi kamu menjalankan tiga salinan identik. User tetap memanggil satu alamat: <b>load balancer</b>.",
          "Ia menerima setiap request dan memilihkan server untuknya."
        ],
        "metrics": [
          {
            "label": "Traffic",
            "value": "900 / s"
          },
          {
            "label": "Server",
            "value": "3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Round-robin: bergiliran",
        "text": [
          "Aturan paling sederhana adalah <b>round-robin</b>: request 1 ke server 1, request 2 ke server 2, request 3 ke server 3, lalu ulang lagi.",
          "Kalau setiap request kira-kira sama beratnya, setiap server mendapat sepertiga yang adil."
        ],
        "subs": {
          "lb": "round-robin",
          "s1": "300/s · CPU 40%",
          "s2": "300/s · CPU 40%",
          "s3": "300/s · CPU 40%"
        },
        "metrics": [
          {
            "label": "Per server",
            "value": "300 / s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3"
        ]
      },
      {
        "title": "Tidak semua request sama beratnya",
        "text": [
          "Sebagian request membuat laporan penjualan dan makan 5 detik; sebagian besar cuma 20 ms. Beberapa laporan menumpuk di server 2.",
          "Round-robin menghitung giliran, bukan <b>beban kerja</b>, jadi ia terus memberi server 2 sepertiga request baru selagi server itu tenggelam."
        ],
        "subs": {
          "s1": "3 aktif · CPU 35%",
          "s2": "12 aktif · CPU 98%",
          "s3": "4 aktif · CPU 40%"
        },
        "metrics": [
          {
            "label": "p99 (1% paling lambat)",
            "value": "4 s"
          }
        ],
        "flows": [
          "laporan",
          "giliran",
          null,
          null
        ]
      },
      {
        "title": "Least connections: pilih yang paling santai",
        "text": [
          "Dengan <b>least connections</b>, load balancer mencatat berapa request yang masih dikerjakan tiap server dan mengirim request berikutnya ke yang angkanya terkecil.",
          "Server 2 tidak dapat request baru sampai ia mengejar ketinggalan."
        ],
        "takeaway": "Round-robin menghitung giliran; least connections menghitung kerja yang sedang berjalan.",
        "subs": {
          "lb": "least connections"
        },
        "metrics": [
          {
            "label": "p99 (1% paling lambat)",
            "value": "400 ms"
          }
        ],
        "flows": [
          "next",
          "next",
          null
        ],
        "callout": "aktif kini: s1 3 · s2 12 · s3 4"
      },
      {
        "title": "Server 2 pulih dan kembali bergabung",
        "text": [
          "Laporan selesai, angka server 2 turun, dan ia mulai menerima request lagi. Aturan ini <b>beradaptasi</b> sendiri.",
          "Pakai round-robin saat request sama beratnya; pakai least connections saat beratnya sangat bervariasi."
        ],
        "takeaway": "Pilih algoritma berdasarkan seberapa beda berat tiap request.",
        "subs": {
          "s1": "4 aktif · CPU 45%",
          "s2": "3 aktif · CPU 40%",
          "s3": "4 aktif · CPU 45%"
        },
        "metrics": [
          {
            "label": "p99 (1% paling lambat)",
            "value": "350 ms"
          },
          {
            "label": "Beban server",
            "value": "merata"
          }
        ],
        "flows": [
          "next",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah service transcoding video menerima job yang makan 2 detik sampai 10 menit. Aturan load balancing mana yang paling cocok?",
        "options": [
          "Round-robin",
          "Least connections",
          "Acak",
          "Selalu server pertama"
        ],
        "why": "Saat berat job sangat berbeda, mengirim kerja ke server dengan job aktif paling sedikit mencegah job panjang menumpuk di satu mesin."
      },
      {
        "q": "Kenapa round-robin bekerja baik untuk API read-only sederhana di mana setiap call makan ~10 ms?",
        "options": [
          "Karena request yang sama beratnya tersebar merata saat server hanya bergiliran",
          "Karena round-robin tahu CPU setiap server",
          "Karena ia mengirim setiap user ke server yang sama"
        ],
        "why": "Round-robin mengabaikan beban; itu tidak masalah saat setiap request kira-kira sama beratnya, karena giliran yang sama berarti kerja yang sama."
      }
    ]
  },
  "health-checks": {
    "title": "Health check membuang server mati",
    "summary": "Load balancer melakukan ping ke setiap server tiap 5 detik; server yang gagal 3 check berturut-turut berhenti mendapat traffic sampai sehat lagi.",
    "nodes": {
      "users": {
        "label": "User",
        "sub": "traffic stabil"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "cek tiap 5 s"
      },
      "s1": {
        "label": "Server 1",
        "sub": "sehat"
      },
      "s2": {
        "label": "Server 2",
        "sub": "sehat"
      },
      "s3": {
        "label": "Server 3",
        "sub": "sehat"
      },
      "rule": {
        "label": "Aturan",
        "sub": "3 gagal → keluar · 2 lolos → masuk"
      }
    },
    "edges": {
      "u-l": "request",
      "h-2": "/health"
    },
    "steps": [
      {
        "title": "Bagaimana kalau server mati?",
        "text": [
          "Load balancer membagi request ke tiga server. Tapi server bisa crash, kehabisan memori, atau hang.",
          "Load balancer yang tak pernah mengecek itu <b>buta</b>: ia terus mengirim sepertiga user ke mesin yang mati."
        ],
        "metrics": [
          {
            "label": "Sehat",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Ping setiap 5 detik",
        "text": [
          "Setiap 5 detik load balancer memanggil <code>/health</code> di setiap server. \"200 OK\" yang cepat berarti hidup dan siap.",
          "<b>Health check</b> rutin ini adalah heartbeat: diam berarti ada masalah."
        ],
        "metrics": [
          {
            "label": "Cek setiap",
            "value": "5 s"
          }
        ],
        "flows": [
          "ping",
          "200 OK",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Server 2 berhenti menjawab",
        "text": [
          "Server 2 kehabisan memori. Check-nya timeout: satu gagal, dua, tiga. Satu jawaban lambat belum cukup untuk bertindak; tiga berturut-turut melewati <b>threshold</b>.",
          "Sementara itu, jatah request user-nya gagal."
        ],
        "subs": {
          "s2": "tak menjawab · 3 gagal"
        },
        "metrics": [
          {
            "label": "Waktu deteksi",
            "value": "15 s"
          },
          {
            "label": "Request gagal",
            "value": "1 dari 3"
          }
        ],
        "flows": [
          "ping",
          "req"
        ],
        "callout": "timeout, timeout, timeout lagi"
      },
      {
        "title": "Keluar dari rotasi",
        "text": [
          "Load balancer menandai server 2 tidak sehat dan mengeluarkannya <b>dari rotasi</b>. Semua request baru pergi ke server 1 dan 3.",
          "Ia terus melakukan ping ke server 2 di latar belakang, menunggu server itu kembali."
        ],
        "takeaway": "User berhenti melihat error begitu server mati keluar dari rotasi.",
        "subs": {
          "s2": "keluar rotasi"
        },
        "metrics": [
          {
            "label": "Sehat",
            "value": "2 / 3"
          },
          {
            "label": "Request gagal",
            "value": "0"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          "ping"
        ]
      },
      {
        "title": "Kembali saat sehat",
        "text": [
          "Server 2 restart dan lolos dua check berturut-turut. Load balancer memasukkannya kembali dan traffic <b>pulih</b> ke tiga server, tanpa ada yang membangunkan engineer jam 3 pagi."
        ],
        "takeaway": "Cek sering, bertindak setelah beberapa kali gagal, dan biarkan server sehat bergabung lagi sendiri.",
        "subs": {
          "s2": "sehat lagi"
        },
        "metrics": [
          {
            "label": "Sehat",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "200 OK",
          "req",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Check berjalan tiap 10 s dan server dikeluarkan setelah 3 kali gagal. Kira-kira berapa lama user bisa kena server mati?",
        "options": [
          "Sekitar 1 detik",
          "Sekitar 30 detik",
          "Sekitar 10 menit",
          "Tidak pernah: pengeluaran instan"
        ],
        "why": "Waktu deteksi ≈ interval check × jumlah gagal yang dibutuhkan: 10 s × 3 = 30 s."
      },
      {
        "q": "Kenapa tidak langsung mengeluarkan server setelah satu check gagal?",
        "options": [
          "Akan memakai terlalu banyak bandwidth",
          "Satu balasan lambat bisa cuma gangguan sesaat; mengeluarkan karena satu gagal membuat server keluar-masuk terus",
          "Load balancer hanya bisa menghitung sampai tiga"
        ],
        "why": "Threshold beberapa kali gagal menyaring gangguan singkat, jadi server sehat tidak terlempar karena satu respons lambat."
      }
    ]
  },
  "api-gateway": {
    "title": "Satu pintu depan: API gateway",
    "summary": "Sebuah app mobile memanggil tiga service; API gateway mengecek login, membatasi penyalahgunaan, dan merutekan setiap call di satu tempat, jadi service tetap sederhana.",
    "nodes": {
      "app": {
        "label": "App mobile",
        "sub": "satu dari 2M ponsel"
      },
      "gw": {
        "label": "API gateway",
        "sub": "api.shop.com",
        "tag": "gateway"
      },
      "users": {
        "label": "Service users",
        "sub": "auth · limit · logika"
      },
      "orders": {
        "label": "Service orders",
        "sub": "auth · limit · logika"
      },
      "pay": {
        "label": "Service payments",
        "sub": "auth · limit · logika"
      }
    },
    "edges": {
      "a-g": "HTTPS",
      "g-u": "/users",
      "g-o": "/orders",
      "g-p": "/payments"
    },
    "steps": [
      {
        "title": "Tiga service, tiga pintu depan",
        "text": [
          "Sebuah app belanja berbicara dengan tiga service backend. Masing-masing terbuka ke internet, jadi masing-masing harus mengecek login, memblokir penyalahguna, dan mencatat call.",
          "Itu kode <b>cross-cutting</b> yang sama ditulis tiga kali, dengan tiga cara yang sedikit berbeda."
        ],
        "metrics": [
          {
            "label": "Salinan kode auth",
            "value": "3"
          },
          {
            "label": "Alamat publik",
            "value": "3"
          }
        ],
        "flows": [
          "call",
          "call",
          "call"
        ]
      },
      {
        "title": "Pasang satu pintu di depan",
        "text": [
          "<b>API gateway</b> menjadi satu-satunya alamat publik. Setiap call dari app melewatinya lebih dulu.",
          "Service-service pindah ke belakangnya, ke jaringan privat, dan hanya menyimpan logika bisnisnya sendiri."
        ],
        "subs": {
          "users": "hanya logika",
          "orders": "hanya logika",
          "pay": "hanya logika"
        },
        "metrics": [
          {
            "label": "Salinan kode auth",
            "value": "1"
          },
          {
            "label": "Alamat publik",
            "value": "1"
          }
        ],
        "flows": [
          "GET /orders",
          "GET /orders"
        ]
      },
      {
        "title": "Cek login sekali saja",
        "text": [
          "Sebuah call datang dengan token kedaluwarsa. Gateway mengeceknya dan langsung menjawab \"401\": inilah <b>autentikasi</b> di edge.",
          "Service orders tak pernah melihat call yang buruk itu dan tak perlu kode login sendiri."
        ],
        "flows": [
          "token lama",
          "401"
        ],
        "callout": "401: token kedaluwarsa"
      },
      {
        "title": "Batasi seberapa cepat satu client memanggil",
        "text": [
          "Versi app yang buggy melakukan retry dalam loop, 500 call per menit. Gateway mengizinkan 100 per menit per user dan menolak sisanya. Itulah <b>rate limit</b>.",
          "Service tetap tenang apa pun yang dilakukan satu client."
        ],
        "metrics": [
          {
            "label": "Batas",
            "value": "100 / mnt"
          },
          {
            "label": "Call diblokir",
            "value": "400 / mnt"
          }
        ],
        "flows": [
          "call #101",
          "429",
          "call #7"
        ],
        "callout": "429: lebih dari 100 call/mnt"
      },
      {
        "title": "Rutekan setiap path ke service-nya",
        "text": [
          "Call yang valid diteruskan berdasarkan path: <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Tabel <b>routing</b> ini ada di satu tempat, jadi kamu bisa memecah atau memindah service tanpa mengubah app."
        ],
        "takeaway": "Satu pintu depan mengurus auth, limit, dan routing sekali; service hanya menyimpan logikanya sendiri.",
        "flows": [
          "call",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Timmu menambah service keempat, \"reviews\". Dengan API gateway terpasang, apa yang harus berubah di app mobile?",
        "options": [
          "Butuh alamat service baru dan alur login sendiri",
          "Tidak ada yang baru: app memanggil /reviews di alamat gateway yang sama",
          "Harus ditulis ulang untuk berbicara dengan empat server"
        ],
        "why": "Client hanya mengenal gateway; menambah route di sana membuka service baru tanpa alamat baru atau kode auth di app."
      },
      {
        "q": "Tugas mana yang TIDAK pantas ada di API gateway?",
        "options": [
          "Mengecek access token",
          "Rate limiting per user",
          "Merutekan /orders ke service orders",
          "Menghitung pajak sebuah order"
        ],
        "why": "Gateway menangani urusan cross-cutting; aturan bisnis seperti pajak tetap di service yang memilikinya."
      }
    ]
  }
});
