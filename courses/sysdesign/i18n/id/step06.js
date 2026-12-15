// Bahasa Indonesia: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "queue-spike": {
    "title": "Queue meredam lonjakan",
    "summary": "Saat Black Friday 5,000 order/s menghantam worker yang sanggup 1,000/s; queue mengubah kelebihan beban menjadi antrean singkat.",
    "nodes": {
      "shop": {
        "label": "Pembeli",
        "sub": "Black Friday"
      },
      "api": {
        "label": "Checkout API",
        "sub": "menerima order"
      },
      "q": {
        "label": "Queue order",
        "sub": "kosong"
      },
      "wk": {
        "label": "Worker",
        "sub": "1,000 order/s"
      }
    },
    "edges": {
      "s-a": "checkout",
      "a-w": "panggil, tunggu",
      "a-q": "enqueue",
      "q-w": "tarik"
    },
    "steps": [
      {
        "title": "Lonjakan: order 5× lebih banyak dari kemampuan worker",
        "text": [
          "Tengah malam saat Black Friday, pembeli mengirim 5,000 order per detik. Worker yang menagih kartu dan memesan stok sanggup 1,000/s.",
          "Kalau API memanggil mereka langsung dan menunggu, 4 dari setiap 5 request timeout dan pembeli melihat error."
        ],
        "metrics": [
          {
            "label": "Masuk",
            "value": "5,000/s"
          },
          {
            "label": "Kapasitas",
            "value": "1,000/s"
          },
          {
            "label": "Error",
            "value": "80%"
          }
        ],
        "flows": [
          "order",
          "order",
          "timeout"
        ]
      },
      {
        "title": "Taruh order di queue dan langsung jawab",
        "text": [
          "Pasang <b>message queue</b> di antara keduanya. API menulis order ke queue, yang cuma butuh satu milidetik, dan langsung bilang ke pembeli \"order diterima\".",
          "Tak ada lagi yang menunggu bagian yang lambat."
        ],
        "takeaway": "Producer langsung kembali; kerjanya terjadi belakangan.",
        "subs": {
          "q": "order menunggu"
        },
        "metrics": [
          {
            "label": "Respons",
            "value": "30 ms"
          },
          {
            "label": "Error",
            "value": "0%"
          }
        ],
        "flows": [
          "order",
          "order",
          "diterima"
        ]
      },
      {
        "title": "Worker menarik dengan kecepatannya sendiri",
        "text": [
          "Worker mengambil order dari queue secepat yang mereka bisa, 1,000 per detik, tidak lebih. Mereka tak pernah melihat lonjakan; mereka hanya melihat queue yang tak pernah kosong.",
          "Pemisahan ini disebut <b>decoupling</b>: setiap sisi berjalan dengan kecepatannya sendiri."
        ],
        "metrics": [
          {
            "label": "Laju kuras",
            "value": "1,000/s"
          }
        ],
        "flows": [
          "order"
        ]
      },
      {
        "title": "Sementara itu queue membesar",
        "text": [
          "Masuk 5,000/s, keluar 1,000/s: queue bertambah 4,000 order setiap detik. Setelah lonjakan 5 menit, isinya 1.2 juta order. <b>Backlog</b> itu adalah kelebihan beban, disimpan dengan aman alih-alih berubah jadi error."
        ],
        "subs": {
          "q": "1.2M menunggu"
        },
        "metrics": [
          {
            "label": "Masuk",
            "value": "5,000/s"
          },
          {
            "label": "Keluar",
            "value": "1,000/s"
          },
          {
            "label": "Backlog",
            "value": "1.2M"
          }
        ],
        "flows": [
          "5,000/s",
          "1,000/s"
        ]
      },
      {
        "title": "Lonjakan usai, queue kosong lagi",
        "text": [
          "Lewat tengah malam traffic turun ke 200 order/s. Worker tetap jalan di 1,000/s, jadi backlog menyusut 800 per detik dan habis dalam sekitar 25 menit. Setiap order tersimpan; hanya beberapa email konfirmasi yang datang belakangan."
        ],
        "takeaway": "Queue mengubah lonjakan jadi penundaan, bukan error. Saat queue menyerap puncak, ukur worker untuk rata-rata.",
        "subs": {
          "q": "kosong lagi"
        },
        "metrics": [
          {
            "label": "Backlog",
            "value": "0"
          },
          {
            "label": "Habis dalam",
            "value": "~25 mnt"
          },
          {
            "label": "Order hilang",
            "value": "0"
          }
        ],
        "flows": [
          "200/s",
          null,
          "1,000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Upload video profil melonjak 10× dari normal setiap malam. Transcoding makan 30 s per video. Apa yang diberikan queue di depan transcoder?",
        "options": [
          "Transcoding setiap video jadi lebih cepat",
          "Upload langsung kembali, dan transcoding selesai sedikit belakangan",
          "Tak perlu worker transcoding sama sekali",
          "Jaminan backlog tak pernah membesar"
        ],
        "why": "Queue tidak membuat kerja lebih cepat; ia memisahkan penerimaan kerja dari pengerjaannya, jadi lonjakan menjadi antrean."
      },
      {
        "q": "Order datang 1,500/s sepanjang hari dan worker sanggup 1,000/s. Apa yang terjadi dengan queue?",
        "options": [
          "Queue menyerap selisihnya selamanya",
          "Backlog terus membesar tanpa akhir; kamu butuh lebih banyak worker",
          "Worker mempercepat diri untuk menyamai",
          "Order diproses tidak berurutan"
        ],
        "why": "Queue hanya meratakan lonjakan. Kalau rata-rata input melebihi laju kuras, backlog terus membesar sampai ada yang rusak."
      }
    ]
  },
  "backpressure": {
    "title": "Backpressure",
    "summary": "Importer katalog mendorong 3,000 item/s ke queue yang dikuras 1,000/s; batas 100k dan \"429 coba lagi nanti\" menjaga broker tetap hidup.",
    "nodes": {
      "imp": {
        "label": "Importer katalog",
        "sub": "kirim 3,000 item/s"
      },
      "api": {
        "label": "Ingest API",
        "sub": "menerima item"
      },
      "q": {
        "label": "Queue broker",
        "sub": "RAM 16 GB"
      },
      "wk": {
        "label": "Worker",
        "sub": "1,000 item/s"
      },
      "lim": {
        "label": "Batas: 100,000 item",
        "sub": "penuh → tolak kerja baru"
      }
    },
    "edges": {
      "i-a": "item",
      "a-q": "enqueue",
      "q-w": "tarik"
    },
    "steps": [
      {
        "title": "Producer lebih cepat dari consumer",
        "text": [
          "Setiap malam, toko mitra (para <b>producer</b>) mengupload katalog mereka: 3,000 item per detik. Worker yang me-resize foto dan mengindeks item (para <b>consumer</b>) sanggup 1,000/s.",
          "Queue menyerap selisihnya, 2,000 item tambahan setiap detik, dan terus membesar."
        ],
        "subs": {
          "q": "2M menunggu · naik"
        },
        "metrics": [
          {
            "label": "Masuk",
            "value": "3,000/s"
          },
          {
            "label": "Keluar",
            "value": "1,000/s"
          },
          {
            "label": "Queue",
            "value": "+2,000/s"
          }
        ],
        "flows": [
          "3,000/s",
          null,
          "1,000/s"
        ]
      },
      {
        "title": "Queue tanpa batas hanya menunda crash",
        "text": [
          "Setiap item butuh 2 KB. Setelah sekitar satu jam, 8 juta item yang menunggu memenuhi seluruh 16 GB memori broker dan broker crash, kehilangan semua yang ia pegang.",
          "Queue <b>tanpa batas</b> tidak menghilangkan kelebihan beban; ia menyembunyikannya sampai meledak."
        ],
        "takeaway": "Setiap queue butuh batas ukuran.",
        "subs": {
          "q": "kehabisan memori · mati"
        },
        "metrics": [
          {
            "label": "RAM terpakai",
            "value": "16 / 16 GB"
          },
          {
            "label": "Item hilang",
            "value": "8M"
          }
        ],
        "flows": [
          "item"
        ]
      },
      {
        "title": "Beri queue sebuah batas",
        "text": [
          "Jadikan <b>bounded queue</b>: paling banyak 100,000 item, sekitar 200 MB. Itu 100 detik kerja untuk worker: cukup untuk meredam lonjakan, cukup kecil untuk tak pernah mengancam memori."
        ],
        "subs": {
          "q": "maks 100,000 item"
        },
        "metrics": [
          {
            "label": "Batas",
            "value": "100,000"
          },
          {
            "label": "Memori",
            "value": "~200 MB"
          }
        ]
      },
      {
        "title": "Penuh? Bilang \"nanti dulu\"",
        "text": [
          "Lima puluh detik setelah upload dimulai, queue penuh. Alih-alih menerima lebih, API menjawab <code>429 Too Many Requests</code> dengan petunjuk untuk mencoba lagi nanti. Dorongan balik ke pengirim itu disebut <b>backpressure</b>."
        ],
        "subs": {
          "q": "penuh · 100,000"
        },
        "metrics": [
          {
            "label": "Queue",
            "value": "100k / 100k"
          },
          {
            "label": "Ditolak",
            "value": "2,000/s"
          }
        ],
        "flows": [
          "item",
          "429"
        ],
        "callout": "429 Too Many Requests, coba lagi dalam 5 s"
      },
      {
        "title": "Producer melambat, tak ada yang rusak",
        "text": [
          "Importer melakukan <b>back off</b>: menunggu 5 detik lalu retry, jadi laju sebenarnya turun ke kemampuan worker. Upload selesai lebih lambat, tapi setiap item sampai dan broker tetap sehat."
        ],
        "takeaway": "Backpressure memindahkan penantian ke pihak yang sanggup menanggungnya: pengirim.",
        "subs": {
          "imp": "melambat ke 1,000/s",
          "q": "stabil"
        },
        "metrics": [
          {
            "label": "Masuk",
            "value": "1,000/s"
          },
          {
            "label": "Keluar",
            "value": "1,000/s"
          },
          {
            "label": "Item hilang",
            "value": "0"
          }
        ],
        "flows": [
          "1,000/s",
          null,
          "1,000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Queue di pipeline log-mu terus membesar saat jam sibuk dan broker sudah crash dua kali. Apa yang memperbaiki akar masalahnya?",
        "options": [
          "Beri broker memori dua kali lipat",
          "Batasi queue dan buat producer melambat atau membuang log bernilai rendah saat penuh",
          "Restart broker setiap jam",
          "Tambah queue kedua tanpa batas di depannya"
        ],
        "why": "Memori tambahan hanya membeli waktu. Batas plus sinyal balik ke producer menjaga input sesuai dengan yang bisa diproses consumer."
      }
    ]
  },
  "batch-vs-stream": {
    "title": "Batch vs stream",
    "summary": "Sebuah bank menangkap kartu curian entah di laporan fraud besok pagi atau 2 detik setelah transaksi mencurigakan.",
    "nodes": {
      "pay": {
        "label": "Transaksi kartu",
        "sub": "40M transaksi per hari"
      },
      "lake": {
        "label": "Data lake",
        "sub": "transaksi hari ini"
      },
      "job": {
        "label": "Job malam",
        "sub": "jalan pukul 02:00"
      },
      "rep": {
        "label": "Laporan",
        "sub": "siap 09:00"
      },
      "st": {
        "label": "Event stream",
        "sub": "satu event per transaksi"
      },
      "chk": {
        "label": "Pemeriksa fraud",
        "sub": "skor tiap transaksi"
      },
      "blk": {
        "label": "Blokir kartu",
        "sub": "SMS terkirim"
      }
    },
    "edges": {
      "p-l": "append",
      "l-j": "baca semua",
      "p-s": "publish",
      "s-c": "event"
    },
    "groups": {
      "g-batch": "Batch · sekali semalam",
      "g-stream": "Stream · setiap event"
    },
    "steps": [
      {
        "title": "Kartu curian pukul 14:02",
        "text": [
          "Sebuah bank menangani 40 juta transaksi kartu per hari. Pukul 14:02 sebuah kartu dari Lisbon tiba-tiba ditagih $900 di negara lain. Setiap transaksi di-append ke data lake.",
          "Seberapa cepat bank menyadarinya?"
        ],
        "metrics": [
          {
            "label": "Transaksi / hari",
            "value": "40M"
          }
        ],
        "flows": [
          "$900",
          "transaksi"
        ],
        "callout": "14:02 · $900 · kartu dari Lisbon dipakai di luar negeri"
      },
      {
        "title": "Batch: proses seharian sekaligus",
        "text": [
          "Pukul 02:00 sebuah job <b>batch</b> membaca 40 juta transaksi kemarin sekaligus dan mencari pola. Sederhana, murah, dan melihat semuanya bersama-sama."
        ],
        "metrics": [
          {
            "label": "Baris dibaca",
            "value": "40M"
          },
          {
            "label": "Durasi job",
            "value": "45 mnt"
          }
        ],
        "flows": [
          "40M baris"
        ]
      },
      {
        "title": "Laporan datang keesokan paginya",
        "text": [
          "Laporan fraud siap pukul 09:00. Kartu itu ditandai dengan benar, tapi 19 jam setelah transaksi pertama. Saat itu pencurinya sudah melakukan 14 pembelian lagi.",
          "Jawaban batch itu lengkap, tapi selalu tentang masa lalu. Penundaan itu disebut <b>latency</b>, dan di sini harganya uang."
        ],
        "takeaway": "Batch: murah dan menyeluruh, tapi tertinggal berjam-jam.",
        "metrics": [
          {
            "label": "Terdeteksi setelah",
            "value": "19 jam"
          },
          {
            "label": "Transaksi fraud",
            "value": "15 · $6,300"
          }
        ],
        "flows": [
          "ditandai"
        ]
      },
      {
        "title": "Stream: publish setiap transaksi saat terjadi",
        "text": [
          "Sekarang setiap transaksi juga di-publish ke event stream begitu disetujui. Pemeriksa fraud membaca stream terus-menerus, satu event demi satu event. Inilah <b>stream processing</b>."
        ],
        "metrics": [
          {
            "label": "Event / s",
            "value": "~460"
          }
        ],
        "flows": [
          "transaksi",
          "transaksi"
        ]
      },
      {
        "title": "Diblokir 2 detik kemudian",
        "text": [
          "Pemeriksa membandingkan transaksi $900 dengan riwayat terbaru kartu itu: Lisbon sejam lalu, luar negeri sekarang. Ia memberi skor fraud dan memblokir kartu dalam 2 detik. Transaksi berikutnya ditolak."
        ],
        "takeaway": "Stream: bertindak atas setiap event dalam hitungan detik.",
        "metrics": [
          {
            "label": "Terdeteksi setelah",
            "value": "2 s"
          },
          {
            "label": "Transaksi fraud",
            "value": "1 · $900"
          }
        ],
        "flows": [
          "$900",
          null,
          "blokir"
        ]
      },
      {
        "title": "Kebanyakan perusahaan menjalankan keduanya",
        "text": [
          "Stream memutuskan sekarang dengan konteks seadanya. Batch malam tetap berjalan: ia membangun ulang laporan, menemukan pola lambat di jutaan kartu, dan melatih ulang model yang dipakai pemeriksa."
        ],
        "takeaway": "Stream untuk keputusan yang tak bisa menunggu, batch untuk jawaban yang butuh semua data.",
        "subs": {
          "rep": "tren + model"
        },
        "metrics": [
          {
            "label": "Stream",
            "value": "detik"
          },
          {
            "label": "Batch",
            "value": "jam, gambaran utuh"
          }
        ],
        "flows": [
          "event",
          "seharian"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah app ride-sharing butuh (a) surge pricing yang bereaksi pada permintaan saat ini dan (b) laporan pendapatan driver bulanan. Mana yang cocok?",
        "options": [
          "Batch untuk keduanya",
          "Stream untuk (a), batch untuk (b)",
          "Batch untuk (a), stream untuk (b)",
          "Stream untuk keduanya, batch sudah ketinggalan zaman"
        ],
        "why": "Surge pricing tak berguna kalau telat berjam-jam; laporan bulanan butuh semua perjalanan sekaligus dan bisa menunggu. Cocokkan alatnya dengan seberapa segar jawaban yang dibutuhkan."
      }
    ]
  }
});
