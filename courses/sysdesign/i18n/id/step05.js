// Bahasa Indonesia: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cap-partition": {
    "title": "CAP: saat jaringan terbelah",
    "summary": "Dua data center kehilangan link di antara keduanya, dan kamu harus memilih: tolak write atau terima di kedua sisi lalu rekonsiliasi nanti.",
    "nodes": {
      "rule": {
        "label": "Pilih per jenis data",
        "sub": "uang → tolak (C) · like → terima (A)"
      },
      "east": {
        "label": "Salinan Timur",
        "sub": "saldo $100"
      },
      "west": {
        "label": "Salinan Barat",
        "sub": "saldo $100"
      },
      "ue": {
        "label": "User Timur",
        "sub": "kirim write"
      },
      "uw": {
        "label": "User Barat",
        "sub": "kirim write"
      }
    },
    "edges": {
      "rep": "replikasi",
      "cut": "link putus",
      "heal": "link pulih",
      "ue-e": "write",
      "uw-w": "write"
    },
    "groups": {
      "g-east": "Data center Timur",
      "g-west": "Data center Barat"
    },
    "steps": [
      {
        "title": "Dua salinan, selalu sinkron",
        "text": [
          "Sebuah bank menyimpan salinan setiap rekening di dua data center. Setiap write mendarat di salinan terdekat dan <b>direplikasi</b> ke yang lain lewat link privat, jadi keduanya selalu menunjukkan $100."
        ],
        "metrics": [
          {
            "label": "Salinan",
            "value": "2"
          },
          {
            "label": "Link",
            "value": "hidup"
          }
        ],
        "flows": [
          "write",
          "salin"
        ]
      },
      {
        "title": "Link di antara keduanya putus",
        "text": [
          "Kabel fiber putus dan membelah jaringan. Kedua data center masih jalan dan masih menerima traffic user, tapi tak bisa saling bicara. Itulah <b>network partition</b>.",
          "Partition bukan pilihan: di skala besar, ia pasti terjadi. Satu-satunya pertanyaan adalah apa yang dilakukan tiap sisi berikutnya."
        ],
        "metrics": [
          {
            "label": "Link",
            "value": "putus"
          }
        ],
        "callout": "Timur tak terjangkau. Mati, atau cuma jauh?"
      },
      {
        "title": "Pilihan 1: tetap konsisten, tolak write",
        "text": [
          "Barat tak bisa memastikan apa yang diterima Timur, jadi ia menolak write sampai link pulih. User yang mencoba menarik $80 mendapat error, bukan saldo yang mungkin salah.",
          "Itulah pilihan <b>CP</b>: selalu benar, kadang tak tersedia."
        ],
        "takeaway": "Konsisten (CP): satu jawaban benar, tapi sebagian user melihat error.",
        "subs": {
          "west": "read-only sampai pulih"
        },
        "metrics": [
          {
            "label": "Write Barat",
            "value": "ditolak"
          },
          {
            "label": "Saldo",
            "value": "selalu benar"
          }
        ],
        "flows": [
          "-$80",
          "error"
        ]
      },
      {
        "title": "Pilihan 2: tetap tersedia, terima di kedua sisi",
        "text": [
          "Sekarang bayangkan counter like. Kedua sisi terus menerima like, jadi tak ada yang melihat error, tapi Timur dan Barat kini menunjukkan angka berbeda.",
          "Itulah pilihan <b>AP</b>: selalu menjawab, kadang basi."
        ],
        "takeaway": "Tersedia (AP): setiap request dijawab, salinan makin berbeda.",
        "subs": {
          "east": "like 1,041",
          "west": "like 1,038"
        },
        "metrics": [
          {
            "label": "Write",
            "value": "diterima"
          },
          {
            "label": "Salinan",
            "value": "berbeda"
          }
        ],
        "flows": [
          "+1",
          "+1"
        ]
      },
      {
        "title": "Link pulih: rekonsiliasi",
        "text": [
          "Saat fiber diperbaiki, kedua sisi bertukar apa yang terlewat lalu menggabungkannya. Like mudah digabung: jumlahkan kedua sisi. <b>Rekonsiliasi</b> ini adalah harga memilih availability."
        ],
        "subs": {
          "east": "like 1,044",
          "west": "like 1,044"
        },
        "metrics": [
          {
            "label": "Link",
            "value": "hidup"
          },
          {
            "label": "Salinan",
            "value": "sepakat lagi"
          }
        ],
        "flows": [
          "+6",
          "+3"
        ]
      },
      {
        "title": "Pilih per jenis data",
        "text": [
          "<b>CAP</b> (consistency, availability, partition tolerance) bukan satu saklar untuk seluruh perusahaan. Saldo yang tak boleh salah memilih konsistensi; counter yang boleh meleset sebentar memilih availability.",
          "Tanyakan: mana yang lebih menyakitkan saat terbelah, error atau angka yang salah?"
        ],
        "takeaway": "Saat partition, kamu menjaga konsistensi atau availability, bukan keduanya."
      }
    ],
    "quiz": [
      {
        "q": "Sebuah partition membelah dua region-mu. Service-mu menyimpan reservasi kursi pesawat. Pilihan mana yang cocok?",
        "options": [
          "Terima booking di kedua sisi dan gabungkan nanti",
          "Tolak booking di sisi yang tak bisa menjangkau sisi lain",
          "Terus terima, lalu hapus booking yang lebih baru",
          "Matikan replikasi selamanya"
        ],
        "why": "Dua orang memegang kursi yang sama lebih buruk dari error singkat, jadi kursi memilih konsistensi (CP)."
      },
      {
        "q": "Data mana yang paling cocok untuk pilihan tersedia (AP)?",
        "options": [
          "Transfer bank",
          "Stok item terakhir",
          "Jumlah view sebuah video",
          "Username yang unik"
        ],
        "why": "Jumlah view boleh meleset sebentar dan mudah digabung dengan menjumlahkan; yang lain rusak kalau dua sisi tak sepakat."
      }
    ]
  },
  "strong-vs-eventual": {
    "title": "Konsistensi strong vs eventual",
    "summary": "Satu komentar, tiga salinan di tiga benua: tunggu semuanya (200 ms) atau jawab langsung (8 ms) dan biarkan mereka menyusul.",
    "nodes": {
      "you": {
        "label": "Kamu",
        "sub": "posting komentar"
      },
      "pri": {
        "label": "Primary",
        "sub": "Virginia"
      },
      "fra": {
        "label": "Frankfurt",
        "sub": "replika"
      },
      "tok": {
        "label": "Tokyo",
        "sub": "replika"
      },
      "friend": {
        "label": "Teman",
        "sub": "membaca di Tokyo"
      }
    },
    "edges": {
      "w": "write",
      "ack": "ack",
      "r1": "salin",
      "r2": "salin",
      "rd": "read"
    },
    "steps": [
      {
        "title": "Satu write, tiga salinan",
        "text": [
          "Kamu memposting komentar dari ponselmu. Write pergi ke database <b>primary</b> di Virginia (leader dari langkah 3), yang menyimpan replika (follower-nya) di Frankfurt dan Tokyo agar pembaca di sana mendapat jawaban cepat.",
          "Kapan primary sebaiknya bilang \"tersimpan\"?"
        ],
        "metrics": [
          {
            "label": "Salinan",
            "value": "3"
          }
        ],
        "flows": [
          "komentar"
        ]
      },
      {
        "title": "Strong: tunggu setiap salinan",
        "text": [
          "Dengan <b>strong consistency</b>, primary mengirim komentar ke kedua replika dan menunggu sampai masing-masing mengonfirmasi. Baru setelah itu ia memberi ack padamu.",
          "Menyeberangi samudra dua kali itu lambat: tap-mu butuh 200 ms untuk kembali."
        ],
        "takeaway": "Strong: ack hanya setelah setiap salinan punya write-nya.",
        "subs": {
          "fra": "sudah ada komentar",
          "tok": "sudah ada komentar"
        },
        "metrics": [
          {
            "label": "Waktu ack",
            "value": "200 ms"
          }
        ],
        "flows": [
          "salin",
          "salin",
          "ok",
          null,
          "tersimpan"
        ]
      },
      {
        "title": "Hasilnya: tak ada yang membaca data lama",
        "text": [
          "Temanmu di Tokyo langsung membuka post itu. Tokyo sudah punya komentarnya, karena ack menunggunya. Setiap pembaca, di mana pun, melihat write terbaru."
        ],
        "metrics": [
          {
            "label": "Waktu ack",
            "value": "200 ms"
          },
          {
            "label": "Read basi",
            "value": "0"
          }
        ],
        "flows": [
          "read",
          "komentar"
        ]
      },
      {
        "title": "Eventual: ack sekarang, salin nanti",
        "text": [
          "Dengan <b>eventual consistency</b>, primary menyimpan secara lokal dan langsung memberi ack. Salinan ke Frankfurt dan Tokyo menyusul kemudian, di latar belakang.",
          "Tap-mu kembali dalam 8 ms."
        ],
        "subs": {
          "fra": "sedang menyusul",
          "tok": "sedang menyusul"
        },
        "metrics": [
          {
            "label": "Waktu ack",
            "value": "8 ms"
          }
        ],
        "flows": [
          "tersimpan",
          "salin",
          "salin"
        ]
      },
      {
        "title": "Biayanya: jendela basi yang singkat",
        "text": [
          "Kalau temanmu membaca Tokyo selama ~300 ms sebelum salinan tiba, komentarnya belum ada. Sesaat kemudian, ada. Salinan sepakat <b>pada akhirnya</b>, tidak seketika."
        ],
        "takeaway": "Eventual: ack cepat, tapi pembaca bisa sebentar melihat data lama.",
        "metrics": [
          {
            "label": "Waktu ack",
            "value": "8 ms"
          },
          {
            "label": "Replication lag",
            "value": "~300 ms"
          }
        ],
        "flows": [
          "read",
          "belum ada"
        ]
      },
      {
        "title": "Jalan tengah: read your own writes",
        "text": [
          "Read basi yang paling mengganggu orang adalah milik mereka sendiri: \"Sudah kuposting, kok hilang?\" <b>Read-your-writes</b> mengirim read-mu ke primary selama beberapa detik setelah kamu menulis, jadi kamu selalu melihat komentarmu.",
          "Teman mungkin masih tertinggal sesaat, dan tak ada yang sadar."
        ],
        "takeaway": "Pilih jaminan terlemah yang tak akan disadari user.",
        "labels": {
          "w": "read",
          "ack": "segar"
        },
        "metrics": [
          {
            "label": "Waktu ack",
            "value": "8 ms"
          },
          {
            "label": "Read-mu",
            "value": "selalu segar"
          }
        ],
        "flows": [
          "read",
          "komentarmu"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah toko menampilkan \"sisa 3 stok\" dari replika yang eventually consistent. Apa risikonya?",
        "options": [
          "Write jadi lebih lambat",
          "Angkanya mungkin sudah lewat beberapa ratus milidetik",
          "Replika akan kehilangan data",
          "Pembaca melihat error, bukan angka"
        ],
        "why": "Eventual consistency menukar kesegaran dengan kecepatan: read bisa sebentar basi, tapi tetap menjawab."
      },
      {
        "q": "Seorang user mengedit profilnya, refresh, dan melihat nama lama. Jaminan mana yang memperbaikinya dengan biaya terkecil?",
        "options": [
          "Strong consistency untuk setiap read dan write",
          "Read-your-writes untuk user itu",
          "Mematikan replikasi",
          "TTL cache yang lebih panjang"
        ],
        "why": "Hanya penulisnya yang perlu langsung melihat perubahan, jadi rutekan read-nya ke salinan terbaru dan biarkan sisanya tetap cepat."
      }
    ]
  },
  "bloom-filter": {
    "title": "Bloom filter: \"pasti tidak ada\"",
    "summary": "Form pendaftaran mengecek apakah username sudah dipakai tanpa read ke database, memakai sederet bit dan tiga hash.",
    "nodes": {
      "user": {
        "label": "Form daftar",
        "sub": "nama ini kosong?"
      },
      "bf": {
        "label": "Bloom filter",
        "sub": "10 bit · 3 hash"
      },
      "db": {
        "label": "DB users",
        "sub": "1B nama di disk"
      },
      "b0": {
        "label": "0",
        "tag": "0"
      },
      "b1": {
        "label": "0",
        "tag": "1"
      },
      "b1on": {
        "label": "1",
        "tag": "1"
      },
      "b2": {
        "label": "0",
        "tag": "2"
      },
      "b2on": {
        "label": "1",
        "tag": "2"
      },
      "b3": {
        "label": "0",
        "tag": "3"
      },
      "b4": {
        "label": "0",
        "tag": "4"
      },
      "b4on": {
        "label": "1",
        "tag": "4"
      },
      "b5": {
        "label": "0",
        "tag": "5"
      },
      "b6": {
        "label": "0",
        "tag": "6"
      },
      "b7": {
        "label": "0",
        "tag": "7"
      },
      "b7on": {
        "label": "1",
        "tag": "7"
      },
      "b8": {
        "label": "0",
        "tag": "8"
      },
      "b8on": {
        "label": "1",
        "tag": "8"
      },
      "b9": {
        "label": "0",
        "tag": "9"
      },
      "rule": {
        "label": "Ada 0 → pasti kosong",
        "sub": "semua 1 → mungkin dipakai: tanya DB"
      }
    },
    "edges": {
      "u-db": "dipakai?",
      "u-bf": "nama",
      "bf-db": "hanya jika mungkin"
    },
    "groups": {
      "g-bits": "Array bit di memori"
    },
    "steps": [
      {
        "title": "Setiap ketikan menghantam disk",
        "text": [
          "Form pendaftaran mengecek \"username ini sudah dipakai?\" selagi kamu mengetik. Dengan 1 miliar user, setiap cek adalah read database di disk, dan sebagian besar nama yang dicoba orang sebenarnya masih kosong.",
          "Itu banyak sekali read hanya untuk tahu jawaban \"tidak\"."
        ],
        "metrics": [
          {
            "label": "Cek / s",
            "value": "20,000"
          },
          {
            "label": "Read DB / cek",
            "value": "1"
          }
        ],
        "flows": [
          "\"zoe\"?",
          "kosong"
        ]
      },
      {
        "title": "Sederet bit dan beberapa hash",
        "text": [
          "Pasang <b>Bloom filter</b> di depan database: sederet bit, semuanya 0 di awal, plus 3 fungsi hash. Setiap hash mengubah sebuah nama menjadi satu posisi bit.",
          "Di sini ukurannya mungil, 10 bit, supaya kamu bisa melihatnya bekerja."
        ],
        "metrics": [
          {
            "label": "Bit terisi",
            "value": "0 dari 10"
          }
        ],
        "flows": [
          "nama"
        ]
      },
      {
        "title": "Menambah \"ana\" mengisi tiga bit",
        "text": [
          "Saat \"ana\" mendaftar, ketiga hash memberi posisi 1, 4, dan 7. Filter membalik bit-bit itu jadi 1. Ia tak pernah menyimpan namanya, hanya bit-nya."
        ],
        "metrics": [
          {
            "label": "Bit terisi",
            "value": "3 dari 10"
          }
        ],
        "flows": [
          "ana",
          null,
          null
        ],
        "callout": "ana → 1, 4, 7"
      },
      {
        "title": "\"bob\" berbagi satu bit",
        "text": [
          "\"bob\" di-hash ke 2, 4, dan 8. Bit 4 sudah 1 karena \"ana\", jadi nama-nama <b>tumpang tindih</b> di array. Tumpang tindih itulah yang membuat filter tetap kecil, sekaligus yang membuatnya tidak pasti."
        ],
        "metrics": [
          {
            "label": "Bit terisi",
            "value": "5 dari 10"
          }
        ],
        "flows": [
          "bob",
          null,
          null
        ],
        "callout": "bob → 2, 4, 8"
      },
      {
        "title": "\"zoe\": satu 0 berarti pasti kosong",
        "text": [
          "Mengecek \"zoe\" memberi 1, 5, dan 8. Bit 5 masih 0, jadi tak pernah ada yang bernama \"zoe\" ditambahkan. Jawabannya <b>pasti tidak ada</b>, tanpa read database sama sekali."
        ],
        "takeaway": "Satu bit 0 membuktikan nama itu tak pernah ditambahkan.",
        "metrics": [
          {
            "label": "Read DB",
            "value": "0"
          },
          {
            "label": "Jawaban",
            "value": "kosong"
          }
        ],
        "flows": [
          "zoe",
          null,
          null
        ],
        "callout": "zoe → 1, 5, 8 · bit 5 = 0"
      },
      {
        "title": "\"eve\": semua 1 berarti mungkin",
        "text": [
          "\"eve\" di-hash ke 1, 2, dan 7: semuanya terisi, tapi oleh \"ana\" dan \"bob\", bukan oleh \"eve\". Filter hanya bisa bilang \"mungkin\", jadi yang ini pergi ke database, yang menjawab kosong. Itulah <b>false positive</b>: read yang sia-sia, tak pernah jawaban yang salah."
        ],
        "metrics": [
          {
            "label": "Read DB",
            "value": "1"
          },
          {
            "label": "Jawaban",
            "value": "kosong"
          }
        ],
        "flows": [
          "eve",
          null,
          null,
          "cek"
        ],
        "callout": "eve → 1, 2, 7 · semua 1 → mungkin"
      },
      {
        "title": "Di skala nyata",
        "text": [
          "Untuk 1 miliar nama, sekitar 9.6 miliar bit (~1.2 GB RAM) dan 7 hash memberi <b>false-positive rate</b> 1%. Jadi 99 dari setiap 100 nama kosong dijawab dari memori, dan database hanya melihat kasus \"mungkin\"."
        ],
        "takeaway": "Bloom filter: \"tidak\" itu pasti, \"ya\" adalah mungkin yang layak dicek.",
        "subs": {
          "bf": "1B nama · 7 hash"
        },
        "metrics": [
          {
            "label": "Memori",
            "value": "~1.2 GB"
          },
          {
            "label": "False positive",
            "value": "1%"
          },
          {
            "label": "Read DB dihemat",
            "value": "99%"
          }
        ],
        "flows": [
          "nama",
          "1%"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah Bloom filter bilang sebuah URL TIDAK ada di daftar situs malware. Seberapa yakin kamu bisa?",
        "options": [
          "Sekitar 99%, sesuai false-positive rate",
          "Pasti: satu bit 0 berarti URL itu tak pernah ditambahkan",
          "Sama sekali tidak sampai kamu cek database",
          "Tergantung berapa hash yang cocok"
        ],
        "why": "Bloom filter tak punya false negative. Menambah URL mengisi semua bit-nya, jadi satu 0 di antaranya membuktikan URL itu tak pernah ditambahkan."
      },
      {
        "q": "False-positive rate filter-mu merayap dari 1% ke 20%. Apa yang paling mungkin terjadi?",
        "options": [
          "Sebuah fungsi hash rusak",
          "Jauh lebih banyak item ditambahkan daripada kapasitas rancangannya, jadi sebagian besar bit kini 1",
          "Item dihapus dari filter",
          "Database jadi lebih lambat"
        ],
        "why": "Saat array terisi 1, makin banyak lookup menemukan semua bit-nya diisi item lain. Ukur filter untuk jumlah yang diharapkan, atau bangun ulang yang lebih besar."
      }
    ]
  }
});
