// Türkçe: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cap-partition": {
    "title": "CAP: ağ bölündüğünde",
    "summary": "İki veri merkezi aralarındaki bağlantıyı kaybeder ve seçmen gerekir: yazmaları reddet ya da iki tarafta da kabul et ve sonra uzlaştır.",
    "nodes": {
      "rule": {
        "label": "Veri türüne göre seç",
        "sub": "para → reddet (C) · beğeni → kabul (A)"
      },
      "east": {
        "label": "Doğu kopyası",
        "sub": "bakiye $100"
      },
      "west": {
        "label": "Batı kopyası",
        "sub": "bakiye $100"
      },
      "ue": {
        "label": "Doğu kullanıcıları",
        "sub": "yazma gönderir"
      },
      "uw": {
        "label": "Batı kullanıcıları",
        "sub": "yazma gönderir"
      }
    },
    "edges": {
      "rep": "replication",
      "cut": "bağlantı koptu",
      "heal": "bağlantı geldi",
      "ue-e": "yazma",
      "uw-w": "yazma"
    },
    "groups": {
      "g-east": "Doğu veri merkezi",
      "g-west": "Batı veri merkezi"
    },
    "steps": [
      {
        "title": "Senkron tutulan iki kopya",
        "text": [
          "Bir banka her hesabın bir kopyasını iki veri merkezinde tutar. Her yazma en yakın kopyaya düşer ve özel bir bağlantı üzerinden diğerine <b>replike edilir</b>, böylece ikisi de her zaman $100 gösterir."
        ],
        "metrics": [
          {
            "label": "Kopya",
            "value": "2"
          },
          {
            "label": "Bağlantı",
            "value": "açık"
          }
        ],
        "flows": [
          "yazma",
          "kopya"
        ]
      },
      {
        "title": "Aralarındaki bağlantı kesilir",
        "text": [
          "Bir fiber kesintisi ağı böler. İki veri merkezi de hâlâ çalışıyor ve kullanıcı trafiği alıyor, ama birbirleriyle konuşamıyorlar. Bu bir <b>network partition</b>'dır.",
          "Partition'lar isteğe bağlı değildir: ölçekte olurlar. Tek soru, her tarafın sonra ne yapacağıdır."
        ],
        "metrics": [
          {
            "label": "Bağlantı",
            "value": "kapalı"
          }
        ],
        "callout": "Doğu'ya ulaşılamıyor. Çöktü mü, yoksa sadece uzakta mı?"
      },
      {
        "title": "Seçim 1: tutarlı kal, yazmaları reddet",
        "text": [
          "Batı, Doğu'nun neyi kabul ettiğini doğrulayamaz, bu yüzden bağlantı geri gelene kadar yazmaları reddeder. $80 çekmeye çalışan bir kullanıcı, yanlış olabilecek bir bakiye yerine bir hata alır.",
          "Bu <b>CP</b> seçimidir: her zaman doğru, bazen erişilemez."
        ],
        "takeaway": "Tutarlı (CP): tek bir doğru cevap, ama bazı kullanıcılar hata görür.",
        "subs": {
          "west": "düzelene kadar salt okunur"
        },
        "metrics": [
          {
            "label": "Batı yazmaları",
            "value": "reddedildi"
          },
          {
            "label": "Bakiye",
            "value": "hep doğru"
          }
        ],
        "flows": [
          "-$80",
          "hata"
        ]
      },
      {
        "title": "Seçim 2: erişilebilir kal, iki tarafı da kabul et",
        "text": [
          "Şimdi bir beğeni sayacı düşün. İki taraf da beğenileri kabul etmeye devam eder, kimse hata görmez, ama Doğu ve Batı artık farklı sayılar gösterir.",
          "Bu <b>AP</b> seçimidir: her zaman cevap verir, bazen bayattır."
        ],
        "takeaway": "Erişilebilir (AP): her istek cevap alır, kopyalar birbirinden uzaklaşır.",
        "subs": {
          "east": "beğeni 1,041",
          "west": "beğeni 1,038"
        },
        "metrics": [
          {
            "label": "Yazmalar",
            "value": "kabul edildi"
          },
          {
            "label": "Kopyalar",
            "value": "uyuşmuyor"
          }
        ],
        "flows": [
          "+1",
          "+1"
        ]
      },
      {
        "title": "Bağlantı düzelir: uzlaştır",
        "text": [
          "Fiber onarılınca iki taraf kaçırdıklarını değiş tokuş eder ve birleştirir. Beğenileri birleştirmek kolaydır: iki tarafı topla. Bu <b>uzlaştırma</b> (reconciliation), erişilebilirliği seçmenin bedelidir."
        ],
        "subs": {
          "east": "beğeni 1,044",
          "west": "beğeni 1,044"
        },
        "metrics": [
          {
            "label": "Bağlantı",
            "value": "açık"
          },
          {
            "label": "Kopyalar",
            "value": "yine uyuşuyor"
          }
        ],
        "flows": [
          "+6",
          "+3"
        ]
      },
      {
        "title": "Veri türüne göre seç",
        "text": [
          "<b>CAP</b> (tutarlılık, erişilebilirlik, bölünme toleransı), tüm şirket için tek bir şalter değildir. Asla yanlış olmaması gereken bir bakiye tutarlılığı seçer; kısa süre yanlış olabilen bir sayaç erişilebilirliği seçer.",
          "Sor: bir bölünme sırasında hangisi daha çok acıtır, bir hata mı yoksa yanlış bir sayı mı?"
        ],
        "takeaway": "Bir partition sırasında ya tutarlılığı ya da erişilebilirliği korursun, ikisini birden değil."
      }
    ],
    "quiz": [
      {
        "q": "Bir partition iki bölgeni ayırıyor. Servisin uçak koltuk rezervasyonlarını saklıyor. Hangi seçim uygun?",
        "options": [
          "İki tarafta da rezervasyon kabul et, sonra birleştir",
          "Diğerine ulaşamayan tarafta rezervasyonları reddet",
          "Kabul etmeye devam et, sonra yeni rezervasyonu sil",
          "Replication'ı kalıcı olarak kapat"
        ],
        "why": "İki kişinin aynı koltuğu tutması kısa bir hatadan daha kötüdür, bu yüzden koltuklar tutarlılığı (CP) seçer."
      },
      {
        "q": "Erişilebilir (AP) seçime en uygun veri hangisi?",
        "options": [
          "Bir banka havalesi",
          "Stoktaki son ürünün envanteri",
          "Bir videonun görüntülenme sayısı",
          "Benzersiz bir kullanıcı adı"
        ],
        "why": "Bir görüntülenme sayısı kısa süre yanlış olabilir ve toplanarak kolayca birleştirilir; diğerleri iki taraf uyuşmazsa bozulur."
      }
    ]
  },
  "strong-vs-eventual": {
    "title": "Strong ve eventual consistency",
    "summary": "Bir yorum, üç kıtada üç kopya: hepsini bekle (200 ms) ya da hemen cevap ver (8 ms) ve onların yetişmesine izin ver.",
    "nodes": {
      "you": {
        "label": "Sen",
        "sub": "yorum yazarsın"
      },
      "pri": {
        "label": "Primary",
        "sub": "Virginia"
      },
      "fra": {
        "label": "Frankfurt",
        "sub": "replica"
      },
      "tok": {
        "label": "Tokyo",
        "sub": "replica"
      },
      "friend": {
        "label": "Arkadaş",
        "sub": "Tokyo'da okur"
      }
    },
    "edges": {
      "w": "yazma",
      "ack": "ack",
      "r1": "kopya",
      "r2": "kopya",
      "rd": "okuma"
    },
    "steps": [
      {
        "title": "Bir yazma, üç kopya",
        "text": [
          "Telefonundan bir yorum yazıyorsun. Yazma, Virginia'daki <b>primary</b> veritabanına (3. adımdaki leader) gider; o da oradaki okuyucular hızlı cevap alsın diye Frankfurt ve Tokyo'da replica'lar (follower'ları) tutar.",
          "Primary sana ne zaman \"kaydedildi\" demeli?"
        ],
        "metrics": [
          {
            "label": "Kopya",
            "value": "3"
          }
        ],
        "flows": [
          "yorum"
        ]
      },
      {
        "title": "Strong: her kopyayı bekle",
        "text": [
          "<b>Strong consistency</b> ile primary yorumu iki replica'ya da gönderir ve her biri onaylayana kadar bekler. Ancak ondan sonra sana ack verir.",
          "Okyanusları iki kez geçmek yavaştır: dokunuşunun dönmesi 200 ms sürer."
        ],
        "takeaway": "Strong: yazma her kopyada olduktan sonra ack ver.",
        "subs": {
          "fra": "yorum geldi",
          "tok": "yorum geldi"
        },
        "metrics": [
          {
            "label": "Ack süresi",
            "value": "200 ms"
          }
        ],
        "flows": [
          "kopya",
          "kopya",
          "ok",
          null,
          "kaydedildi"
        ]
      },
      {
        "title": "Karşılığı: kimse eski veri okumaz",
        "text": [
          "Tokyo'daki arkadaşın gönderiyi hemen açar. Tokyo'da yorum zaten vardır, çünkü ack onu bekledi. Her okuyucu, nerede olursa olsun, en son yazmayı görür."
        ],
        "metrics": [
          {
            "label": "Ack süresi",
            "value": "200 ms"
          },
          {
            "label": "Bayat okuma",
            "value": "0"
          }
        ],
        "flows": [
          "okuma",
          "yorum"
        ]
      },
      {
        "title": "Eventual: şimdi ack, sonra kopya",
        "text": [
          "<b>Eventual consistency</b> ile primary yerel olarak kaydeder ve sana hemen ack verir. Frankfurt ve Tokyo'ya kopyalar sonra, arka planda gider.",
          "Dokunuşun 8 ms'de döner."
        ],
        "subs": {
          "fra": "yetişiyor",
          "tok": "yetişiyor"
        },
        "metrics": [
          {
            "label": "Ack süresi",
            "value": "8 ms"
          }
        ],
        "flows": [
          "kaydedildi",
          "kopya",
          "kopya"
        ]
      },
      {
        "title": "Bedeli: kısa bir bayatlık penceresi",
        "text": [
          "Arkadaşın kopya ulaşmadan önceki ~300 ms içinde Tokyo'dan okursa yorum henüz orada değildir. Bir an sonra oradadır. Kopyalar anında değil, <b>eninde sonunda</b> uyuşur."
        ],
        "takeaway": "Eventual: hızlı ack, ama okuyucular kısa süre eski veri görebilir.",
        "metrics": [
          {
            "label": "Ack süresi",
            "value": "8 ms"
          },
          {
            "label": "Replication lag",
            "value": "~300 ms"
          }
        ],
        "flows": [
          "okuma",
          "yorum yok"
        ]
      },
      {
        "title": "Orta yol: kendi yazdığını oku",
        "text": [
          "İnsanları en çok rahatsız eden bayat okuma kendi okumalarıdır: \"Paylaştım, nereye gitti?\" <b>Read-your-writes</b>, yazdıktan sonraki birkaç saniye okumalarını primary'ye gönderir, böylece yorumunu her zaman görürsün.",
          "Arkadaşlar yine bir an geride kalabilir ve kimse fark etmez."
        ],
        "takeaway": "Kullanıcıların fark etmeyeceği en zayıf garantiyi seç.",
        "labels": {
          "w": "okuma",
          "ack": "taze"
        },
        "metrics": [
          {
            "label": "Ack süresi",
            "value": "8 ms"
          },
          {
            "label": "Senin okumaların",
            "value": "hep taze"
          }
        ],
        "flows": [
          "okuma",
          "yorumun"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir mağaza eventual consistent bir replica'dan \"stokta 3 kaldı\" gösteriyor. Risk nedir?",
        "options": [
          "Yazmalar yavaşlar",
          "Sayı birkaç yüz milisaniye eski olabilir",
          "Replica veriyi kaybeder",
          "Okuyucular sayı yerine hata görür"
        ],
        "why": "Eventual consistency tazeliği hızla takas eder: okumalar kısa süre bayat olabilir ama yine de cevap verir."
      },
      {
        "q": "Bir kullanıcı profilini düzenliyor, yeniliyor ve eski adı görüyor. Bunu en az maliyetle hangi garanti çözer?",
        "options": [
          "Her okuma ve yazma için strong consistency",
          "O kullanıcı için read-your-writes",
          "Replication'ı kapatmak",
          "Daha uzun bir cache TTL'i"
        ],
        "why": "Değişikliği hemen görmesi gereken yalnızca yazan kişidir; onun okumalarını güncel bir kopyaya yönlendir, gerisini hızlı tut."
      }
    ]
  },
  "bloom-filter": {
    "title": "Bloom filter: \"kesinlikle burada değil\"",
    "summary": "Bir kayıt formu, bir kullanıcı adının alınıp alınmadığını veritabanı okuması olmadan, bir bit dizisi ve üç hash ile kontrol eder.",
    "nodes": {
      "user": {
        "label": "Kayıt formu",
        "sub": "bu ad boş mu?"
      },
      "bf": {
        "label": "Bloom filter",
        "sub": "10 bit · 3 hash"
      },
      "db": {
        "label": "Users DB",
        "sub": "diskte 1 milyar ad"
      },
      "b0": {
        "label": "0",
        "tag": "0"
      },
      "b1": {
        "label": "0",
        "tag": "1"
      },
      "b1on": {
        "label": "1",
        "tag": "1"
      },
      "b2": {
        "label": "0",
        "tag": "2"
      },
      "b2on": {
        "label": "1",
        "tag": "2"
      },
      "b3": {
        "label": "0",
        "tag": "3"
      },
      "b4": {
        "label": "0",
        "tag": "4"
      },
      "b4on": {
        "label": "1",
        "tag": "4"
      },
      "b5": {
        "label": "0",
        "tag": "5"
      },
      "b6": {
        "label": "0",
        "tag": "6"
      },
      "b7": {
        "label": "0",
        "tag": "7"
      },
      "b7on": {
        "label": "1",
        "tag": "7"
      },
      "b8": {
        "label": "0",
        "tag": "8"
      },
      "b8on": {
        "label": "1",
        "tag": "8"
      },
      "b9": {
        "label": "0",
        "tag": "9"
      },
      "rule": {
        "label": "Bir yerde 0 → kesin boş",
        "sub": "hepsi 1 → belki alınmış: DB'ye sor"
      }
    },
    "edges": {
      "u-db": "alınmış mı?",
      "u-bf": "ad",
      "bf-db": "yalnız belki ise"
    },
    "groups": {
      "g-bits": "Bellekte bit dizisi"
    },
    "steps": [
      {
        "title": "Her tuş vuruşu diske gider",
        "text": [
          "Bir kayıt formu sen yazarken \"bu kullanıcı adı alınmış mı?\" diye kontrol eder. 1 milyar kullanıcıyla her kontrol diskte bir veritabanı okumasıdır ve insanların denediği adların çoğu aslında boştur.",
          "\"Hayır\"ı öğrenmek için bir sürü okuma."
        ],
        "metrics": [
          {
            "label": "Kontrol / s",
            "value": "20,000"
          },
          {
            "label": "DB okuma / kontrol",
            "value": "1"
          }
        ],
        "flows": [
          "\"zoe\"?",
          "boş"
        ]
      },
      {
        "title": "Bir bit dizisi ve birkaç hash",
        "text": [
          "Veritabanının önüne bir <b>Bloom filter</b> koy: başta hepsi 0 olan bir bit dizisi ve 3 hash fonksiyonu. Her hash bir adı tek bir bit konumuna çevirir.",
          "Burada minicik, 10 bit, böylece izleyebilirsin."
        ],
        "metrics": [
          {
            "label": "Set edilen bit",
            "value": "10'da 0"
          }
        ],
        "flows": [
          "ad"
        ]
      },
      {
        "title": "\"ana\"yı eklemek üç bit set eder",
        "text": [
          "\"ana\" kaydolunca üç hash 1, 4 ve 7 konumlarını verir. Filtre bu bitleri 1 yapar. Adın kendisini asla saklamaz, yalnızca bitleri."
        ],
        "metrics": [
          {
            "label": "Set edilen bit",
            "value": "10'da 3"
          }
        ],
        "flows": [
          "ana",
          null,
          null
        ],
        "callout": "ana → 1, 4, 7"
      },
      {
        "title": "\"bob\" bir biti paylaşır",
        "text": [
          "\"bob\" 2, 4 ve 8'e hash'lenir. Bit 4, \"ana\"dan dolayı zaten 1'dir, yani adlar dizide <b>çakışır</b>. Filtreyi küçük tutan da, onu emin olamaz yapan da bu çakışmadır."
        ],
        "metrics": [
          {
            "label": "Set edilen bit",
            "value": "10'da 5"
          }
        ],
        "flows": [
          "bob",
          null,
          null
        ],
        "callout": "bob → 2, 4, 8"
      },
      {
        "title": "\"zoe\": tek bir 0 kesin boş demek",
        "text": [
          "\"zoe\"yu kontrol etmek 1, 5 ve 8'i verir. Bit 5 hâlâ 0, yani \"zoe\" adlı kimse hiç eklenmedi. Cevap <b>kesinlikle burada değil</b>, hiç veritabanı okuması olmadan."
        ],
        "takeaway": "Tek bir 0 bit, adın hiç eklenmediğini kanıtlar.",
        "metrics": [
          {
            "label": "DB okuma",
            "value": "0"
          },
          {
            "label": "Cevap",
            "value": "boş"
          }
        ],
        "flows": [
          "zoe",
          null,
          null
        ],
        "callout": "zoe → 1, 5, 8 · bit 5 = 0"
      },
      {
        "title": "\"eve\": hepsi 1 ise belki",
        "text": [
          "\"eve\" 1, 2 ve 7'ye hash'lenir: hepsi set edilmiş, ama \"eve\" tarafından değil, \"ana\" ve \"bob\" tarafından. Filtre yalnızca \"belki\" diyebilir, bu yüzden bu sorgu veritabanına gider ve o \"boş\" der. Bu bir <b>false positive</b>'tir: boşa giden bir okuma, asla yanlış bir cevap değil."
        ],
        "metrics": [
          {
            "label": "DB okuma",
            "value": "1"
          },
          {
            "label": "Cevap",
            "value": "boş"
          }
        ],
        "flows": [
          "eve",
          null,
          null,
          "kontrol"
        ],
        "callout": "eve → 1, 2, 7 · hepsi 1 → belki"
      },
      {
        "title": "Gerçek ölçekte",
        "text": [
          "1 milyar ad için yaklaşık 9.6 milyar bit (~1.2 GB RAM) ve 7 hash, %1 <b>false positive oranı</b> verir. Böylece her 100 boş addan 99'u bellekten cevaplanır ve veritabanı yalnızca \"belki\" durumlarını görür."
        ],
        "takeaway": "Bloom filter: \"hayır\" kesindir, \"evet\" kontrol etmeye değer bir belki'dir.",
        "subs": {
          "bf": "1 milyar ad · 7 hash"
        },
        "metrics": [
          {
            "label": "Bellek",
            "value": "~1.2 GB"
          },
          {
            "label": "False positive",
            "value": "%1"
          },
          {
            "label": "Kazanılan DB okuma",
            "value": "%99"
          }
        ],
        "flows": [
          "ad",
          "%1"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir Bloom filter, bir URL'nin bilinen malware siteleri listesinde OLMADIĞINI söylüyor. Ne kadar emin olabilirsin?",
        "options": [
          "Yaklaşık %99, false positive oranı kadar",
          "Kesin: tek bir 0 bit onun hiç eklenmediği anlamına gelir",
          "Veritabanını kontrol edene kadar hiç",
          "Kaç hash'in eşleştiğine bağlı"
        ],
        "why": "Bloom filter'ların false negative'i yoktur. Bir URL eklemek tüm bitlerini set eder, bu yüzden aralarındaki bir 0 onun hiç eklenmediğini kanıtlar."
      },
      {
        "q": "Filtrenin false positive oranı %1'den %20'ye tırmandı. En olası ne oldu?",
        "options": [
          "Bir hash fonksiyonu bozuldu",
          "Boyutlandırıldığından çok daha fazla öğe eklendi, bu yüzden bitlerin çoğu artık 1",
          "İçinden öğeler silindi",
          "Veritabanı yavaşladı"
        ],
        "why": "Dizi 1'lerle doldukça daha çok arama, tüm bitlerini başka öğelerin set ettiğini bulur. Filtreyi beklenen sayıya göre boyutlandır ya da daha büyük yeniden oluştur."
      }
    ]
  }
});
