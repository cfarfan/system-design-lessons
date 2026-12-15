// Bahasa Indonesia: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-ride-matching": {
    "title": "Desain ride matching",
    "summary": "Driver melaporkan lokasinya setiap 4 s ke index geohash; penumpang di pusat kota dipasangkan dengan salah satu dari 3 driver dalam radius 1 km.",
    "nodes": {
      "drv": {
        "label": "Driver",
        "sub": "GPS tiap 4 s"
      },
      "loc": {
        "label": "Service lokasi",
        "sub": "lat/long → sel"
      },
      "cw": {
        "label": "9q8yv",
        "sub": "0 driver"
      },
      "cc": {
        "label": "9q8yy",
        "sub": "2 driver"
      },
      "ce": {
        "label": "9q8yz",
        "sub": "1 driver"
      },
      "rider": {
        "label": "Penumpang",
        "sub": "pusat kota, 18:05"
      },
      "match": {
        "label": "Service matching",
        "sub": "cari, ranking, tawarkan"
      }
    },
    "edges": {
      "d-l": "lokasi",
      "l-c": "update",
      "l-e": "pindah",
      "r-m": "request",
      "m-c": "terdekat?",
      "m-e": "tetangga",
      "m-d": "tawaran"
    },
    "groups": {
      "geo": "geo index"
    },
    "steps": [
      {
        "title": "Banjir update kecil",
        "text": [
          "Sebuah app ride skala kota punya 1M driver aktif. Setiap ponsel mengirim posisinya setiap 4 detik.",
          "Itu <b>250k write lokasi per detik</b>, masing-masing hanya berarti selama beberapa detik. Tabel database biasa dengan index pada lat/long akan meleleh."
        ],
        "metrics": [
          {
            "label": "Driver",
            "value": "1M"
          },
          {
            "label": "Update",
            "value": "250k / s"
          }
        ],
        "flows": [
          "lat, long"
        ]
      },
      {
        "title": "Potong peta menjadi sel",
        "text": [
          "<b>Geohash</b> mengubah lat/long menjadi string pendek; titik yang berdekatan berbagi prefix. Enam karakter menamai sel sekitar 1.2 km × 0.6 km.",
          "Service lokasi memasukkan setiap driver ke set untuk sel-nya, disimpan di memori (misalnya Redis)."
        ],
        "takeaway": "Pencarian terdekat menjadi \"lihat di beberapa sel ini\".",
        "subs": {
          "cc": "3 driver"
        },
        "flows": [
          "driver 42"
        ],
        "callout": "37.7793, −122.4193 → 9q8yy"
      },
      {
        "title": "Sel berubah sepanjang waktu",
        "text": [
          "Driver 42 menyeberang jalan ke sel berikutnya: hapus dari 9q8yy, tambah ke 9q8yz. Setiap entri juga punya <b>time to live</b> 10 s, jadi ponsel yang diam keluar dengan sendirinya.",
          "Tak ada riwayat yang disimpan di sini; perjalanan dicatat di tempat lain."
        ],
        "subs": {
          "cc": "2 driver",
          "ce": "1 driver"
        },
        "metrics": [
          {
            "label": "TTL entri",
            "value": "10 s"
          }
        ],
        "flows": [
          "driver 42"
        ]
      },
      {
        "title": "Penumpang meminta mobil",
        "text": [
          "Seorang penumpang di pusat kota menekan \"Pesan\". <b>Service matching</b> mendapat posisinya dan menghitung sel-nya: 9q8yy, salah satu yang tersibuk di kota pukul 18:00."
        ],
        "metrics": [
          {
            "label": "Request",
            "value": "≈ 2k / s"
          }
        ],
        "flows": [
          "9q8yy"
        ]
      },
      {
        "title": "Cari di sel itu dan tetangganya",
        "text": [
          "Penumpang mungkin berdiri dekat tepi sel, jadi service membaca sel-nya dan 8 <b>sel tetangga</b> di sekelilingnya.",
          "Hasilnya 3 driver dalam radius 1 km. Ia me-ranking mereka berdasarkan waktu tempuh sebenarnya, bukan jarak garis lurus."
        ],
        "metrics": [
          {
            "label": "Kandidat",
            "value": "3 dalam 1 km"
          },
          {
            "label": "ETA terbaik",
            "value": "3 mnt"
          }
        ],
        "flows": [
          "read",
          "read",
          "2",
          "1"
        ]
      },
      {
        "title": "Tawarkan ke satu driver pada satu waktu",
        "text": [
          "Driver terbaik mendapat <b>tawaran</b> dengan 15 detik untuk menerima, dan dikunci agar tak ada penumpang lain yang ditawari mobil yang sama. Kalau ditolak atau timeout, driver berikutnya yang dapat.",
          "Driver 42 menerima; penumpang melihat mobilnya di peta."
        ],
        "metrics": [
          {
            "label": "Waktu terima",
            "value": "15 s"
          },
          {
            "label": "Waktu match",
            "value": "≈ 4 s"
          }
        ],
        "flows": [
          "tawaran",
          "terima",
          "mobil 3 mnt lagi"
        ]
      },
      {
        "title": "Desain lengkapnya",
        "text": [
          "Jalur write: driver men-stream lokasi ke index geohash di memori, dengan TTL pendek. Jalur read: sel penumpang plus tetangganya, ranking per ETA, tawarkan dengan lock.",
          "Shard index per kota atau region; pusat kota yang sibuk bisa dipecah jadi sel yang lebih kecil."
        ],
        "takeaway": "Ubah \"siapa yang dekat denganku?\" menjadi lookup ke beberapa sel yang sudah diketahui.",
        "flows": [
          "gps",
          "update",
          "request",
          "read"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kenapa service matching juga membaca 8 sel tetangga selain sel penumpang sendiri?",
        "options": [
          "Untuk menyebar beban ke berbagai server",
          "Driver yang berjarak 50 m bisa berada di sel sebelah saat penumpang dekat tepi",
          "Sel tetangga menyimpan riwayat driver",
          "Geohash mewajibkan membaca 9 sel"
        ],
        "why": "Batas sel itu sembarang. Mengecek cincin di sekitarnya menangkap driver dekat yang ada di seberang batas."
      },
      {
        "q": "Satu sel di pusat kota berisi 400 driver saat jam sibuk dan pencarian jadi lambat. Apa perbaikan yang masuk akal?",
        "options": [
          "Pakai geohash yang lebih panjang (sel lebih kecil) di area padat",
          "Minta driver update setiap 60 s",
          "Pindahkan index ke database relasional",
          "Kembalikan driver pertama yang ditemukan"
        ],
        "why": "Ukuran sel harus mengikuti kepadatan. Sel lebih kecil di pusat kota menjaga setiap lookup tetap kecil; pinggiran kota yang sepi bisa memakai sel lebih besar."
      }
    ]
  },
  "design-flash-sale": {
    "title": "Desain flash sale tiket",
    "summary": "1M fans menginginkan 50k kursi pukul 10:00: waiting room, counter stok atomik, dan hold 10 menit menjaga penjualan tetap adil dan tak pernah oversold.",
    "nodes": {
      "fans": {
        "label": "Fans",
        "sub": "1M pukul 10:00"
      },
      "room": {
        "label": "Waiting room",
        "sub": "masukkan 2,000/s"
      },
      "api": {
        "label": "Service booking",
        "sub": "menjual kursi"
      },
      "stock": {
        "label": "Counter kursi",
        "sub": "sisa 50,000"
      },
      "holds": {
        "label": "Hold",
        "sub": "habis dalam 10 mnt"
      },
      "pay": {
        "label": "Pembayaran",
        "sub": "$90 per kursi"
      }
    },
    "edges": {
      "f-a": "Beli!",
      "f-r": "masuk",
      "r-a": "giliranmu",
      "a-s": "DECR",
      "a-h": "hold kursi",
      "h-p": "bayar"
    },
    "steps": [
      {
        "title": "1M orang, satu tombol, 50k kursi",
        "text": [
          "Tur stadion mulai dijual pukul 10:00. Satu juta fans menekan \"Beli\" dalam dua detik yang sama untuk 50,000 kursi.",
          "Dikirim langsung ke service booking, itulah <b>thundering herd</b>: 500k request per detik, timeout, dan fans marah yang terus retry."
        ],
        "metrics": [
          {
            "label": "Fans",
            "value": "1M"
          },
          {
            "label": "Kursi",
            "value": "50,000"
          },
          {
            "label": "Puncak",
            "value": "500k req/s"
          }
        ],
        "flows": [
          "beli"
        ]
      },
      {
        "title": "Waiting room virtual",
        "text": [
          "Pasang <b>waiting room</b> di depan. Setiap fan mendapat tempat dalam antrean dan halaman yang menunjukkan posisinya; ruang ini memasukkan 2,000 orang per detik.",
          "Service booking hanya melihat beban yang sanggup ia tangani, dan antreannya adil: siapa cepat dia dapat."
        ],
        "takeaway": "Ubah lonjakan menjadi antrean yang stabil.",
        "metrics": [
          {
            "label": "Beban booking",
            "value": "2,000 / s"
          }
        ],
        "flows": [
          "masuk",
          "berikutnya"
        ],
        "callout": "Kamu #412,881. Sekitar 3 mnt."
      },
      {
        "title": "Jangan pernah oversell: satu counter atomik",
        "text": [
          "Stok tinggal di satu counter, misalnya di Redis. Setiap pembeli menjalankan <b>atomic decrement</b>: hasilnya ≥ 0, kamu dapat kursi; di bawah 0, habis.",
          "Dua pembeli tak pernah bisa mendapat kursi terakhir yang sama, dan tak ada lock yang dipegang."
        ],
        "subs": {
          "stock": "sisa 49,999"
        },
        "metrics": [
          {
            "label": "Oversold",
            "value": "0"
          }
        ],
        "flows": [
          "DECR",
          "49,999"
        ]
      },
      {
        "title": "Hold kursinya, mulai timer",
        "text": [
          "Pembeli kini punya <b>hold</b>: kursi yang dipesan dengan masa berlaku 10 menit. Tak ada orang lain yang bisa mengambilnya selama hold berlaku.",
          "Fan melihat hitung mundur dan lanjut ke checkout."
        ],
        "flows": [
          "hold A17"
        ],
        "callout": "Kursi A17 · habis 10:14"
      },
      {
        "title": "Bayar sebelum timer habis",
        "text": [
          "Checkout menagih $90. Saat pembayaran berhasil, hold menjadi tiket untuk selamanya.",
          "Pembayaran bisa makan semenit dan mungkin gagal; hold membuatnya aman, karena kursi tak terjual dua kali dan tak hilang."
        ],
        "subs": {
          "holds": "A17 → tiket"
        },
        "flows": [
          "$90",
          "lunas"
        ]
      },
      {
        "title": "Hold yang habis dijual lagi",
        "text": [
          "Sekitar 1 dari 5 fans tak pernah membayar. Saat hold habis, service menaikkan counter lagi dan kursi kembali ke orang yang masih mengantre.",
          "Itulah kenapa hold harus <b>singkat</b>: hold yang lama mengunci kursi dari pembeli sungguhan."
        ],
        "subs": {
          "stock": "+1 dijual lagi",
          "holds": "10,000 habis"
        },
        "labels": {
          "a-s": "INCR"
        },
        "metrics": [
          {
            "label": "Ditinggalkan",
            "value": "≈ 20%"
          },
          {
            "label": "Dijual lagi",
            "value": "10,000"
          }
        ],
        "flows": [
          "habis",
          "INCR"
        ]
      },
      {
        "title": "Desain lengkapnya",
        "text": [
          "Waiting room untuk membentuk lonjakan, counter atomik untuk kebenaran, hold singkat dengan masa berlaku agar stok tak pernah macet, dan pembayaran terakhir.",
          "Habis dalam 25 menit; nol kursi terjual dua kali."
        ],
        "takeaway": "Antrekan kerumunan, decrement secara atomik, hold sebentar.",
        "subs": {
          "stock": "sisa 0",
          "holds": "50,000 tiket"
        },
        "labels": {
          "a-s": "DECR"
        },
        "metrics": [
          {
            "label": "Habis dalam",
            "value": "25 mnt"
          },
          {
            "label": "Oversold",
            "value": "0"
          }
        ],
        "flows": [
          "masuk",
          "berikutnya",
          "DECR",
          "hold",
          "bayar"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dua pembeli membaca \"sisa 1 kursi\" dari database di saat yang sama dan keduanya menulis \"sisa 0\". Apa yang salah?",
        "options": [
          "Waiting room memasukkan terlalu banyak orang",
          "Baca-lalu-tulis tidak atomik; satu atomic decrement akan memberi kursi hanya ke satu orang",
          "Waktu hold terlalu singkat",
          "Pembayaran berjalan sebelum hold"
        ],
        "why": "Read dan write yang terpisah membuat dua request bisa saling selip. Atomic decrement (atau conditional update) membuat cek dan perubahan menjadi satu langkah."
      },
      {
        "q": "Kenapa hold kursi habis setelah 10 menit, bukan 24 jam?",
        "options": [
          "Redis tak bisa menyimpan key lebih lama",
          "Hold yang ditinggalkan akan menahan kursi dari fans yang siap membayar",
          "Pembayaran butuh tepat 10 menit",
          "Untuk mengurangi storage"
        ],
        "why": "Hold adalah lock sementara pada stok yang langka. Masa berlaku singkat mengembalikan kursi yang belum dibayar ke antrean selagi permintaan masih ada."
      }
    ]
  },
  "design-payments": {
    "title": "Desain sistem pembayaran",
    "summary": "Order $30 ditagih tepat sekali: idempotency key, call ke penyedia pembayaran, webhook, ledger double-entry, dan rekonsiliasi malam.",
    "nodes": {
      "shop": {
        "label": "Checkout",
        "sub": "order #5521 · $30"
      },
      "pay": {
        "label": "Service payment",
        "sub": "pemilik state bayar"
      },
      "idem": {
        "label": "Idempotency key",
        "sub": "key → hasil"
      },
      "psp": {
        "label": "Penyedia kartu",
        "sub": "PSP, mis. Stripe"
      },
      "ledger": {
        "label": "Ledger",
        "sub": "append-only"
      },
      "recon": {
        "label": "Rekonsiliasi",
        "sub": "job malam"
      }
    },
    "edges": {
      "s-p": "bayar $30",
      "p-i": "key pernah?",
      "p-x": "tagih",
      "x-p": "webhook",
      "p-l": "2 entri",
      "l-r": "catatan kita",
      "x-r": "file settlement"
    },
    "steps": [
      {
        "title": "Retry yang menagih dua kali",
        "text": [
          "Seorang pelanggan membayar $30 untuk order #5521. Request timeout di jaringan ponsel yang tak stabil, jadi app retry.",
          "Kalau percobaan pertama sebenarnya berhasil, service yang naif menagih kartu <b>dua kali</b>. Dalam pembayaran, \"at least once\" adalah bug."
        ],
        "metrics": [
          {
            "label": "Order",
            "value": "$30"
          },
          {
            "label": "Ditagih",
            "value": "$60"
          }
        ],
        "flows": [
          "bayar $30",
          "retry $30"
        ]
      },
      {
        "title": "Satu key per niat",
        "text": [
          "Checkout membuat <b>idempotency key</b> sekali per order dan mengirimnya di setiap percobaan. Service menyimpan setiap key bersama hasilnya.",
          "Retry dengan key yang sama mendapat jawaban tersimpan; tak ada tagihan kedua."
        ],
        "takeaway": "Key sama, hasil sama, satu tagihan.",
        "subs": {
          "idem": "k-5521 → ditagih"
        },
        "metrics": [
          {
            "label": "Ditagih",
            "value": "$30"
          }
        ],
        "flows": [
          "key k-5521",
          "k-5521?",
          "sudah selesai"
        ]
      },
      {
        "title": "Panggil penyedia pembayaran",
        "text": [
          "Service mencatat pembayaran sebagai <b>pending</b>, lalu meminta penyedia kartu (payment service provider, atau PSP) menagih $30, sambil meneruskan key yang sama agar penyedia juga melakukan dedupe.",
          "Penyedia berbicara dengan jaringan kartu dan bank; itu bisa makan beberapa detik."
        ],
        "subs": {
          "pay": "payment: pending"
        },
        "metrics": [
          {
            "label": "Call penyedia",
            "value": "≈ 1.5 s"
          }
        ],
        "flows": [
          "tagih $30"
        ]
      },
      {
        "title": "Webhook mengonfirmasi",
        "text": [
          "Jawaban akhir datang sebagai <b>webhook</b> bertanda tangan: \"pembayaran berhasil\". Webhook bisa datang terlambat, dua kali, atau tak berurutan, jadi service menangani setiap id event hanya sekali.",
          "Baru sekarang pembayaran ditandai berhasil."
        ],
        "subs": {
          "pay": "payment: berhasil"
        },
        "flows": [
          "berhasil"
        ],
        "callout": "evt_88f · payment.succeeded · $30.00"
      },
      {
        "title": "Tulis kedua sisi di ledger",
        "text": [
          "Uang dicatat di <b>ledger double-entry</b>: setiap pergerakan adalah dua baris yang saling meniadakan. Debit pelanggan $30, kredit merchant $30.",
          "Baris tak pernah diedit; refund adalah dua baris baru. Jumlah semua baris selalu nol."
        ],
        "takeaway": "Kalau jumlahnya tidak nol, ada yang salah.",
        "subs": {
          "ledger": "jumlah entri = $0"
        },
        "metrics": [
          {
            "label": "Debit",
            "value": "$30"
          },
          {
            "label": "Kredit",
            "value": "$30"
          },
          {
            "label": "Saldo",
            "value": "$0"
          }
        ],
        "flows": [
          "−$30 pelanggan",
          "+$30 merchant"
        ]
      },
      {
        "title": "Cocokkan dengan penyedia setiap malam",
        "text": [
          "Setiap malam job <b>rekonsiliasi</b> membandingkan ledger dengan file settlement dari penyedia, baris demi baris.",
          "Hampir setiap malam semuanya cocok. Perbedaan apa pun, seperti tagihan yang ada di penyedia tapi tak ada di ledger, ditandai untuk diperiksa manusia."
        ],
        "subs": {
          "recon": "1 selisih ditandai"
        },
        "metrics": [
          {
            "label": "Cocok",
            "value": "120,000"
          },
          {
            "label": "Perlu dicek",
            "value": "1"
          }
        ],
        "flows": [
          "120,000 baris",
          "120,001 baris"
        ]
      },
      {
        "title": "Desain lengkapnya",
        "text": [
          "Idempotency key menghentikan tagihan ganda, penyedia memindahkan uang, webhook mengonfirmasinya, ledger double-entry mencatatnya, dan rekonsiliasi membuktikannya.",
          "Kebenaran mengalahkan kecepatan di sini: setiap langkah aman untuk di-retry."
        ],
        "takeaway": "Uang exactly-once = idempotency + ledger + rekonsiliasi.",
        "subs": {
          "recon": "semua cocok"
        },
        "flows": [
          "bayar",
          "tagih",
          "ok",
          "entri"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah client me-retry pembayaran dengan idempotency key BARU setiap kali. Apa yang terjadi?",
        "options": [
          "Service tetap mendeteksi duplikatnya",
          "Setiap retry tampak seperti pembayaran baru dan bisa menagih lagi",
          "Penyedia menolak semuanya",
          "Ledger mengoreksinya otomatis"
        ],
        "why": "Key mengidentifikasi niatnya. Key harus dibuat sekali per order dan dipakai ulang di setiap retry, atau deduplikasi tak bisa bekerja."
      },
      {
        "q": "Refund $30 diterbitkan. Bagaimana ledger double-entry mencatatnya?",
        "options": [
          "Hapus dua baris aslinya",
          "Edit baris pelanggan menjadi $0",
          "Tambah dua baris baru: kredit pelanggan $30, debit merchant $30",
          "Tambah satu baris: −$30"
        ],
        "why": "Ledger bersifat append-only dan seimbang. Koreksi adalah pasangan entri baru, jadi riwayat tetap lengkap dan jumlahnya tetap nol."
      }
    ]
  }
});
