// Türkçe: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "queue-spike": {
    "title": "Bir queue ani yükü emer",
    "summary": "Black Friday'de saniyede 5,000 sipariş, saniyede 1,000'i kaldıran worker'lara çarpar; bir queue aşırı yükü kısa bir beklemeye çevirir.",
    "nodes": {
      "shop": {
        "label": "Müşteriler",
        "sub": "Black Friday"
      },
      "api": {
        "label": "Checkout API",
        "sub": "sipariş alır"
      },
      "q": {
        "label": "Sipariş kuyruğu",
        "sub": "boş"
      },
      "wk": {
        "label": "Worker'lar",
        "sub": "1,000 sipariş/s"
      }
    },
    "edges": {
      "s-a": "checkout",
      "a-w": "çağır ve bekle",
      "a-q": "kuyruğa ekle",
      "q-w": "çek"
    },
    "steps": [
      {
        "title": "Ani yük: worker'ların alabileceğinden 5× fazla sipariş",
        "text": [
          "Black Friday gece yarısı müşteriler saniyede 5,000 sipariş gönderir. Kartları çeken ve stok ayıran worker'lar saniyede 1,000'i kaldırır.",
          "API onları doğrudan çağırıp beklerse her 5 istekten 4'ü timeout olur ve müşteri bir hata görür."
        ],
        "metrics": [
          {
            "label": "Gelen",
            "value": "5,000/s"
          },
          {
            "label": "Kapasite",
            "value": "1,000/s"
          },
          {
            "label": "Hata",
            "value": "%80"
          }
        ],
        "flows": [
          "sipariş",
          "sipariş",
          "timeout"
        ]
      },
      {
        "title": "Siparişi kuyruğa bırak ve hemen cevap ver",
        "text": [
          "Aralarına bir <b>message queue</b> koy. API siparişi bir milisaniye süren kuyruğa yazar ve müşteriye hemen \"sipariş alındı\" der.",
          "Artık kimse yavaş kısmı beklemez."
        ],
        "takeaway": "Producer hemen döner; iş sonra yapılır.",
        "subs": {
          "q": "bekleyen siparişler"
        },
        "metrics": [
          {
            "label": "Cevap",
            "value": "30 ms"
          },
          {
            "label": "Hata",
            "value": "%0"
          }
        ],
        "flows": [
          "sipariş",
          "sipariş",
          "alındı"
        ]
      },
      {
        "title": "Worker'lar kendi hızlarında çeker",
        "text": [
          "Worker'lar siparişleri kuyruktan yapabildikleri kadar hızlı alır, saniyede 1,000, daha hızlı değil. Ani yükü hiç görmezler; yalnızca hiç boşalmayan bir kuyruk görürler.",
          "Bu ayrıma <b>decoupling</b> denir: her taraf kendi hızında çalışır."
        ],
        "metrics": [
          {
            "label": "Boşaltma hızı",
            "value": "1,000/s"
          }
        ],
        "flows": [
          "sipariş"
        ]
      },
      {
        "title": "Bu arada kuyruk büyür",
        "text": [
          "Giren 5,000/s, çıkan 1,000/s: kuyruk her saniye 4,000 sipariş kazanır. 5 dakikalık bir ani yükten sonra 1.2 milyon sipariş tutar. Bu <b>birikme</b> (backlog), hatalara dönüşmek yerine güvenle saklanmış aşırı yüktür."
        ],
        "subs": {
          "q": "1.2M bekliyor"
        },
        "metrics": [
          {
            "label": "Giren",
            "value": "5,000/s"
          },
          {
            "label": "Çıkan",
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
        "title": "Ani yük biter, kuyruk boşalır",
        "text": [
          "Gece yarısından sonra trafik saniyede 200 siparişe düşer. Worker'lar 1,000/s ile devam eder, bu yüzden backlog saniyede 800 küçülür ve yaklaşık 25 dakikada biter. Her sipariş korundu; sadece bazı onay e-postaları daha geç geldi."
        ],
        "takeaway": "Bir queue ani yükü hatalar yerine gecikmeye çevirir. Tepeyi queue karşılıyorsa worker'ları ortalamaya göre boyutlandır.",
        "subs": {
          "q": "yine boş"
        },
        "metrics": [
          {
            "label": "Backlog",
            "value": "0"
          },
          {
            "label": "Boşalma süresi",
            "value": "~25 dk"
          },
          {
            "label": "Kayıp sipariş",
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
        "q": "Profil videosu yüklemeleri her akşam normalin 10 katına çıkıyor. Her birini dönüştürmek 30 s sürüyor. Dönüştürücülerin önündeki bir queue sana ne kazandırır?",
        "options": [
          "Her videonun daha hızlı dönüştürülmesi",
          "Hemen dönen yüklemeler; dönüştürme biraz sonra biter",
          "Hiç dönüştürme worker'ına gerek kalmaması",
          "Backlog'un asla büyümeyeceği garantisi"
        ],
        "why": "Bir queue işi hızlandırmaz; işi kabul etmeyi işi yapmaktan ayırır, böylece ani yük bir beklemeye dönüşür."
      },
      {
        "q": "Siparişler gün boyu 1,500/s geliyor ve worker'lar 1,000/s kaldırıyor. Bir queue ile ne olur?",
        "options": [
          "Farkı sonsuza dek emer",
          "Backlog sınırsız büyür; daha fazla worker gerekir",
          "Worker'lar yetişmek için hızlanır",
          "Siparişler sırasız işlenir"
        ],
        "why": "Bir queue yalnızca ani artışları yumuşatır. Ortalama giriş boşaltma hızını aşarsa backlog bir şey bozulana kadar büyür."
      }
    ]
  },
  "backpressure": {
    "title": "Backpressure",
    "summary": "Katalog içe aktarıcıları saniyede 1,000 boşaltılan bir kuyruğa saniyede 3,000 öğe iter; 100k'lık bir limit ve bir \"429 sonra tekrar dene\" broker'ı ayakta tutar.",
    "nodes": {
      "imp": {
        "label": "Katalog aktarıcıları",
        "sub": "3,000 öğe/s gönderir"
      },
      "api": {
        "label": "Ingest API",
        "sub": "öğeleri kabul eder"
      },
      "q": {
        "label": "Queue broker",
        "sub": "RAM 16 GB"
      },
      "wk": {
        "label": "Worker'lar",
        "sub": "1,000 öğe/s"
      },
      "lim": {
        "label": "Limit: 100,000 öğe",
        "sub": "dolu → yeni işi reddet"
      }
    },
    "edges": {
      "i-a": "öğeler",
      "a-q": "kuyruğa ekle",
      "q-w": "çek"
    },
    "steps": [
      {
        "title": "Producer'lar consumer'ları geçer",
        "text": [
          "Her gece partner mağazalar (<b>producer</b>'lar) kataloglarını yükler: saniyede 3,000 öğe. Fotoğrafları yeniden boyutlandıran ve öğeleri index'leyen worker'lar (<b>consumer</b>'lar) saniyede 1,000'e yetişir.",
          "Kuyruk farkı emer, her saniye 2,000 öğe daha, ve büyümeye devam eder."
        ],
        "subs": {
          "q": "2M bekliyor · büyüyor"
        },
        "metrics": [
          {
            "label": "Giren",
            "value": "3,000/s"
          },
          {
            "label": "Çıkan",
            "value": "1,000/s"
          },
          {
            "label": "Kuyruk",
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
        "title": "Sınırsız bir kuyruk yalnızca çökmeyi erteler",
        "text": [
          "Her öğe 2 KB tutar. Yaklaşık bir saat sonra bekleyen 8 milyon öğe broker'ın 16 GB belleğinin tamamını doldurur ve broker çöker, tuttuğu her şeyi kaybeder.",
          "<b>Limitsiz</b> bir kuyruk aşırı yükü ortadan kaldırmaz; patlayana kadar saklar."
        ],
        "takeaway": "Her kuyruğun bir boyut limiti olmalı.",
        "subs": {
          "q": "bellek bitti · çöktü"
        },
        "metrics": [
          {
            "label": "Kullanılan RAM",
            "value": "16 / 16 GB"
          },
          {
            "label": "Kayıp öğe",
            "value": "8M"
          }
        ],
        "flows": [
          "öğe"
        ]
      },
      {
        "title": "Kuyruğa bir limit ver",
        "text": [
          "Onu bir <b>sınırlı kuyruk</b> yap: en fazla 100,000 öğe, yaklaşık 200 MB. Bu, worker'lar için 100 saniyelik iştir: ani bir artışı yumuşatmaya yetecek kadar büyük, belleği asla tehdit etmeyecek kadar küçük."
        ],
        "subs": {
          "q": "en fazla 100,000 öğe"
        },
        "metrics": [
          {
            "label": "Limit",
            "value": "100,000"
          },
          {
            "label": "Bellek",
            "value": "~200 MB"
          }
        ]
      },
      {
        "title": "Dolu mu? \"Şimdi değil\" de",
        "text": [
          "Yüklemenin ellinci saniyesinde kuyruk dolar. API daha fazlasını kabul etmek yerine sonra tekrar denemek için bir ipucuyla <code>429 Too Many Requests</code> döner. Gönderene karşı bu geri itmeye <b>backpressure</b> denir."
        ],
        "subs": {
          "q": "dolu · 100,000"
        },
        "metrics": [
          {
            "label": "Kuyruk",
            "value": "100k / 100k"
          },
          {
            "label": "Reddedilen",
            "value": "2,000/s"
          }
        ],
        "flows": [
          "öğe",
          "429"
        ],
        "callout": "429 Too Many Requests, 5 s sonra tekrar dene"
      },
      {
        "title": "Producer'lar yavaşlar, hiçbir şey bozulmaz",
        "text": [
          "Aktarıcılar <b>geri çekilir</b>: 5 saniye bekleyip tekrar dener, böylece gerçek hızları worker'ların alabileceği seviyeye düşer. Yükleme daha geç biter, ama her öğe ulaşır ve broker sağlıklı kalır."
        ],
        "takeaway": "Backpressure beklemeyi, buna gücü yetene geri taşır: gönderene.",
        "subs": {
          "imp": "1,000/s'ye yavaşladı",
          "q": "dengeli"
        },
        "metrics": [
          {
            "label": "Giren",
            "value": "1,000/s"
          },
          {
            "label": "Çıkan",
            "value": "1,000/s"
          },
          {
            "label": "Kayıp öğe",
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
        "q": "Log pipeline'ının kuyruğu yoğun saatlerde büyümeye devam ediyor ve broker iki kez çöktü. Kök nedeni ne çözer?",
        "options": [
          "Broker'a iki kat bellek vermek",
          "Kuyruğu sınırlamak ve dolunca producer'ların yavaşlamasını ya da düşük değerli logları atmasını sağlamak",
          "Broker'ı her saat yeniden başlatmak",
          "Önüne ikinci bir sınırsız kuyruk eklemek"
        ],
        "why": "Daha fazla bellek yalnızca zaman kazandırır. Bir limit ve producer'lara geri giden bir sinyal, girişi consumer'ların işleyebileceğiyle eşit tutar."
      }
    ]
  },
  "batch-vs-stream": {
    "title": "Batch ve stream",
    "summary": "Bir banka çalınmış bir kartı ya yarınki fraud raporunda ya da şüpheli harcamadan 2 saniye sonra yakalar.",
    "nodes": {
      "pay": {
        "label": "Kart ödemeleri",
        "sub": "günde 40M harcama"
      },
      "lake": {
        "label": "Data lake",
        "sub": "bugünün harcamaları"
      },
      "job": {
        "label": "Gece job'ı",
        "sub": "02:00'de çalışır"
      },
      "rep": {
        "label": "Rapor",
        "sub": "09:00'da hazır"
      },
      "st": {
        "label": "Event stream",
        "sub": "harcama başı bir olay"
      },
      "chk": {
        "label": "Fraud kontrolcüsü",
        "sub": "her harcamayı puanlar"
      },
      "blk": {
        "label": "Kartı engelle",
        "sub": "SMS gönderildi"
      }
    },
    "edges": {
      "p-l": "ekle",
      "l-j": "hepsini oku",
      "p-s": "yayınla",
      "s-c": "olaylar"
    },
    "groups": {
      "g-batch": "Batch · gecede bir",
      "g-stream": "Stream · her olay"
    },
    "steps": [
      {
        "title": "14:02'de çalınmış bir kart",
        "text": [
          "Bir banka günde 40 milyon kart harcaması işliyor. 14:02'de Lizbon'dan bir karttan birden başka bir ülkede $900 çekiliyor. Her harcama bir data lake'e ekleniyor.",
          "Banka bunu ne kadar hızlı fark eder?"
        ],
        "metrics": [
          {
            "label": "Harcama / gün",
            "value": "40M"
          }
        ],
        "flows": [
          "$900",
          "harcama"
        ],
        "callout": "14:02 · $900 · Lizbon kartı yurt dışında kullanıldı"
      },
      {
        "title": "Batch: tüm günü bir kerede işle",
        "text": [
          "02:00'de bir <b>batch</b> job dünün 40 milyon harcamasının hepsini tek seferde okur ve örüntü arar. Basit, ucuzdur ve her şeyi bir arada görür."
        ],
        "metrics": [
          {
            "label": "Okunan satır",
            "value": "40M"
          },
          {
            "label": "Job süresi",
            "value": "45 dk"
          }
        ],
        "flows": [
          "40M satır"
        ]
      },
      {
        "title": "Rapor ertesi sabah gelir",
        "text": [
          "Fraud raporu 09:00'da hazır. Kartı doğru işaretler, ama ilk harcamadan 19 saat sonra. O zamana kadar hırsız 14 alışveriş daha yapmıştır.",
          "Batch cevapları eksiksizdir ama hep geçmişle ilgilidir. Bu gecikmeye <b>latency</b> denir ve burada para kaybettirir."
        ],
        "takeaway": "Batch: ucuz ve kapsamlı, ama saatlerce geride.",
        "metrics": [
          {
            "label": "Fark etme",
            "value": "19 sa sonra"
          },
          {
            "label": "Fraud harcaması",
            "value": "15 · $6,300"
          }
        ],
        "flows": [
          "işaretlendi"
        ]
      },
      {
        "title": "Stream: her harcamayı olduğu anda yayınla",
        "text": [
          "Artık her harcama onaylandığı anda bir event stream'e de yayınlanır. Bir fraud kontrolcüsü stream'i sürekli, her seferinde bir olay okur. Bu <b>stream processing</b>'dir."
        ],
        "metrics": [
          {
            "label": "Olay / s",
            "value": "~460"
          }
        ],
        "flows": [
          "harcama",
          "harcama"
        ]
      },
      {
        "title": "2 saniye sonra engellendi",
        "text": [
          "Kontrolcü $900'lık harcamayı kartın yakın geçmişiyle karşılaştırır: bir saat önce Lizbon, şimdi yurt dışı. Onu fraud olarak puanlar ve kartı 2 saniye içinde engeller. Sonraki harcama reddedilir."
        ],
        "takeaway": "Stream: her olaya saniyeler içinde tepki ver.",
        "metrics": [
          {
            "label": "Fark etme",
            "value": "2 s sonra"
          },
          {
            "label": "Fraud harcaması",
            "value": "1 · $900"
          }
        ],
        "flows": [
          "$900",
          null,
          "engelle"
        ]
      },
      {
        "title": "Çoğu şirket ikisini birden çalıştırır",
        "text": [
          "Stream'ler ellerindeki az bağlamla şimdi karar verir. Gece batch'i yine çalışır: raporları yeniden oluşturur, milyonlarca kart arasındaki yavaş örüntüleri bulur ve kontrolcünün kullandığı modeli yeniden eğitir."
        ],
        "takeaway": "Bekleyemeyen kararlar için stream, her şeye ihtiyaç duyan cevaplar için batch.",
        "subs": {
          "rep": "trendler + model"
        },
        "metrics": [
          {
            "label": "Stream",
            "value": "saniyeler"
          },
          {
            "label": "Batch",
            "value": "saatler, tam resim"
          }
        ],
        "flows": [
          "olay",
          "tüm gün"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir araç paylaşım uygulamasının (a) talebe şu anda tepki veren surge pricing'e ve (b) aylık sürücü kazanç dökümüne ihtiyacı var. Hangisi uygun?",
        "options": [
          "İkisi için de batch",
          "(a) için stream, (b) için batch",
          "(a) için batch, (b) için stream",
          "İkisi için de stream, batch modası geçti"
        ],
        "why": "Surge pricing saatlerce geç kalırsa işe yaramaz; aylık döküm tüm yolculukları bir arada ister ve bekleyebilir. Aracı cevabın ne kadar taze olması gerektiğine göre seç."
      }
    ]
  }
});
