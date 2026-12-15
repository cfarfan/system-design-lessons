// Türkçe: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "interview-framework": {
    "title": "45 dakikalık plan",
    "summary": "Bir aday \"bir fotoğraf paylaşım uygulaması tasarla\" sorusunu alır ve 45 dakikayı rastgele kutu çizmek yerine yedi sabit adımda geçirir.",
    "nodes": {
      "ask": {
        "label": "\"Fotoğraf uygulaması tasarla\"",
        "sub": "sorunun tamamı"
      },
      "req": {
        "label": "Gereksinimler",
        "sub": "~5 dk · özellik, ölçek",
        "tag": "adım 1"
      },
      "est": {
        "label": "Tahmin",
        "sub": "~5 dk · kaba sayılar",
        "tag": "adım 2"
      },
      "api": {
        "label": "API",
        "sub": "~4 dk · çağrılar",
        "tag": "adım 3"
      },
      "data": {
        "label": "Veri modeli",
        "sub": "~3 dk · tablolar",
        "tag": "adım 4"
      },
      "hld": {
        "label": "Üst düzey tasarım",
        "sub": "~10 dk · kutu, ok",
        "tag": "adım 5"
      },
      "deep": {
        "label": "Derin dalış",
        "sub": "~13 dk · tek zor kısım",
        "tag": "adım 6"
      },
      "bott": {
        "label": "Darboğazlar",
        "sub": "~5 dk · ne bozulur",
        "tag": "adım 7"
      }
    },
    "edges": {},
    "groups": {
      "agree": "Bölüm 1 · Problemde anlaş · ~17 dk",
      "design": "Bölüm 2 · Tasarla ve savun · ~28 dk"
    },
    "steps": [
      {
        "title": "Belirsiz bir soru, 45 dakika",
        "text": [
          "Mülakatçı tek bir cümle söyler: \"Bir fotoğraf paylaşım uygulaması tasarla.\" Sonra saat başlar.",
          "Yaygın hata, ilk dakikada sunucu çizmeye başlamaktır. Yedi adımlık sabit bir <b>framework</b> sana sırada ne yapacağını söyler; asla donup kalmaz, asla dağılmazsın."
        ],
        "takeaway": "Mülakat tek bir doğru cevabı değil, nasıl düşündüğünü ölçer.",
        "metrics": [
          {
            "label": "Saat",
            "value": "0 / 45 dk"
          }
        ]
      },
      {
        "title": "Adım 1: tam olarak ne inşa ediyoruz?",
        "text": [
          "Tasarlamadan önce sor. Hangi özellikler önemli: yükleme, feed, takip? Kaç kullanıcı var? Yeni bir fotoğrafın birkaç saniye geç görünmesi sorun mu?",
          "Bu cevaplar <b>gereksinimlerdir</b>: uygulamanın ne yaptığı, ne kadar hızlı ve güvenilir olması gerektiği."
        ],
        "metrics": [
          {
            "label": "Saat",
            "value": "5 / 45 dk"
          }
        ],
        "flows": [
          "sorular"
        ],
        "callout": "Cevaplar: yükleme, feed, takip. Günde 10M kullanıcı."
      },
      {
        "title": "Adım 2: kaba sayılar",
        "text": [
          "Kullanıcı sayısını saniyedeki isteğe ve yıllık depolamaya çevir. Bu <b>tahmin</b>, yuvarlak sayılarla birkaç dakika sürer.",
          "Sana tek bir veritabanının yetip yetmeyeceğini ya da cache'lere ve birçok sunucuya ihtiyaç olup olmadığını söyler."
        ],
        "subs": {
          "est": "~2,300 okuma/s, 730 TB/yıl"
        },
        "metrics": [
          {
            "label": "Saat",
            "value": "10 / 45 dk"
          }
        ],
        "flows": [
          "10M kullanıcı"
        ]
      },
      {
        "title": "Adım 3–4: çağrılar ve tablolar",
        "text": [
          "Uygulamanın ihtiyaç duyduğu birkaç <b>API</b> çağrısını yaz, örneğin <code>uploadPhoto</code> ve <code>getFeed</code>, sonra arkalarındaki tabloları: kullanıcılar, fotoğraflar, takipler.",
          "Artık sen ve mülakatçı problemde anlaştınız. Yaklaşık 17 dakika geçti ve bu gayet normal."
        ],
        "takeaway": "Bölüm 1, ne inşa edildiğinde ikiniz de anlaştığınızda biter.",
        "metrics": [
          {
            "label": "Saat",
            "value": "17 / 45 dk"
          }
        ],
        "flows": [
          "kapsam",
          "çağrılar"
        ]
      },
      {
        "title": "Adım 5: büyük resim",
        "text": [
          "<b>Üst düzey tasarımı</b> çiz: client'lar, load balancer, uygulama sunucuları, veritabanı, fotoğraf deposu, cache. Bir yüklemeyi ve bir feed isteğini içinden geçir.",
          "Basit tut. Her kutu, adım 1'deki bir gereksinime cevap vermeli."
        ],
        "metrics": [
          {
            "label": "Saat",
            "value": "27 / 45 dk"
          }
        ],
        "flows": [
          "tablolar"
        ]
      },
      {
        "title": "Adım 6: tek bir zor kısma derin dal",
        "text": [
          "Bu uygulama için en zor kısmı seç; çoğu zaman mülakatçının sorduğu kısımdır. Fotoğraflar için bu, feed'i hızlı oluşturmaktır.",
          "Bu <b>derin dalış</b>, seçenekleri karşılaştırdığın ve seçtiğin trade-off'u açıkladığın yerdir."
        ],
        "metrics": [
          {
            "label": "Saat",
            "value": "40 / 45 dk"
          }
        ],
        "flows": [
          "feed"
        ],
        "callout": "Feed yazarken mi kurulsun, okurken mi?"
      },
      {
        "title": "Adım 7: önce ne bozulur?",
        "text": [
          "<b>Darboğazları</b> adlandırarak bitir: tek bir veritabanı, popüler bir ünlü hesabı, yavaş bir bölge. Her birini nasıl düzelteceğini söyle.",
          "Yedi adım, 45 dakika ve mülakatçı verdiğin her kararı gördü."
        ],
        "takeaway": "Problemde anlaş (~17 dk), sonra tasarla ve savun (~28 dk).",
        "metrics": [
          {
            "label": "Saat",
            "value": "45 / 45 dk"
          }
        ],
        "flows": [
          "riskler"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Senden \"bir chat uygulaması tasarla\" isteniyor. İlk beş dakikada ne yaparsın?",
        "options": [
          "Son işinde kullandığın sunucuları ve veritabanını çizersin",
          "Hangi özelliklerin önemli olduğunu ve kaç kullanıcı bekleneceğini sorarsın",
          "WebSocket'lerin nasıl çalıştığını ayrıntılı anlatırsın",
          "Yıllık depolamayı hemen hesaplarsın"
        ],
        "why": "Önce gereksinimler gelir: sonraki her sayı ve kutu, ne inşa ettiğine ve kaç kişi için olduğuna bağlıdır."
      },
      {
        "q": "30. dakikadasın ve mülakatçı mesajların çevrimdışıyken nasıl teslim edildiğini soruyor. Bu hangi adım?",
        "options": [
          "Gereksinimler",
          "Veri modeli",
          "Derin dalış"
        ],
        "why": "Derin dalış, tasarımın zor bir kısmını alır ve seçeneklerini ve trade-off'larını ayrıntılı inceler."
      }
    ]
  },
  "back-of-envelope": {
    "title": "Zarf arkası hesap",
    "summary": "\"Günde 10 milyon kullanıcı\"yı saniyedeki okumaya ve yıllık terabayta çevir, yapı taşlarını bu iki sayı seçsin.",
    "nodes": {
      "users": {
        "label": "Günlük kullanıcı",
        "sub": "10M, kişi başı 20 görüntüleme"
      },
      "avg": {
        "label": "Ortalama okuma",
        "sub": "?"
      },
      "peak": {
        "label": "Tepe okuma",
        "sub": "?"
      },
      "cache": {
        "label": "Cache + replica",
        "sub": "okumaları karşılar"
      },
      "ups": {
        "label": "Yüklemeler",
        "sub": "günde 1M fotoğraf"
      },
      "day": {
        "label": "Günlük",
        "sub": "?"
      },
      "year": {
        "label": "Yıllık",
        "sub": "?"
      },
      "obj": {
        "label": "Object storage",
        "sub": "fotoğrafları tutar"
      }
    },
    "edges": {
      "u-a": "÷ 86,400 s",
      "a-p": "× 5",
      "u-d": "× 2 MB",
      "d-y": "× 365"
    },
    "steps": [
      {
        "title": "Gereksinimlerden iki sayı",
        "text": [
          "Mülakatçı şöyle der: uygulamayı her gün 10 milyon kişi kullanıyor, her biri yaklaşık 20 fotoğraf görüyor ve hep birlikte 1 milyon fotoğraf yüklüyorlar.",
          "Bunlar üzerinde hızlı, yuvarlanmış hesaba <b>zarf arkası</b> (back-of-the-envelope) tahmin denir. Tam rakamlar değil, doğru büyüklük mertebesi istersin."
        ],
        "metrics": [
          {
            "label": "Günlük kullanıcı",
            "value": "10M"
          },
          {
            "label": "Yükleme / gün",
            "value": "1M"
          }
        ]
      },
      {
        "title": "Günlükten saniyeliğe",
        "text": [
          "10M kullanıcı × 20 görüntüleme = günde 200M okuma. Bir günde 86,400 saniye var; kafadan hesaplamak için <b>~100,000</b>'e yuvarla.",
          "200M ÷ 86,400 ≈ ortalama saniyede 2,300 okuma."
        ],
        "subs": {
          "avg": "≈ 2,300 / s"
        },
        "metrics": [
          {
            "label": "Ortalama okuma",
            "value": "≈ 2,300 / s"
          }
        ],
        "flows": [
          "200M/gün"
        ]
      },
      {
        "title": "Yoğun saate göre planla",
        "text": [
          "Trafik düz değildir: akşamlar ve büyük olaylar ani artışlar getirir. Kimse bir değer vermezse yaklaşık 5×'lik bir <b>tepe çarpanı</b> güvenli bir tahmindir.",
          "Yani sistem saniyede yaklaşık 12,000 okumayı kaldırmalı."
        ],
        "takeaway": "Ortalamaya değil, tepeye göre boyutlandır.",
        "subs": {
          "peak": "≈ 12,000 / s"
        },
        "metrics": [
          {
            "label": "Ortalama",
            "value": "2,300 / s"
          },
          {
            "label": "Tepe",
            "value": "≈ 12,000 / s"
          }
        ],
        "flows": [
          "2,300/s"
        ]
      },
      {
        "title": "Yıllık depolama",
        "text": [
          "Her fotoğraf yaklaşık 2 MB. 1M fotoğraf × 2 MB = her gün 2 TB yeni veri.",
          "365 günle çarpınca yılda yaklaşık 730 TB eder. Bu <b>depolama büyümesi</b>, tek bir veritabanı diskinin tutabileceğinden çok fazladır."
        ],
        "subs": {
          "day": "2 TB",
          "year": "≈ 730 TB"
        },
        "metrics": [
          {
            "label": "Yeni veri / gün",
            "value": "2 TB"
          },
          {
            "label": "Yıllık",
            "value": "≈ 730 TB"
          }
        ],
        "flows": [
          "1M fotoğraf",
          "2 TB"
        ]
      },
      {
        "title": "Parçaları sayılar seçer",
        "text": [
          "Saniyede 12,000 okuma tek bir veritabanı için fazla, o yüzden bir cache ve read replica'lar eklersin. Yılda 730 TB dosya, veritabanı satırlarına değil object storage'a aittir.",
          "Saniyede sadece 12 yükleme gelir, yani uygulama <b>read-heavy</b>: her yazmaya karşılık yaklaşık 200 okuma."
        ],
        "takeaway": "Kaba sayılar belirsiz bir soruyu somut yapı taşlarına çevirir.",
        "metrics": [
          {
            "label": "Okuma : yazma",
            "value": "≈ 200 : 1"
          }
        ],
        "flows": [
          "12k/s",
          "730 TB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir servis günde 50M istek alıyor. Ortalama saniyede kabaca kaç?",
        "options": [
          "≈ 50 / s",
          "≈ 580 / s",
          "≈ 5,800 / s",
          "≈ 50,000 / s"
        ],
        "why": "Bir gündeki ~86,400 saniyeye böl (kafadan hesap için ≈ 100,000): 50M ÷ 86,400 ≈ saniyede 580."
      },
      {
        "q": "Tahminin yılda 300 TB yeni video ve saniyede 5,000 okuma gösteriyor. Depolama sayısı sana önce ne söyler?",
        "options": [
          "Dosyaları veritabanında değil, object storage'da tut",
          "Daha fazla uygulama sunucusu ekle",
          "Daha hızlı bir programlama dili kullan"
        ],
        "why": "Yüzlerce terabaytlık büyük dosyalar ucuz, ölçeklenebilir object storage'a aittir; veritabanı yalnızca metadata'yı tutar."
      }
    ]
  }
});
