// Türkçe: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "write-ahead-log": {
    "title": "Write-ahead log",
    "summary": "$100'lık bir banka havalesi bir elektrik kesintisiyle yarıda kalır ve önce yazılan bir log onu yeniden bir araya getirir.",
    "nodes": {
      "app": {
        "label": "Banka uygulaması",
        "sub": "$100 Ana → Ben"
      },
      "db": {
        "label": "Veritabanı",
        "sub": "yazmaları uygular"
      },
      "wal": {
        "label": "Write-ahead log",
        "sub": "yalnız ekleme dosyası"
      },
      "pages": {
        "label": "Veri sayfaları",
        "sub": "Ana $500 · Ben $200"
      },
      "power": {
        "label": "Elektrik kesintisi",
        "sub": "iki yazma arasında"
      }
    },
    "edges": {
      "a-d": "havale",
      "d-p": "yazma",
      "d-w": "ekle + fsync",
      "w-p": "replay"
    },
    "steps": [
      {
        "title": "Bir havale, iki yazma",
        "text": [
          "Ana, Ben'e $100 gönderir. Veritabanı için bu diskte iki ayrı değişikliktir: Ana'nın satırından $100 al, Ben'in satırına $100 ekle.",
          "İkisi de olmalı ya da hiçbiri. Diskler aynı anda yalnızca bir sayfa yazar."
        ],
        "metrics": [
          {
            "label": "Toplam para",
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
        "title": "Elektrik yarı yolda kesilir",
        "text": [
          "İlk yazma gerçekleşir: Ana'nın artık $400'ı var. Sonra Ben'in satırına dokunulmadan elektrik kesilir.",
          "Yeniden başlatmadan sonra sayfalar Ana $400, Ben $200 diyor. <b>$100 kayboldu</b> ve diskte neler olduğunu söyleyen hiçbir şey yok."
        ],
        "takeaway": "Bir çökme herhangi iki yazma arasına düşebilir.",
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Toplam para",
            "value": "$600"
          }
        ],
        "flows": [
          "Ana −100"
        ]
      },
      {
        "title": "Önce niyeti yaz",
        "text": [
          "Şimdi veritabanı önce bir <b>write-ahead log</b>'a tek bir kayıt ekler: \"tx 77: Ana −100, Ben +100\". O kaydı fsync ile diske zorlar.",
          "Tek bir dosyanın sonuna eklemek hızlıdır ve tek, küçük bir yazmadır."
        ],
        "subs": {
          "pages": "Ana $500 · Ben $200",
          "wal": "tx 77: Ana −100, Ben +100"
        },
        "metrics": [
          {
            "label": "Log'a ekleme",
            "value": "≈ 0.1 ms"
          }
        ],
        "flows": [
          "tx 77"
        ]
      },
      {
        "title": "Commit et, sonra sayfalara dokun",
        "text": [
          "Log kaydı güvende olunca havale <b>commit edilmiş</b> olur: uygulama \"OK\" alır. Veri sayfaları sonradan, hatta tembelce güncellenir.",
          "Log yazmasının kendisi başarısız olursa hiçbir söz verilmemiş ve hiçbir şey değişmemiştir."
        ],
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Commit edildi",
            "value": "tx 77"
          }
        ],
        "flows": [
          "OK",
          "Ana −100"
        ]
      },
      {
        "title": "Yine çökme, sonra replay",
        "text": [
          "Elektrik aynı kötü anda kesilir. Yeniden başlarken veritabanı log'u okur ve sayfaları güncel olmayan her commit edilmiş kaydı <b>yeniden oynatır</b> (replay).",
          "Ben $100'ını alır. Para yine tutar."
        ],
        "takeaway": "Önce log, sonra uygula, çökmeden sonra replay et.",
        "subs": {
          "pages": "Ana $400 · Ben $300"
        },
        "metrics": [
          {
            "label": "Toplam para",
            "value": "$700"
          },
          {
            "label": "Kayıp",
            "value": "$0"
          }
        ],
        "flows": [
          "Ben +100"
        ]
      },
      {
        "title": "Herkes bu numarayı kullanır",
        "text": [
          "Postgres, MySQL, Kafka ve dosya sistemlerinin hepsi bir write-ahead log tutar. Periyodik bir <b>checkpoint</b> sayfaları diske boşaltır, böylece eski log kayıtları silinebilir.",
          "Aynı log replica'lara da gönderilebilir: senkron kalmak için onu replay ederler."
        ],
        "takeaway": "Dayanıklılık veri dosyalarından değil, log'dan gelir.",
        "subs": {
          "wal": "checkpoint'lerde kırpılır"
        },
        "flows": [
          "tx 78",
          "flush"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir veritabanı client'a \"kaydedildi\" diye onay veriyor. Bu sözün bir çökmeden sağ çıkması için diskte zaten ne olmalı?",
        "options": [
          "Güncellenmiş veri sayfaları",
          "Değişikliğin log kaydı",
          "Tablonun tam bir yedeği",
          "Hiçbir şey, değişiklik checkpoint'e kadar bellekte yaşar"
        ],
        "why": "Söz, log kaydıdır. Sayfalar yeniden başlatmadan sonra replay ile ondan yeniden oluşturulabilir."
      },
      {
        "q": "Log'a eklemek neden veri sayfalarını doğrudan güncellemekten hızlıdır?",
        "options": [
          "Log yalnızca RAM'de tutulur",
          "Log sıkıştırılmıştır",
          "Birkaç dağınık yazma yerine bir dosyanın sonunda tek bir sıralı yazmadır",
          "Log fsync'i atlar"
        ],
        "why": "Sıralı eklemeler her diskte ucuzdur; dağınık sayfa güncellemeleri değildir. Önce log'lamanın az maliyetli olmasının nedeni budur."
      }
    ]
  },
  "outbox-pattern": {
    "title": "Outbox pattern",
    "summary": "Bir sipariş kaydedilir ama e-posta servisi ondan hiç haberdar olmaz; aynı transaction içindeki bir outbox tablosu bu boşluğu kapatır.",
    "nodes": {
      "svc": {
        "label": "Sipariş servisi",
        "sub": "checkout"
      },
      "orders": {
        "label": "orders tablosu",
        "sub": "#1042 · $58"
      },
      "outbox": {
        "label": "outbox tablosu",
        "sub": "gönderilecek olaylar"
      },
      "broker": {
        "label": "Message broker",
        "sub": "Kafka topic"
      },
      "relay": {
        "label": "Relay",
        "sub": "1 s'de bir yoklar"
      },
      "email": {
        "label": "E-posta servisi",
        "sub": "fiş gönderir"
      }
    },
    "edges": {
      "s-o": "INSERT order",
      "s-b": "yayınla",
      "b-e": "sipariş oluştu",
      "s-x": "INSERT event",
      "x-r": "gönderilmemiş satırlar",
      "r-b": "yayınla"
    },
    "groups": {
      "tx": "tek bir DB transaction'ı"
    },
    "steps": [
      {
        "title": "Siparişi kaydet, sonra herkese söyle",
        "text": [
          "Bir mağaza #1042 numaralı siparişi veritabanına kaydeder, sonra bir message broker'a \"sipariş oluştu\" yayınlar. E-posta servisi dinler ve fişi gönderir.",
          "Bu, iki farklı sisteme iki yazmadır. Buna <b>dual write</b> denir."
        ],
        "metrics": [
          {
            "label": "Sipariş / gün",
            "value": "40,000"
          }
        ],
        "flows": [
          "#1042",
          "olay",
          "olay"
        ]
      },
      {
        "title": "Aradaki çökme",
        "text": [
          "Veritabanı #1042'yi commit eder. Bir an sonra, yayınlama çağrısı çalışmadan önce, servis bir deploy sırasında yeniden başlar.",
          "Sipariş var, ama e-posta servisi ondan hiç haberdar olmaz. Yazmaların sırasını değiştir, tersi hatayı alırsın: hiç kaydedilmemiş bir sipariş için bir fiş."
        ],
        "takeaway": "Hiçbir transaction bir veritabanını ve bir broker'ı birlikte kapsamaz.",
        "metrics": [
          {
            "label": "Kayıp olay / gün",
            "value": "≈ 12"
          }
        ],
        "flows": [
          "#1042"
        ],
        "callout": "#1042 için fiş yok"
      },
      {
        "title": "Olayı siparişin yanına yaz",
        "text": [
          "Servis yayınlamak yerine olayı aynı veritabanındaki bir <b>outbox tablosuna</b>, siparişle aynı transaction içinde ekler.",
          "İki satır ya birlikte commit edilir ya da hiçbiri. Çökmenin düşebileceği bir boşluk kalmaz."
        ],
        "takeaway": "Tek veritabanı, tek transaction, iki satır.",
        "subs": {
          "outbox": "1042 · gönderilmedi"
        },
        "metrics": [
          {
            "label": "Transaction",
            "value": "1"
          }
        ],
        "flows": [
          "#1042",
          "olay"
        ]
      },
      {
        "title": "Yayınlamayı bir relay yapar",
        "text": [
          "Küçük bir <b>relay</b> süreci outbox'tan gönderilmemiş satırları okur, her birini broker'a yayınlar, sonra gönderildi olarak işaretler.",
          "Broker çökmüşse satırlar sadece bekler. E-posta hiç gelmemek yerine birkaç saniye geç gelir."
        ],
        "subs": {
          "outbox": "1042 · gönderildi"
        },
        "metrics": [
          {
            "label": "Gecikme",
            "value": "≈ 1 s"
          },
          {
            "label": "Kayıp olay",
            "value": "0"
          }
        ],
        "flows": [
          "1042",
          "olay",
          "olay"
        ]
      },
      {
        "title": "Bazen iki kez",
        "text": [
          "Relay yayınladıktan sonra ama satırı gönderildi olarak işaretlemeden önce çökerse, yeniden başladıktan sonra olayı tekrar yayınlar. Teslimat <b>at-least-once</b>'tır.",
          "Bu yüzden e-posta servisi işlediği olay id'lerini tutar ve tekrarları atlar."
        ],
        "takeaway": "Outbox + idempotent consumer = tam olarak bir e-posta.",
        "flows": [
          "1042",
          "yine 1042"
        ],
        "callout": "1042'yi zaten gördüm, atla"
      },
      {
        "title": "Pattern'in tamamı",
        "text": [
          "Veriyi ve olayı tek bir transaction'da yaz; olayı dışarı bir relay taşısın. Bazı ekipler yoklayan relay'in yerine veritabanı log'unu takip eden <b>change data capture</b> kullanır."
        ],
        "takeaway": "Asla aynı anda iki sisteme yazma; bir kez yaz, sonra aktar.",
        "flows": [
          "olay",
          "olay",
          "olay",
          "olay"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir servis bir kullanıcının planını Postgres'te güncelliyor ve faturalamayı RabbitMQ üzerinden bilgilendirmesi gerekiyor. Outbox pattern ile veritabanı transaction'ı içinde ne olur?",
        "options": [
          "Planı güncelle ve RabbitMQ'ya yayınla",
          "Planı güncelle ve bir outbox tablosuna \"plan değişti\" satırı ekle",
          "Yalnızca planı güncelle; faturalama users tablosunu yoklar",
          "Önce yayınla, yayınlama başarılıysa planı güncelle"
        ],
        "why": "Yalnızca aynı veritabanındaki şeyler atomik olarak commit edilebilir, bu yüzden olay orada bir satır olarak saklanır. Sonra bir relay onu yayınlar."
      },
      {
        "q": "Relay bir olayı iki kez yayınlayabilir. Bunu zararsız yapan nedir?",
        "options": [
          "Consumer'lar zaten işledikleri olay id'lerini atlar",
          "Broker tekrarları otomatik siler",
          "Bir yerine iki relay çalıştırmak",
          "Outbox tablosunu salt okunur yapmak"
        ],
        "why": "Outbox at-least-once teslimat verir. Idempotent consumer'lar bunu bir kez gerçekleşen bir etkiye dönüştürür."
      }
    ]
  },
  "saga": {
    "title": "Saga'lar: rollback yerine geri alma",
    "summary": "Bir seyahat rezervasyonu uçuş, otel ve araç servislerine yayılır; araç başarısız olunca saga oteli ve uçuşu iptal eder.",
    "nodes": {
      "orch": {
        "label": "Seyahat servisi",
        "sub": "tüm seyahati ayırır"
      },
      "flight": {
        "label": "Uçuş servisi",
        "sub": "kendi veritabanı"
      },
      "hotel": {
        "label": "Otel servisi",
        "sub": "kendi veritabanı"
      },
      "car": {
        "label": "Araç servisi",
        "sub": "kendi veritabanı"
      },
      "log": {
        "label": "Saga log",
        "sub": "uçuş ✓ otel ✓ araç ✗ → geri al"
      }
    },
    "edges": {
      "o-f": "ayır",
      "o-h": "ayır",
      "o-c": "ayır",
      "o-l": "kaydet"
    },
    "steps": [
      {
        "title": "Bir seyahat, üç veritabanı",
        "text": [
          "Bir yolcu $1,240'lık bir seyahat ayırır: uçuş, otel ve kiralık araç. Her biri kendi veritabanı olan ayrı bir servis.",
          "Üçünü birden kapsayan bir <b>dağıtık transaction</b>, birbirlerini beklerken her birinde lock tutar: yavaş ve kırılgan."
        ],
        "metrics": [
          {
            "label": "Seyahat",
            "value": "$1,240"
          },
          {
            "label": "Servis",
            "value": "3"
          }
        ]
      },
      {
        "title": "Adım 1: uçuşu ayır",
        "text": [
          "Bir <b>saga</b> seyahati yerel adımlara böler. Her adım hemen kendi servisinde commit edilir.",
          "Uçuş servisi 14C koltuğunu tutar ve commit eder. O kısım artık gerçek."
        ],
        "subs": {
          "flight": "koltuk 14C · $620"
        },
        "flows": [
          "ayır",
          "OK"
        ]
      },
      {
        "title": "Adım 2: oteli ayır",
        "text": [
          "Sonra otel servisi kendi <b>yerel transaction</b>'ında iki gece ayırır ve o da commit eder.",
          "Üç adımdan ikisi tamam ve ikisi de zaten kendi veritabanlarına yazıldı. Alışıldık anlamda \"rollback\" edilecek bir şey kalmadı."
        ],
        "subs": {
          "hotel": "2 gece · $380"
        },
        "metrics": [
          {
            "label": "Commit edilen",
            "value": "$1,000"
          }
        ],
        "flows": [
          "ayır",
          "OK"
        ]
      },
      {
        "title": "Adım 3 başarısız: araç kalmadı",
        "text": [
          "Araç servisi cevap verir: tükendi. Seyahat gerçekleşemez, ama yolcu kullanmayacağı bir uçuşu ve oteli zaten tutuyor. Buna <b>kısmi hata</b> denir."
        ],
        "subs": {
          "car": "3 Mayıs'ta 0 araç"
        },
        "metrics": [
          {
            "label": "Commit edilen",
            "value": "$1,000"
          }
        ],
        "flows": [
          "ayır",
          "tükendi"
        ],
        "callout": "409: uygun araç yok"
      },
      {
        "title": "Telafilerle geri al",
        "text": [
          "Her adımın bir <b>compensating action</b>'ı (telafi eylemi) vardır: etkisini iptal eden ters bir adım. Saga bunları ters sırayla çalıştırır: oteli iptal et, sonra uçuşu iptal et.",
          "Veri hiç rollback edilmedi; yeni yazmalarla geri alındı."
        ],
        "takeaway": "Bir saga rollback yapmaz; telafi eder.",
        "subs": {
          "hotel": "iptal · iade edildi",
          "flight": "iptal · iade edildi"
        },
        "labels": {
          "o-h": "iptal",
          "o-f": "iptal"
        },
        "metrics": [
          {
            "label": "Commit edilen",
            "value": "$0"
          }
        ],
        "flows": [
          "iptal",
          "iptal"
        ]
      },
      {
        "title": "Nerede olduğunu hatırla",
        "text": [
          "Seyahat servisi her adımı bir saga log'a yazar, böylece yarı yolda çökerse yeniden başladıktan sonra devam edebilir ya da telafi edebilir. Bunun gibi merkezi bir koordinatöre <b>orchestration</b> denir.",
          "Telafilerin retry edilmesi güvenli olmalı ve bazı etkiler (zaten gönderilmiş bir e-posta) için ancak özür dilenebilir."
        ],
        "takeaway": "Her adım: yap, kaydet, nasıl geri alınacağını bil.",
        "metrics": [
          {
            "label": "Son durum",
            "value": "rezervasyon yok"
          }
        ],
        "flows": [
          "otel geri alındı",
          "uçuş geri alındı"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir sipariş saga'sı stok ayırdı, sonra kartı çekmek başarısız oldu. Sırada ne olmalı?",
        "options": [
          "Stok veritabanını siparişten önceki ana rollback et",
          "Telafiyi çalıştır: ayrılan stoku serbest bırak",
          "Çekim işe yarayana kadar sonsuza dek retry et",
          "Stoku ayrılmış bırak; bir gece job'ı fark eder"
        ],
        "why": "Önceki adımlar zaten commit edildi. Bir saga onları açık telafi eylemleriyle, ters sırayla geri alır."
      },
      {
        "q": "Saga'lar neden telafilerin idempotent olmasına ihtiyaç duyar?",
        "options": [
          "Daha hızlı çalışsınlar diye",
          "Çünkü koordinatör bir çökme ya da timeout'tan sonra bir iptali yeniden gönderebilir",
          "Çünkü veritabanları satır silmeyi yasaklar",
          "İki saga tek bir log'u paylaşabilsin diye"
        ],
        "why": "Bir çökmeden sonra koordinatör iptalinin ulaşıp ulaşmadığını bilemez, bu yüzden onu tekrar gönderir. İki kez çalıştırmak bir kezle aynı etkiye sahip olmalı."
      }
    ]
  }
});
