// Türkçe: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "token-bucket": {
    "title": "Token bucket ile rate limiting",
    "summary": "Saniyede 5 dolan 10 token'lık bir kova, bir client'ın biraz ani yük yapmasına izin verir, sonra onu saniyede 5 istekte tutar.",
    "nodes": {
      "cl": {
        "label": "Client uygulama",
        "sub": "tek API key"
      },
      "lim": {
        "label": "Rate limiter",
        "sub": "gateway'de"
      },
      "api": {
        "label": "Orders API",
        "sub": "asıl iş"
      },
      "refill": {
        "label": "Doldurma",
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
        "label": "Burst ≤ 10 · ortalama ≤ 5/s",
        "sub": "kova boyutu · dolma hızı"
      }
    },
    "edges": {
      "c-l": "istek",
      "l-a": "izin",
      "take": "1 al",
      "fill": "ekle"
    },
    "groups": {
      "g-bucket": "Kova · en fazla 10"
    },
    "steps": [
      {
        "title": "Client başına bir kova",
        "text": [
          "Public bir API her client'a bir <b>token bucket</b> verir: en fazla 10 token, saniyede 5 dolar. Dolu başlar.",
          "Limiter, herhangi bir istek asıl API'ye ulaşmadan önce kovayı kontrol eder."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "10 / 10"
          },
          {
            "label": "Dolma",
            "value": "5/s"
          }
        ]
      },
      {
        "title": "Her istek bir token harcar",
        "text": [
          "Bir istek gelir. Limiter kovadan bir token alır ve isteği geçirir. Dokuz token kalır.",
          "Saniye başı paylaşılan sayaç yok, saat hizalaması yok: sadece \"token var mı?\""
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "9 / 10"
          }
        ],
        "flows": [
          "istek",
          "token",
          "ok"
        ]
      },
      {
        "title": "20'lik bir ani yük kovayı boşaltır",
        "text": [
          "Şimdi hatalı bir script aynı anda 20 istek atar. İlk 10'unun her biri bir token bulur ve geçer. Bu <b>burst</b> hakkıdır: kısa ani artışlar sorun değildir."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "0 / 10"
          },
          {
            "label": "Geçen",
            "value": "10"
          }
        ],
        "flows": [
          "20 istek",
          null,
          "10 ok"
        ]
      },
      {
        "title": "Boş kova: 429",
        "text": [
          "Diğer 10 istek kovayı boş bulur. Limiter hemen <code>429 Too Many Requests</code> döner ve Orders API onları hiç görmez. Client'a ne zaman tekrar deneyeceği söylenir."
        ],
        "takeaway": "Token yoksa istek yok: bir maliyet doğurmadan reddedilir.",
        "metrics": [
          {
            "label": "Token",
            "value": "0 / 10"
          },
          {
            "label": "Reddedilen",
            "value": "10"
          }
        ],
        "flows": [
          "istek",
          "429"
        ],
        "callout": "429 · Retry-After: 1 (1 s sonra dene)"
      },
      {
        "title": "Bir saniye sonra: 5 token geri",
        "text": [
          "Kova saniyede sabit 5 token ile <b>dolar</b>, asla 10'un üstüne çıkmaz. Bir saniye sonra 5 retry geçebilir; iki saniye sonra kova yine doludur."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "5 / 10"
          },
          {
            "label": "Dolmasına",
            "value": "1 s"
          }
        ],
        "flows": [
          "+5"
        ]
      },
      {
        "title": "İki sayı, iki söz",
        "text": [
          "Kova boyutu bir ani yükün ne kadar büyük olabileceğini, dolma hızı uzun vadeli ortalamayı belirler. Saniyede 5 istekte kalan bir client asla 429 görmez. Sel gibi istek atan bir client 10'unu geçirir, sonra saniyede 5."
        ],
        "takeaway": "Token bucket: kapasite = izin verilen burst, dolma hızı = izin verilen ortalama.",
        "metrics": [
          {
            "label": "Burst",
            "value": "10"
          },
          {
            "label": "Sürekli",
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
        "q": "Bir kova 100 token tutuyor ve saniyede 10 doluyor. Bir client bir dakika boşta kalıyor, sonra aynı anda 150 istek gönderiyor. Kaçı hemen geçer?",
        "options": [
          "10",
          "100",
          "150",
          "600"
        ],
        "why": "Client ne kadar beklerse beklesin kova kapasitesinden fazlasını tutmaz. 100'ü geçer; gerisi token'lar dolana kadar 429 alır."
      },
      {
        "q": "Ortalama dakikada 1,000 isteğe izin vermek ama bir client'ın 1,000'inin hepsini ilk saniyede göndermesini engellemek istiyorsun. Neyi ayarlarsın?",
        "options": [
          "Dolma hızını artır",
          "Kova kapasitesini küçült, dolma hızını koru",
          "Kovayı kaldır ve dakika başına say",
          "Daha fazla API sunucusu ekle"
        ],
        "why": "Kapasite burst'ü sınırlar; dolma hızı ortalamayı belirler. Aynı dolma hızıyla daha küçük bir kova ortalamayı korur ve ani artışları sınırlar."
      }
    ]
  },
  "circuit-breaker": {
    "title": "Circuit breaker",
    "summary": "Yavaş bir ödeme sağlayıcısı her checkout thread'ini 5 s'lik timeout'larla bağlar; ta ki bir breaker onu çağırmayı bırakıp hızlıca hata verene kadar.",
    "nodes": {
      "ck": {
        "label": "Checkout servisi",
        "sub": "siparişleri işler"
      },
      "th": {
        "label": "Thread pool",
        "sub": "15 / 200 meşgul"
      },
      "br": {
        "label": "Circuit breaker",
        "sub": "CLOSED · çağrılar geçer"
      },
      "pv": {
        "label": "Ödeme sağlayıcısı",
        "sub": "300 ms'de cevaplar"
      },
      "fb": {
        "label": "Fallback",
        "sub": "\"Ödeme bekliyor, e-posta atacağız\""
      }
    },
    "edges": {
      "ck-pv": "çek",
      "ck-br": "çek",
      "br-pv": "çağrı"
    },
    "steps": [
      {
        "title": "Sağlıklı bir bağımlılık",
        "text": [
          "Bir online mağazanın checkout'u her sipariş için dışarıdaki bir ödeme sağlayıcısını çağırır. Normal bir günde 300 ms'de cevap verir ve 200 istek thread'inden aynı anda yalnızca 15'i meşguldür."
        ],
        "metrics": [
          {
            "label": "Sağlayıcı",
            "value": "300 ms"
          },
          {
            "label": "Meşgul thread",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "çek",
          "ok"
        ]
      },
      {
        "title": "Sağlayıcı yavaşlar ve seni de sürükler",
        "text": [
          "Sağlayıcının kötü bir günü: çağrılar artık 5 s'lik timeout'una kadar asılı kalıyor. Bekleyen her çağrı bir thread tutar, bu yüzden saniyeler içinde 200'ü de takılır. Ödemeye hiç dokunmayan sayfalar bile yüklenmez olur.",
          "Tek bir yavaş bağımlılık tüm mağazayı çökertti: bir <b>cascading failure</b>."
        ],
        "subs": {
          "pv": "5 s timeout'a kadar asılı",
          "th": "200 / 200 meşgul"
        },
        "metrics": [
          {
            "label": "Sağlayıcı",
            "value": "5 s timeout"
          },
          {
            "label": "Meşgul thread",
            "value": "200 / 200"
          }
        ],
        "flows": [
          "çek",
          "timeout 5 s"
        ]
      },
      {
        "title": "Yola bir breaker koy",
        "text": [
          "Çağrıyı bir <b>circuit breaker</b> ile sar. Son sonuçları sayar. Üst üste 5 hatadan sonra atar: durum CLOSED'dan OPEN'a geçer, evindeki bir sigorta gibi."
        ],
        "takeaway": "Breaker hataları izler ve thread'ler bitmeden atar.",
        "subs": {
          "br": "5 hata → OPEN"
        },
        "metrics": [
          {
            "label": "Üst üste hata",
            "value": "5 / 5"
          }
        ],
        "flows": [
          "hata"
        ]
      },
      {
        "title": "Open: hızlı hata ver, çağırma bile",
        "text": [
          "OPEN iken breaker ödeme çağrılarını sağlayıcıya dokunmadan 1 ms'de reddeder. Checkout bir <b>fallback</b> gösterir: sipariş \"ödeme bekliyor\" olarak kaydedilir ve sonra tekrar denenir. Thread'ler yine boştur ve mağazanın geri kalanı çalışır."
        ],
        "subs": {
          "br": "OPEN · 1 ms'de reddeder",
          "th": "12 / 200 meşgul"
        },
        "metrics": [
          {
            "label": "Cevap süresi",
            "value": "1 ms"
          },
          {
            "label": "Meşgul thread",
            "value": "12 / 200"
          }
        ],
        "flows": [
          "çek",
          "hızlı hata"
        ]
      },
      {
        "title": "Half-open: tek bir test isteği gönder",
        "text": [
          "30 s sonra breaker <b>HALF-OPEN</b> olur ve tek bir deneme çağrısını geçirir. Diğer herkes hâlâ hızlı hatayı alır. Deneme başarısız olursa breaker 30 s daha açılır."
        ],
        "subs": {
          "br": "HALF-OPEN · 1 deneme",
          "pv": "300 ms'de cevaplar"
        },
        "metrics": [
          {
            "label": "Açık kalma",
            "value": "30 s"
          }
        ],
        "flows": [
          "deneme",
          "300 ms ok"
        ],
        "callout": "30 s bekle, sonra yalnızca bir çağrı dene"
      },
      {
        "title": "Yine sağlıklı: devreyi kapat",
        "text": [
          "Deneme başarılı oldu, bu yüzden breaker kapanır ve trafik normal akar. Mağaza kesintiyi donmuş bir site yerine hızlı hatalarla atlattı ve kimse bir şalter indirmeden toparlandı."
        ],
        "takeaway": "Closed → hatalarda open → bir aradan sonra half-open → deneme çalışınca closed.",
        "subs": {
          "br": "CLOSED · çağrılar geçer",
          "th": "15 / 200 meşgul"
        },
        "metrics": [
          {
            "label": "Sağlayıcı",
            "value": "300 ms"
          },
          {
            "label": "Meşgul thread",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "çek",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Öneri servisin timeout vermeye başlıyor. Ürün sayfaları onu bekliyor ve tüm site yavaşlıyor. O çağrıdaki bir circuit breaker ne yapar?",
        "options": [
          "Öneri servisini hızlandırır",
          "Her çağrıyı 3 kez retry eder, böylece sonunda başarılı olur",
          "Bir süre onu çağırmayı bırakır ve sayfaları öneriler olmadan gösterir",
          "Öneri servisini yeniden başlatır"
        ],
        "why": "Bir breaker bağımlılığı düzeltemez; hızlı hata vererek ve bir fallback sunmana izin vererek hasarı sınırlar."
      },
      {
        "q": "Breaker half-open durumda neden yalnızca TEK bir isteği geçirir?",
        "options": [
          "Hâlâ hasta olabilecek bir servisi boğmadan toparlanmayı test etmek için",
          "Çünkü sağlayıcı yalnızca bir istek kabul eder",
          "API çağrılarından para tasarrufu için",
          "Çünkü half-open trafiğin yarısı demektir"
        ],
        "why": "Zorlanan bir servis tam bir trafik dalgasıyla yeniden devrilebilir. Tek bir deneme, kapıları yeniden açmanın güvenli olup olmadığını söyler."
      }
    ]
  },
  "idempotency-keys": {
    "title": "Idempotency key'ler retry'ları güvenli kılar",
    "summary": "$49'lık bir ödeme başarılı olur ama cevap kaybolur; uygulama retry yapar ve bir key kartın yalnızca bir kez çekilmesini sağlar.",
    "nodes": {
      "app": {
        "label": "Alışveriş uygulaması",
        "sub": "trende"
      },
      "api": {
        "label": "Payments API",
        "sub": "senin sunucun"
      },
      "card": {
        "label": "Kart ağı",
        "sub": "parayı taşır"
      },
      "ks": {
        "label": "Key deposu",
        "sub": "key → kayıtlı sonuç"
      },
      "rule": {
        "label": "Aynı key → aynı cevap",
        "sub": "key'ler 24 sa tutulur"
      }
    },
    "edges": {
      "a-p": "$49 öde",
      "p-c": "çek",
      "p-k": "key?"
    },
    "steps": [
      {
        "title": "Ödeme çalışır, cevap kaybolur",
        "text": [
          "Trende \"$49 Öde\"ye dokunuyorsun. Sunucu kartı başarıyla çeker, ama tren bir tünele girer ve cevap telefonuna hiç ulaşmaz. Uygulama yalnızca bir <b>timeout</b> görür.",
          "Ödendi mi, ödenmedi mi? Uygulama bilemez."
        ],
        "metrics": [
          {
            "label": "Çekilen",
            "value": "$49"
          }
        ],
        "flows": [
          "$49",
          "çek",
          "ok",
          "kayıp"
        ],
        "callout": "İstek zaman aşımına uğradı. Tekrar denensin mi?"
      },
      {
        "title": "Kör bir retry iki kez çeker",
        "text": [
          "Uygulama mantıklı olanı yapar ve retry eder. Sunucu yepyeni bir ödeme gibi görünen şeyi görür ve kartı yeniden çeker. Müşteri tek bir sipariş için $98 öder ve desteği arar."
        ],
        "takeaway": "Ağlar iş bittikten sonra da hata verir, bu yüzden retry'lar kaçınılmazdır.",
        "metrics": [
          {
            "label": "Çekilen",
            "value": "$98"
          }
        ],
        "flows": [
          "retry $49",
          "çek"
        ]
      },
      {
        "title": "İstekle birlikte bir key gönder",
        "text": [
          "Düzelt: Öde'ye dokunduğunda uygulama bu satın alma için rastgele bir <b>idempotency key</b> üretir ve her denemede onu gönderir. Sunucu önce key'e bakar. Yeni key: kartı çek ve sonucu o key altında kaydet."
        ],
        "subs": {
          "ks": "7f3a → $49 çekildi"
        },
        "metrics": [
          {
            "label": "Çekilen",
            "value": "$49"
          }
        ],
        "flows": [
          "key 7f3a",
          "yeni mi?",
          "çek",
          "kaydet"
        ],
        "callout": "Idempotency-Key: 7f3a… (her denemede aynı)"
      },
      {
        "title": "Retry key'i bulur",
        "text": [
          "Cevap yine kaybolur, bu yüzden uygulama aynı key ile retry eder. Sunucu depoda 7f3a'yı bulur ve kayıtlı cevabı döner. Kart ağını hiç çağırmaz, böylece müşteri yine bir kez $49 öder."
        ],
        "takeaway": "Aynı key, aynı sonuç: bir retry zararsız bir tekrara dönüşür.",
        "metrics": [
          {
            "label": "Çekilen",
            "value": "$49"
          },
          {
            "label": "Kart çağrısı",
            "value": "1"
          }
        ],
        "flows": [
          "retry 7f3a",
          "ara",
          "bulundu",
          "$49 ödendi"
        ]
      },
      {
        "title": "Gönül rahatlığıyla retry et",
        "text": [
          "Artık uygulama istediği kadar retry edebilir. Key'ler 24 saat yaşar, her retry için yeterince uzun. Kaç kez çalışırsa çalışsın aynı sonucu veren bir işlem <b>idempotent</b>'tir."
        ],
        "metrics": [
          {
            "label": "Retry",
            "value": "3"
          },
          {
            "label": "Çekilen",
            "value": "$49"
          }
        ],
        "flows": [
          "retry",
          "$49 ödendi"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Idempotency key nerede oluşturulmalı?",
        "options": [
          "Sunucuda, aldığı her istek için",
          "Client'ta, kullanıcı eylemi başına bir kez, her retry'da yeniden kullanılır",
          "Client'ta, her retry için yeni",
          "Kart ağı tarafından"
        ],
        "why": "Key niyeti (\"bu satın alma\") tanımlamalıdır, bu yüzden client onu bir kez oluşturur ve her retry'da aynısını gönderir."
      },
      {
        "q": "Hangi istek hiç key olmadan zaten idempotent'tir?",
        "options": [
          "POST /charge amount=49",
          "PUT /users/42/email = \"a@b.com\"",
          "POST /orders",
          "POST /counter/increment"
        ],
        "why": "Bir değeri iki kez aynı şeye ayarlamak aynı durumu bırakır. Oluşturmak, ödeme çekmek ya da artırmak her çağrıda durumu değiştirir."
      }
    ]
  }
});
