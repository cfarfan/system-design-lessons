// Bahasa Indonesia: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Wawancara",
      "phase": "Kerangka",
      "intro": [
        "Wawancara system design adalah 45 menit untuk menunjukkan cara kamu berpikir, bukan ujian satu jawaban benar. **Framework** yang tetap mencegahmu tenggelam dalam detail terlalu cepat.",
        "• Pakai bagian awal untuk menyepakati masalahnya: requirement, angka kasar, API, dan data.",
        "• Pakai sebagian besar waktu untuk desainnya sendiri, deep dive, dan bottleneck-nya.",
        "• Hitungan kasar (request per detik, storage per tahun) menentukan building block yang kamu perlukan."
      ]
    },
    "step-1": {
      "title": "Caching & CDN",
      "phase": "Building block",
      "intro": [
        "Membaca dari memori sekitar seribu kali lebih cepat daripada membaca dari disk lewat jaringan. **Cache** menyimpan data yang sering dipakai di dekatmu, jadi database bekerja lebih ringan.",
        "• Cache-aside: cek cache; kalau miss, baca database lalu isi cache.",
        "• Setiap salinan di cache bisa basi; TTL dan invalidation menentukan seberapa basi yang kamu izinkan.",
        "• CDN adalah cache untuk file, ditempatkan di kota-kota dekat user-mu."
      ]
    },
    "step-2": {
      "title": "Load Balancing",
      "phase": "Building block",
      "intro": [
        "Satu server lama-lama kehabisan CPU. **Load balancer** membagi request ke banyak server identik dan berhenti mengirim traffic ke server yang mati.",
        "• Algoritma: round-robin, least connections, hashing per user.",
        "• Health check dan heartbeat menemukan server mati dalam hitungan detik.",
        "• Gateway dan reverse proxy menambahkan auth, rate limit, dan routing di satu tempat."
      ]
    },
    "step-3": {
      "title": "Index & Replikasi",
      "phase": "Data skala besar",
      "intro": [
        "Database melambat karena dua hal: membaca terlalu banyak, atau satu mesin menanggung semua beban. **Index** memperbaiki yang pertama; **replikasi** menyebar read dan bertahan saat satu mesin mati.",
        "• Index adalah salinan terurut dari satu kolom yang menunjuk ke baris-barisnya.",
        "• Follower menyalin write dari leader, sedikit tertinggal: jeda itu disebut replication lag.",
        "• Quorum (baca R, tulis W dari N salinan) menukar kecepatan dengan kesegaran data."
      ]
    },
    "step-4": {
      "title": "Sharding",
      "phase": "Data skala besar",
      "intro": [
        "Saat data tak lagi muat di satu mesin, kamu memecahnya: setiap **shard** memegang sebagian key. Bagian sulitnya adalah memilih cara memecah.",
        "• Range sharding menjaga key yang berdekatan tetap bersama, tapi bisa memicu hot spot.",
        "• Hash sharding menyebar key secara merata; consistent hashing menjaga sebagian besar key tetap di tempat saat kamu menambah node.",
        "• Satu key terkenal (selebriti, flash sale) tetap bisa membebani satu shard."
      ]
    },
    "step-5": {
      "title": "Konsistensi",
      "phase": "Data skala besar",
      "intro": [
        "Dengan salinan di banyak mesin, sebuah read bisa melihat data lama. **Model konsistensi** menentukan apa yang boleh dilihat pembaca, dan CAP menjelaskan apa yang hilang saat jaringan terbelah.",
        "• Strong consistency: setiap read melihat write terbaru, dengan biaya latency.",
        "• Eventual consistency: salinan segera sepakat, dan read tetap cepat.",
        "• Bloom filter menjawab \"pasti tidak ada di sini\" dengan memori yang sangat kecil."
      ]
    },
    "step-6": {
      "title": "Queue & Stream",
      "phase": "Async",
      "intro": [
        "Tidak semua hal harus terjadi selagi user menunggu. **Message queue** membuat producer yang cepat bisa menyerahkan kerja ke consumer yang lebih lambat, dan meredam lonjakan.",
        "• Producer langsung kembali; worker mengosongkan queue dengan kecepatannya sendiri.",
        "• Backpressure meminta producer melambat sebelum queue meluap.",
        "• Batch job memproses data kemarin; stream memproses setiap event begitu tiba."
      ]
    },
    "step-7": {
      "title": "Lindungi Sistem",
      "phase": "Keandalan",
      "intro": [
        "Kegagalan dan banjir request itu normal di skala besar. Pola-pola ini mencegah satu client nakal atau satu service lambat menjatuhkan semuanya.",
        "• Rate limiting membatasi seberapa sering client boleh memanggilmu.",
        "• Circuit breaker berhenti memanggil service yang terus gagal.",
        "• Idempotency key membuat retry aman, jadi pembayaran tak pernah ditagih dua kali."
      ]
    },
    "step-8": {
      "title": "Koordinasi",
      "phase": "Keandalan",
      "intro": [
        "Kadang tepat satu mesin yang harus mengerjakan sesuatu: jadi leader, memegang lock, menjalankan cron. **Koordinasi** adalah cara mesin-mesin sepakat siapa orangnya, bahkan saat sebagian crash.",
        "• Leader election memilih satu node dan menggantinya saat heartbeat-nya berhenti.",
        "• Distributed lock butuh fencing token, atau client yang sempat pause bisa merusak data.",
        "• Gossip menyebarkan kabar keanggotaan dari node ke node tanpa server pusat."
      ]
    },
    "step-9": {
      "title": "Jangan Kehilangan Data",
      "phase": "Keandalan",
      "intro": [
        "Crash bisa terjadi di antara dua baris kode mana pun. Pola-pola ini memastikan sebuah write selesai sepenuhnya atau dibatalkan dengan aman.",
        "• Write-ahead log mencatat perubahan sebelum menerapkannya, jadi recovery bisa memutarnya ulang.",
        "• Pola outbox menyimpan event dalam transaksi yang sama dengan datanya.",
        "• Saga memecah transaksi besar menjadi langkah-langkah, masing-masing dengan undo."
      ]
    },
    "step-10": {
      "title": "Push ke Client",
      "phase": "Real time",
      "intro": [
        "Chat, feed, dan skor live butuh server yang memberi tahu client bahwa ada hal baru. Cara kamu melakukan **push** menentukan latency dan biaya.",
        "• Polling bertanya lagi dan lagi; long polling menunggu; WebSocket dan SSE menjaga koneksi tetap terbuka.",
        "• Feed bisa dibangun saat post ditulis (fan-out on write) atau saat dibaca (fan-out on read).",
        "• Selebriti dengan jutaan follower biasanya lewat jalur saat-baca."
      ]
    },
    "step-11": {
      "title": "Desain Klasik",
      "phase": "Gabungkan",
      "intro": [
        "Sekarang gabungkan block-block itu. Setiap soal klasik sebagian besar adalah dua atau tiga pola yang dipakai dengan baik, dan wawancaranya soal memilih yang tepat dan menjelaskan alasannya.",
        "• TinyURL: pembuatan ID, key-value store, dan cache.",
        "• Chat: WebSocket, message store, dan tanda terima pengiriman.",
        "• Feed dan typeahead: fan-out dan hasil yang dihitung lebih dulu."
      ]
    },
    "step-12": {
      "title": "Desain Sulit",
      "phase": "Gabungkan",
      "intro": [
        "Soal tingkat ahli menambah twist: objek yang bergerak, banjir pembeli, atau uang yang tak boleh hilang. Polanya sama; trade-off-nya makin tajam.",
        "• Ride matching: geo index berisi driver, diperbarui setiap beberapa detik.",
        "• Flash sale: queue di depan stok yang sangat terbatas.",
        "• Pembayaran: idempotency, ledger, dan rekonsiliasi."
      ]
    }
  }
}
);
