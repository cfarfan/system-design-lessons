// Türkçe: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-ride-matching": {
    "title": "Sürüş eşleştirme tasarla",
    "summary": "Sürücüler konumlarını 4 s'de bir bir geohash index'ine bildirir; şehir merkezindeki bir yolcu 1 km içindeki 3 sürücüden biriyle eşleştirilir.",
    "nodes": {
      "drv": {
        "label": "Sürücüler",
        "sub": "4 s'de bir GPS"
      },
      "loc": {
        "label": "Konum servisi",
        "sub": "enlem/boylam → hücre"
      },
      "cw": {
        "label": "9q8yv",
        "sub": "0 sürücü"
      },
      "cc": {
        "label": "9q8yy",
        "sub": "2 sürücü"
      },
      "ce": {
        "label": "9q8yz",
        "sub": "1 sürücü"
      },
      "rider": {
        "label": "Yolcu",
        "sub": "merkez, 18:05"
      },
      "match": {
        "label": "Eşleştirme servisi",
        "sub": "bulur, sıralar, teklif eder"
      }
    },
    "edges": {
      "d-l": "konum",
      "l-c": "güncelle",
      "l-e": "taşındı",
      "r-m": "istek",
      "m-c": "yakında?",
      "m-e": "komşular",
      "m-d": "teklif"
    },
    "groups": {
      "geo": "geo index"
    },
    "steps": [
      {
        "title": "Küçük güncellemelerden bir sel",
        "text": [
          "Şehir ölçeğinde bir sürüş uygulamasının 1M aktif sürücüsü var. Her telefon konumunu 4 saniyede bir gönderir.",
          "Bu <b>saniyede 250k konum yazması</b> eder ve her biri yalnızca birkaç saniye önemlidir. Enlem/boylam üzerinde index'i olan normal bir veritabanı tablosu erirdi."
        ],
        "metrics": [
          {
            "label": "Sürücü",
            "value": "1M"
          },
          {
            "label": "Güncelleme",
            "value": "250k / s"
          }
        ],
        "flows": [
          "enlem, boylam"
        ]
      },
      {
        "title": "Haritayı hücrelere böl",
        "text": [
          "Bir <b>geohash</b> bir enlem/boylamı kısa bir string'e çevirir; yakın noktalar bir prefix paylaşır. Altı karakter yaklaşık 1.2 km × 0.6 km'lik bir hücreyi adlandırır.",
          "Konum servisi her sürücüyü kendi hücresinin kümesine koyar, bellekte tutulur (örneğin Redis)."
        ],
        "takeaway": "Yakında arama, \"şu birkaç hücreye bak\"a dönüşür.",
        "subs": {
          "cc": "3 sürücü"
        },
        "flows": [
          "sürücü 42"
        ],
        "callout": "37.7793, −122.4193 → hücre 9q8yy"
      },
      {
        "title": "Hücreler sürekli değişir",
        "text": [
          "Sürücü 42 bir caddeyi geçip sonraki hücreye girer: 9q8yy'den çıkar, 9q8yz'ye ekle. Her kaydın ayrıca 10 s'lik bir <b>time to live</b>'ı vardır, böylece susan bir telefon kendiliğinden düşer.",
          "Burada geçmiş tutulmaz; yolculuklar başka yerde loglanır."
        ],
        "subs": {
          "cc": "2 sürücü",
          "ce": "1 sürücü"
        },
        "metrics": [
          {
            "label": "Kayıt TTL",
            "value": "10 s"
          }
        ],
        "flows": [
          "sürücü 42"
        ]
      },
      {
        "title": "Bir yolcu araç ister",
        "text": [
          "Şehir merkezindeki bir yolcu \"İste\"ye dokunur. <b>Eşleştirme servisi</b> onun konumunu alır ve hücresini hesaplar: 9q8yy, saat 18'de şehrin en yoğunlarından biri."
        ],
        "metrics": [
          {
            "label": "İstek",
            "value": "≈ 2k / s"
          }
        ],
        "flows": [
          "9q8yy"
        ]
      },
      {
        "title": "Hücreyi ve komşularını ara",
        "text": [
          "Yolcu bir hücre kenarının yakınında durabilir, bu yüzden servis onun hücresini ve etrafındaki 8 <b>komşu hücreyi</b> okur.",
          "Bu 1 km içinde 3 sürücü verir. Onları kuş uçuşu mesafeye göre değil, gerçek sürüş süresine göre sıralar."
        ],
        "metrics": [
          {
            "label": "Aday",
            "value": "1 km içinde 3"
          },
          {
            "label": "En iyi ETA",
            "value": "3 dk"
          }
        ],
        "flows": [
          "oku",
          "oku",
          "2",
          "1"
        ]
      },
      {
        "title": "Her seferinde bir sürücüye teklif et",
        "text": [
          "En iyi sürücü kabul etmek için 15 saniyelik bir <b>teklif</b> alır ve kilitlenir, böylece aynı araç başka bir yolcuya teklif edilmez. Reddederse ya da süre dolarsa teklif sonraki sürücüye gider.",
          "Sürücü 42 kabul eder; yolcu aracı haritada görür."
        ],
        "metrics": [
          {
            "label": "Kabul süresi",
            "value": "15 s"
          },
          {
            "label": "Eşleşme süresi",
            "value": "≈ 4 s"
          }
        ],
        "flows": [
          "teklif",
          "kabul",
          "araç 3 dk'da"
        ]
      },
      {
        "title": "Tasarımın tamamı",
        "text": [
          "Yazma yolu: sürücüler konumlarını kısa TTL'lerle bellekteki bir geohash index'ine akıtır. Okuma yolu: yolcunun hücresi artı komşular, ETA'ya göre sırala, bir lock ile teklif et.",
          "Index'i şehre ya da bölgeye göre shard'la; yoğun bir şehir merkezi daha küçük hücrelere bölünebilir."
        ],
        "takeaway": "\"Yakınımda kim var?\" sorusunu birkaç bilinen hücrenin aranmasına çevir.",
        "flows": [
          "gps",
          "güncelle",
          "istek",
          "oku"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Eşleştirme servisi neden yolcunun kendi hücresinin yanı sıra 8 komşu hücreyi de okur?",
        "options": [
          "Yükü sunuculara yaymak için",
          "Yolcu bir kenara yakınken 50 m ötedeki bir sürücü sonraki hücrede olabilir",
          "Komşu hücreler sürücülerin geçmişini tutar",
          "Geohash 9 hücre okumayı gerektirir"
        ],
        "why": "Hücre sınırları keyfidir. Çevredeki halkayı kontrol etmek, bir sınırın öbür tarafındaki yakın sürücüleri yakalar."
      },
      {
        "q": "Bir şehir merkezi hücresi yoğun saatte 400 sürücü tutuyor ve aramalar yavaşlıyor. Mantıklı bir çözüm nedir?",
        "options": [
          "Yoğun bölgelerde daha uzun geohash'ler (daha küçük hücreler) kullanmak",
          "Sürücülerden 60 s'de bir güncellemelerini istemek",
          "Index'i ilişkisel bir veritabanına taşımak",
          "Bulunan ilk sürücüyü döndürmek"
        ],
        "why": "Hücre boyutu yoğunluğu izlemeli. Merkezde daha küçük hücreler her aramayı küçük tutar; sakin banliyöler daha büyük hücreler kullanabilir."
      }
    ]
  },
  "design-flash-sale": {
    "title": "Bir bilet flash sale'i tasarla",
    "summary": "1M hayran 10:00'da 50k koltuk istiyor: bir bekleme odası, atomik bir stok sayacı ve 10 dakikalık rezervler satışı adil tutar ve asla fazla satmaz.",
    "nodes": {
      "fans": {
        "label": "Hayranlar",
        "sub": "10:00'da 1M"
      },
      "room": {
        "label": "Bekleme odası",
        "sub": "2,000/s içeri alır"
      },
      "api": {
        "label": "Rezervasyon servisi",
        "sub": "koltuk satar"
      },
      "stock": {
        "label": "Koltuk sayacı",
        "sub": "50,000 kaldı"
      },
      "holds": {
        "label": "Rezervler",
        "sub": "10 dk'da düşer"
      },
      "pay": {
        "label": "Ödeme",
        "sub": "koltuk başı $90"
      }
    },
    "edges": {
      "f-a": "Satın al!",
      "f-r": "katıl",
      "r-a": "sıra sende",
      "a-s": "DECR",
      "a-h": "koltuğu tut",
      "h-p": "öde"
    },
    "steps": [
      {
        "title": "1M kişi, bir buton, 50k koltuk",
        "text": [
          "Bir stadyum turnesinin biletleri 10:00'da satışa çıkıyor. Bir milyon hayran aynı iki saniye içinde 50,000 koltuk için \"Satın al\"a basıyor.",
          "Doğrudan rezervasyon servisine gönderilirse bu bir <b>thundering herd</b>'dür: saniyede 500k istek, timeout'lar ve retry yapan öfkeli hayranlar."
        ],
        "metrics": [
          {
            "label": "Hayran",
            "value": "1M"
          },
          {
            "label": "Koltuk",
            "value": "50,000"
          },
          {
            "label": "Tepe",
            "value": "500k istek/s"
          }
        ],
        "flows": [
          "satın al"
        ]
      },
      {
        "title": "Sanal bir bekleme odası",
        "text": [
          "Öne bir <b>bekleme odası</b> koy. Her hayran sırada bir yer ve konumunu gösteren bir sayfa alır; oda saniyede 2,000 kişiyi içeri alır.",
          "Rezervasyon servisi yalnızca kaldırabileceği bir yük görür ve sıra adildir: ilk gelen ilk alır."
        ],
        "takeaway": "Ani bir artışı düzenli bir sıraya çevir.",
        "metrics": [
          {
            "label": "Rezervasyon yükü",
            "value": "2,000 / s"
          }
        ],
        "flows": [
          "katıl",
          "sıradaki"
        ],
        "callout": "Sıran: #412,881. Yaklaşık 3 dk."
      },
      {
        "title": "Asla fazla satma: tek bir atomik sayaç",
        "text": [
          "Stok tek bir sayaçta yaşar, örneğin Redis'te. Her alıcı bir <b>atomik azaltma</b> çalıştırır: sonuç ≥ 0 ise koltuğun var; 0'ın altındaysa tükendi.",
          "İki alıcı asla aynı son koltuğu alamaz ve hiçbir lock tutulmaz."
        ],
        "subs": {
          "stock": "49,999 kaldı"
        },
        "metrics": [
          {
            "label": "Fazla satış",
            "value": "0"
          }
        ],
        "flows": [
          "DECR",
          "49,999"
        ]
      },
      {
        "title": "Koltuğu tut, bir sayaç başlat",
        "text": [
          "Alıcının artık bir <b>rezervi</b> (hold) var: 10 dakika sonra süresi dolan ayrılmış bir koltuk. Süresi boyunca başka kimse onu alamaz.",
          "Hayran bir geri sayım görür ve ödemeye geçer."
        ],
        "flows": [
          "A17'yi tut"
        ],
        "callout": "Koltuk A17 · 10:14'te düşer"
      },
      {
        "title": "Sayaç bitmeden öde",
        "text": [
          "Ödeme $90 çeker. Ödeme başarılı olunca rezerv kalıcı bir bilete dönüşür.",
          "Ödeme bir dakika sürebilir ve başarısız olabilir; rezerv bunu güvenli kılar, çünkü koltuk ne iki kez satılır ne de kaybolur."
        ],
        "subs": {
          "holds": "A17 → bilet"
        },
        "flows": [
          "$90",
          "ödendi"
        ]
      },
      {
        "title": "Süresi dolan rezervler yeniden satışa çıkar",
        "text": [
          "Hayranların yaklaşık 5'te 1'i hiç ödemez. Bir rezervin süresi dolunca servis sayacı yeniden artırır ve koltuk hâlâ sırada olanlara döner.",
          "Rezervlerin <b>kısa</b> olması bu yüzden şarttır: uzun rezervler koltukları gerçek alıcılardan uzak tutar."
        ],
        "subs": {
          "stock": "+1 yeniden satışta",
          "holds": "10,000 süresi doldu"
        },
        "labels": {
          "a-s": "INCR"
        },
        "metrics": [
          {
            "label": "Terk edilen",
            "value": "≈ %20"
          },
          {
            "label": "Yeniden satılan",
            "value": "10,000"
          }
        ],
        "flows": [
          "süresi doldu",
          "INCR"
        ]
      },
      {
        "title": "Tasarımın tamamı",
        "text": [
          "Ani yükü şekillendirmek için bekleme odası, doğruluk için atomik sayaç, stok asla takılı kalmasın diye süresi dolan kısa rezervler ve en sonda ödeme.",
          "25 dakikada tükendi; iki kez satılan koltuk sıfır."
        ],
        "takeaway": "Kalabalığı sıraya koy, atomik azalt, kısa süre tut.",
        "subs": {
          "stock": "0 kaldı",
          "holds": "50,000 bilet"
        },
        "labels": {
          "a-s": "DECR"
        },
        "metrics": [
          {
            "label": "Tükendi",
            "value": "25 dk"
          },
          {
            "label": "Fazla satış",
            "value": "0"
          }
        ],
        "flows": [
          "katıl",
          "sıradaki",
          "DECR",
          "tut",
          "öde"
        ]
      }
    ],
    "quiz": [
      {
        "q": "İki alıcı aynı anda veritabanından \"1 koltuk kaldı\" okuyor ve ikisi de \"0 kaldı\" yazıyor. Ne yanlış gitti?",
        "options": [
          "Bekleme odası çok fazla kişiyi içeri aldı",
          "Oku-sonra-yaz atomik değil; tek bir atomik azaltma koltuğu yalnızca birine verirdi",
          "Rezerv süresi çok kısaydı",
          "Ödeme rezervden önce çalıştı"
        ],
        "why": "Ayrı okuma ve yazma, iki isteğin iç içe geçmesine izin verir. Atomik bir azaltma (ya da koşullu bir güncelleme) kontrolü ve değişikliği tek bir adım yapar."
      },
      {
        "q": "Koltuk rezervleri neden 24 saat yerine 10 dakika sonra düşer?",
        "options": [
          "Redis key'leri daha uzun saklayamaz",
          "Terk edilen rezervler koltukları ödemeye hazır hayranlardan uzak tutar",
          "Ödemeler tam 10 dakika sürer",
          "Depolamayı azaltmak için"
        ],
        "why": "Bir rezerv, kıt stok üzerinde geçici bir lock'tur. Kısa süre, ödenmemiş koltukları talep hâlâ varken sıraya geri döndürür."
      }
    ]
  },
  "design-payments": {
    "title": "Bir ödeme sistemi tasarla",
    "summary": "$30'lık bir sipariş tam olarak bir kez çekilir: bir idempotency key, bir ödeme sağlayıcısı çağrısı, bir webhook, çift kayıtlı bir ledger ve gecelik mutabakat.",
    "nodes": {
      "shop": {
        "label": "Checkout",
        "sub": "sipariş #5521 · $30"
      },
      "pay": {
        "label": "Ödeme servisi",
        "sub": "ödeme durumunun sahibi"
      },
      "idem": {
        "label": "Idempotency key'ler",
        "sub": "key → sonuç"
      },
      "psp": {
        "label": "Kart sağlayıcısı",
        "sub": "PSP, örn. Stripe"
      },
      "ledger": {
        "label": "Ledger",
        "sub": "yalnız ekleme"
      },
      "recon": {
        "label": "Mutabakat",
        "sub": "gecelik job"
      }
    },
    "edges": {
      "s-p": "$30 öde",
      "p-i": "key görüldü mü?",
      "p-x": "çek",
      "x-p": "webhook",
      "p-l": "2 kayıt",
      "l-r": "bizim kayıtlar",
      "x-r": "settlement dosyası"
    },
    "steps": [
      {
        "title": "İki kez çeken retry",
        "text": [
          "Bir müşteri #5521 numaralı sipariş için $30 öder. İstek kararsız bir telefon ağında timeout olur, bu yüzden uygulama retry eder.",
          "İlk deneme aslında geçtiyse, saf bir servis kartı <b>iki kez</b> çeker. Ödemelerde \"at least once\" bir hatadır."
        ],
        "metrics": [
          {
            "label": "Sipariş",
            "value": "$30"
          },
          {
            "label": "Çekilen",
            "value": "$60"
          }
        ],
        "flows": [
          "$30 öde",
          "retry $30"
        ]
      },
      {
        "title": "Niyet başına bir key",
        "text": [
          "Checkout sipariş başına bir kez bir <b>idempotency key</b> oluşturur ve her denemede gönderir. Servis her key'i sonucuyla birlikte saklar.",
          "Aynı key'li bir retry kayıtlı cevabı geri alır; ikinci bir çekim yapılmaz."
        ],
        "takeaway": "Aynı key, aynı sonuç, tek çekim.",
        "subs": {
          "idem": "k-5521 → çekildi"
        },
        "metrics": [
          {
            "label": "Çekilen",
            "value": "$30"
          }
        ],
        "flows": [
          "key k-5521",
          "k-5521?",
          "zaten yapıldı"
        ]
      },
      {
        "title": "Ödeme sağlayıcısını çağır",
        "text": [
          "Servis ödemeyi <b>pending</b> olarak kaydeder, sonra kart sağlayıcısından (ödeme hizmeti sağlayıcısı, yani PSP) $30 çekmesini ister ve sağlayıcı da tekrarları ayıklasın diye aynı key'i iletir.",
          "Sağlayıcı kart ağları ve bankayla konuşur; bu saniyeler sürebilir."
        ],
        "subs": {
          "pay": "ödeme: pending"
        },
        "metrics": [
          {
            "label": "Sağlayıcı çağrısı",
            "value": "≈ 1.5 s"
          }
        ],
        "flows": [
          "$30 çek"
        ]
      },
      {
        "title": "Webhook onaylar",
        "text": [
          "Son cevap imzalı bir <b>webhook</b> olarak gelir: \"ödeme başarılı\". Webhook'lar geç, iki kez ya da sırasız gelebilir, bu yüzden servis her olay id'sini yalnızca bir kez işler.",
          "Ödeme ancak şimdi başarılı olarak işaretlenir."
        ],
        "subs": {
          "pay": "ödeme: başarılı"
        },
        "flows": [
          "başarılı"
        ],
        "callout": "evt_88f · payment.succeeded · $30.00 (başarılı)"
      },
      {
        "title": "Ledger'a iki tarafı da yaz",
        "text": [
          "Para <b>çift kayıtlı bir ledger</b>'a (double-entry) kaydedilir: her hareket birbirini sıfırlayan iki satırdır. Müşteriye $30 borç, satıcıya $30 alacak.",
          "Satırlar asla düzenlenmez; bir iade iki yeni satırdır. Tüm satırların toplamı her zaman sıfırdır."
        ],
        "takeaway": "Toplam sıfır değilse bir şeyler yanlış.",
        "subs": {
          "ledger": "kayıtların toplamı = $0"
        },
        "metrics": [
          {
            "label": "Borç",
            "value": "$30"
          },
          {
            "label": "Alacak",
            "value": "$30"
          },
          {
            "label": "Bakiye",
            "value": "$0"
          }
        ],
        "flows": [
          "−$30 müşteri",
          "+$30 satıcı"
        ]
      },
      {
        "title": "Her gece sağlayıcıyla karşılaştır",
        "text": [
          "Her gece bir <b>mutabakat</b> (reconciliation) job'ı ledger'ı sağlayıcının settlement dosyasıyla satır satır karşılaştırır.",
          "Çoğu gece her şey eşleşir. Sağlayıcıda olup ledger'da olmayan bir çekim gibi her fark bir insan için işaretlenir."
        ],
        "subs": {
          "recon": "1 uyuşmazlık işaretlendi"
        },
        "metrics": [
          {
            "label": "Eşleşen",
            "value": "120,000"
          },
          {
            "label": "İncelenecek",
            "value": "1"
          }
        ],
        "flows": [
          "120,000 satır",
          "120,001 satır"
        ]
      },
      {
        "title": "Tasarımın tamamı",
        "text": [
          "Idempotency key'ler çift çekimi durdurur, sağlayıcı parayı taşır, webhook'lar onaylar, çift kayıtlı ledger kaydeder ve mutabakat kanıtlar.",
          "Burada doğruluk hızdan önemlidir: her adım güvenle retry edilebilir."
        ],
        "takeaway": "Tam bir kez para = idempotency + ledger + mutabakat.",
        "subs": {
          "recon": "hepsi eşleşti"
        },
        "flows": [
          "öde",
          "çek",
          "ok",
          "kayıtlar"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir client bir ödemeyi her seferinde YENİ bir idempotency key ile retry ediyor. Ne olur?",
        "options": [
          "Servis yine de tekrarı fark eder",
          "Her retry yeni bir ödeme gibi görünür ve yeniden çekebilir",
          "Sağlayıcı hepsini reddeder",
          "Ledger bunu otomatik düzeltir"
        ],
        "why": "Key niyeti tanımlar. Sipariş başına bir kez oluşturulmalı ve her retry'da yeniden kullanılmalı, yoksa tekrar ayıklama çalışamaz."
      },
      {
        "q": "$30'lık bir iade yapılıyor. Çift kayıtlı bir ledger bunu nasıl kaydeder?",
        "options": [
          "Orijinal iki satırı siler",
          "Müşteri satırını $0 olarak düzenler",
          "İki yeni satır ekler: müşteriye $30 alacak, satıcıya $30 borç",
          "Tek bir satır ekler: −$30"
        ],
        "why": "Ledger'lar yalnız eklemelidir ve dengelidir. Düzeltmeler yeni kayıt çiftleridir, böylece geçmiş eksiksiz kalır ve toplamı yine sıfırdır."
      }
    ]
  }
});
