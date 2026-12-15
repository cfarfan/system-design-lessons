// Bahasa Indonesia: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "db-index": {
    "title": "Index mengubah scan jadi lookup",
    "summary": "Mencari satu user berdasarkan email di antara 50 juta baris makan 8 detik dengan scan dan 3 ms dengan index, dengan harga write yang sedikit lebih lambat.",
    "nodes": {
      "app": {
        "label": "Service login",
        "sub": "cari ana@y.com"
      },
      "t1": {
        "label": "#1 · bo@x.com"
      },
      "t2": {
        "label": "#2 · ana@y.com"
      },
      "t3": {
        "label": "#3 · cy@z.com"
      },
      "t4": {
        "label": "… 49,999,996 lagi …"
      },
      "t5": {
        "label": "#50M · zoe@q.com"
      },
      "ix": {
        "label": "Index email",
        "sub": "terurut: ana, bo, cy…",
        "tag": "b-tree"
      }
    },
    "edges": {
      "a-t1": "WHERE email = ?",
      "a-ix": "lookup",
      "ix-t2": "baris #2"
    },
    "groups": {
      "tbl": "tabel users · 50M baris"
    },
    "steps": [
      {
        "title": "Cari satu user di antara 50 juta",
        "text": [
          "Setiap login menjalankan <code>SELECT * FROM users WHERE email = ?</code>. Tabelnya punya 50 juta baris, disimpan sesuai urutan daftar, bukan berdasarkan email.",
          "Database sama sekali tidak tahu di mana <b>ana@y.com</b> berada."
        ],
        "metrics": [
          {
            "label": "Baris",
            "value": "50M"
          },
          {
            "label": "Login",
            "value": "300 / s"
          }
        ],
        "flows": [
          "ana@y.com?"
        ]
      },
      {
        "title": "Tanpa bantuan: baca setiap baris",
        "text": [
          "Jadi ia membaca baris 1, baris 2, baris 3… sampai habis, karena mungkin ada kecocokan kedua. Ini disebut <b>full table scan</b>.",
          "Butuh sekitar 8 detik dan membuat disk sibuk untuk semua orang lain."
        ],
        "metrics": [
          {
            "label": "Baris dibaca",
            "value": "50M"
          },
          {
            "label": "Waktu",
            "value": "~8 s"
          }
        ],
        "flows": [
          null,
          null,
          null,
          "masih membaca"
        ]
      },
      {
        "title": "Buat salinan terurut dari satu kolom",
        "text": [
          "<b>Index</b> pada <code>email</code> menyimpan setiap email secara terurut, masing-masing dengan nomor barisnya. Seperti indeks di belakang buku.",
          "Data terurut bisa dicari dengan membagi dua: 50M entri hanya butuh sekitar 26 langkah."
        ],
        "metrics": [
          {
            "label": "Langkah mencari",
            "value": "~26"
          }
        ],
        "flows": [
          "ana@y.com?"
        ],
        "callout": "ana → #2 · bo → #1 · cy → #3 …"
      },
      {
        "title": "Lompat langsung ke barisnya",
        "text": [
          "Entri index menyimpan <b>pointer</b> ke baris #2. Database membaca satu baris itu saja dan tidak ada yang lain.",
          "Query sama, data sama: 3 ms, bukan 8 detik."
        ],
        "takeaway": "Index menukar scan setiap baris dengan pencarian singkat plus satu read.",
        "metrics": [
          {
            "label": "Baris dibaca",
            "value": "1"
          },
          {
            "label": "Waktu",
            "value": "~3 ms"
          }
        ],
        "flows": [
          "ana@y.com?",
          "#2"
        ]
      },
      {
        "title": "Harganya: setiap write memperbarui index",
        "text": [
          "Saat user baru mendaftar, database menulis barisnya dan juga menyisipkan email ke index di posisi terurutnya.",
          "Setiap index menambah <b>biaya write</b> ini dan memakan ruang disk, jadi buat index untuk kolom yang kamu cari, bukan semua kolom."
        ],
        "takeaway": "Read lebih cepat, write sedikit lebih lambat: index apa yang kamu query.",
        "labels": {
          "a-t1": "INSERT",
          "a-ix": "tambah key"
        },
        "metrics": [
          {
            "label": "Ukuran index",
            "value": "~1.5 GB"
          },
          {
            "label": "Ekstra per write",
            "value": "+1 insert"
          }
        ],
        "flows": [
          "baris baru",
          "insert key"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Order sering dicari berdasarkan customer_id, tapi tabelnya tidak punya index di kolom itu. Apa yang terjadi di setiap pencarian?",
        "options": [
          "Full table scan",
          "Index lookup",
          "Query-nya gagal",
          "Hanya baris terbaru yang dibaca"
        ],
        "why": "Tanpa index pada kolom yang difilter, database harus mengecek setiap baris untuk menemukan semua kecocokan."
      },
      {
        "q": "Sebuah tabel menerima 50,000 insert/s dan jarang dibaca. Seseorang mengusulkan index di 8 kolom. Apa risiko utamanya?",
        "options": [
          "Read jadi lebih lambat",
          "Setiap insert juga harus memperbarui 8 index, memperlambat write dan memakan disk",
          "Tabelnya tak bisa diurutkan lagi"
        ],
        "why": "Index mempercepat read tapi masing-masing jadi kerja ekstra di setiap write; di tabel yang berat write, biayanya lebih besar dari manfaatnya."
      }
    ]
  },
  "leader-follower": {
    "title": "Leader, follower, dan replication lag",
    "summary": "Write pergi ke satu leader dan read ke salinan yang tertinggal 200 ms, jadi user yang baru mengedit profilnya bisa membaca versi lama.",
    "nodes": {
      "user": {
        "label": "Maya",
        "sub": "mengedit profilnya"
      },
      "leader": {
        "label": "Leader",
        "sub": "menerima semua write"
      },
      "f1": {
        "label": "Follower 1",
        "sub": "salinan read"
      },
      "f2": {
        "label": "Follower 2",
        "sub": "salinan read"
      }
    },
    "edges": {
      "u-l": "write",
      "l-f1": "replikasi",
      "l-f2": "replikasi",
      "u-f1": "read",
      "u-f2": "read"
    },
    "steps": [
      {
        "title": "Satu leader menerima semua write",
        "text": [
          "Sebuah app sosial menyimpan profil di satu database, sang <b>leader</b>. Setiap perubahan, seperti bio baru Maya, ditulis di sana.",
          "Tapi 95% traffic adalah read, dan satu mesin tak bisa melayani semuanya."
        ],
        "metrics": [
          {
            "label": "Read",
            "value": "95%"
          },
          {
            "label": "Write",
            "value": "5%"
          }
        ],
        "flows": [
          "bio baru"
        ]
      },
      {
        "title": "Follower menyalin leader dan melayani read",
        "text": [
          "Tambahkan dua <b>follower</b>: masing-masing menerima aliran perubahan dari leader dan menerapkannya ke salinannya sendiri.",
          "Read disebar ke follower, jadi kapasitas read bertambah dengan setiap salinan yang kamu tambahkan."
        ],
        "metrics": [
          {
            "label": "Salinan read",
            "value": "2"
          }
        ],
        "flows": [
          "perubahan",
          "perubahan",
          "read",
          "read"
        ]
      },
      {
        "title": "Salinan datang sedikit terlambat",
        "text": [
          "Menyalin butuh waktu: perubahan menyeberangi jaringan dan mengantre. Follower 1 tertinggal 200 ms dari leader.",
          "Jeda itu disebut <b>replication lag</b>. Biasanya kecil, tapi membesar saat follower sibuk atau jauh."
        ],
        "subs": {
          "f1": "tertinggal 200 ms"
        },
        "metrics": [
          {
            "label": "Lag",
            "value": "200 ms"
          }
        ],
        "flows": [
          "bio baru"
        ]
      },
      {
        "title": "Maya membaca profil lamanya",
        "text": [
          "Maya menyimpan bio barunya dan halaman langsung reload. Reload itu adalah read, dikirim ke follower 1, yang belum menerima perubahannya.",
          "Ia melihat bio lamanya. Ini melanggar <b>read-your-writes</b>: kamu harus selalu melihat perubahanmu sendiri."
        ],
        "flows": [
          "bio baru",
          "reload",
          "bio lama",
          "bio baru"
        ],
        "callout": "\"Bio baruku ke mana?\""
      },
      {
        "title": "Solusi: baca datamu sendiri dari leader",
        "text": [
          "Selama beberapa detik setelah Maya menulis, app mengirim read profilnya sendiri ke leader, yang selalu punya data terbaru.",
          "Orang lain tetap membaca dari follower. Aturan <b>read-from-leader</b> ini memperbaiki bug sementara follower tetap memikul sebagian besar beban."
        ],
        "takeaway": "Follower menskalakan read tapi tertinggal; kirim read segar milik user sendiri ke leader.",
        "labels": {
          "u-l": "write + read sendiri"
        },
        "metrics": [
          {
            "label": "Read sendiri",
            "value": "leader"
          },
          {
            "label": "Read lainnya",
            "value": "follower"
          }
        ],
        "flows": [
          "bio baru",
          "reload",
          "bio baru",
          "lainnya"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Seorang user memposting komentar lalu refresh; komentarnya hilang, lalu muncul sedetik kemudian. Apa penyebab paling mungkin?",
        "options": [
          "Write-nya gagal dan di-retry",
          "Refresh membaca dari follower yang belum menyusul",
          "TTL cache terlalu panjang",
          "Load balancer membuang request-nya"
        ],
        "why": "Replication lag: read mengenai follower sebelum perubahan dari leader sampai ke sana."
      },
      {
        "q": "Kenapa tidak mengirim semua read ke leader untuk menghindari lag?",
        "options": [
          "Leader tidak bisa menjawab read",
          "Follower jadi tak menambah kapasitas read dan leader akan kewalahan",
          "Read dari leader akan melihat write yang belum di-commit"
        ],
        "why": "Follower ada untuk berbagi beban read; rutekan ke leader hanya read yang harus segar."
      }
    ]
  },
  "quorum": {
    "title": "Read dan write quorum",
    "summary": "Dengan 3 salinan, menulis ke 2 dan membaca dari 2 selalu beririsan dengan write terbaru, dan tetap jalan saat satu salinan mati.",
    "nodes": {
      "svc": {
        "label": "Service cart",
        "sub": "menyimpan cart"
      },
      "rule": {
        "label": "Aturan: R + W > N",
        "sub": "N = 3 · W = 2 · R = 2"
      },
      "r1": {
        "label": "Replika A",
        "sub": "cart v1"
      },
      "r2": {
        "label": "Replika B",
        "sub": "cart v1"
      },
      "r3": {
        "label": "Replika C",
        "sub": "cart v1"
      }
    },
    "edges": {
      "s-1": "write",
      "s-2": "write",
      "s-3": "write"
    },
    "steps": [
      {
        "title": "Tiga salinan setiap cart",
        "text": [
          "Sebuah toko menyimpan setiap keranjang belanja di tiga mesin, jadi disk mati tak menghilangkan apa pun. Setiap salinan adalah <b>replika</b>; N = 3.",
          "Pertanyaannya: berapa replika yang harus menjawab sebelum sebuah write atau read dihitung sah?"
        ],
        "metrics": [
          {
            "label": "Salinan (N)",
            "value": "3"
          }
        ],
        "flows": [
          "v1",
          "v1",
          "v1"
        ]
      },
      {
        "title": "Write: tunggu 2 dari 3",
        "text": [
          "Pembeli menambah sepatu, membuat cart v2. Service mengirimnya ke ketiganya dan melaporkan sukses begitu dua mengonfirmasi. W = 2 adalah <b>write quorum</b>.",
          "Replika C lambat dan untuk sementara melewatkannya."
        ],
        "subs": {
          "r1": "cart v2",
          "r2": "cart v2",
          "r3": "cart v1 (tertinggal)"
        },
        "metrics": [
          {
            "label": "Ack perlu (W)",
            "value": "2 dari 3"
          }
        ],
        "flows": [
          "v2",
          "v2",
          "v2",
          "ok",
          "ok"
        ]
      },
      {
        "title": "Read: tanya 2 dari 3, ambil yang terbaru",
        "text": [
          "Untuk menampilkan cart, service membaca dari dua replika, R = 2: <b>read quorum</b>. Kebetulan ia bertanya ke B dan C.",
          "B bilang v2, C bilang v1. Setiap nilai membawa nomor versi, jadi service memilih v2."
        ],
        "labels": {
          "s-1": "read",
          "s-2": "read",
          "s-3": "read"
        },
        "flows": [
          "read",
          "read",
          "v2",
          "v1"
        ],
        "callout": "v2 lebih baru dari v1: tampilkan v2"
      },
      {
        "title": "Kenapa selalu berhasil: R + W > N",
        "text": [
          "Dua replika mana pun yang kamu baca, setidaknya satu termasuk dua yang menerima write, karena 2 + 2 = 4 lebih dari 3.",
          "<b>Irisan</b> yang terjamin itu berarti setiap read quorum melihat write quorum terbaru."
        ],
        "takeaway": "Jika R + W > N, setiap read beririsan dengan write terbaru.",
        "metrics": [
          {
            "label": "R + W",
            "value": "4"
          },
          {
            "label": "N",
            "value": "3"
          }
        ],
        "flows": [
          "read",
          "read",
          "v2",
          "v1"
        ]
      },
      {
        "title": "Satu replika mati? Tetap aman",
        "text": [
          "Mesin replika C mati. Write tetap mendapat 2 ack dari A dan B, dan read tetap mendapat 2 jawaban.",
          "Sistem terus berjalan meski satu salinan hilang: itulah <b>availability</b> yang dibeli quorum."
        ],
        "subs": {
          "r1": "cart v3",
          "r2": "cart v3",
          "r3": "mati"
        },
        "labels": {
          "s-1": "write",
          "s-2": "write",
          "s-3": "write"
        },
        "metrics": [
          {
            "label": "Replika hidup",
            "value": "2 / 3"
          },
          {
            "label": "Read + write",
            "value": "berjalan"
          }
        ],
        "flows": [
          "v3",
          "v3",
          "ok",
          "ok"
        ]
      },
      {
        "title": "Kenopnya: W = 1, R = 1 lebih cepat tapi bisa basi",
        "text": [
          "Menunggu satu replika lebih cepat. Tapi 1 + 1 = 2 tidak lebih dari 3: write bisa mendarat di A dan read berikutnya bisa bertanya ke C, yang tak pernah melihatnya.",
          "Quorum adalah kenop yang <b>bisa diatur</b> antara kecepatan dan kesegaran data."
        ],
        "takeaway": "Naikkan R dan W untuk kesegaran, turunkan untuk kecepatan; R + W > N adalah garisnya.",
        "subs": {
          "r1": "cart v4",
          "r2": "cart v3",
          "r3": "cart v3",
          "rule": "N = 3 · W = 1 · R = 1"
        },
        "labels": {
          "s-3": "read"
        },
        "metrics": [
          {
            "label": "W + R",
            "value": "2 ≤ 3"
          },
          {
            "label": "Read basi",
            "value": "mungkin"
          }
        ],
        "flows": [
          "v4",
          "read",
          "v3 (lama)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah store menyimpan N = 5 salinan dan menulis dengan W = 3. Berapa R terkecil yang menjamin read melihat write terbaru?",
        "options": [
          "R = 1",
          "R = 2",
          "R = 3",
          "R = 5"
        ],
        "why": "Kamu butuh R + W > N: R + 3 > 5, jadi R minimal 3."
      },
      {
        "q": "Dengan N = 3, W = 2, R = 2, dua replika crash bersamaan. Apa yang terjadi?",
        "options": [
          "Semua tetap berjalan normal",
          "Write dan read quorum gagal sampai satu replika kembali",
          "Read berjalan tapi mengembalikan data acak"
        ],
        "why": "Hanya tersisa satu replika, jadi 2 ack write maupun 2 jawaban read tidak mungkin; quorum menoleransi N − W kegagalan untuk write."
      }
    ]
  }
});
