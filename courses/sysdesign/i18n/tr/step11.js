// Türkçe: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "TinyURL tasarla",
    "summary": "Ayda 100M yeni link için bir link kısaltıcı kur: base62 ID'ler, bir key-value store, bir cache ve doğru redirect.",
    "nodes": {
      "user": {
        "label": "Tarayıcı",
        "sub": "uzun bir URL yapıştırır"
      },
      "api": {
        "label": "URL servisi",
        "sub": "stateless, 6 makine"
      },
      "est": {
        "label": "Zarf arkası hesap",
        "sub": "≈ 40 yazma/s · ≈ 4,000 okuma/s"
      },
      "ids": {
        "label": "ID servisi",
        "sub": "1,000'lik ID blokları"
      },
      "kv": {
        "label": "Key-value store",
        "sub": "kod → uzun URL"
      },
      "cache": {
        "label": "Cache",
        "sub": "sıcak kodlar"
      }
    },
    "edges": {
      "u-a": "uzun URL",
      "a-u": "kısa URL",
      "i-a": "ID aralığı",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Önce gereksinimler ve sayılar",
        "text": [
          "Kullanıcılar uzun bir URL yapıştırır ve kısa bir tane alır; ona tıklayan herkes yönlendirilir. Ayda 100M yeni link ve oluşturulan link başına 100 tıklama bekle.",
          "Bu saniyede yaklaşık 40 yazma ve 4,000 okuma demek. <b>Read-heavy</b> bir sistem: redirect'i optimize et."
        ],
        "metrics": [
          {
            "label": "Yeni link",
            "value": "100M / ay"
          },
          {
            "label": "Okuma : yazma",
            "value": "100 : 1"
          }
        ],
        "flows": [
          "uzun URL"
        ]
      },
      {
        "title": "Bir sayaçtan kısa bir kod",
        "text": [
          "Benzersiz bir sayı al ve onu <b>base62</b> (0–9, a–z, A–Z) ile yaz. Yedi karakter 62⁷ ≈ 3.5 trilyon kod verir; bu hızla 2,900 yıla yeter.",
          "Bir ID servisi her sunucuya 1,000 sayılık bir blok verir, böylece sunucular asla çakışmaz ve nadiren sorar."
        ],
        "takeaway": "Sayaç + base62: kısa, benzersiz, çakışma kontrolü yok.",
        "subs": {
          "ids": "sıradaki: 125,000,002,000"
        },
        "metrics": [
          {
            "label": "Kod alanı",
            "value": "3.5 trilyon"
          }
        ],
        "flows": [
          "1,000 ID"
        ],
        "callout": "125,000,001,234 → \"2crtgwa\" (base62)"
      },
      {
        "title": "Kod → URL'yi bir key-value store'da sakla",
        "text": [
          "Her link, join olmadan key ile tek bir aramadır. DynamoDB ya da Cassandra gibi bir <b>key-value store</b> uyar ve koda göre kolayca shard'lanır.",
          "Satır başına ~500 byte ile bir yıllık link yaklaşık 600 GB eder."
        ],
        "metrics": [
          {
            "label": "Depolama / yıl",
            "value": "≈ 600 GB"
          }
        ],
        "flows": [
          "2crtgwa",
          "tiny.ly/2crtgwa"
        ]
      },
      {
        "title": "Redirect: 301 mi 302 mi",
        "text": [
          "Bir tıklama <code>GET /2crtgwa</code> gönderir. Servis URL'yi bulur ve bir redirect ile cevap verir.",
          "Bir <b>301</b> (kalıcı) tarayıcılarca cache'lenir; yük kazandırır ama tekrar tıklamaları gizler. Bir <b>302</b> (geçici) her tıklamayı geri getirir; tıklama analitiği için istediğin budur."
        ],
        "subs": {
          "user": "linke tıklar"
        },
        "labels": {
          "u-a": "tıklama",
          "a-u": "redirect",
          "a-k": "get"
        },
        "metrics": [
          {
            "label": "Okuma",
            "value": "4,000 / s"
          }
        ],
        "flows": [
          "GET /2crtgwa",
          "get",
          "302"
        ]
      },
      {
        "title": "Sıcak linkleri cache'le",
        "text": [
          "Tıklamaların çoğunu birkaç link alır: viral bir gönderi bir saatte milyonlarca tıklama alabilir. Store'un önündeki Redis gibi bir <b>cache</b> onları bellekten cevaplar.",
          "Önce cache'e bak; miss olursa store'u oku ve cache'i doldur."
        ],
        "subs": {
          "cache": "kodların %20'si, hit'lerin %90'ı"
        },
        "metrics": [
          {
            "label": "Cache hit rate",
            "value": "%90"
          },
          {
            "label": "Redirect",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "hit",
          "miss"
        ]
      },
      {
        "title": "Tasarımın tamamı",
        "text": [
          "Base62'de sayaç ID'leri, bir key-value store, sıcak kodlar için bir cache ve analitik için bir 302. Her parça kendi başına yatay ölçeklenir.",
          "Mülakatta sayıları yüksek sesle söyle: her seçimi onlar gerekçelendirir."
        ],
        "takeaway": "Önce tahmin et; read-heavy bir sistem cache'iyle yaşar ya da ölür.",
        "flows": [
          "tıklama",
          "hit",
          "302"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Pazarlama her kısa linkteki her tıklamayı saymak istiyor. Servis hangi redirect durumunu dönmeli?",
        "options": [
          "301, tarayıcılar cache'lesin diye",
          "302, her tıklama servise ulaşsın diye",
          "Sayfa içeriğiyle 200",
          "Link doğrulanana kadar 404"
        ],
        "why": "Bir 301 tarayıcı tarafından hatırlanır, bu yüzden tekrar tıklamalar sana hiç ulaşmaz. Bir 302 bu şekilde cache'lenmez, böylece her tıklamayı görürsün."
      },
      {
        "q": "Neden her URL sunucusuna, her yeni link için ID servisine sormak yerine bir ID bloğu verilir?",
        "options": [
          "Bloklar kodları kısaltır",
          "Link başına bir ağ çağrısını ortadan kaldırır ve ID'leri benzersiz tutar",
          "İki sunucunun aynı ID'yi güvenle yeniden kullanmasına izin verir",
          "Base62 blokları gerektirir"
        ],
        "why": "Tek bir istek 1,000 benzersiz sayı kazandırır. Sunucular yerelde çalışır ve bir çökmede birkaç sayı boşa gitse bile asla çakışmaz."
      }
    ]
  },
  "design-chat": {
    "title": "Bir chat uygulaması tasarla",
    "summary": "Ben çevrimdışıyken Ana ona bir mesaj gönderir: gateway'ler, bir mesaj deposu, presence, push bildirimleri ve okundu bilgileri.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "telefon, çevrimiçi"
      },
      "gwa": {
        "label": "Gateway A",
        "sub": "Ana'nın socket'i"
      },
      "chat": {
        "label": "Chat servisi",
        "sub": "sıralar ve saklar"
      },
      "store": {
        "label": "Mesaj deposu",
        "sub": "sohbete göre"
      },
      "pres": {
        "label": "Presence",
        "sub": "kullanıcı → gateway"
      },
      "ben": {
        "label": "Ben",
        "sub": "telefon, çevrimdışı"
      },
      "push": {
        "label": "Push servisi",
        "sub": "APNs / FCM"
      },
      "gwb": {
        "label": "Gateway B",
        "sub": "Ben'in socket'i"
      }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "gönder",
      "c-s": "ekle",
      "c-p": "Ben nerede?",
      "c-n": "bildir",
      "n-b": "banner",
      "c-g": "teslim et",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Her telefon bir socket'i açık tutar",
        "text": [
          "Ana'nın uygulaması bir <b>gateway</b>'e, tek işi bağlantıları tutmak olan bir sunucuya WebSocket açar. 50M çevrimiçi kullanıcı ve makine başına ~50k socket ile bu yaklaşık 1,000 gateway eder.",
          "Ana \"8'de yemek?\" yazar ve gönder'e basar."
        ],
        "metrics": [
          {
            "label": "Çevrimiçi",
            "value": "50M"
          },
          {
            "label": "Gateway",
            "value": "≈ 1,000"
          }
        ],
        "flows": [
          "8'de yemek?",
          "mesaj"
        ]
      },
      {
        "title": "Her şeyden önce sakla",
        "text": [
          "Chat servisi mesaja sohbet içinde bir <b>sıra numarası</b> verir ve onu sohbet id'sine göre bölünmüş mesaj deposuna ekler.",
          "Ancak o zaman Ana bir tik görür: gönderildi. Mesaj artık kaybolamaz."
        ],
        "subs": {
          "store": "Ana–Ben: seq 812"
        },
        "metrics": [
          {
            "label": "Mesaj / gün",
            "value": "20 milyar"
          }
        ],
        "flows": [
          "seq 812",
          "✓ gönderildi",
          "✓"
        ]
      },
      {
        "title": "Ben şu an nerede?",
        "text": [
          "<b>Presence</b> servisi her kullanıcıdan onun socket'ini tutan gateway'e bir eşleme tutar; 30 s'de bir heartbeat'lerle tazelenir.",
          "Ben için şöyle der: socket yok, son görülme 9:41."
        ],
        "subs": {
          "pres": "Ben: 9:41'den beri yok"
        },
        "flows": [
          "Ben?",
          "çevrimdışı"
        ]
      },
      {
        "title": "Çevrimdışı: bildir, düşürme",
        "text": [
          "Mesaj depoda teslim edilmemiş olarak bekler. Chat servisi Apple'ın ya da Google'ın <b>push servisinden</b> Ben'in telefonunda bir banner göstermesini ister.",
          "Push yalnızca bir dürtmedir; tek doğru kaynak depodur."
        ],
        "takeaway": "Önce sakla, sonra push et.",
        "flows": [
          "bildir",
          "Ana: 8'de…"
        ]
      },
      {
        "title": "Ben çevrimiçi olur ve senkronize eder",
        "text": [
          "Ben uygulamayı açar. Telefonu gateway B'ye bağlanır ve elindeki son sıra numarasını bildirir: 811.",
          "Chat servisi depodan 811'den sonraki her şeyi gönderir ve Ana ikinci tiki alır: <b>teslim edildi</b>."
        ],
        "subs": {
          "ben": "telefon, çevrimiçi",
          "pres": "Ben: gateway B"
        },
        "flows": [
          "811'den beri",
          "seq 812",
          "seq 812",
          "✓✓"
        ]
      },
      {
        "title": "Okundu bilgileri geri akar",
        "text": [
          "Ben sohbeti açtığında uygulaması bir <b>okundu bilgisi</b> gönderir: \"812'ye kadar okundu\". Aynı yolu tersten gider ve Ana'nın tikleri maviye döner.",
          "Okundu bilgileri de küçük mesajlardır, aynı şekilde saklanır ve teslim edilir."
        ],
        "subs": {
          "ana": "✓✓ okundu görür"
        },
        "flows": [
          "812 okundu",
          "okundu",
          "okundu",
          "okundu"
        ]
      },
      {
        "title": "Tasarımın tamamı",
        "text": [
          "Gateway'ler socket'leri tutar, chat servisi sıralar ve saklar, presence kimin nerede olduğunu bilir, push çevrimdışı telefonları uyandırır ve sıra numaraları her cihazın yetişmesini sağlar.",
          "Her parça kendi başına ölçeklenir: gateway'ler bağlantılara, depo sohbetlere göre."
        ],
        "takeaway": "Dayanıklı depo + sıra numaraları = hiçbir şey kaybolmaz, hiçbir şey sırasız olmaz.",
        "flows": [
          "mesaj",
          "mesaj",
          "mesaj",
          "mesaj"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ben'in telefonu bir gün çevrimdışıydı. Kaçırdığı her mesajı sırayla nasıl alır?",
        "options": [
          "Push servisi tüm bildirimleri yeniden oynatır",
          "Son sıra numarasını gönderir ve ondan sonraki her şeyi depodan çeker",
          "Gateway B mesajları bellekte tamponladı",
          "Ben çevrimiçi olunca Ana'nın telefonu onları yeniden gönderir"
        ],
        "why": "Sohbet başına sıra numaraları, yetişmeyi dayanıklı depodan \"N'den sonraki her şeyi ver\"e çevirir."
      },
      {
        "q": "Ana tek \"gönderildi\" tikini ne zaman görmeli?",
        "options": [
          "Telefonu mesajı gateway'e verdiğinde",
          "Mesaj mesaj deposuna yazıldıktan sonra",
          "Ben'in telefonu onu aldığında",
          "Push bildirimi gösterildiğinde"
        ],
        "why": "Gönderildi, dayanıklı demektir: depoya girdikten sonra çökmelere dayanır ve teslim edilecektir. Teslim edildi ve okundu sonra gelir."
      }
    ]
  },
  "design-news-feed": {
    "title": "Bir news feed tasarla",
    "summary": "Sara bir fotoğraf paylaşır ve 300 takipçisi onu saniyeler içinde görür: post servisi, queue, fan-out worker'ları, feed cache ve sıralama.",
    "nodes": {
      "sara": {
        "label": "Sara",
        "sub": "300 takipçi"
      },
      "post": {
        "label": "Post servisi",
        "sub": "gönderi satırını kaydeder"
      },
      "blob": {
        "label": "Object storage",
        "sub": "fotoğraf + CDN"
      },
      "queue": {
        "label": "Queue",
        "sub": "yeni gönderi olayları"
      },
      "work": {
        "label": "Fan-out worker'ları",
        "sub": "takipçileri bulur"
      },
      "cache": {
        "label": "Feed cache",
        "sub": "kullanıcı başı post id'leri"
      },
      "feed": {
        "label": "Feed servisi",
        "sub": "okur, sıralar"
      },
      "leo": {
        "label": "Leo",
        "sub": "bir takipçi"
      }
    },
    "edges": {
      "s-p": "fotoğraf",
      "p-b": "yükle",
      "p-q": "yeni gönderi",
      "q-w": "olay",
      "w-c": "id'yi it",
      "c-f": "id'ler",
      "f-l": "feed"
    },
    "steps": [
      {
        "title": "Sara bir fotoğraf paylaşır",
        "text": [
          "Sara açıklamalı 3 MB'lık bir fotoğraf paylaşır. Aralarında Leo'nun da olduğu 300 takipçisi onu birkaç saniye içinde feed'lerinde görmeli.",
          "<b>Post servisi</b> gönderiyi kaydeder: yazar, açıklama, zaman. Oradan başla ve tasarımı parça parça büyüt."
        ],
        "metrics": [
          {
            "label": "Takipçi",
            "value": "300"
          },
          {
            "label": "Hedef",
            "value": "< 5 s"
          }
        ],
        "flows": [
          "gönderi"
        ]
      },
      {
        "title": "Fotoğraflar object storage'a gider",
        "text": [
          "3 MB'lık görselin veritabanında yeri yok. S3 gibi bir <b>object storage</b>'a gider ve bir CDN üzerinden sunulur; gönderi satırı yalnızca URL'sini tutar.",
          "Veritabanı küçük ve hızlı kalır, görsel her okuyucuya yakın bir sunucudan yüklenir."
        ],
        "subs": {
          "post": "açıklama + fotoğraf URL'si"
        },
        "metrics": [
          {
            "label": "Gönderi satırı",
            "value": "≈ 1 KB"
          }
        ],
        "flows": [
          "3 MB"
        ]
      },
      {
        "title": "Sara'ya şimdi cevap ver, sonra dağıt",
        "text": [
          "Cevap vermeden önce 300 feed'i güncellemek Sara'yı bekletir. Bunun yerine post servisi bir <b>queue</b>'ya \"yeni gönderi\" olayı koyar ve hemen döner.",
          "Sara 80 ms'de \"Paylaşıldı\" görür; yavaş kısım arka planda olur."
        ],
        "takeaway": "İstekte en azını yap; gerisini kuyruğa al.",
        "metrics": [
          {
            "label": "Sara'nın beklemesi",
            "value": "80 ms"
          }
        ],
        "flows": [
          "gönderi 9001",
          "Paylaşıldı"
        ]
      },
      {
        "title": "Worker'lar takipçileri bulur",
        "text": [
          "<b>Fan-out worker'ları</b> kuyruktan olayları çeker. Gönderi 9001 için Sara'nın takipçi listesini sosyal graftan yüklerler: 300 kullanıcı id'si.",
          "Kuyruk büyüyünce daha fazla worker ekle; her olay bağımsızdır."
        ],
        "subs": {
          "work": "300 takipçi id'si"
        },
        "flows": [
          "gönderi 9001"
        ]
      },
      {
        "title": "Her feed'e it",
        "text": [
          "Worker'lar gönderi id'si 9001'i <b>feed cache</b>'teki her takipçinin listesinin başına ekler; kullanıcı başına en yeni 800 id ile sınırlı bir Redis listesi.",
          "Üç yüz küçük yazma toplamda yaklaşık 2 saniye sürer."
        ],
        "subs": {
          "cache": "Leo: [9001, 8996, …]"
        },
        "metrics": [
          {
            "label": "Yazma",
            "value": "300"
          },
          {
            "label": "Tüm feed'lerde",
            "value": "≈ 2 s"
          }
        ],
        "flows": [
          "9001"
        ]
      },
      {
        "title": "Leo uygulamayı açar: oku ve sırala",
        "text": [
          "<b>Feed servisi</b> Leo'nun id listesini okur, o gönderileri ve fotoğraf URL'lerini yükler, sonra onları sıralar: yeni, yakın arkadaşlar, etkileşim olasılığı.",
          "Sara'nın fotoğrafı Leo'nun feed'inin üst kısmına düşer."
        ],
        "subs": {
          "leo": "fotoğrafı görür"
        },
        "metrics": [
          {
            "label": "Feed yükleme",
            "value": "≈ 60 ms"
          }
        ],
        "flows": [
          "GET /feed",
          "50 id",
          "sıralandı"
        ]
      },
      {
        "title": "Tasarımın tamamı",
        "text": [
          "Yazma yolu: post servisi, object storage, queue, fan-out worker'ları, feed cache. Okuma yolu: feed cache, feed servisi, sıralama.",
          "Her yol kendi başına ölçeklenir ve ünlüler, fan-out dersindeki gibi okurken birleştirmeye geçer."
        ],
        "takeaway": "Feed'i bir yazma yoluna ve bir okuma yoluna böl; ikisini bir queue birleştirir.",
        "flows": [
          "olay",
          "olay",
          "id",
          "id'ler",
          "feed"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Büyük bir etkinlik sırasında fan-out worker'ları 10 dakika geride kalıyor. İlk yapılacak şey nedir?",
        "options": [
          "Post servisinin feed'leri kendisinin güncellemesini sağlamak",
          "Kuyruğu okuyan daha fazla fan-out worker'ı eklemek",
          "Feed cache'i bırakıp okurken veritabanını sorgulamak",
          "Kullanıcıların fotoğraf paylaşmasını durdurmak"
        ],
        "why": "Queue ani artışları emer ve olaylar bağımsızdır, bu yüzden daha fazla consumer post yoluna dokunmadan onu daha hızlı boşaltır."
      },
      {
        "q": "Gönderi satırı neden görsel yerine bir fotoğraf URL'si saklar?",
        "options": [
          "Veritabanları binary veri saklayamaz",
          "Büyük blob'lar veritabanını şişirir; object storage ve bir CDN onları daha ucuza ve daha yakından sunar",
          "URL'ler şifrelidir",
          "Görseller sıralamayı bozar"
        ],
        "why": "Veritabanını küçük ve sıcak tut. Toplu byte'lar object storage'a aittir ve bir CDN tarafından edge'de cache'lenir."
      }
    ]
  },
  "design-typeahead": {
    "title": "Typeahead tasarla",
    "summary": "\"sys\" yazmak 50 ms'nin altında 5 öneri döndürmeli: önceden hesaplanmış top-5 listeli bir trie, bir cache ve sorgu loglarından saatlik yeniden oluşturma.",
    "nodes": {
      "user": {
        "label": "Arama kutusu",
        "sub": "\"sys\" yazıldı"
      },
      "api": {
        "label": "Öneri servisi",
        "sub": "≈ 100k istek/s"
      },
      "c1": {
        "label": "s"
      },
      "c2": {
        "label": "sy"
      },
      "c3": {
        "label": "sys"
      },
      "cache": {
        "label": "Cache",
        "sub": "sıcak prefix'ler"
      },
      "logs": {
        "label": "Sorgu logları",
        "sub": "her arama"
      },
      "build": {
        "label": "Trie oluşturucu",
        "sub": "batch, saatte bir"
      }
    },
    "edges": {
      "u-a": "tuş vuruşu",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get \"sys\"",
      "a-l": "arandı",
      "l-b": "sayımlar",
      "b-t": "yeni trie"
    },
    "groups": {
      "trie": "bellekte trie"
    },
    "steps": [
      {
        "title": "Tuş vuruşu başına beş öneri",
        "text": [
          "Her tuş vuruşu mevcut prefix'i gönderir. \"sys\" yazmak 50 ms'nin altında 5 öneri göstermeli, yoksa takılıyor gibi hissettirir.",
          "Tepede bu saniyede yaklaşık <b>100k istek</b> eder, neredeyse hepsi okuma. Yazmalar (yeni popüler sorgular) bir saat gecikebilir."
        ],
        "metrics": [
          {
            "label": "Bütçe",
            "value": "< 50 ms"
          },
          {
            "label": "Tepe",
            "value": "100k istek/s"
          }
        ],
        "flows": [
          "s",
          "sy",
          "sys"
        ]
      },
      {
        "title": "Trie: prefix başına bir node",
        "text": [
          "Bir <b>trie</b> string'leri karakterlerine göre saklar: kökten \"s\"yi, sonra \"y\"yi, sonra \"s\"yi izle. Her node bir prefix'i temsil eder.",
          "Üç karakter yürümek, kaç milyon sorgu saklanırsa saklansın üç adım sürer."
        ],
        "flows": [
          "s",
          "y",
          "s"
        ]
      },
      {
        "title": "Cevabı node'da sakla",
        "text": [
          "\"sys\" altındaki tüm alt ağacı aramak yavaş olur. Bunun yerine her node en popüler <b>top 5</b> tamamlamasını önceden hesaplanmış olarak tutar.",
          "Cevap vermek artık şu: node'a yürü, listesini döndür."
        ],
        "takeaway": "Cevabı önceden hesapla; istek anında arama yapma.",
        "metrics": [
          {
            "label": "Arama",
            "value": "≈ 1 ms"
          }
        ],
        "flows": [
          "top 5"
        ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Sıcak prefix'leri cache'le",
        "text": [
          "\"s\" ya da \"sys\" gibi kısa prefix'leri milyonlarca kişi yazar. Öndeki bir <b>cache</b> onları trie'ye dokunmadan cevaplar ve tarayıcılar bir sonucu bir saat tutabilir.",
          "Trie'nin kendisi birçok sunucuya replike edilir."
        ],
        "metrics": [
          {
            "label": "Cache hit",
            "value": "%85"
          },
          {
            "label": "p99",
            "value": "20 ms"
          }
        ],
        "flows": [
          "sys"
        ]
      },
      {
        "title": "İnsanların ne aradığını logla",
        "text": [
          "Tamamlanan her arama <b>sorgu loglarına</b> eklenir. Popülerlik tuş vuruşlarından değil, bu sayımlardan gelir.",
          "Loglama fire-and-forget'tir, bu yüzden cevabı asla yavaşlatmaz."
        ],
        "subs": {
          "logs": "günde 2 milyar arama"
        },
        "flows": [
          "system design"
        ]
      },
      {
        "title": "Batch'lerle yeniden oluştur, atomik değiştir",
        "text": [
          "Her saat bir <b>batch job</b> logları toplar, trie'yi taze top-5 listeleriyle yeniden oluşturur ve sunucular tek adımda yeni kopyaya geçer.",
          "Her aramada sayımları canlı güncellemek salt okunur bir yapıyı bir yazma hotspot'una çevirirdi."
        ],
        "metrics": [
          {
            "label": "Tazelik",
            "value": "≤ 1 sa"
          }
        ],
        "flows": [
          "sayımlar",
          "trie v2"
        ]
      },
      {
        "title": "Tasarımın tamamı",
        "text": [
          "Okuma yolu: cache, sonra node'ları önceden hesaplanmış top-5 listeleri tutan bellek içi bir trie. Yazma yolu: loglar, saatlik toplama, yeniden oluşturma ve değiştirme.",
          "Hızlı okumalar biraz bayat önerilerle satın alınır; burada iyi bir takas."
        ],
        "takeaway": "Typeahead = bellekten sunulan, batch'lerle tazelenen önceden hesaplanmış cevaplar.",
        "flows": [
          "sys",
          "hit",
          "top 5"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Son dakika haberiyle ilgili bir terim trend olmaya başlıyor. Saatlik yeniden oluşturmalarla önerilerde ne zaman görünür?",
        "options": [
          "Sonraki tuş vuruşunda",
          "Sonraki yeniden oluşturmadan sonra, bir saate kadar",
          "Asla, trie'ler değişemez",
          "Yalnızca cache elle temizlendikten sonra"
        ],
        "why": "Batch güncellemeleri tazeliği hızlı, basit okumalarla takas eder. Dakikalar içinde ihtiyaç duyan ekipler trend terimler için küçük bir gerçek zamanlı katman ekler."
      },
      {
        "q": "Neden her trie node'unda top 5 tamamlama saklanır?",
        "options": [
          "Bellek tasarrufu için",
          "Böylece bir istek prefix altındaki alt ağacı asla taramak zorunda kalmaz",
          "Çünkü trie'ler yalnızca 5 çocuk tutabilir",
          "Yeniden oluşturmaları hızlandırmak için"
        ],
        "why": "Kısa bir prefix'in tüm tamamlamalarını taramak milyonlarca node'a dokunabilir. Önceden hesaplanmış bir liste her isteği kısa bir yürüyüş artı bir okuma yapar."
      }
    ]
  }
});
