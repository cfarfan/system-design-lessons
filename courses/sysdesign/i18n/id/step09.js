// Bahasa Indonesia: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "write-ahead-log": {
    "title": "Write-ahead log (WAL)",
    "summary": "Transfer bank $100 terpotong di tengah oleh listrik padam, dan log yang ditulis lebih dulu menyatukannya kembali.",
    "nodes": {
      "app": {
        "label": "App bank",
        "sub": "$100 Ana → Ben"
      },
      "db": {
        "label": "Database",
        "sub": "menerapkan write"
      },
      "wal": {
        "label": "Write-ahead log",
        "sub": "file append-only"
      },
      "pages": {
        "label": "Halaman data",
        "sub": "Ana $500 · Ben $200"
      },
      "power": {
        "label": "Listrik padam",
        "sub": "di antara dua write"
      }
    },
    "edges": {
      "a-d": "transfer",
      "d-p": "write",
      "d-w": "append + fsync",
      "w-p": "replay"
    },
    "steps": [
      {
        "title": "Satu transfer, dua write",
        "text": [
          "Ana mengirim $100 ke Ben. Bagi database itu dua perubahan terpisah di disk: ambil $100 dari baris Ana, tambah $100 ke baris Ben.",
          "Keduanya harus terjadi, atau tidak sama sekali. Disk hanya menulis satu halaman pada satu waktu."
        ],
        "metrics": [
          {
            "label": "Total uang",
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
        "title": "Listrik padam di tengah jalan",
        "text": [
          "Write pertama mendarat: Ana kini punya $400. Lalu listrik padam sebelum baris Ben tersentuh.",
          "Setelah reboot, halaman menunjukkan Ana $400, Ben $200. <b>$100 lenyap</b>, dan tak ada apa pun di disk yang mencatat apa yang sedang terjadi."
        ],
        "takeaway": "Crash bisa terjadi di antara dua write mana pun.",
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Total uang",
            "value": "$600"
          }
        ],
        "flows": [
          "Ana −100"
        ]
      },
      {
        "title": "Tulis niatnya lebih dulu",
        "text": [
          "Sekarang database lebih dulu menambahkan satu record ke <b>write-ahead log</b>: \"tx 77: Ana −100, Ben +100\". Ia memaksa record itu ke disk dengan fsync.",
          "Menambah di akhir satu file itu cepat dan hanya satu write kecil."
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
        "title": "Commit, lalu sentuh halamannya",
        "text": [
          "Begitu record log aman, transfer itu <b>ter-commit</b>: app mendapat \"OK\". Halaman data diperbarui setelahnya, bahkan boleh belakangan.",
          "Kalau write log itu sendiri gagal, tak ada yang dijanjikan dan tak ada yang berubah."
        ],
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Ter-commit",
            "value": "tx 77"
          }
        ],
        "flows": [
          "OK",
          "Ana −100"
        ]
      },
      {
        "title": "Crash lagi, lalu replay",
        "text": [
          "Listrik padam di momen buruk yang sama. Saat restart, database membaca log dan <b>memutar ulang</b> setiap record ter-commit yang halamannya belum mutakhir.",
          "Ben mendapat $100-nya. Jumlah uangnya cocok lagi."
        ],
        "takeaway": "Log dulu, terapkan kemudian, replay setelah crash.",
        "subs": {
          "pages": "Ana $400 · Ben $300"
        },
        "metrics": [
          {
            "label": "Total uang",
            "value": "$700"
          },
          {
            "label": "Hilang",
            "value": "$0"
          }
        ],
        "flows": [
          "Ben +100"
        ]
      },
      {
        "title": "Semua memakai trik ini",
        "text": [
          "Postgres, MySQL, Kafka, dan file system semuanya menyimpan write-ahead log. <b>Checkpoint</b> berkala menulis halaman ke disk sehingga record log lama bisa dihapus.",
          "Log yang sama juga bisa dikirim ke replika: mereka memutarnya ulang agar tetap sinkron."
        ],
        "takeaway": "Durability berasal dari log, bukan dari file data.",
        "subs": {
          "wal": "dipangkas saat checkpoint"
        },
        "flows": [
          "tx 78",
          "flush"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Database mengonfirmasi \"tersimpan\" ke client. Apa yang harus sudah ada di disk agar janji itu selamat dari crash?",
        "options": [
          "Halaman data yang diperbarui",
          "Record log untuk perubahan itu",
          "Backup penuh tabelnya",
          "Tidak ada, perubahan hidup di memori sampai checkpoint"
        ],
        "why": "Record log adalah janjinya. Halaman bisa dibangun ulang darinya dengan replay setelah restart."
      },
      {
        "q": "Kenapa append ke log lebih cepat daripada memperbarui halaman data secara langsung?",
        "options": [
          "Log hanya disimpan di RAM",
          "Log dikompres",
          "Itu satu write berurutan di akhir file, bukan beberapa write yang tersebar",
          "Log melewati fsync"
        ],
        "why": "Append berurutan itu murah di disk mana pun; update halaman yang tersebar tidak. Itulah kenapa menulis log lebih dulu hanya makan sedikit biaya."
      }
    ]
  },
  "outbox-pattern": {
    "title": "Pola outbox",
    "summary": "Sebuah order tersimpan tapi service email tak pernah mendengarnya; tabel outbox dalam transaksi yang sama menutup celah itu.",
    "nodes": {
      "svc": {
        "label": "Service order",
        "sub": "checkout"
      },
      "orders": {
        "label": "tabel orders",
        "sub": "#1042 · $58"
      },
      "outbox": {
        "label": "tabel outbox",
        "sub": "event untuk dikirim"
      },
      "broker": {
        "label": "Message broker",
        "sub": "topic Kafka"
      },
      "relay": {
        "label": "Relay",
        "sub": "polling tiap 1 s"
      },
      "email": {
        "label": "Service email",
        "sub": "kirim struk"
      }
    },
    "edges": {
      "s-o": "INSERT order",
      "s-b": "publish",
      "b-e": "order dibuat",
      "s-x": "INSERT event",
      "x-r": "baris belum terkirim",
      "r-b": "publish"
    },
    "groups": {
      "tx": "satu transaksi DB"
    },
    "steps": [
      {
        "title": "Simpan order, lalu beri tahu semua",
        "text": [
          "Sebuah toko menyimpan order #1042 di database-nya, lalu mem-publish \"order dibuat\" ke message broker. Service email mendengarkan dan mengirim struk.",
          "Itu dua write ke dua sistem berbeda. Ini disebut <b>dual write</b>."
        ],
        "metrics": [
          {
            "label": "Order / hari",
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
        "title": "Crash di antaranya",
        "text": [
          "Database meng-commit #1042. Sesaat kemudian service restart saat deploy, sebelum call publish berjalan.",
          "Order-nya ada, tapi service email tak pernah mendengarnya. Tukar urutan write-nya dan kamu dapat bug sebaliknya: struk untuk order yang tak pernah tersimpan."
        ],
        "takeaway": "Tak ada transaksi yang mencakup database dan broker sekaligus.",
        "metrics": [
          {
            "label": "Event hilang / hari",
            "value": "≈ 12"
          }
        ],
        "flows": [
          "#1042"
        ],
        "callout": "Tak ada struk untuk #1042"
      },
      {
        "title": "Tulis event di samping order",
        "text": [
          "Alih-alih mem-publish, service menyisipkan event ke <b>tabel outbox</b> di database yang sama, dalam transaksi yang sama dengan order-nya.",
          "Kedua baris ter-commit bersama atau tidak sama sekali. Tak ada lagi celah untuk crash."
        ],
        "takeaway": "Satu database, satu transaksi, dua baris.",
        "subs": {
          "outbox": "1042 · belum terkirim"
        },
        "metrics": [
          {
            "label": "Transaksi",
            "value": "1"
          }
        ],
        "flows": [
          "#1042",
          "event"
        ]
      },
      {
        "title": "Relay yang mem-publish",
        "text": [
          "Proses <b>relay</b> kecil membaca baris yang belum terkirim dari outbox, mem-publish masing-masing ke broker, lalu menandainya terkirim.",
          "Kalau broker mati, barisnya cukup menunggu. Email datang beberapa detik terlambat, bukan tak pernah."
        ],
        "subs": {
          "outbox": "1042 · terkirim"
        },
        "metrics": [
          {
            "label": "Jeda",
            "value": "≈ 1 s"
          },
          {
            "label": "Event hilang",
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
        "title": "Kadang dua kali",
        "text": [
          "Kalau relay crash setelah publish tapi sebelum menandai baris terkirim, ia mem-publish event itu lagi setelah restart. Pengirimannya <b>at-least-once</b>.",
          "Jadi service email menyimpan id event yang sudah ditangani dan melewati yang berulang."
        ],
        "takeaway": "Outbox + consumer idempotent = tepat satu email.",
        "flows": [
          "1042",
          "1042 lagi"
        ],
        "callout": "1042 sudah pernah, lewati"
      },
      {
        "title": "Pola lengkapnya",
        "text": [
          "Tulis data dan event dalam satu transaksi; biarkan relay memindahkan event keluar. Sebagian tim mengganti relay polling dengan <b>change data capture</b>, yang membaca log database."
        ],
        "takeaway": "Jangan pernah menulis ke dua sistem sekaligus; tulis sekali, lalu relay.",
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
        "q": "Sebuah service memperbarui paket user di Postgres dan harus memberi tahu billing lewat RabbitMQ. Dengan pola outbox, apa yang terjadi di dalam transaksi database?",
        "options": [
          "Perbarui paket dan publish ke RabbitMQ",
          "Perbarui paket dan sisipkan baris \"paket berubah\" ke tabel outbox",
          "Hanya perbarui paket; billing melakukan polling ke tabel users",
          "Publish dulu, lalu perbarui paket kalau publish berhasil"
        ],
        "why": "Hanya hal di database yang sama yang bisa di-commit secara atomik, jadi event disimpan sebagai baris di sana. Relay mem-publish-nya setelahnya."
      },
      {
        "q": "Relay bisa mem-publish sebuah event dua kali. Apa yang membuatnya tak berbahaya?",
        "options": [
          "Consumer melewati id event yang sudah diproses",
          "Broker menghapus duplikat secara otomatis",
          "Menjalankan dua relay, bukan satu",
          "Membuat tabel outbox read-only"
        ],
        "why": "Outbox memberi pengiriman at-least-once. Consumer yang idempotent mengubahnya menjadi efek yang terjadi sekali."
      }
    ]
  },
  "saga": {
    "title": "Saga: undo, bukan rollback",
    "summary": "Pemesanan perjalanan mencakup service pesawat, hotel, dan mobil; saat mobil gagal, saga membatalkan hotel dan pesawat.",
    "nodes": {
      "orch": {
        "label": "Service trip",
        "sub": "memesan seluruh trip"
      },
      "flight": {
        "label": "Service pesawat",
        "sub": "database sendiri"
      },
      "hotel": {
        "label": "Service hotel",
        "sub": "database sendiri"
      },
      "car": {
        "label": "Service mobil",
        "sub": "database sendiri"
      },
      "log": {
        "label": "Saga log",
        "sub": "pesawat ✓ hotel ✓ mobil ✗ → undo"
      }
    },
    "edges": {
      "o-f": "pesan",
      "o-h": "pesan",
      "o-c": "pesan",
      "o-l": "catat"
    },
    "steps": [
      {
        "title": "Satu trip, tiga database",
        "text": [
          "Seorang pelancong memesan trip $1,240: pesawat, hotel, dan mobil sewaan. Masing-masing service terpisah dengan database-nya sendiri.",
          "Sebuah <b>transaksi terdistribusi</b> atas ketiganya akan memegang lock di masing-masing sambil saling menunggu: lambat dan rapuh."
        ],
        "metrics": [
          {
            "label": "Trip",
            "value": "$1,240"
          },
          {
            "label": "Service",
            "value": "3"
          }
        ]
      },
      {
        "title": "Langkah 1: pesan pesawat",
        "text": [
          "<b>Saga</b> memecah trip menjadi langkah-langkah lokal. Setiap langkah langsung commit di service-nya sendiri.",
          "Service pesawat memegang kursi 14C dan commit. Bagian itu kini nyata."
        ],
        "subs": {
          "flight": "kursi 14C · $620"
        },
        "flows": [
          "pesan",
          "OK"
        ]
      },
      {
        "title": "Langkah 2: pesan hotel",
        "text": [
          "Berikutnya, service hotel memesan dua malam dalam <b>transaksi lokal</b>-nya sendiri dan juga commit.",
          "Dua dari tiga langkah selesai, dan keduanya sudah tertulis di database masing-masing. Tak ada lagi yang bisa di-\"rollback\" dalam arti biasa."
        ],
        "subs": {
          "hotel": "2 malam · $380"
        },
        "metrics": [
          {
            "label": "Ter-commit",
            "value": "$1,000"
          }
        ],
        "flows": [
          "pesan",
          "OK"
        ]
      },
      {
        "title": "Langkah 3 gagal: mobil habis",
        "text": [
          "Service mobil menjawab: habis. Trip-nya tak bisa terjadi, padahal pelancong itu sudah memegang pesawat dan hotel yang tak akan ia pakai. Itulah <b>kegagalan parsial</b>."
        ],
        "subs": {
          "car": "0 mobil pada 3 Mei"
        },
        "metrics": [
          {
            "label": "Ter-commit",
            "value": "$1,000"
          }
        ],
        "flows": [
          "pesan",
          "habis"
        ],
        "callout": "409: tak ada mobil tersedia"
      },
      {
        "title": "Undo dengan kompensasi",
        "text": [
          "Setiap langkah punya <b>compensating action</b>: langkah kebalikan yang membatalkan efeknya. Saga menjalankannya dalam urutan terbalik: batalkan hotel, lalu batalkan pesawat.",
          "Datanya tak pernah di-rollback; ia dibatalkan dengan write baru."
        ],
        "takeaway": "Saga tidak melakukan rollback; ia melakukan kompensasi.",
        "subs": {
          "hotel": "batal · dana kembali",
          "flight": "batal · dana kembali"
        },
        "labels": {
          "o-h": "batalkan",
          "o-f": "batalkan"
        },
        "metrics": [
          {
            "label": "Ter-commit",
            "value": "$0"
          }
        ],
        "flows": [
          "batalkan",
          "batalkan"
        ]
      },
      {
        "title": "Ingat posisimu",
        "text": [
          "Service trip menulis setiap langkah ke saga log, jadi kalau ia crash di tengah jalan ia bisa melanjutkan atau mengompensasi setelah restart. Koordinator pusat seperti ini disebut <b>orchestration</b>.",
          "Kompensasi harus aman untuk di-retry, dan sebagian efek (email yang sudah terkirim) hanya bisa dimintai maaf."
        ],
        "takeaway": "Setiap langkah: lakukan, catat, tahu cara membatalkannya.",
        "metrics": [
          {
            "label": "State akhir",
            "value": "tak ada pesanan"
          }
        ],
        "flows": [
          "hotel batal",
          "pesawat batal"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Saga order sudah memesan stok, lalu penagihan kartu gagal. Apa yang harus terjadi berikutnya?",
        "options": [
          "Rollback database stok ke saat sebelum order",
          "Jalankan kompensasi: lepaskan stok yang dipesan",
          "Retry penagihan selamanya sampai berhasil",
          "Biarkan stok tetap dipesan; job malam akan menyadarinya"
        ],
        "why": "Langkah sebelumnya sudah ter-commit. Saga membatalkannya dengan compensating action yang eksplisit, dalam urutan terbalik."
      },
      {
        "q": "Kenapa saga butuh kompensasi yang idempotent?",
        "options": [
          "Agar berjalan lebih cepat",
          "Karena koordinator mungkin mengirim ulang pembatalan setelah crash atau timeout",
          "Karena database melarang menghapus baris",
          "Agar dua saga bisa berbagi satu log"
        ],
        "why": "Setelah crash, koordinator tak bisa tahu apakah pembatalannya sampai, jadi ia mengirimnya lagi. Menjalankannya dua kali harus berefek sama dengan sekali."
      }
    ]
  }
});
