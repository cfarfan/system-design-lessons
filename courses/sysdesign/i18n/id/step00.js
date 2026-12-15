// Bahasa Indonesia: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "interview-framework": {
    "title": "Rencana 45 menit",
    "summary": "Seorang kandidat mendapat soal \"desain aplikasi berbagi foto\" dan memakai 45 menitnya dalam tujuh langkah tetap, bukan menggambar kotak secara acak.",
    "nodes": {
      "ask": {
        "label": "\"Desain app berbagi foto\"",
        "sub": "seluruh soalnya"
      },
      "req": {
        "label": "Requirement",
        "sub": "~5 mnt · fitur, skala",
        "tag": "langkah 1"
      },
      "est": {
        "label": "Estimasi",
        "sub": "~5 mnt · angka kasar",
        "tag": "langkah 2"
      },
      "api": {
        "label": "API",
        "sub": "~4 mnt · daftar call",
        "tag": "langkah 3"
      },
      "data": {
        "label": "Model data",
        "sub": "~3 mnt · tabel",
        "tag": "langkah 4"
      },
      "hld": {
        "label": "Desain high-level",
        "sub": "~10 mnt · kotak, panah",
        "tag": "langkah 5"
      },
      "deep": {
        "label": "Deep dive",
        "sub": "~13 mnt · satu bagian sulit",
        "tag": "langkah 6"
      },
      "bott": {
        "label": "Bottleneck",
        "sub": "~5 mnt · apa yang rusak",
        "tag": "langkah 7"
      }
    },
    "edges": {},
    "groups": {
      "agree": "Bagian 1 · Sepakati masalahnya · ~17 mnt",
      "design": "Bagian 2 · Desain dan pertahankan · ~28 mnt"
    },
    "steps": [
      {
        "title": "Satu soal samar, 45 menit",
        "text": [
          "Pewawancara mengucapkan satu kalimat: \"Desain aplikasi berbagi foto.\" Lalu waktu mulai berjalan.",
          "Kesalahan umum adalah langsung menggambar server di menit pertama. <b>Framework</b> tetap berisi tujuh langkah memberi tahu apa yang dilakukan berikutnya, jadi kamu tidak pernah membeku dan tidak pernah melantur."
        ],
        "takeaway": "Wawancara menguji cara kamu berpikir, bukan satu jawaban benar.",
        "metrics": [
          {
            "label": "Waktu",
            "value": "0 / 45 mnt"
          }
        ]
      },
      {
        "title": "Langkah 1: sebenarnya kita membangun apa?",
        "text": [
          "Bertanya dulu sebelum mendesain. Fitur mana yang penting: upload, feed, follow? Berapa banyak user? Apakah boleh foto baru muncul beberapa detik terlambat?",
          "Jawaban-jawaban ini adalah <b>requirement</b>: apa yang dilakukan app, serta seberapa cepat dan andal app itu harus berjalan."
        ],
        "metrics": [
          {
            "label": "Waktu",
            "value": "5 / 45 mnt"
          }
        ],
        "flows": [
          "pertanyaan"
        ],
        "callout": "Jawaban: upload, feed, follow. 10M user harian."
      },
      {
        "title": "Langkah 2: angka kasar",
        "text": [
          "Ubah jumlah user menjadi request per detik dan storage per tahun. <b>Estimasi</b> ini butuh beberapa menit dengan angka bulat.",
          "Hasilnya memberi tahu apakah satu database cukup atau kamu butuh cache dan banyak server."
        ],
        "subs": {
          "est": "~2,300 read/s, 730 TB/thn"
        },
        "metrics": [
          {
            "label": "Waktu",
            "value": "10 / 45 mnt"
          }
        ],
        "flows": [
          "10M user"
        ]
      },
      {
        "title": "Langkah 3–4: call dan tabel",
        "text": [
          "Tulis beberapa call <b>API</b> yang dibutuhkan app, seperti <code>uploadPhoto</code> dan <code>getFeed</code>, lalu tabel di baliknya: users, photos, follows.",
          "Sekarang kamu dan pewawancara sepakat soal masalahnya. Sekitar 17 menit sudah lewat, dan itu wajar."
        ],
        "takeaway": "Bagian 1 selesai saat kalian berdua sepakat apa yang dibangun.",
        "metrics": [
          {
            "label": "Waktu",
            "value": "17 / 45 mnt"
          }
        ],
        "flows": [
          "cakupan",
          "call"
        ]
      },
      {
        "title": "Langkah 5: gambaran besar",
        "text": [
          "Gambar <b>desain high-level</b>: client, load balancer, app server, database, storage foto, cache. Telusuri satu upload dan satu request feed di dalamnya.",
          "Buat tetap sederhana. Setiap kotak harus menjawab satu requirement dari langkah 1."
        ],
        "metrics": [
          {
            "label": "Waktu",
            "value": "27 / 45 mnt"
          }
        ],
        "flows": [
          "tabel"
        ]
      },
      {
        "title": "Langkah 6: dalami satu bagian sulit",
        "text": [
          "Pilih bagian yang paling sulit untuk app ini, sering kali yang ditanyakan pewawancara. Untuk foto, itu adalah membangun feed dengan cepat.",
          "<b>Deep dive</b> ini adalah saat kamu membandingkan opsi dan menjelaskan trade-off yang kamu pilih."
        ],
        "metrics": [
          {
            "label": "Waktu",
            "value": "40 / 45 mnt"
          }
        ],
        "flows": [
          "feed"
        ],
        "callout": "Bangun feed saat write atau saat read?"
      },
      {
        "title": "Langkah 7: apa yang rusak duluan?",
        "text": [
          "Akhiri dengan menyebut <b>bottleneck</b>: satu database tunggal, akun selebriti yang ramai, region yang lambat. Jelaskan cara memperbaiki masing-masing.",
          "Tujuh langkah, 45 menit, dan pewawancara melihat setiap keputusan yang kamu buat."
        ],
        "takeaway": "Sepakati masalahnya (~17 mnt), lalu desain dan pertahankan (~28 mnt).",
        "metrics": [
          {
            "label": "Waktu",
            "value": "45 / 45 mnt"
          }
        ],
        "flows": [
          "risiko"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kamu diminta \"mendesain aplikasi chat.\" Apa yang kamu lakukan di lima menit pertama?",
        "options": [
          "Menggambar server dan database yang kamu pakai di kantor lama",
          "Bertanya fitur mana yang penting dan berapa user yang diharapkan",
          "Menjelaskan cara kerja WebSocket secara detail",
          "Langsung menghitung storage per tahun"
        ],
        "why": "Requirement datang lebih dulu: setiap angka dan kotak berikutnya bergantung pada apa yang kamu bangun dan untuk berapa banyak orang."
      },
      {
        "q": "Sudah menit 30 dan pewawancara bertanya bagaimana pengiriman pesan bekerja saat offline. Ini langkah yang mana?",
        "options": [
          "Requirement",
          "Model data",
          "Deep dive"
        ],
        "why": "Deep dive mengambil satu bagian sulit dari desain dan menelusuri opsi serta trade-off-nya secara detail."
      }
    ]
  },
  "back-of-envelope": {
    "title": "Hitungan back-of-the-envelope",
    "summary": "Ubah \"10 juta user harian\" menjadi read per detik dan terabyte per tahun, dan biarkan dua angka itu memilih building block-nya.",
    "nodes": {
      "users": {
        "label": "User harian",
        "sub": "10M, masing-masing 20 view"
      },
      "avg": {
        "label": "Rata-rata read",
        "sub": "?"
      },
      "peak": {
        "label": "Read puncak",
        "sub": "?"
      },
      "cache": {
        "label": "Cache + replika",
        "sub": "melayani read"
      },
      "ups": {
        "label": "Upload",
        "sub": "1M foto per hari"
      },
      "day": {
        "label": "Per hari",
        "sub": "?"
      },
      "year": {
        "label": "Per tahun",
        "sub": "?"
      },
      "obj": {
        "label": "Object storage",
        "sub": "menyimpan foto"
      }
    },
    "edges": {
      "u-a": "÷ 86,400 s",
      "a-p": "× 5",
      "u-d": "× 2 MB",
      "d-y": "× 365"
    },
    "steps": [
      {
        "title": "Dua angka dari requirement",
        "text": [
          "Pewawancara bilang: 10 juta orang memakai app setiap hari, masing-masing melihat sekitar 20 foto, dan bersama-sama mereka mengupload 1 juta foto.",
          "Hitungan cepat dengan angka bulat ini disebut estimasi <b>back-of-the-envelope</b>. Kamu mencari orde besaran yang benar, bukan angka persis."
        ],
        "metrics": [
          {
            "label": "User harian",
            "value": "10M"
          },
          {
            "label": "Upload / hari",
            "value": "1M"
          }
        ]
      },
      {
        "title": "Per hari → per detik",
        "text": [
          "10M user × 20 view = 200M read per hari. Satu hari punya 86,400 detik; bulatkan jadi <b>~100,000</b> supaya bisa dihitung di kepala.",
          "200M ÷ 86,400 ≈ 2,300 read setiap detik, rata-rata."
        ],
        "subs": {
          "avg": "≈ 2,300 / s"
        },
        "metrics": [
          {
            "label": "Rata-rata read",
            "value": "≈ 2,300 / s"
          }
        ],
        "flows": [
          "200M/hari"
        ]
      },
      {
        "title": "Rencanakan untuk jam sibuk",
        "text": [
          "Traffic tidak datar: malam hari dan acara besar membawa lonjakan. <b>Faktor puncak</b> sekitar 5× adalah tebakan aman kalau tidak ada yang memberimu angka.",
          "Jadi sistem harus menangani sekitar 12,000 read per detik."
        ],
        "takeaway": "Ukur untuk puncak, bukan rata-rata.",
        "subs": {
          "peak": "≈ 12,000 / s"
        },
        "metrics": [
          {
            "label": "Rata-rata",
            "value": "2,300 / s"
          },
          {
            "label": "Puncak",
            "value": "≈ 12,000 / s"
          }
        ],
        "flows": [
          "2,300/s"
        ]
      },
      {
        "title": "Storage per tahun",
        "text": [
          "Setiap foto sekitar 2 MB. 1M foto × 2 MB = 2 TB data baru setiap hari.",
          "Dikali 365 hari jadi sekitar 730 TB per tahun. <b>Pertumbuhan storage</b> itu jauh melebihi kapasitas satu disk database."
        ],
        "subs": {
          "day": "2 TB",
          "year": "≈ 730 TB"
        },
        "metrics": [
          {
            "label": "Data baru / hari",
            "value": "2 TB"
          },
          {
            "label": "Per tahun",
            "value": "≈ 730 TB"
          }
        ],
        "flows": [
          "1M foto",
          "2 TB"
        ]
      },
      {
        "title": "Angka memilih komponennya",
        "text": [
          "12,000 read/s terlalu banyak untuk satu database, jadi kamu menambah cache dan read replica. 730 TB file per tahun tempatnya di object storage, bukan di baris database.",
          "Hanya 12 upload per detik yang masuk, jadi app ini <b>read-heavy</b>: sekitar 200 read untuk setiap write."
        ],
        "takeaway": "Angka kasar mengubah soal samar menjadi building block yang konkret.",
        "metrics": [
          {
            "label": "Read : write",
            "value": "≈ 200 : 1"
          }
        ],
        "flows": [
          "12k/s",
          "730 TB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah service menerima 50M request per hari. Kira-kira berapa per detik rata-rata?",
        "options": [
          "≈ 50 / s",
          "≈ 580 / s",
          "≈ 5,800 / s",
          "≈ 50,000 / s"
        ],
        "why": "Bagi dengan ~86,400 detik per hari (≈ 100,000 untuk hitungan di kepala): 50M ÷ 86,400 ≈ 580 per detik."
      },
      {
        "q": "Estimasimu menunjukkan 300 TB video baru per tahun dan 5,000 read/s. Apa yang pertama kali diberitahu angka storage itu?",
        "options": [
          "Simpan file di object storage, bukan di database",
          "Tambah lebih banyak app server",
          "Pakai bahasa pemrograman yang lebih cepat"
        ],
        "why": "Ratusan terabyte file besar tempatnya di object storage yang murah dan scalable; database hanya menyimpan metadata."
      }
    ]
  }
});
