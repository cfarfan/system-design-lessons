// Türkçe: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "Yükü dağıtmak",
    "summary": "Bir load balancer istekleri üç sunucuya dağıtır; round-robin, bir sunucu yavaş raporlarla tıkanana kadar çalışır, least connections bunu düzeltir.",
    "nodes": {
      "users": {
        "label": "Kullanıcılar",
        "sub": "900 istek/s"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "tek adres"
      },
      "s1": {
        "label": "Sunucu 1",
        "sub": "boşta"
      },
      "s2": {
        "label": "Sunucu 2",
        "sub": "boşta"
      },
      "s3": {
        "label": "Sunucu 3",
        "sub": "boşta"
      }
    },
    "edges": {
      "u-l": "istekler"
    },
    "steps": [
      {
        "title": "Tek adresin arkasında üç sunucu",
        "text": [
          "Tek bir sunucu artık yetişemiyor, bu yüzden üç aynı kopya çalıştırıyorsun. Kullanıcılar yine tek bir adresi çağırır: <b>load balancer</b>.",
          "Her isteği o alır ve onun için bir sunucu seçer."
        ],
        "metrics": [
          {
            "label": "Trafik",
            "value": "900 / s"
          },
          {
            "label": "Sunucu",
            "value": "3"
          }
        ],
        "flows": [
          "istek",
          null,
          null,
          null
        ]
      },
      {
        "title": "Round-robin: sırayla",
        "text": [
          "En basit kural <b>round-robin</b>'dir: istek 1 sunucu 1'e, istek 2 sunucu 2'ye, istek 3 sunucu 3'e, sonra baştan.",
          "Her istek yaklaşık aynı maliyetteyse her sunucu adil bir üçte bir alır."
        ],
        "subs": {
          "lb": "round-robin",
          "s1": "300/s · CPU %40",
          "s2": "300/s · CPU %40",
          "s3": "300/s · CPU %40"
        },
        "metrics": [
          {
            "label": "Sunucu başı",
            "value": "300 / s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3"
        ]
      },
      {
        "title": "Her istek aynı maliyette değil",
        "text": [
          "Bazı istekler bir satış raporu oluşturur ve 5 saniye sürer; çoğu 20 ms sürer. Birkaç rapor sunucu 2'de birikir.",
          "Round-robin <b>işi</b> değil sırayı sayar, bu yüzden sunucu 2 boğulurken ona yeni isteklerin üçte birini vermeye devam eder."
        ],
        "subs": {
          "s1": "3 açık · CPU %35",
          "s2": "12 açık · CPU %98",
          "s3": "4 açık · CPU %40"
        },
        "metrics": [
          {
            "label": "p99 (En yavaş %1)",
            "value": "4 s"
          }
        ],
        "flows": [
          "rapor",
          "sıradaki",
          null,
          null
        ]
      },
      {
        "title": "Least connections: en az meşgulü seç",
        "text": [
          "<b>Least connections</b> ile load balancer her sunucunun hâlâ kaç istek üzerinde çalıştığını izler ve sıradakini en düşük sayıya gönderir.",
          "Sunucu 2 toparlanana kadar yeni bir şey almaz."
        ],
        "takeaway": "Round-robin sırayı sayar; least connections süren işi sayar.",
        "subs": {
          "lb": "least connections"
        },
        "metrics": [
          {
            "label": "p99 (En yavaş %1)",
            "value": "400 ms"
          }
        ],
        "flows": [
          "sıradaki",
          "sıradaki",
          null
        ],
        "callout": "şu an açık: s1 3 · s2 12 · s3 4"
      },
      {
        "title": "Sunucu 2 toparlanır ve geri katılır",
        "text": [
          "Raporlar biter, sunucu 2'nin sayısı düşer ve yeniden istek almaya başlar. Kural kendi kendine <b>uyum sağlar</b>.",
          "İstekler aynı maliyetteyse round-robin, çok değişiyorsa least connections kullan."
        ],
        "takeaway": "Algoritmayı, istek maliyetlerinin ne kadar farklı olduğuna göre seç.",
        "subs": {
          "s1": "4 açık · CPU %45",
          "s2": "3 açık · CPU %40",
          "s3": "4 açık · CPU %45"
        },
        "metrics": [
          {
            "label": "p99 (En yavaş %1)",
            "value": "350 ms"
          },
          {
            "label": "Sunucu yükü",
            "value": "dengeli"
          }
        ],
        "flows": [
          "sıradaki",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir video dönüştürme servisi 2 saniyeden 10 dakikaya kadar süren işler alıyor. Hangi load balancing kuralı en uygun?",
        "options": [
          "Round-robin",
          "Least connections",
          "Rastgele",
          "Her zaman ilk sunucu"
        ],
        "why": "İş maliyetleri çok farklıysa, işi süren en az işi olan sunucuya göndermek uzun işlerin tek makinede birikmesini önler."
      },
      {
        "q": "Her çağrının ~10 ms sürdüğü basit, salt okunur bir API'de round-robin neden iyi çalışır?",
        "options": [
          "Çünkü eşit maliyetli istekler, sunucular sadece sırayla aldığında eşit dağılır",
          "Çünkü round-robin her sunucunun CPU'sunu bilir",
          "Çünkü her kullanıcıyı aynı sunucuya gönderir"
        ],
        "why": "Round-robin yükü görmezden gelir; her istek yaklaşık aynı maliyetteyse sorun değildir, çünkü eşit sıra eşit iş demektir."
      }
    ]
  },
  "health-checks": {
    "title": "Health check'ler ölü sunucuları çıkarır",
    "summary": "Bir load balancer her sunucuyu 5 saniyede bir yoklar; üst üste 3 kontrolü kaçıran sunucu, yeniden sağlıklı olana kadar trafik almaz.",
    "nodes": {
      "users": {
        "label": "Kullanıcılar",
        "sub": "sabit trafik"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "5 s'de bir kontrol"
      },
      "s1": {
        "label": "Sunucu 1",
        "sub": "sağlıklı"
      },
      "s2": {
        "label": "Sunucu 2",
        "sub": "sağlıklı"
      },
      "s3": {
        "label": "Sunucu 3",
        "sub": "sağlıklı"
      },
      "rule": {
        "label": "Kural",
        "sub": "3 kaçırma → çıkar · 2 başarı → geri"
      }
    },
    "edges": {
      "u-l": "istekler",
      "h-2": "/health"
    },
    "steps": [
      {
        "title": "Bir sunucu ölürse ne olur?",
        "text": [
          "Bir load balancer istekleri üç sunucuya dağıtır. Ama sunucular çöker, belleği biter ya da donar.",
          "Hiç kontrol etmeyen bir load balancer <b>kördür</b>: tüm kullanıcıların üçte birini ölü bir makineye göndermeye devam eder."
        ],
        "metrics": [
          {
            "label": "Sağlıklı",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "istek",
          null,
          null,
          null
        ]
      },
      {
        "title": "5 saniyede bir yokla",
        "text": [
          "Load balancer her 5 saniyede bir her sunucuda <code>/health</code>'i çağırır. Hızlı bir \"200 OK\", canlı ve hazır demektir.",
          "Bu düzenli <b>health check</b> bir heartbeat'tir: sessizlik sorun demektir."
        ],
        "metrics": [
          {
            "label": "Kontrol aralığı",
            "value": "5 s"
          }
        ],
        "flows": [
          "ping",
          "200 OK",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Sunucu 2 cevap vermeyi keser",
        "text": [
          "Sunucu 2'nin belleği biter. Kontrolleri timeout olur: bir kaçırma, iki, üç. Tek bir yavaş cevap harekete geçmek için yetmez; üst üste üçü <b>eşiği</b> aşar.",
          "Bu arada kullanıcı isteklerinden onun payına düşenler başarısız olur."
        ],
        "subs": {
          "s2": "cevap yok · 3 kaçırma"
        },
        "metrics": [
          {
            "label": "Fark etme süresi",
            "value": "15 s"
          },
          {
            "label": "Başarısız istek",
            "value": "3'te 1"
          }
        ],
        "flows": [
          "ping",
          "istek"
        ],
        "callout": "zaman aşımı, zaman aşımı, zaman aşımı"
      },
      {
        "title": "Rotasyon dışı",
        "text": [
          "Load balancer sunucu 2'yi sağlıksız olarak işaretler ve onu <b>rotasyondan çıkarır</b>. Tüm yeni istekler sunucu 1 ve 3'e gider.",
          "Arka planda sunucu 2'yi yoklamaya devam eder ve geri dönmesini bekler."
        ],
        "takeaway": "Ölü sunucu rotasyondan çıkınca kullanıcılar hata görmeyi bırakır.",
        "subs": {
          "s2": "rotasyon dışı"
        },
        "metrics": [
          {
            "label": "Sağlıklı",
            "value": "2 / 3"
          },
          {
            "label": "Başarısız istek",
            "value": "0"
          }
        ],
        "flows": [
          "istek",
          null,
          null,
          "ping"
        ]
      },
      {
        "title": "Sağlıklı olunca geri",
        "text": [
          "Sunucu 2 yeniden başlar ve üst üste iki kontrolü geçer. Load balancer onu geri koyar ve trafik üç sunucuya <b>geri döner</b>; gece 3'te kimse bir mühendisi uyandırmaz."
        ],
        "takeaway": "Sık kontrol et, birkaç kaçırmadan sonra harekete geç ve sağlıklı sunucuların kendiliğinden geri katılmasına izin ver.",
        "subs": {
          "s2": "yine sağlıklı"
        },
        "metrics": [
          {
            "label": "Sağlıklı",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "200 OK",
          "istek",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kontroller 10 s'de bir çalışıyor ve bir sunucu 3 kaçırmadan sonra çıkarılıyor. Kullanıcılar ölü bir sunucuya kabaca ne kadar süre gidebilir?",
        "options": [
          "Yaklaşık 1 saniye",
          "Yaklaşık 30 saniye",
          "Yaklaşık 10 dakika",
          "Hiç: çıkarma anında olur"
        ],
        "why": "Fark etme süresi ≈ kontrol aralığı × gereken kaçırma: 10 s × 3 = 30 s."
      },
      {
        "q": "Neden tek bir kaçırılan kontrolden sonra sunucuyu çıkarmazsın?",
        "options": [
          "Çok fazla bant genişliği harcar",
          "Tek bir yavaş cevap anlık bir aksaklık olabilir; tek kaçırmada çıkarmak sunucuları sürekli girip çıkarır",
          "Load balancer'lar yalnızca üçe kadar sayabilir"
        ],
        "why": "Birkaç kaçırmalık bir eşik kısa aksaklıkları eler, böylece sağlıklı sunucular tek bir yavaş cevap yüzünden atılmaz."
      }
    ]
  },
  "api-gateway": {
    "title": "Tek giriş kapısı: API gateway",
    "summary": "Bir mobil uygulama üç servisi çağırır; bir API gateway girişleri kontrol eder, kötüye kullanımı sınırlar ve her çağrıyı tek bir yerden yönlendirir, böylece servisler basit kalır.",
    "nodes": {
      "app": {
        "label": "Mobil uygulama",
        "sub": "2M telefondan biri"
      },
      "gw": {
        "label": "API gateway",
        "sub": "api.shop.com",
        "tag": "gateway"
      },
      "users": {
        "label": "Users servisi",
        "sub": "auth · limit · mantık"
      },
      "orders": {
        "label": "Orders servisi",
        "sub": "auth · limit · mantık"
      },
      "pay": {
        "label": "Payments servisi",
        "sub": "auth · limit · mantık"
      }
    },
    "edges": {
      "a-g": "HTTPS",
      "g-u": "/users",
      "g-o": "/orders",
      "g-p": "/payments"
    },
    "steps": [
      {
        "title": "Üç servis, üç giriş kapısı",
        "text": [
          "Bir alışveriş uygulaması üç backend servisiyle konuşuyor. Her biri internete açık, bu yüzden her biri girişleri kontrol etmeli, kötüye kullananları engellemeli ve çağrıları loglamalı.",
          "Bu, üç kez ve üç biraz farklı şekilde yazılmış aynı <b>cross-cutting</b> koddur."
        ],
        "metrics": [
          {
            "label": "Auth kodu kopyası",
            "value": "3"
          },
          {
            "label": "Public adres",
            "value": "3"
          }
        ],
        "flows": [
          "çağrı",
          "çağrı",
          "çağrı"
        ]
      },
      {
        "title": "Öne tek bir kapı koy",
        "text": [
          "Bir <b>API gateway</b> tek public adres olur. Uygulamadan gelen her çağrı önce ondan geçer.",
          "Servisler onun arkasına, private ağa taşınır ve yalnızca kendi iş mantıklarını tutar."
        ],
        "subs": {
          "users": "yalnız mantık",
          "orders": "yalnız mantık",
          "pay": "yalnız mantık"
        },
        "metrics": [
          {
            "label": "Auth kodu kopyası",
            "value": "1"
          },
          {
            "label": "Public adres",
            "value": "1"
          }
        ],
        "flows": [
          "GET /orders",
          "GET /orders"
        ]
      },
      {
        "title": "Girişi bir kez kontrol et",
        "text": [
          "Süresi dolmuş bir token'la bir çağrı gelir. Gateway onu kontrol eder ve hemen \"401\" döner: bu, kenarda <b>authentication</b>'dır.",
          "Orders servisi bu hatalı çağrıyı hiç görmez ve kendi giriş koduna hiç ihtiyaç duymaz."
        ],
        "flows": [
          "eski token",
          "401"
        ],
        "callout": "401: token süresi doldu"
      },
      {
        "title": "Bir client'ın çağırma hızını sınırla",
        "text": [
          "Hatalı bir uygulama sürümü döngüde retry yapıyor, dakikada 500 çağrı. Gateway kullanıcı başına dakikada 100'e izin verir ve gerisini geri çevirir. Bu bir <b>rate limit</b>'tir.",
          "Tek bir client ne yaparsa yapsın servisler sakin kalır."
        ],
        "metrics": [
          {
            "label": "Limit",
            "value": "100 / dk"
          },
          {
            "label": "Engellenen",
            "value": "400 / dk"
          }
        ],
        "flows": [
          "çağrı #101",
          "429",
          "çağrı #7"
        ],
        "callout": "429: 100 çağrı/dk aşıldı"
      },
      {
        "title": "Her path'i kendi servisine yönlendir",
        "text": [
          "Geçerli çağrılar path'e göre iletilir: <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Bu <b>routing</b> tablosu tek bir yerde durur, böylece uygulamayı değiştirmeden bir servisi bölebilir ya da taşıyabilirsin."
        ],
        "takeaway": "Tek giriş kapısı auth, limit ve routing'i bir kez yapar; servisler yalnızca kendi mantıklarını tutar.",
        "flows": [
          "çağrılar",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ekibin dördüncü bir servis, \"reviews\", ekliyor. Bir API gateway varken mobil uygulamada ne değişmeli?",
        "options": [
          "Yeni servisin adresine ve kendi giriş akışına ihtiyaç duyar",
          "Yeni bir şey yok: aynı gateway adresinde /reviews'u çağırır",
          "Dört sunucuyla konuşacak şekilde yeniden yazılmalı"
        ],
        "why": "Client'lar yalnızca gateway'i bilir; oraya bir route eklemek yeni servisi uygulamada yeni adres ya da auth kodu olmadan açar."
      },
      {
        "q": "Hangi iş bir API gateway'e AİT DEĞİLDİR?",
        "options": [
          "Access token'ları kontrol etmek",
          "Kullanıcı başına rate limiting",
          "/orders'ı orders servisine yönlendirmek",
          "Bir siparişin vergisini hesaplamak"
        ],
        "why": "Gateway'ler cross-cutting işleri üstlenir; vergi gibi iş kuralları onların sahibi olan serviste kalır."
      }
    ]
  }
});
