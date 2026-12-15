// Türkçe: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "db-index": {
    "title": "Index bir taramayı aramaya çevirir",
    "summary": "50 milyon satır arasında e-postayla bir kullanıcıyı bulmak tarama ile 8 saniye, index ile 3 ms sürer; bedeli biraz daha yavaş yazmalardır.",
    "nodes": {
      "app": {
        "label": "Login servisi",
        "sub": "ana@y.com'u bul"
      },
      "t1": {
        "label": "#1 · bo@x.com"
      },
      "t2": {
        "label": "#2 · ana@y.com"
      },
      "t3": {
        "label": "#3 · cy@z.com"
      },
      "t4": {
        "label": "… 49,999,996 satır daha …"
      },
      "t5": {
        "label": "#50M · zoe@q.com"
      },
      "ix": {
        "label": "E-posta index'i",
        "sub": "sıralı: ana, bo, cy…",
        "tag": "b-tree"
      }
    },
    "edges": {
      "a-t1": "WHERE email = ?",
      "a-ix": "arama",
      "ix-t2": "satır #2"
    },
    "groups": {
      "tbl": "users tablosu · 50M satır"
    },
    "steps": [
      {
        "title": "50 milyon arasında bir kullanıcıyı bul",
        "text": [
          "Her giriş <code>SELECT * FROM users WHERE email = ?</code> çalıştırır. Tabloda 50 milyon satır var; e-postaya göre değil, kayıt sırasına göre saklanıyor.",
          "Veritabanının <b>ana@y.com</b>'un nerede olduğu hakkında hiçbir fikri yok."
        ],
        "metrics": [
          {
            "label": "Satır",
            "value": "50M"
          },
          {
            "label": "Giriş",
            "value": "300 / s"
          }
        ],
        "flows": [
          "ana@y.com?"
        ]
      },
      {
        "title": "Yardım olmadan: her satırı oku",
        "text": [
          "Bu yüzden satır 1'i, satır 2'yi, satır 3'ü… sonuna kadar okur, çünkü ikinci bir eşleşme olabilir. Bu bir <b>full table scan</b>'dir.",
          "Yaklaşık 8 saniye sürer ve diski herkes için meşgul eder."
        ],
        "metrics": [
          {
            "label": "Okunan satır",
            "value": "50M"
          },
          {
            "label": "Süre",
            "value": "~8 s"
          }
        ],
        "flows": [
          null,
          null,
          null,
          "hâlâ okuyor"
        ]
      },
      {
        "title": "Bir sütunun sıralı kopyasını oluştur",
        "text": [
          "<code>email</code> üzerindeki bir <b>index</b>, her e-postayı satır numarasıyla birlikte sıralı tutar. Bir kitabın sonundaki dizin gibi.",
          "Sıralı veri ikiye bölerek aranabilir: 50M kayıt yalnızca yaklaşık 26 adım gerektirir."
        ],
        "metrics": [
          {
            "label": "Bulma adımı",
            "value": "~26"
          }
        ],
        "flows": [
          "ana@y.com?"
        ],
        "callout": "ana → #2 · bo → #1 · cy → #3 …"
      },
      {
        "title": "Doğrudan satıra atla",
        "text": [
          "Index kaydı satır #2'ye bir <b>pointer</b> tutar. Veritabanı yalnızca o satırı okur, başka hiçbir şeyi değil.",
          "Aynı sorgu, aynı veri: 8 saniye yerine 3 ms."
        ],
        "takeaway": "Index, her satırın taranmasını kısa bir arama ve tek bir okumayla takas eder.",
        "metrics": [
          {
            "label": "Okunan satır",
            "value": "1"
          },
          {
            "label": "Süre",
            "value": "~3 ms"
          }
        ],
        "flows": [
          "ana@y.com?",
          "#2"
        ]
      },
      {
        "title": "Bedeli: her yazma index'i günceller",
        "text": [
          "Yeni bir kullanıcı kaydolduğunda veritabanı satırı yazar ve e-postayı index'e de sıralı konumuna ekler.",
          "Her index bu <b>yazma maliyetini</b> ekler ve disk alanı kaplar; bu yüzden her sütunu değil, aradığın sütunları index'le."
        ],
        "takeaway": "Daha hızlı okuma, biraz daha yavaş yazma: sorguladığını index'le.",
        "labels": {
          "a-t1": "INSERT",
          "a-ix": "key ekle"
        },
        "metrics": [
          {
            "label": "Index boyutu",
            "value": "~1.5 GB"
          },
          {
            "label": "Yazma başı ek",
            "value": "+1 insert"
          }
        ],
        "flows": [
          "yeni satır",
          "key ekle"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Siparişler sık sık customer_id ile aranıyor ama tabloda bunun için index yok. Her aramada ne olur?",
        "options": [
          "Bir full table scan",
          "Bir index araması",
          "Sorgu başarısız olur",
          "Yalnızca en yeni satırlar okunur"
        ],
        "why": "Filtrelenen sütunda index yoksa veritabanı tüm eşleşmeleri bulmak için her satırı kontrol etmek zorundadır."
      },
      {
        "q": "Bir tablo saniyede 50,000 insert alıyor ve nadiren okunuyor. Biri 8 sütunu index'lemeyi öneriyor. Ana risk nedir?",
        "options": [
          "Okumalar yavaşlar",
          "Her insert 8 index'i de güncellemek zorunda kalır, yazmalar yavaşlar ve disk harcanır",
          "Tablo artık sıralanamaz"
        ],
        "why": "Index'ler okumaları hızlandırır ama her biri her yazmada ek iştir; yazma ağırlıklı bir tabloda verdiklerinden fazlasına mal olurlar."
      }
    ]
  },
  "leader-follower": {
    "title": "Leader, follower'lar ve replication lag",
    "summary": "Yazmalar tek bir leader'a, okumalar 200 ms geriden gelen kopyalara gider; bu yüzden profilini az önce düzenleyen bir kullanıcı eskisini okuyabilir.",
    "nodes": {
      "user": {
        "label": "Maya",
        "sub": "profilini düzenler"
      },
      "leader": {
        "label": "Leader",
        "sub": "her yazmayı alır"
      },
      "f1": {
        "label": "Follower 1",
        "sub": "okuma kopyası"
      },
      "f2": {
        "label": "Follower 2",
        "sub": "okuma kopyası"
      }
    },
    "edges": {
      "u-l": "yazma",
      "l-f1": "kopyala",
      "l-f2": "kopyala",
      "u-f1": "okuma",
      "u-f2": "okuma"
    },
    "steps": [
      {
        "title": "Tüm yazmaları tek bir leader alır",
        "text": [
          "Bir sosyal uygulama profillerini tek bir veritabanında, <b>leader</b>'da tutar. Maya'nın yeni biyografisi gibi her değişiklik oraya yazılır.",
          "Ama trafiğin %95'i okuma ve tek bir makine hepsine yetemez."
        ],
        "metrics": [
          {
            "label": "Okuma",
            "value": "%95"
          },
          {
            "label": "Yazma",
            "value": "%5"
          }
        ],
        "flows": [
          "yeni bio"
        ]
      },
      {
        "title": "Follower'lar leader'ı kopyalar ve okumaları sunar",
        "text": [
          "İki <b>follower</b> ekle: her biri leader'ın değişikliklerini bir akış olarak alır ve kendi kopyasına uygular.",
          "Okumalar follower'lara dağıtılır, böylece eklediğin her kopyayla okuma kapasitesi artar."
        ],
        "metrics": [
          {
            "label": "Okuma kopyası",
            "value": "2"
          }
        ],
        "flows": [
          "değişiklik",
          "değişiklik",
          "okuma",
          "okuma"
        ]
      },
      {
        "title": "Kopyalar biraz geç gelir",
        "text": [
          "Kopyalama zaman alır: değişiklik ağı geçer ve sırada bekler. Follower 1, leader'ın 200 ms gerisinde.",
          "Bu gecikme <b>replication lag</b>'dir. Genelde küçüktür; bir follower meşgul ya da uzaksa büyür."
        ],
        "subs": {
          "f1": "200 ms geride"
        },
        "metrics": [
          {
            "label": "Lag",
            "value": "200 ms"
          }
        ],
        "flows": [
          "yeni bio"
        ]
      },
      {
        "title": "Maya eski profilini okur",
        "text": [
          "Maya yeni biyografisini kaydeder ve sayfa hemen yenilenir. Yenileme bir okumadır ve henüz değişikliği almamış follower 1'e gider.",
          "Eski biyografisini görür. Bu <b>read-your-writes</b>'ı bozar: kendi değişikliklerini her zaman görmelisin."
        ],
        "flows": [
          "yeni bio",
          "yenile",
          "eski bio",
          "yeni bio"
        ],
        "callout": "\"Yeni biyografim nereye gitti?\""
      },
      {
        "title": "Çözüm: kendi verini leader'dan oku",
        "text": [
          "Maya yazdıktan sonraki birkaç saniye boyunca uygulama, onun kendi profil okumalarını her zaman en güncel veriye sahip olan leader'a gönderir.",
          "Diğer herkes follower'lardan okumaya devam eder. Bu <b>read-from-leader</b> kuralı, yükün çoğunu yine follower'lar taşırken hatayı düzeltir."
        ],
        "takeaway": "Follower'lar okumayı ölçekler ama geride kalır; kullanıcının kendi taze okumalarını leader'a gönder.",
        "labels": {
          "u-l": "yazma + kendi okumaları"
        },
        "metrics": [
          {
            "label": "Kendi okumaları",
            "value": "leader"
          },
          {
            "label": "Diğer okumalar",
            "value": "follower'lar"
          }
        ],
        "flows": [
          "yeni bio",
          "yenile",
          "yeni bio",
          "diğerleri"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir kullanıcı yorum yazıp sayfayı yeniliyor; yorum yok, bir saniye sonra beliriyor. En olası neden nedir?",
        "options": [
          "Yazma başarısız oldu ve retry edildi",
          "Yenileme henüz yetişmemiş bir follower'dan okudu",
          "Cache TTL'i çok uzun",
          "Load balancer isteği düşürdü"
        ],
        "why": "Replication lag: okuma, leader'ın değişikliği ulaşmadan önce bir follower'a gitti."
      },
      {
        "q": "Lag'den kaçınmak için neden tüm okumaları leader'a göndermiyorsun?",
        "options": [
          "Leader okumalara cevap veremez",
          "O zaman follower'lar okuma kapasitesi eklemez ve leader aşırı yüklenir",
          "Leader'dan okumalar commit edilmemiş yazmaları görürdü"
        ],
        "why": "Follower'lar okuma yükünü paylaşmak için vardır; yalnızca taze olması gereken okumaları leader'a yönlendir."
      }
    ]
  },
  "quorum": {
    "title": "Quorum okuma ve yazmaları",
    "summary": "3 kopyayla, 2'sine yazıp 2'sinden okumak her zaman en son yazmayla kesişir ve bir kopya düşükken de çalışmaya devam eder.",
    "nodes": {
      "svc": {
        "label": "Sepet servisi",
        "sub": "sepetleri kaydeder"
      },
      "rule": {
        "label": "Kural: R + W > N",
        "sub": "N = 3 · W = 2 · R = 2"
      },
      "r1": {
        "label": "Replica A",
        "sub": "sepet v1"
      },
      "r2": {
        "label": "Replica B",
        "sub": "sepet v1"
      },
      "r3": {
        "label": "Replica C",
        "sub": "sepet v1"
      }
    },
    "edges": {
      "s-1": "yazma",
      "s-2": "yazma",
      "s-3": "yazma"
    },
    "steps": [
      {
        "title": "Her sepetin üç kopyası",
        "text": [
          "Bir mağaza her alışveriş sepetini üç makinede tutar, böylece ölen bir disk hiçbir şey kaybettirmez. Her kopya bir <b>replica</b>'dır; N = 3.",
          "Soru şu: bir yazma ya da okumanın sayılması için kaç replica cevap vermeli?"
        ],
        "metrics": [
          {
            "label": "Kopya (N)",
            "value": "3"
          }
        ],
        "flows": [
          "v1",
          "v1",
          "v1"
        ]
      },
      {
        "title": "Yazma: 3'ten 2'sini bekle",
        "text": [
          "Müşteri ayakkabı ekler ve sepet v2 oluşur. Servis onu üçüne de gönderir ve ikisi onaylar onaylamaz başarı bildirir. W = 2, <b>write quorum</b>'dur.",
          "Replica C yavaş ve şimdilik onu kaçırıyor."
        ],
        "subs": {
          "r1": "sepet v2",
          "r2": "sepet v2",
          "r3": "sepet v1 (geride)"
        },
        "metrics": [
          {
            "label": "Gereken ack (W)",
            "value": "3'te 2"
          }
        ],
        "flows": [
          "v2",
          "v2",
          "v2",
          "ok",
          "ok"
        ]
      },
      {
        "title": "Okuma: 3'ten 2'sine sor, en yeniyi tut",
        "text": [
          "Sepeti göstermek için servis iki replica'dan okur, R = 2: <b>read quorum</b>. Bu sefer B ve C'ye soruyor.",
          "B v2 diyor, C v1 diyor. Her değer bir versiyon numarası taşır, bu yüzden servis v2'yi tutar."
        ],
        "labels": {
          "s-1": "okuma",
          "s-2": "okuma",
          "s-3": "okuma"
        },
        "flows": [
          "okuma",
          "okuma",
          "v2",
          "v1"
        ],
        "callout": "v2, v1'den yeni: v2'yi göster"
      },
      {
        "title": "Neden hep çalışır: R + W > N",
        "text": [
          "Hangi iki replica'dan okursan oku, en az biri yazmayı alan iki replica'dan biridir, çünkü 2 + 2 = 4, 3'ten fazladır.",
          "Bu garantili <b>kesişim</b>, her quorum okumasının en son quorum yazmasını gördüğü anlamına gelir."
        ],
        "takeaway": "R + W > N ise her okuma en son yazmayla kesişir.",
        "metrics": [
          {
            "label": "R + W",
            "value": "4"
          },
          {
            "label": "N",
            "value": "3"
          }
        ],
        "flows": [
          "okuma",
          "okuma",
          "v2",
          "v1"
        ]
      },
      {
        "title": "Bir replica düştü mü? Sorun yok",
        "text": [
          "Replica C'nin makinesi ölür. Yazmalar yine A ve B'den 2 ack alır, okumalar da yine 2 cevap alır.",
          "Sistem bir kopya eksikken çalışmaya devam eder: quorum'ların sana kazandırdığı <b>availability</b> budur."
        ],
        "subs": {
          "r1": "sepet v3",
          "r2": "sepet v3",
          "r3": "çöktü"
        },
        "labels": {
          "s-1": "yazma",
          "s-2": "yazma",
          "s-3": "yazma"
        },
        "metrics": [
          {
            "label": "Ayakta replica",
            "value": "2 / 3"
          },
          {
            "label": "Okuma + yazma",
            "value": "çalışıyor"
          }
        ],
        "flows": [
          "v3",
          "v3",
          "ok",
          "ok"
        ]
      },
      {
        "title": "Ayar düğmesi: W = 1, R = 1 daha hızlı ama bayat olabilir",
        "text": [
          "Tek bir replica'yı beklemek daha hızlıdır. Ama 1 + 1 = 2, 3'ten fazla değildir: bir yazma A'ya düşebilir ve sonraki okuma onu hiç görmemiş C'ye sorabilir.",
          "Quorum'lar hız ile tazelik arasında <b>ayarlanabilir</b> bir düğmedir."
        ],
        "takeaway": "Tazelik için R ve W'yu artır, hız için azalt; sınır R + W > N'dir.",
        "subs": {
          "r1": "sepet v4",
          "r2": "sepet v3",
          "r3": "sepet v3",
          "rule": "N = 3 · W = 1 · R = 1"
        },
        "labels": {
          "s-3": "okuma"
        },
        "metrics": [
          {
            "label": "W + R",
            "value": "2 ≤ 3"
          },
          {
            "label": "Bayat okuma",
            "value": "mümkün"
          }
        ],
        "flows": [
          "v4",
          "okuma",
          "v3 (eski)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir depo N = 5 kopya tutuyor ve W = 3 ile yazıyor. Okumaların en son yazmayı görmesini garanti eden en küçük R nedir?",
        "options": [
          "R = 1",
          "R = 2",
          "R = 3",
          "R = 5"
        ],
        "why": "R + W > N gerekir: R + 3 > 5, yani R en az 3 olmalı."
      },
      {
        "q": "N = 3, W = 2, R = 2 iken iki replica aynı anda çöküyor. Ne olur?",
        "options": [
          "Her şey normal çalışmaya devam eder",
          "Bir replica dönene kadar yazmalar ve quorum okumaları başarısız olur",
          "Okumalar çalışır ama rastgele veri döner"
        ],
        "why": "Yalnızca bir replica kaldı, bu yüzden ne 2 yazma ack'i ne de 2 okuma cevabı mümkün; bir quorum yazmalar için N − W hataya dayanır."
      }
    ]
  }
});
