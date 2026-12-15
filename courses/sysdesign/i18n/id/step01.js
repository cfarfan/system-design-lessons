// Bahasa Indonesia: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cache-aside": {
    "title": "Cache-aside: hit dan miss",
    "summary": "Sebuah toko memasang cache di samping database-nya: app mengecek cache dulu dan mengisinya saat miss, jadi sebagian besar halaman produk tak pernah menyentuh database.",
    "nodes": {
      "shop": {
        "label": "Pembeli",
        "sub": "membuka produk 42"
      },
      "app": {
        "label": "App server",
        "sub": "kodemu"
      },
      "cache": {
        "label": "Cache",
        "sub": "di memori · kosong",
        "tag": "redis"
      },
      "db": {
        "label": "Database",
        "sub": "di disk · 40 ms"
      }
    },
    "edges": {
      "s-a": "GET /product/42",
      "a-c": "get p:42",
      "c-a": "miss",
      "a-d": "SELECT",
      "d-a": "baris"
    },
    "steps": [
      {
        "title": "Setiap view halaman menghantam database",
        "text": [
          "Sebuah toko online menampilkan halaman produk. Setiap view menjalankan query yang makan sekitar 40 ms di database.",
          "Dengan 2,000 view per detik, database mengerjakan semuanya, dan produk populer yang sama dibaca berulang-ulang. Data yang berulang itu disebut <b>hot data</b>."
        ],
        "metrics": [
          {
            "label": "Read DB",
            "value": "40 ms"
          },
          {
            "label": "Beban DB",
            "value": "2,000 / s"
          }
        ],
        "flows": [
          "GET",
          "query",
          "baris"
        ]
      },
      {
        "title": "Tanya cache lebih dulu",
        "text": [
          "Tambahkan cache: key-value store cepat di memori. Dalam <b>cache-aside</b>, app sendiri yang mengecek cache sebelum ke database.",
          "Cache belum pernah melihat produk 42, jadi jawabannya miss."
        ],
        "flows": [
          "p:42?",
          "miss"
        ],
        "callout": "p:42 → (kosong)"
      },
      {
        "title": "Saat miss: baca DB, lalu isi cache",
        "text": [
          "Setelah miss, app membaca baris dari database seperti biasa, lalu menulis salinannya ke cache.",
          "Langkah <b>fill</b> inilah yang membuat request berikutnya cepat."
        ],
        "subs": {
          "cache": "di memori · p:42 tersimpan"
        },
        "labels": {
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Request ini",
            "value": "~42 ms"
          }
        ],
        "flows": [
          "query",
          "baris",
          "set p:42"
        ]
      },
      {
        "title": "View berikutnya adalah hit",
        "text": [
          "Pembeli lain membuka produk 42. Cache sudah punya datanya, jadi app langsung mengembalikannya: <b>cache hit</b>.",
          "Memori menjawab dalam sekitar 1 ms. Database sama sekali tidak disentuh."
        ],
        "labels": {
          "a-c": "get p:42",
          "c-a": "hit"
        },
        "metrics": [
          {
            "label": "Cache hit",
            "value": "1 ms"
          },
          {
            "label": "Read DB",
            "value": "40 ms"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "hit"
        ]
      },
      {
        "title": "Hit rate 90% memangkas beban DB 10×",
        "text": [
          "Produk populer tetap di cache, jadi 9 dari setiap 10 view adalah hit. Porsi itu disebut <b>hit rate</b>.",
          "Hanya 10% miss yang sampai ke database: 200 query per detik, bukan 2,000."
        ],
        "takeaway": "Cek cache, mundur ke database, isi cache di jalan pulang.",
        "subs": {
          "db": "di disk · 200 / s"
        },
        "metrics": [
          {
            "label": "Hit rate",
            "value": "90%"
          },
          {
            "label": "Beban DB",
            "value": "200 / s"
          }
        ],
        "flows": [
          "90% hit",
          "10% miss"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dengan cache-aside, siapa yang menulis nilai ke cache setelah miss?",
        "options": [
          "Database, secara otomatis",
          "Kode aplikasi",
          "Browser user",
          "Tidak ada: cache tetap kosong"
        ],
        "why": "Dalam cache-aside, cache bersifat pasif: app membaca database saat miss dan menaruh hasilnya ke cache sendiri."
      },
      {
        "q": "Sebuah database menerima 5,000 read/s. Kamu menambah cache dengan hit rate 80%. Berapa read/s yang masih sampai ke database?",
        "options": [
          "4,000",
          "1,000",
          "500"
        ],
        "why": "Hanya miss yang sampai ke database: 20% dari 5,000 = 1,000 read per detik."
      }
    ]
  },
  "cache-invalidation": {
    "title": "Data basi dan TTL",
    "summary": "Sebuah toko memotong harga dari $20 ke $15, tapi salinan di cache tetap menampilkan $20 sampai TTL habis atau app menghapusnya saat write.",
    "nodes": {
      "admin": {
        "label": "Admin toko",
        "sub": "mengubah harga"
      },
      "shop": {
        "label": "Pembeli",
        "sub": "melihat produk 42"
      },
      "app": {
        "label": "App server",
        "sub": "cache-aside"
      },
      "cache": {
        "label": "Cache",
        "sub": "p:42 = $20 · TTL 60 s",
        "tag": "redis"
      },
      "db": {
        "label": "Database",
        "sub": "p:42 = $20"
      }
    },
    "edges": {
      "ad-a": "harga baru",
      "s-a": "GET",
      "a-s": "harga",
      "a-c": "get p:42",
      "c-a": "hit",
      "a-d": "UPDATE",
      "d-a": "baris"
    },
    "steps": [
      {
        "title": "Harga di cache dengan TTL 60 detik",
        "text": [
          "Produk 42 seharga $20, dan cache menyimpan salinannya. Setiap key di cache punya <b>TTL</b> (time to live): setelah 60 detik cache membuangnya sendiri.",
          "Pembeli mendapat harga dari memori dalam 1 ms."
        ],
        "metrics": [
          {
            "label": "Harga",
            "value": "$20"
          },
          {
            "label": "TTL",
            "value": "60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ]
      },
      {
        "title": "Admin memotong harga jadi $15",
        "text": [
          "Diskon dimulai. Admin mengatur harga jadi $15, dan app menulisnya ke database, sang <b>source of truth</b>.",
          "Tidak ada yang memberi tahu cache. Cache masih menyimpan $20 hingga 60 detik lagi."
        ],
        "subs": {
          "db": "p:42 = $15"
        },
        "metrics": [
          {
            "label": "Database",
            "value": "$15"
          },
          {
            "label": "Cache",
            "value": "$20"
          }
        ],
        "flows": [
          "$15",
          "UPDATE $15"
        ]
      },
      {
        "title": "Pembeli masih melihat $20",
        "text": [
          "Pembeli berikutnya kena cache dan mendapat $20. Salinan itu bertahan lebih lama dari perubahannya: datanya <b>basi</b> (stale).",
          "Pelanggan melihat satu harga di halaman dan harga lain saat checkout. Tiket support pun berdatangan."
        ],
        "metrics": [
          {
            "label": "Basi selama",
            "value": "hingga 60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ],
        "callout": "Halaman: $20. Checkout: $15?"
      },
      {
        "title": "Solusi 1: TTL habis",
        "text": [
          "Setelah 60 detik key itu <b>expire</b>. Read berikutnya miss, app memuat $15 dari database dan mengisi cache lagi.",
          "TTL lebih pendek berarti lebih sedikit basi tapi lebih banyak miss. TTL adalah seberapa basi yang rela kamu terima."
        ],
        "takeaway": "TTL membatasi berapa lama salinan basi bisa hidup.",
        "subs": {
          "cache": "p:42 = $15 · TTL 60 s"
        },
        "labels": {
          "c-a": "miss",
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Terburuk",
            "value": "basi 60 s"
          }
        ],
        "flows": [
          "miss",
          "baca",
          "$15",
          "set $15"
        ]
      },
      {
        "title": "Solusi 2: hapus key di setiap write",
        "text": [
          "Lebih baik: saat app menulis harga baru, app juga menghapus key di cache. Ini disebut <b>invalidation</b> saat write.",
          "Saat harga berubah lagi, ke $12, salinan lama hilang di request yang sama."
        ],
        "subs": {
          "db": "p:42 = $12",
          "cache": "p:42 dihapus"
        },
        "labels": {
          "a-d": "UPDATE",
          "a-c": "DEL p:42"
        },
        "metrics": [
          {
            "label": "Database",
            "value": "$12"
          },
          {
            "label": "Cache",
            "value": "kosong"
          }
        ],
        "flows": [
          "$12",
          "UPDATE $12",
          "DEL p:42"
        ]
      },
      {
        "title": "Read berikutnya dapat harga baru",
        "text": [
          "Pembeli berikutnya miss, app membaca $12 dan mengisi cache. Waktu basi turun dari hingga 60 s menjadi hampir <b>nol</b>.",
          "Tetap pasang TTL juga, sebagai jaring pengaman kalau suatu saat delete gagal."
        ],
        "takeaway": "Hapus saat write agar data segar; simpan TTL sebagai cadangan.",
        "subs": {
          "cache": "p:42 = $12 · TTL 60 s"
        },
        "labels": {
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Basi selama",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET",
          "baca",
          "$12",
          "set $12",
          "$12"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Cache-mu hanya memakai TTL 10 menit. Seorang user mengganti nama tampilannya. Apa skenario terburuknya?",
        "options": [
          "Nama lama tampil hingga 10 menit",
          "Nama baru hilang",
          "Cache crash",
          "Database tetap menyimpan nama lama"
        ],
        "why": "Database langsung punya nama baru; salinan di cache bisa terus menampilkan nama lama sampai TTL-nya habis."
      },
      {
        "q": "Kenapa tetap memakai TTL walaupun kamu menghapus key di setiap write?",
        "options": [
          "Agar cache hit lebih cepat",
          "Agar tidak butuh database lagi",
          "Kalau delete gagal, salinan basi tetap akan expire"
        ],
        "why": "Delete bisa hilang (crash, error jaringan). TTL menjamin salinan basi apa pun akhirnya mati."
      }
    ]
  },
  "cdn-edge": {
    "title": "CDN: layani dari edge",
    "summary": "Seorang pembeli di Lima memuat foto dari server di Virginia; CDN edge di Lima menyimpan salinan, jadi hanya request pertama yang menempuh perjalanan jauh.",
    "nodes": {
      "user": {
        "label": "Pembeli",
        "sub": "ponsel di Lima"
      },
      "more": {
        "label": "Pembeli lain",
        "sub": "kota yang sama"
      },
      "edge": {
        "label": "CDN edge",
        "sub": "cache kosong",
        "tag": "edge server"
      },
      "origin": {
        "label": "Origin",
        "sub": "photo.jpg"
      }
    },
    "edges": {
      "u-o": "6,000 km",
      "u-e": "GET",
      "e-o": "hanya pertama kali",
      "m-e": "GET"
    },
    "groups": {
      "lima": "Lima, Peru",
      "va": "Virginia, AS"
    },
    "steps": [
      {
        "title": "Setiap foto menyeberangi benua",
        "text": [
          "Sebuah toko online menjalankan servernya di Virginia. Server itu adalah <b>origin</b>: ia menyimpan salinan asli setiap foto produk.",
          "Seorang pembeli di Lima memuat halaman dengan 30 foto. Setiap request menempuh sekitar 6,000 km pulang-pergi."
        ],
        "metrics": [
          {
            "label": "Round trip",
            "value": "180 ms"
          },
          {
            "label": "Foto / halaman",
            "value": "30"
          }
        ],
        "flows": [
          "GET",
          "foto"
        ]
      },
      {
        "title": "Taruh server dekat user",
        "text": [
          "CDN (content delivery network) menjalankan server di ratusan kota. Server yang paling dekat dengan pembeli disebut <b>edge server</b>.",
          "Request pembeli kini pergi ke Lima, beberapa kilometer saja, bukan ke Virginia."
        ],
        "metrics": [
          {
            "label": "Jarak",
            "value": "~10 km"
          }
        ],
        "flows": [
          "GET"
        ]
      },
      {
        "title": "Request pertama pergi ke origin",
        "text": [
          "Edge belum pernah melihat <code>photo.jpg</code>, jadi ia mengambilnya dari Virginia, menyimpan salinan, lalu meneruskannya. Ini CDN <b>pull</b>: ia mengisi dirinya sesuai permintaan.",
          "Pembeli pertama ini tetap menunggu perjalanan jauh."
        ],
        "subs": {
          "edge": "photo.jpg di cache"
        },
        "metrics": [
          {
            "label": "Request pertama",
            "value": "~195 ms"
          }
        ],
        "flows": [
          "GET",
          "miss",
          "foto",
          "foto"
        ]
      },
      {
        "title": "Request berikutnya tetap lokal",
        "text": [
          "Lain kali, edge sudah punya fotonya dan langsung menjawab: <b>edge hit</b>.",
          "15 ms, bukan 180 ms. Untuk halaman dengan 30 foto, itulah beda antara instan dan lamban."
        ],
        "takeaway": "Jarak adalah latency: layani file dari kota tempat user berada.",
        "metrics": [
          {
            "label": "Edge hit",
            "value": "15 ms"
          },
          {
            "label": "Origin",
            "value": "180 ms"
          }
        ],
        "flows": [
          "GET",
          "foto"
        ]
      },
      {
        "title": "Origin nyaris tidak merasakan",
        "text": [
          "Ribuan pembeli di Lima kini mendapat foto dari edge. Origin hanya mengirimnya sekali.",
          "<b>Offload</b> ini keuntungan kedua: origin melayani setiap file kira-kira sekali per kota, bukan sekali per pengunjung."
        ],
        "takeaway": "CDN adalah cache untuk file, ditaruh dekat user: halaman lebih cepat dan origin lebih tenang.",
        "metrics": [
          {
            "label": "Hit di edge",
            "value": "99%"
          },
          {
            "label": "Beban origin",
            "value": "1 per file"
          }
        ],
        "flows": [
          "GET",
          "GET",
          "foto",
          "foto"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah situs video menambahkan CDN. Request mana yang masih lambat?",
        "options": [
          "Setiap request dari tempat jauh",
          "Request pertama untuk sebuah video di setiap edge",
          "Request untuk video populer",
          "Tidak ada: CDN membuat semua request cepat"
        ],
        "why": "CDN pull mengisi sesuai permintaan: request pertama untuk sebuah file di edge pergi ke origin; request berikutnya dilayani secara lokal."
      },
      {
        "q": "Konten mana yang paling diuntungkan oleh CDN?",
        "options": [
          "Saldo bank pribadi seorang user",
          "Gambar produk yang dilihat jutaan orang",
          "One-time password"
        ],
        "why": "CDN unggul untuk file yang diminta banyak orang dan jarang berubah, seperti gambar, video, dan script."
      }
    ]
  }
});
