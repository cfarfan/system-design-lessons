// Türkçe: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "polling-vs-push": {
    "title": "Polling, long polling, WebSocket",
    "summary": "Bir chat uygulaması Ben'in mesajını Ana'nın telefonunda göstermeli; 2 s'de bir sormayı, hatta beklemeyi ve bir socket'i açık tutmayı karşılaştır.",
    "nodes": {
      "ana": {
        "label": "Ana'nın telefonu",
        "sub": "sohbet açık"
      },
      "srv": {
        "label": "Chat sunucusu",
        "sub": "yeni mesajları tutar"
      },
      "ben": {
        "label": "Ben",
        "sub": "\"yoldayım\" yazar"
      },
      "pick": {
        "label": "Hangisi?",
        "sub": "seyrek güncelleme: poll · feed: SSE · chat: WebSocket"
      }
    },
    "edges": {
      "b-s": "gönder",
      "ask": "yeni bir şey?",
      "ans": "hiçbir şey",
      "ws": "WebSocket"
    },
    "steps": [
      {
        "title": "Sunucu biliyor, telefon bilmiyor",
        "text": [
          "Ben, Ana'ya \"yoldayım\" gönderir. Mesaj chat sunucusuna ulaşır. Ana'nın telefonunun henüz haberi yok.",
          "Düz HTTP yalnızca client'ın sormasına izin verir. Peki haber sunucudan client'a nasıl gider? Bu <b>push</b> problemidir."
        ],
        "metrics": [
          {
            "label": "Çevrimiçi",
            "value": "1M"
          }
        ],
        "flows": [
          "mesaj"
        ]
      },
      {
        "title": "Polling: 2 saniyede bir sor",
        "text": [
          "<b>Polling</b> ile telefon her 2 s'de \"yeni bir şey var mı?\" diye sorar. Neredeyse her cevap \"hiçbir şey\"dir.",
          "Bu, kullanıcı başına dakikada 30 istek demek, her biri tam HTTP header'larıyla, ve bir mesaj görülmek için yine 2 s'ye kadar bekler."
        ],
        "takeaway": "Polling basit ve savurgandır.",
        "metrics": [
          {
            "label": "İstek / dk",
            "value": "30"
          },
          {
            "label": "Boş",
            "value": "30'da 29"
          },
          {
            "label": "Gecikme",
            "value": "≤ 2 s"
          }
        ],
        "flows": [
          "GET",
          "boş"
        ]
      },
      {
        "title": "Long polling: sor, sonra bekle",
        "text": [
          "<b>Long polling</b> ile sunucu isteği bir mesaj gelene ya da 30 s geçene kadar açık tutar. Ben'in mesajı hemen gider, sonra telefon tekrar sorar.",
          "Çok daha az boş cevap, ama her mesaj yine yeni bir isteğe mal olur."
        ],
        "labels": {
          "ask": "≤ 30 s bekletilir",
          "ans": "mesaj"
        },
        "metrics": [
          {
            "label": "İstek / dk",
            "value": "≈ 2"
          },
          {
            "label": "Gecikme",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET (bekliyor)",
          "mesaj",
          "mesaj"
        ]
      },
      {
        "title": "WebSocket: açık tutulan tek bir hat",
        "text": [
          "Bir <b>WebSocket</b>, tek bir HTTP bağlantısını açık kalan iki yönlü bir kanala yükseltir. İki taraf da istediği an küçük bir frame gönderebilir.",
          "Ben'in mesajı geldiği anda, hiç istek olmadan Ana'ya push edilir."
        ],
        "takeaway": "Push, bağlantının zaten orada olması demektir.",
        "metrics": [
          {
            "label": "İstek / dk",
            "value": "0"
          },
          {
            "label": "Bağlantı",
            "value": "1"
          },
          {
            "label": "Gecikme",
            "value": "< 100 ms"
          }
        ],
        "flows": [
          "mesaj",
          "yoldayım"
        ]
      },
      {
        "title": "Maliyet açık bağlantılara taşınır",
        "text": [
          "Hiçbir şey bedava değil: 1M çevrimiçi kullanıcı 1M açık socket demek. Her biri bir sunucuda bellek tutar ve bu sunucular deploy'lara ve yeniden bağlanma fırtınalarına dayanmalı.",
          "Ekipler özel <b>bağlantı gateway'leri</b> çalıştırır, makine başına yaklaşık 50k socket."
        ],
        "subs": {
          "srv": "1M socket, 20 makine"
        },
        "metrics": [
          {
            "label": "Açık socket",
            "value": "1M"
          },
          {
            "label": "Gateway makinesi",
            "value": "20"
          }
        ],
        "flows": [
          "ping"
        ]
      },
      {
        "title": "Haberin ne sıklıkla olduğuna göre seç",
        "text": [
          "Birkaç dakikada bir güncelleme: polling yeter. Yalnızca sunucudan client'a, canlı skor gibi: düz HTTP üzerinden <b>Server-Sent Events</b> (SSE). İki yönlü ve konuşkan, chat ya da oyun gibi: WebSocket.",
          "Başka hiçbir şey geçemediğinde yedek olarak long polling kalır."
        ],
        "takeaway": "Kanalı modaya değil, trafiğe göre seç.",
        "flows": [
          "yazıyor…",
          "görüldü"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir borsa paneli her saniye değişen fiyatlar gösteriyor; kullanıcılar asla geri bir şey göndermiyor. Hangi kanal en uygun?",
        "options": [
          "30 s'de bir polling",
          "Server-Sent Events",
          "Sekme başına bir WebSocket ve yedek olarak polling",
          "E-posta bildirimleri"
        ],
        "why": "Güncellemeler tek yönde, sunucudan client'a akar. SSE onları düz HTTP üzerinden akıtır; iki yönlü bir socket'ten daha basittir."
      },
      {
        "q": "100,000 kullanıcı 2 s'de bir polling yapıyor. Sunuculara saniyede kabaca kaç istek gelir?",
        "options": [
          "2,000",
          "50,000",
          "200,000",
          "100,000"
        ],
        "why": "Her kullanıcı saniyede 0.5 istek gönderir, yani 100,000 × 0.5 = saniyede 50,000, çoğu boş."
      }
    ]
  },
  "fan-out": {
    "title": "Fan-out on write ve on read",
    "summary": "Her takipçinin feed'ini bir gönderi yazıldığında ya da feed okunduğunda oluştur; 200 takipçili bir kullanıcı ile 30M takipçili bir ünlü farklı cevaplar ister.",
    "nodes": {
      "mia": {
        "label": "Sara",
        "sub": "200 takipçi"
      },
      "star": {
        "label": "Pop yıldızı",
        "sub": "30M takipçi"
      },
      "post": {
        "label": "Post servisi",
        "sub": "kaydeder, sonra dağıtır"
      },
      "feeds": {
        "label": "Feed cache",
        "sub": "kullanıcı başına bir liste"
      },
      "posts": {
        "label": "Posts tablosu",
        "sub": "her gönderi, bir kez"
      },
      "leo": {
        "label": "Leo",
        "sub": "300 kişiyi takip eder"
      }
    },
    "edges": {
      "m-p": "gönderi",
      "p-f": "id'yi it",
      "p-d": "sakla",
      "f-l": "feed",
      "s-p": "gönderi",
      "d-l": "okurken birleştir"
    },
    "steps": [
      {
        "title": "Bir feed hızlı açılmalı",
        "text": [
          "Leo 300 hesabı takip ediyor. Uygulamayı açtığında feed'i 200 ms'nin altında, en yeni gönderiler önce gelecek şekilde görünmeli.",
          "Takip ettiği kişilerden Sara az önce bir fotoğraf paylaştı. Her gönderi posts tablosunda bir kez kaydedilir."
        ],
        "metrics": [
          {
            "label": "Feed hedefi",
            "value": "< 200 ms"
          },
          {
            "label": "Leo'nun takibi",
            "value": "300"
          }
        ],
        "flows": [
          "fotoğraf",
          "fotoğraf"
        ]
      },
      {
        "title": "Fan-out on write",
        "text": [
          "<b>Fan-out on write</b> ile post servisi yeni gönderinin id'sini hemen Sara'nın 200 takipçisinin her birinin feed listesine iter.",
          "Bu, yazma anında bir kez, arka planda yapılan ek bir iştir."
        ],
        "subs": {
          "feeds": "Sara'nın id'si 200 listede"
        },
        "metrics": [
          {
            "label": "Gönderi başı yazma",
            "value": "200"
          }
        ],
        "flows": [
          "fotoğraf",
          "id"
        ]
      },
      {
        "title": "Okumak tek bir arama",
        "text": [
          "Leo uygulamayı açtığında feed'i zaten hazırdır. Sunucu cache'ten tek bir liste okur ve onu döner.",
          "Okumalar gönderilerden çok daha sık olur, bu yüzden işi yazma anına taşımak karşılığını verir."
        ],
        "takeaway": "Sık okunanı önceden hesapla.",
        "metrics": [
          {
            "label": "Feed yükleme",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "ilk 50"
        ]
      },
      {
        "title": "Sonra bir ünlü paylaşım yapar",
        "text": [
          "30M takipçili bir pop yıldızı paylaşım yapar. Fan-out on write artık tek bir gönderi için 30M liste güncellemesi demek.",
          "Bu dakikalar sürer, cache'i boğar ve onu takip eden hayranlar gönderiyi geç görür. Bu <b>celebrity problemi</b>dir."
        ],
        "subs": {
          "feeds": "güncellenecek 30M liste"
        },
        "metrics": [
          {
            "label": "Gönderi başı yazma",
            "value": "30M"
          },
          {
            "label": "Son hayran görür",
            "value": "≈ 4 dk"
          }
        ],
        "flows": [
          "gönderi",
          "id"
        ]
      },
      {
        "title": "Az sayıdakiler için fan-out on read",
        "text": [
          "Bir eşiğin, örneğin 100k takipçinin üstündeki hesaplar için fan-out'u atla. Gönderi bir kez saklanır.",
          "Leo feed'ini açtığında sunucu takip ettiği birkaç ünlünün son gönderilerini çeker ve araya katar. Bu <b>fan-out on read</b>'dir."
        ],
        "subs": {
          "feeds": "yalnızca normal kullanıcılar"
        },
        "metrics": [
          {
            "label": "Gönderi başı yazma",
            "value": "1"
          },
          {
            "label": "Ek okuma",
            "value": "+15 ms"
          }
        ],
        "flows": [
          "gönderi",
          "gönderi",
          "3 ünlü"
        ]
      },
      {
        "title": "Hibrit feed",
        "text": [
          "Leo'nun feed'i artık önceden hesaplanmış listesi artı okuma anında ünlü gönderilerinin küçük bir birleşimidir. Normal kullanıcılar ucuz okuma, ünlüler ucuz yazma alır.",
          "Büyük sosyal ağların gerçekte çalıştırdığı bu <b>hibrit</b> yaklaşımdır."
        ],
        "takeaway": "Çoğu için push, ünlü azınlık için pull.",
        "metrics": [
          {
            "label": "Feed yükleme",
            "value": "≈ 20 ms"
          }
        ],
        "flows": [
          "liste",
          "ünlüler"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir ekip chat uygulaması: her kanalın en fazla 50 üyesi var ve mesajlar defalarca okunuyor. Hangi yaklaşım uygun?",
        "options": [
          "Her kanal için fan-out on read",
          "Her üyenin listesine fan-out on write",
          "Bir ünlü eşiğiyle hibrit",
          "Feed yok: üyeler veritabanını yoklar"
        ],
        "why": "Küçük, sınırlı kitleler yazma anında fan-out'u ucuz yapar ve her okuma tek bir aramaya dönüşür."
      },
      {
        "q": "Ünlü gönderileri neden fan-out on read kullanır?",
        "options": [
          "Ünlüler diğerlerinden daha sık paylaşım yapar",
          "Tek bir gönderi milyonlarca feed yazmasını tetikler",
          "Takipçileri çoğunlukla aktif değildir",
          "Gönderileri daha büyüktür"
        ],
        "why": "Yazma anındaki maliyet takipçi sayısıyla büyür. Bir eşiğin üstünde, gönderilerini bir takipçi okurken birleştirmek daha ucuzdur."
      }
    ]
  }
});
