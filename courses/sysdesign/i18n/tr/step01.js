// Türkçe: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cache-aside": {
    "title": "Cache-aside: hit ve miss",
    "summary": "Bir mağaza veritabanının yanına bir cache koyar: uygulama önce cache'e bakar ve miss olunca onu doldurur, böylece çoğu ürün sayfası veritabanına hiç dokunmaz.",
    "nodes": {
      "shop": {
        "label": "Müşteri",
        "sub": "ürün 42'yi açar"
      },
      "app": {
        "label": "Uygulama sunucusu",
        "sub": "senin kodun"
      },
      "cache": {
        "label": "Cache",
        "sub": "bellekte · boş",
        "tag": "redis"
      },
      "db": {
        "label": "Veritabanı",
        "sub": "diskte · 40 ms"
      }
    },
    "edges": {
      "s-a": "GET /product/42",
      "a-c": "get p:42",
      "c-a": "miss",
      "a-d": "SELECT",
      "d-a": "satır"
    },
    "steps": [
      {
        "title": "Her sayfa görüntüleme veritabanına gider",
        "text": [
          "Bir online mağaza ürün sayfaları gösteriyor. Her görüntüleme, veritabanında yaklaşık 40 ms süren bir sorgu çalıştırıyor.",
          "Saniyede 2,000 görüntülemede tüm işi veritabanı yapar ve aynı popüler ürünler tekrar tekrar okunur. Bu tekrarlanan veri <b>hot data</b>'dır."
        ],
        "metrics": [
          {
            "label": "DB okuma",
            "value": "40 ms"
          },
          {
            "label": "DB yükü",
            "value": "2,000 / s"
          }
        ],
        "flows": [
          "GET",
          "sorgu",
          "satır"
        ]
      },
      {
        "title": "Önce cache'e sor",
        "text": [
          "Bir cache ekle: bellekte hızlı bir key-value store. <b>Cache-aside</b>'da veritabanına gitmeden önce cache'e uygulamanın kendisi bakar.",
          "Cache ürün 42'yi hiç görmedi, bu yüzden cevap bir miss."
        ],
        "flows": [
          "p:42?",
          "miss"
        ],
        "callout": "p:42 → (hiçbir şey)"
      },
      {
        "title": "Miss olunca: DB'yi oku, sonra cache'i doldur",
        "text": [
          "Bir miss'ten sonra uygulama satırı eskisi gibi veritabanından okur, sonra bir kopyasını cache'e yazar.",
          "Bir sonraki isteği hızlı yapan bu <b>doldurma</b> adımıdır."
        ],
        "subs": {
          "cache": "bellekte · p:42 kayıtlı"
        },
        "labels": {
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Bu istek",
            "value": "~42 ms"
          }
        ],
        "flows": [
          "sorgu",
          "satır",
          "set p:42"
        ]
      },
      {
        "title": "Sonraki görüntüleme bir hit",
        "text": [
          "Başka bir müşteri ürün 42'yi açar. Cache'te var, bu yüzden uygulama onu hemen döndürür: bir <b>cache hit</b>.",
          "Bellek yaklaşık 1 ms'de cevap verir. Veritabanına hiç dokunulmaz."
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
            "label": "DB okuma",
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
        "title": "%90 hit rate DB yükünü 10× azaltır",
        "text": [
          "Popüler ürünler cache'te kalır, yani her 10 görüntülemeden 9'u hit olur. Bu oran <b>hit rate</b>'tir.",
          "Veritabanına yalnızca %10'luk miss'ler ulaşır: saniyede 2,000 yerine 200 sorgu."
        ],
        "takeaway": "Cache'e bak, olmazsa veritabanına git, dönüşte cache'i doldur.",
        "subs": {
          "db": "diskte · 200 / s"
        },
        "metrics": [
          {
            "label": "Hit rate",
            "value": "%90"
          },
          {
            "label": "DB yükü",
            "value": "200 / s"
          }
        ],
        "flows": [
          "%90 hit",
          "%10 miss"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Cache-aside'da bir miss'ten sonra cache'e değeri kim yazar?",
        "options": [
          "Veritabanı, otomatik olarak",
          "Uygulama kodu",
          "Kullanıcının tarayıcısı",
          "Hiç kimse: cache boş kalır"
        ],
        "why": "Cache-aside'da cache pasiftir: uygulama miss olunca veritabanını okur ve sonucu cache'e kendisi koyar."
      },
      {
        "q": "Bir veritabanı saniyede 5,000 okuma alıyor. %80 hit rate'li bir cache ekliyorsun. Veritabanına saniyede kaç okuma hâlâ ulaşır?",
        "options": [
          "4,000",
          "1,000",
          "500"
        ],
        "why": "Veritabanına yalnızca miss'ler ulaşır: 5,000'in %20'si = saniyede 1,000 okuma."
      }
    ]
  },
  "cache-invalidation": {
    "title": "Bayat veri ve TTL'ler",
    "summary": "Bir mağaza bir fiyatı $20'dan $15'a düşürür, ama cache'teki kopya bir TTL dolana ya da uygulama yazarken onu silene kadar $20 göstermeye devam eder.",
    "nodes": {
      "admin": {
        "label": "Mağaza yöneticisi",
        "sub": "fiyatları düzenler"
      },
      "shop": {
        "label": "Müşteri",
        "sub": "ürün 42'ye bakar"
      },
      "app": {
        "label": "Uygulama sunucusu",
        "sub": "cache-aside"
      },
      "cache": {
        "label": "Cache",
        "sub": "p:42 = $20 · TTL 60 s",
        "tag": "redis"
      },
      "db": {
        "label": "Veritabanı",
        "sub": "p:42 = $20"
      }
    },
    "edges": {
      "ad-a": "yeni fiyat",
      "s-a": "GET",
      "a-s": "fiyat",
      "a-c": "get p:42",
      "c-a": "hit",
      "a-d": "UPDATE",
      "d-a": "satır"
    },
    "steps": [
      {
        "title": "60 saniyelik TTL'li bir cache fiyatı",
        "text": [
          "Ürün 42 $20 ediyor ve cache bir kopyasını tutuyor. Cache'teki her key'in bir <b>TTL</b>'i (time to live) vardır: 60 saniye sonra cache onu kendiliğinden atar.",
          "Müşteriler fiyatı bellekten 1 ms'de alır."
        ],
        "metrics": [
          {
            "label": "Fiyat",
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
        "title": "Yönetici fiyatı $15'a düşürür",
        "text": [
          "İndirim başlar. Yönetici fiyatı $15 yapar ve uygulama bunu <b>tek doğru kaynak</b> (source of truth) olan veritabanına yazar.",
          "Cache'e kimse haber vermedi. 60 saniyeye kadar daha $20 tutmaya devam eder."
        ],
        "subs": {
          "db": "p:42 = $15"
        },
        "metrics": [
          {
            "label": "Veritabanı",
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
        "title": "Müşteriler hâlâ $20 görür",
        "text": [
          "Sonraki müşteri cache'ten $20 alır. Kopya değişiklikten uzun yaşadı: artık <b>bayat</b> (stale).",
          "Müşteriler sayfada bir fiyat, ödemede başka bir fiyat görür. Ardından destek talepleri gelir."
        ],
        "metrics": [
          {
            "label": "Bayatlık süresi",
            "value": "60 s'ye kadar"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ],
        "callout": "Sayfa: $20. Ödeme: $15?"
      },
      {
        "title": "Çözüm 1: TTL dolar",
        "text": [
          "60 saniye sonra key'in <b>süresi dolar</b>. Sonraki okuma miss olur, uygulama veritabanından $15'ı yükler ve cache'i yeniden doldurur.",
          "Daha kısa bir TTL daha az bayatlık ama daha fazla miss demektir. TTL, ne kadar bayatlığa razı olduğundur."
        ],
        "takeaway": "TTL, bayat bir kopyanın ne kadar yaşayabileceğine sınır koyar.",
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
            "label": "En kötü durum",
            "value": "60 s bayat"
          }
        ],
        "flows": [
          "miss",
          "oku",
          "$15",
          "set $15"
        ]
      },
      {
        "title": "Çözüm 2: her yazmada key'i sil",
        "text": [
          "Daha iyisi: uygulama yeni bir fiyat yazdığında cache'teki key'i de siler. Bu, yazma anında <b>invalidation</b>'dır.",
          "Fiyat bir dahaki sefere $12'ye değiştiğinde eski kopya aynı istek içinde kaybolur."
        ],
        "subs": {
          "db": "p:42 = $12",
          "cache": "p:42 silindi"
        },
        "labels": {
          "a-d": "UPDATE",
          "a-c": "DEL p:42"
        },
        "metrics": [
          {
            "label": "Veritabanı",
            "value": "$12"
          },
          {
            "label": "Cache",
            "value": "boş"
          }
        ],
        "flows": [
          "$12",
          "UPDATE $12",
          "DEL p:42"
        ]
      },
      {
        "title": "Sonraki okuma yeni fiyatı alır",
        "text": [
          "Sonraki müşteri miss alır, uygulama $12'yi okur ve cache'i doldurur. Bayatlık 60 s'ye kadardan neredeyse <b>sıfıra</b> düşer.",
          "TTL'i de tut; bir silme işlemi başarısız olursa diye bir güvenlik ağı olarak."
        ],
        "takeaway": "Tazelik için yazarken sil; yedek olarak bir TTL tut.",
        "subs": {
          "cache": "p:42 = $12 · TTL 60 s"
        },
        "labels": {
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Bayatlık süresi",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET",
          "oku",
          "$12",
          "set $12",
          "$12"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Cache'in yalnızca 10 dakikalık bir TTL kullanıyor. Bir kullanıcı görünen adını değiştiriyor. En kötü durum nedir?",
        "options": [
          "Eski ad 10 dakikaya kadar görünür",
          "Yeni ad kaybolur",
          "Cache çöker",
          "Veritabanı eski adı tutar"
        ],
        "why": "Veritabanında yeni ad hemen olur; cache'teki bir kopya ise TTL'i dolana kadar eskisini göstermeye devam edebilir."
      },
      {
        "q": "Her yazmada key'leri silsen bile neden bir TTL tutarsın?",
        "options": [
          "Cache hit'leri hızlandırır",
          "Veritabanına olan ihtiyacı ortadan kaldırır",
          "Bir silme başarısız olursa bayat kopyanın süresi yine dolar"
        ],
        "why": "Silmeler kaybolabilir (bir çökme, bir ağ hatası). TTL, bayat her kopyanın eninde sonunda ölmesini garanti eder."
      }
    ]
  },
  "cdn-edge": {
    "title": "CDN: edge'den sun",
    "summary": "Lima'daki bir müşteri fotoğrafları Virginia'daki bir sunucudan yükler; Lima'daki bir CDN edge bir kopya tutar, böylece uzun yolculuğu yalnızca ilk istek yapar.",
    "nodes": {
      "user": {
        "label": "Müşteri",
        "sub": "Lima'da telefon"
      },
      "more": {
        "label": "Diğer müşteriler",
        "sub": "aynı şehir"
      },
      "edge": {
        "label": "CDN edge",
        "sub": "boş cache",
        "tag": "edge sunucu"
      },
      "origin": {
        "label": "Origin",
        "sub": "photo.jpg"
      }
    },
    "edges": {
      "u-o": "6,000 km",
      "u-e": "GET",
      "e-o": "yalnız ilk sefer",
      "m-e": "GET"
    },
    "groups": {
      "lima": "Lima, Peru",
      "va": "Virginia, ABD"
    },
    "steps": [
      {
        "title": "Her fotoğraf bir kıtayı aşar",
        "text": [
          "Bir online mağaza sunucularını Virginia'da çalıştırıyor. O sunucu <b>origin</b>'dir: her ürün fotoğrafının gerçek kopyasını tutar.",
          "Lima'daki bir müşteri 30 fotoğraflı bir sayfa yükler. Her istek yaklaşık 6,000 km gidip gelir."
        ],
        "metrics": [
          {
            "label": "Gidiş-dönüş",
            "value": "180 ms"
          },
          {
            "label": "Fotoğraf / sayfa",
            "value": "30"
          }
        ],
        "flows": [
          "GET",
          "fotoğraf"
        ]
      },
      {
        "title": "Kullanıcının yakınına bir sunucu koy",
        "text": [
          "Bir CDN (content delivery network) yüzlerce şehirde sunucu çalıştırır. Müşteriye en yakın olanı <b>edge sunucu</b>dur.",
          "Müşterinin istekleri artık Virginia yerine birkaç kilometre ötedeki Lima'ya gider."
        ],
        "metrics": [
          {
            "label": "Mesafe",
            "value": "~10 km"
          }
        ],
        "flows": [
          "GET"
        ]
      },
      {
        "title": "İlk istek origin'e gider",
        "text": [
          "Edge <code>photo.jpg</code>'yi hiç görmedi, bu yüzden onu Virginia'dan çeker, bir kopyasını tutar ve iletir. Bu bir <b>pull</b> CDN'dir: talep geldikçe kendini doldurur.",
          "Bu ilk müşteri yine de uzun yolculuğu bekler."
        ],
        "subs": {
          "edge": "photo.jpg cache'te"
        },
        "metrics": [
          {
            "label": "İlk istek",
            "value": "~195 ms"
          }
        ],
        "flows": [
          "GET",
          "miss",
          "fotoğraf",
          "fotoğraf"
        ]
      },
      {
        "title": "Sonraki her istek yerelde kalır",
        "text": [
          "Bir dahaki sefere edge'de fotoğraf zaten vardır ve hemen cevap verir: bir <b>edge hit</b>.",
          "180 ms yerine 15 ms. 30 fotoğraflı bir sayfa için bu, anında açılmakla ağır aksak açılmak arasındaki farktır."
        ],
        "takeaway": "Mesafe latency demektir: dosyaları kullanıcının bulunduğu şehirden sun.",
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
          "fotoğraf"
        ]
      },
      {
        "title": "Origin neredeyse fark etmez",
        "text": [
          "Lima'daki binlerce müşteri artık fotoğrafı edge'den alır. Origin onu bir kez gönderdi.",
          "Bu <b>yük boşaltma</b> (offload) ikinci kazançtır: origin her dosyayı ziyaretçi başına değil, kabaca şehir başına bir kez sunar."
        ],
        "takeaway": "CDN, kullanıcıların yakınına konmuş dosyalar için bir cache'tir: daha hızlı sayfalar ve daha sakin bir origin.",
        "metrics": [
          {
            "label": "Edge'de hit",
            "value": "%99"
          },
          {
            "label": "Origin yükü",
            "value": "dosya başı 1"
          }
        ],
        "flows": [
          "GET",
          "GET",
          "fotoğraf",
          "fotoğraf"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir video sitesi CDN ekliyor. Hangi istek hâlâ yavaştır?",
        "options": [
          "Uzaktan gelen her istek",
          "Her edge'de bir videonun ilk isteği",
          "Popüler videolar için istekler",
          "Hiçbiri: CDN her isteği hızlandırır"
        ],
        "why": "Pull CDN talep geldikçe dolar: bir edge'de bir dosyanın ilk isteği origin'e gider; sonrakiler yerelden sunulur."
      },
      {
        "q": "Hangi içerik CDN'den en çok fayda sağlar?",
        "options": [
          "Bir kullanıcının özel banka bakiyesi",
          "Milyonlarca kişinin gördüğü ürün görselleri",
          "Tek kullanımlık bir şifre"
        ],
        "why": "CDN'ler, görsel, video ve script gibi çok kişinin istediği ve nadiren değişen dosyalarda parlar."
      }
    ]
  }
});
