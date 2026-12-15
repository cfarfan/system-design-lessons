// Bahasa Indonesia: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "token-bucket": {
    "title": "Rate limiting dengan token bucket",
    "summary": "Bucket berisi 10 token yang diisi ulang 5 per detik membiarkan client melonjak sedikit, lalu menahannya di 5 request per detik.",
    "nodes": {
      "cl": {
        "label": "App client",
        "sub": "satu API key"
      },
      "lim": {
        "label": "Rate limiter",
        "sub": "di gateway"
      },
      "api": {
        "label": "Orders API",
        "sub": "kerja sebenarnya"
      },
      "refill": {
        "label": "Isi ulang",
        "sub": "+5 token/s"
      },
      "t0": {
        "label": ""
      },
      "t1": {
        "label": ""
      },
      "t2": {
        "label": ""
      },
      "t3": {
        "label": ""
      },
      "t4": {
        "label": ""
      },
      "t5": {
        "label": ""
      },
      "t6": {
        "label": ""
      },
      "t7": {
        "label": ""
      },
      "t8": {
        "label": ""
      },
      "t9": {
        "label": ""
      },
      "rule": {
        "label": "Burst ≤ 10 · rata-rata ≤ 5/s",
        "sub": "ukuran bucket · laju isi ulang"
      }
    },
    "edges": {
      "c-l": "request",
      "l-a": "diizinkan",
      "take": "ambil 1",
      "fill": "tambah"
    },
    "groups": {
      "g-bucket": "Bucket · maks 10"
    },
    "steps": [
      {
        "title": "Satu bucket per client",
        "text": [
          "Sebuah API publik memberi setiap client <b>token bucket</b>: hingga 10 token, diisi ulang 5 per detik. Awalnya penuh.",
          "Limiter mengecek bucket sebelum request apa pun sampai ke API sebenarnya."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "10 / 10"
          },
          {
            "label": "Isi ulang",
            "value": "5/s"
          }
        ]
      },
      {
        "title": "Setiap request memakai satu token",
        "text": [
          "Sebuah request datang. Limiter mengambil satu token dari bucket dan meloloskan request-nya. Tersisa sembilan token.",
          "Tak ada counter bersama per detik, tak ada penyelarasan jam: cukup \"ada token?\""
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "9 / 10"
          }
        ],
        "flows": [
          "req",
          "token",
          "ok"
        ]
      },
      {
        "title": "Burst 20 request menguras bucket",
        "text": [
          "Sekarang sebuah script buggy menembakkan 20 request di saat yang sama. 10 pertama masing-masing menemukan token dan lolos. Inilah jatah <b>burst</b>: lonjakan singkat tidak masalah."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "0 / 10"
          },
          {
            "label": "Lolos",
            "value": "10"
          }
        ],
        "flows": [
          "20 req",
          null,
          "10 ok"
        ]
      },
      {
        "title": "Bucket kosong: 429",
        "text": [
          "10 request lainnya menemukan bucket kosong. Limiter langsung menjawab <code>429 Too Many Requests</code>, dan Orders API tak pernah melihatnya. Client diberi tahu kapan harus mencoba lagi."
        ],
        "takeaway": "Tak ada token, tak ada request: ditolak sebelum memakan biaya apa pun.",
        "metrics": [
          {
            "label": "Token",
            "value": "0 / 10"
          },
          {
            "label": "Ditolak",
            "value": "10"
          }
        ],
        "flows": [
          "req",
          "429"
        ],
        "callout": "429 · Retry-After: 1"
      },
      {
        "title": "Sedetik kemudian: 5 token kembali",
        "text": [
          "Bucket <b>diisi ulang</b> dengan stabil 5 token per detik, tak pernah lebih dari 10. Setelah satu detik, 5 retry bisa lolos; setelah dua detik bucket penuh lagi."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "5 / 10"
          },
          {
            "label": "Penuh lagi dalam",
            "value": "1 s"
          }
        ],
        "flows": [
          "+5"
        ]
      },
      {
        "title": "Dua angka, dua janji",
        "text": [
          "Ukuran bucket menentukan seberapa besar burst boleh terjadi; laju isi ulang menentukan rata-rata jangka panjang. Client yang tetap di 5 request per detik tak pernah melihat 429. Client yang membanjiri mendapat 10 lolos, lalu 5 per detik."
        ],
        "takeaway": "Token bucket: kapasitas = burst yang diizinkan, laju isi ulang = rata-rata yang diizinkan.",
        "metrics": [
          {
            "label": "Burst",
            "value": "10"
          },
          {
            "label": "Stabil",
            "value": "5/s"
          }
        ],
        "flows": [
          "5/s",
          null,
          "+5/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah bucket menampung 100 token dan diisi ulang 10 per detik. Client sudah diam semenit, lalu mengirim 150 request sekaligus. Berapa yang langsung lolos?",
        "options": [
          "10",
          "100",
          "150",
          "600"
        ],
        "why": "Bucket tak pernah menampung lebih dari kapasitasnya, berapa lama pun client menunggu. 100 lolos; sisanya mendapat 429 sampai token terisi lagi."
      },
      {
        "q": "Kamu ingin mengizinkan rata-rata 1,000 request per menit tapi mencegah client mengirim semua 1,000 di detik pertama. Apa yang kamu atur?",
        "options": [
          "Naikkan laju isi ulang",
          "Kecilkan kapasitas bucket, pertahankan laju isi ulang",
          "Hapus bucket dan hitung per menit",
          "Tambah lebih banyak API server"
        ],
        "why": "Kapasitas membatasi burst; laju isi ulang menentukan rata-rata. Bucket lebih kecil dengan laju isi ulang yang sama menjaga rata-rata dan membatasi lonjakan."
      }
    ]
  },
  "circuit-breaker": {
    "title": "Circuit breaker",
    "summary": "Penyedia pembayaran yang lambat mengikat setiap thread checkout dengan timeout 5 s, sampai sebuah breaker berhenti memanggilnya dan gagal dengan cepat.",
    "nodes": {
      "ck": {
        "label": "Service checkout",
        "sub": "menangani order"
      },
      "th": {
        "label": "Thread pool",
        "sub": "15 / 200 sibuk"
      },
      "br": {
        "label": "Circuit breaker",
        "sub": "CLOSED · call lewat"
      },
      "pv": {
        "label": "Penyedia bayar",
        "sub": "menjawab dalam 300 ms"
      },
      "fb": {
        "label": "Fallback",
        "sub": "\"Pembayaran tertunda, kami akan kirim email\""
      }
    },
    "edges": {
      "ck-pv": "tagih",
      "ck-br": "tagih",
      "br-pv": "call"
    },
    "steps": [
      {
        "title": "Dependency yang sehat",
        "text": [
          "Checkout sebuah toko online memanggil penyedia pembayaran eksternal untuk setiap order. Di hari normal ia menjawab dalam 300 ms, dan hanya 15 dari 200 thread request yang sibuk pada satu waktu."
        ],
        "metrics": [
          {
            "label": "Penyedia",
            "value": "300 ms"
          },
          {
            "label": "Thread sibuk",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "tagih",
          "ok"
        ]
      },
      {
        "title": "Penyedia melambat, dan menyeretmu bersamanya",
        "text": [
          "Penyedia sedang bermasalah: call kini menggantung sampai timeout 5 s milikmu. Setiap call yang menunggu memegang satu thread, jadi dalam hitungan detik semua 200 macet. Bahkan halaman yang tak menyentuh pembayaran berhenti dimuat.",
          "Satu dependency yang lambat menjatuhkan seluruh toko: <b>cascading failure</b>."
        ],
        "subs": {
          "pv": "macet sampai timeout 5 s",
          "th": "200 / 200 sibuk"
        },
        "metrics": [
          {
            "label": "Penyedia",
            "value": "timeout 5 s"
          },
          {
            "label": "Thread sibuk",
            "value": "200 / 200"
          }
        ],
        "flows": [
          "tagih",
          "timeout 5 s"
        ]
      },
      {
        "title": "Pasang breaker di jalurnya",
        "text": [
          "Bungkus call itu dengan <b>circuit breaker</b>. Ia menghitung hasil terbaru. Setelah 5 kegagalan berturut-turut ia trip: state berubah dari CLOSED ke OPEN, seperti sekring di rumahmu."
        ],
        "takeaway": "Breaker mengawasi kegagalan dan trip sebelum thread habis.",
        "subs": {
          "br": "5 gagal → OPEN"
        },
        "metrics": [
          {
            "label": "Gagal beruntun",
            "value": "5 / 5"
          }
        ],
        "flows": [
          "gagal"
        ]
      },
      {
        "title": "Open: gagal cepat, bahkan tak memanggil",
        "text": [
          "Selama OPEN, breaker menolak call pembayaran dalam 1 ms tanpa menyentuh penyedia. Checkout menampilkan <b>fallback</b>: order disimpan sebagai \"pembayaran tertunda\" dan dicoba lagi nanti. Thread kembali bebas, dan bagian toko lainnya berjalan."
        ],
        "subs": {
          "br": "OPEN · tolak dalam 1 ms",
          "th": "12 / 200 sibuk"
        },
        "metrics": [
          {
            "label": "Waktu balas",
            "value": "1 ms"
          },
          {
            "label": "Thread sibuk",
            "value": "12 / 200"
          }
        ],
        "flows": [
          "tagih",
          "gagal cepat"
        ]
      },
      {
        "title": "Half-open: kirim satu request uji",
        "text": [
          "Setelah 30 s breaker menjadi <b>HALF-OPEN</b> dan meloloskan satu call percobaan. Yang lain tetap mendapat kegagalan cepat. Kalau percobaan gagal, breaker terbuka lagi selama 30 s."
        ],
        "subs": {
          "br": "HALF-OPEN · 1 uji",
          "pv": "menjawab dalam 300 ms"
        },
        "metrics": [
          {
            "label": "Terbuka selama",
            "value": "30 s"
          }
        ],
        "flows": [
          "uji",
          "300 ms ok"
        ],
        "callout": "Tunggu 30 s, lalu coba satu call saja"
      },
      {
        "title": "Sehat lagi: tutup sirkuitnya",
        "text": [
          "Percobaan berhasil, jadi breaker menutup dan traffic mengalir normal. Toko selamat dari gangguan dengan error cepat alih-alih situs yang membeku, dan pulih tanpa ada yang menekan saklar."
        ],
        "takeaway": "Closed → open saat gagal → half-open setelah jeda → closed saat percobaan berhasil.",
        "subs": {
          "br": "CLOSED · call lewat",
          "th": "15 / 200 sibuk"
        },
        "metrics": [
          {
            "label": "Penyedia",
            "value": "300 ms"
          },
          {
            "label": "Thread sibuk",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "tagih",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Service rekomendasimu mulai timeout. Halaman produk menunggunya dan seluruh situs melambat. Apa yang dilakukan circuit breaker pada call itu?",
        "options": [
          "Membuat service rekomendasi lebih cepat",
          "Me-retry setiap call 3 kali supaya akhirnya berhasil",
          "Berhenti memanggilnya sebentar dan menampilkan halaman tanpa rekomendasi",
          "Me-restart service rekomendasi"
        ],
        "why": "Breaker tak bisa memperbaiki dependency; ia membatasi kerusakan dengan gagal cepat dan membiarkanmu menyajikan fallback."
      },
      {
        "q": "Kenapa breaker hanya meloloskan SATU request di state half-open?",
        "options": [
          "Untuk menguji pemulihan tanpa membanjiri service yang mungkin masih sakit",
          "Karena penyedia hanya menerima satu request",
          "Untuk menghemat biaya call API",
          "Karena half-open berarti separuh traffic"
        ],
        "why": "Service yang sedang kesulitan bisa tumbang lagi oleh gelombang traffic penuh. Satu probe memberi tahu apakah aman membuka gerbang lagi."
      }
    ]
  },
  "idempotency-keys": {
    "title": "Idempotency key membuat retry aman",
    "summary": "Tagihan $49 berhasil tapi balasannya hilang; app melakukan retry, dan sebuah key memastikan kartu ditagih sekali.",
    "nodes": {
      "app": {
        "label": "App belanja",
        "sub": "di kereta"
      },
      "api": {
        "label": "Payments API",
        "sub": "server-mu"
      },
      "card": {
        "label": "Jaringan kartu",
        "sub": "memindahkan uang"
      },
      "ks": {
        "label": "Key store",
        "sub": "key → hasil tersimpan"
      },
      "rule": {
        "label": "Key sama → jawaban sama",
        "sub": "key disimpan 24 jam"
      }
    },
    "edges": {
      "a-p": "bayar $49",
      "p-c": "tagih",
      "p-k": "key?"
    },
    "steps": [
      {
        "title": "Tagihan berhasil, balasannya hilang",
        "text": [
          "Kamu menekan \"Bayar $49\" di kereta. Server berhasil menagih kartu, tapi kereta masuk terowongan dan balasannya tak pernah sampai ke ponselmu. App hanya melihat <b>timeout</b>.",
          "Sudah bayar atau belum? App tak bisa tahu."
        ],
        "metrics": [
          {
            "label": "Ditagih",
            "value": "$49"
          }
        ],
        "flows": [
          "$49",
          "tagih",
          "ok",
          "hilang"
        ],
        "callout": "Request timeout. Coba lagi?"
      },
      {
        "title": "Retry buta menagih dua kali",
        "text": [
          "App melakukan hal yang masuk akal dan retry. Server melihat sesuatu yang tampak seperti pembayaran baru dan menagih kartu lagi. Pelanggan membayar $98 untuk satu order dan menelepon support."
        ],
        "takeaway": "Jaringan gagal setelah kerja selesai, jadi retry tak terhindarkan.",
        "metrics": [
          {
            "label": "Ditagih",
            "value": "$98"
          }
        ],
        "flows": [
          "retry $49",
          "tagih"
        ]
      },
      {
        "title": "Kirim key bersama request",
        "text": [
          "Perbaikannya: saat kamu menekan Bayar, app membuat satu <b>idempotency key</b> acak untuk pembelian ini dan mengirimnya di setiap percobaan. Server mencari key itu lebih dulu. Key baru: tagih kartu dan simpan hasilnya di bawah key itu."
        ],
        "subs": {
          "ks": "7f3a → ditagih $49"
        },
        "metrics": [
          {
            "label": "Ditagih",
            "value": "$49"
          }
        ],
        "flows": [
          "key 7f3a",
          "baru?",
          "tagih",
          "simpan"
        ],
        "callout": "Idempotency-Key: 7f3a…"
      },
      {
        "title": "Retry menemukan key-nya",
        "text": [
          "Balasannya hilang lagi, jadi app retry dengan key yang sama. Server menemukan 7f3a di store dan mengembalikan jawaban tersimpan. Ia tak pernah memanggil jaringan kartu, jadi pelanggan tetap membayar $49 sekali."
        ],
        "takeaway": "Key sama, hasil sama: retry menjadi pengulangan yang tak berbahaya.",
        "metrics": [
          {
            "label": "Ditagih",
            "value": "$49"
          },
          {
            "label": "Call kartu",
            "value": "1"
          }
        ],
        "flows": [
          "retry 7f3a",
          "lookup",
          "ketemu",
          "lunas $49"
        ]
      },
      {
        "title": "Retry sesukamu",
        "text": [
          "Sekarang app bisa retry sesering yang ia mau. Key hidup selama 24 jam, cukup lama untuk retry apa pun. Operasi yang memberi hasil sama berapa kali pun dijalankan disebut <b>idempotent</b>."
        ],
        "metrics": [
          {
            "label": "Retry",
            "value": "3"
          },
          {
            "label": "Ditagih",
            "value": "$49"
          }
        ],
        "flows": [
          "retry",
          "lunas $49"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Di mana idempotency key sebaiknya dibuat?",
        "options": [
          "Di server, untuk setiap request yang diterima",
          "Di client, sekali per aksi user, dipakai ulang di setiap retry",
          "Di client, baru untuk setiap retry",
          "Oleh jaringan kartu"
        ],
        "why": "Key harus mengidentifikasi niatnya (\"pembelian ini\"), jadi client membuatnya sekali dan mengirim key yang sama di setiap retry."
      },
      {
        "q": "Request mana yang sudah idempotent tanpa key apa pun?",
        "options": [
          "POST /charge amount=49",
          "PUT /users/42/email = \"a@b.com\"",
          "POST /orders",
          "POST /counter/increment"
        ],
        "why": "Mengatur nilai ke hal yang sama dua kali menghasilkan state yang sama. Membuat, menagih, atau menambah counter mengubah state di setiap call."
      }
    ]
  }
});
