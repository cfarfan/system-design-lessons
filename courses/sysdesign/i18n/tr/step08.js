// Türkçe: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "leader-election": {
    "title": "Leader election",
    "summary": "Üç veritabanı node'u tek bir leader'da anlaşır; o çökünce yaklaşık 300 ms'de yenisi seçilir ve term 4'ten 5'e geçer.",
    "nodes": {
      "cl": {
        "label": "Uygulama sunucuları",
        "sub": "yazma gönderir"
      },
      "a": {
        "label": "Node A",
        "sub": "LEADER · term 4"
      },
      "b": {
        "label": "Node B",
        "sub": "follower · term 4"
      },
      "c": {
        "label": "Node C",
        "sub": "follower · term 4"
      }
    },
    "edges": {
      "cl-a": "yazma",
      "a-b": "heartbeat",
      "a-c": "heartbeat",
      "b-c": "oy isteği",
      "cl-b": "yazma",
      "b-a": "heartbeat"
    },
    "steps": [
      {
        "title": "Yazmaları tam olarak bir node alır",
        "text": [
          "Bir veritabanı üç node'da çalışıyor. İki node'un çelişen yazmaları kabul etmesini önlemek için tek bir <b>leader</b>'da anlaşırlar. Yazmaları yalnızca Node A alır; B ve C onun yaptığını kopyalar.",
          "Her liderlik döneminin bir numarası vardır: term. Şu an term 4."
        ],
        "metrics": [
          {
            "label": "Term",
            "value": "4"
          },
          {
            "label": "Leader",
            "value": "A"
          }
        ],
        "flows": [
          "yazma"
        ]
      },
      {
        "title": "Her 50 ms'de \"hâlâ buradayım\"",
        "text": [
          "Leader her 50 ms'de her follower'a bir <b>heartbeat</b> gönderir. Her follower, 150 ile 300 ms arasında rastgele bir değere ayarlanmış ve her heartbeat'te yeniden başlayan bir zamanlayıcı çalıştırır. Vuruşlar geldiği sürece kimse seçim başlatmaz."
        ],
        "metrics": [
          {
            "label": "Heartbeat",
            "value": "50 ms'de bir"
          },
          {
            "label": "Timeout",
            "value": "150–300 ms"
          }
        ],
        "flows": [
          "vuruş",
          "vuruş"
        ]
      },
      {
        "title": "Leader çöker",
        "text": [
          "Node A'nın elektriği kesilir. Heartbeat'ler durur. Yazmalar başarısız olmaya başlar. B'nin rastgele zamanlayıcısı tesadüfen daha kısadır, 180 ms, bu yüzden önce B fark eder.",
          "Rastgele zamanlayıcılar bilerek kullanılır: iki follower'ın aynı anda seçim başlatmasını olası dışı kılar."
        ],
        "subs": {
          "a": "çöktü"
        },
        "metrics": [
          {
            "label": "Leader",
            "value": "yok"
          }
        ],
        "callout": "180 ms'dir heartbeat yok. Leader gitti mi?"
      },
      {
        "title": "B term 5'te oy ister",
        "text": [
          "B term'i 5'e çıkarır, kendine oy verir ve C'den oyunu ister. C term 5'te henüz oy vermedi, bu yüzden evet der. Üçte iki bir <b>çoğunluktur</b>, yani B kazanır.",
          "Bir node term başına yalnızca bir kez oy verebilir, bu yüzden iki leader asla aynı term'i kazanamaz."
        ],
        "subs": {
          "b": "aday · term 5",
          "c": "B'ye oy verdi · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Oy",
            "value": "2 / 3"
          }
        ],
        "flows": [
          "oy? term 5",
          "evet"
        ]
      },
      {
        "title": "Yaklaşık 300 ms'de yeni leader",
        "text": [
          "B artık term 5'in leader'ı. C'ye heartbeat göndermeye başlar ve uygulama sunucuları yazmalarını B'ye gönderir. Çökmeden yeni leader'a geçiş yaklaşık 300 ms sürdü."
        ],
        "takeaway": "Kaçırılan heartbeat'ler bir seçimi tetikler; yeni leader'ı çoğunluk seçer.",
        "subs": {
          "b": "LEADER · term 5",
          "c": "follower · term 5"
        },
        "labels": {
          "b-c": "heartbeat"
        },
        "metrics": [
          {
            "label": "Failover",
            "value": "~300 ms"
          },
          {
            "label": "Leader",
            "value": "B"
          }
        ],
        "flows": [
          "vuruş",
          "yazma"
        ]
      },
      {
        "title": "Eski leader geri döner",
        "text": [
          "A yeniden başlar ve hâlâ term 4'ü yönettiğine inanır. B'den gelen ilk mesajı term 5 taşır. Daha yüksek bir <b>term</b> her zaman kazanır, bu yüzden A geri çekilir ve follower olur. <b>Split brain</b> (iki node'un aynı anda leader gibi davranıp yazma kabul etmesi) yok."
        ],
        "takeaway": "Term'ler eskimiş bir leader'ın eskidiğini öğrenmesini sağlar.",
        "subs": {
          "a": "follower · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Leader sayısı",
            "value": "1"
          }
        ],
        "flows": [
          "term 5"
        ],
        "callout": "Term 5 > benim term 4. Çekiliyorum."
      }
    ],
    "quiz": [
      {
        "q": "Bir cluster'da neden genellikle 3 ya da 5 gibi tek sayıda node olur?",
        "options": [
          "Tek sayılar daha iyi hash'lenir",
          "Çoğunluk yarıdan fazlasını gerektirir ve ek bir çift node, daha fazla hataya dayanmadan maliyet ekler",
          "Leader'lar ortada olmalı",
          "Heartbeat'ler yalnızca tek sayılarla çalışır"
        ],
        "why": "3 node 1 hataya dayanır (çoğunluk 2); 4 node yine yalnızca 1'e dayanır (çoğunluk 3). 4. node availability için bir şey katmaz."
      },
      {
        "q": "Bir ağ bölünmesi eski leader'ı bir tarafta yalnız, iki follower'ı diğer tarafta bırakıyor. Ne olur?",
        "options": [
          "İki tarafta da bir leader kalır ve yazma kabul eder",
          "İki follower daha yüksek bir term ile yeni bir leader seçer; yalnız kalan eski leader çoğunluğa ulaşamaz",
          "Ağ düzelene kadar hiçbir şey",
          "Eski leader ilk olduğu için kazanır"
        ],
        "why": "Yalnızca çoğunluğa sahip bir taraf leader seçebilir ya da yazma commit edebilir. Yalıtılmış node liderlik ettiğini sanabilir ama 3'ten 2'sini anlaştıramaz."
      }
    ]
  },
  "fencing-token": {
    "title": "Lock'lar fencing token ister",
    "summary": "Bir garbage collection duraklamasıyla donan bir worker, lock'unun süresi dolduktan sonra yazmaya devam eder; numaralı token'lar depolamanın eskimiş yazmayı reddetmesini sağlar.",
    "nodes": {
      "w1": {
        "label": "Worker 1",
        "sub": "fatura 812'yi düzenler"
      },
      "w2": {
        "label": "Worker 2",
        "sub": "lock'u bekliyor"
      },
      "lock": {
        "label": "Lock servisi",
        "sub": "fatura 812 üzerinde lock"
      },
      "st": {
        "label": "Dosya deposu",
        "sub": "fatura 812"
      }
    },
    "edges": {
      "w1-l": "al",
      "w2-l": "al",
      "w1-s": "yazma",
      "w2-s": "yazma"
    },
    "steps": [
      {
        "title": "Aynı anda tek yazar",
        "text": [
          "İki worker fatura 812'yi yeniden oluşturabilir, ama aynı anda yalnızca biri yazabilir. Worker 1 lock servisine sorar ve lock'u bir <b>lease</b> olarak alır: 10 s geçerlidir, böylece çöken bir worker onu sonsuza dek tutamaz."
        ],
        "subs": {
          "lock": "W1'de · 10 s"
        },
        "metrics": [
          {
            "label": "Lease",
            "value": "10 s"
          }
        ],
        "flows": [
          "al",
          "senin, 10 s"
        ]
      },
      {
        "title": "Worker 1 donar",
        "text": [
          "Lock'u aldıktan hemen sonra Worker 1 15 saniyelik bir <b>garbage collection duraklamasına</b> girer: tüm süreç durur, geçen zamandan habersizdir. 10. saniyede lease'in süresi dolar."
        ],
        "subs": {
          "w1": "GC duraklaması · 15 s",
          "lock": "lease doldu"
        },
        "metrics": [
          {
            "label": "Duraklama",
            "value": "15 s"
          },
          {
            "label": "Lease",
            "value": "doldu"
          }
        ],
        "callout": "Donmuş. Hâlâ lock'u tuttuğunu sanıyor."
      },
      {
        "title": "Worker 2 lock'u alır ve yazar",
        "text": [
          "Lock boşta, bu yüzden Worker 2 onu alır, olması gerektiği gibi. Faturanın yeni sürümünü depoya yazar. Buraya kadar her şey doğru."
        ],
        "subs": {
          "lock": "W2'de",
          "st": "W2'nin sürümü",
          "w2": "lock'u tutuyor"
        },
        "metrics": [
          {
            "label": "Lock sahibi",
            "value": "Worker 2"
          }
        ],
        "flows": [
          "al",
          "senin",
          "yazma"
        ]
      },
      {
        "title": "Worker 1 uyanır ve üzerine yazar",
        "text": [
          "Worker 1'in duraklaması biter. Onun gözünden hiç zaman geçmedi, bu yüzden yazmasını tamamlar. Depo onu kabul eder ve Worker 2'nin sürümünün üstüne yazar: bir <b>kayıp güncelleme</b>. Lock tek başına, onu kaybettiğini bilmeyen bir client'ı durduramadı."
        ],
        "takeaway": "Bir lease, sahibi duraklamışken dolabilir ve sahibi bunu bilmez.",
        "subs": {
          "w1": "uyanık, lock hâlâ \"onda\"",
          "st": "W1 üzerine yazdı"
        },
        "metrics": [
          {
            "label": "Veri",
            "value": "bozuldu"
          }
        ],
        "flows": [
          "eski yazma"
        ]
      },
      {
        "title": "Her lock'a bir numara ver",
        "text": [
          "Çözüm: lock servisi lock'u her verdiğinde bir <b>fencing token</b> verir; yalnızca artan bir sayı. Worker 1 33 aldı; Worker 2 34 aldı. Her yazma token'ını taşır ve depo gördüğü en yüksek token'ı hatırlar."
        ],
        "subs": {
          "w1": "token 33",
          "w2": "token 34",
          "lock": "sonraki token: 35",
          "st": "en yüksek: 34"
        },
        "metrics": [
          {
            "label": "Worker 1",
            "value": "#33"
          },
          {
            "label": "Worker 2",
            "value": "#34"
          }
        ],
        "flows": [
          "#34",
          "yazma #34"
        ]
      },
      {
        "title": "Eskimiş yazma geri döner",
        "text": [
          "Worker 1 uyanır ve token 33 ile yazar. Depo 34'ü zaten görmüştür, yani 33 <b>bayat bir token</b>: reddedilir. Worker 2'nin sürümü güvende ve Worker 1 lock'u kaybettiğini öğrenir."
        ],
        "takeaway": "Lock'u client değil depo uygular: görülen en yüksekten düşük her token'ı reddet.",
        "metrics": [
          {
            "label": "Token kontrolü",
            "value": "33 < 34"
          },
          {
            "label": "Veri",
            "value": "güvende"
          }
        ],
        "flows": [
          "yazma #33",
          "reddedildi"
        ],
        "callout": "33 < 34: reddedildi"
      }
    ],
    "quiz": [
      {
        "q": "Depo en son fencing token 51'i gördü. Hangi yazmayı kabul eder?",
        "options": [
          "Geç gelen token 50'li bir yazma",
          "Token 52'li bir yazma",
          "Bir lock varken herhangi bir yazma",
          "Mevcut lock sahibinden gelen token'sız bir yazma"
        ],
        "why": "Token'lar yalnızca büyür. Daha yüksek bir token daha yeni bir lock veriminden gelir; daha düşük olan ise o zamandan beri lock'u kaybetmiş bir sahipten."
      },
      {
        "q": "Daha uzun bir lease (örneğin 60 s) duraklayan client sorununu neden çözmez?",
        "options": [
          "Çözer, GC duraklamaları kısa olduğu sürece",
          "Bir duraklama, yavaş ağ ya da saat sıçraması her zaman herhangi bir lease'ten uzun sürebilir",
          "Daha uzun lease'lere izin verilmez",
          "Worker'ların belleği biter"
        ],
        "why": "Bir sürecin ne kadar takılabileceğinin üst sınırı yoktur. Eskimiş bir sahibi kesin yakalayan tek şey depo tarafındaki bir kontroldür."
      }
    ]
  },
  "gossip": {
    "title": "Gossip haberi yayar",
    "summary": "Merkezi bir kayıt olmadan her node saniyede iki rastgele eşine anlatır; bir node'un öldüğü haberi yaklaşık 10 turda 1,000 node'a ulaşır.",
    "nodes": {
      "n8": {
        "label": "N8"
      },
      "n1": {
        "label": "N1"
      },
      "n2": {
        "label": "N2"
      },
      "n3": {
        "label": "N3"
      },
      "n4": {
        "label": "N4"
      },
      "n5": {
        "label": "N5"
      },
      "n6": {
        "label": "N6"
      },
      "n7": {
        "label": "N7"
      },
      "rule": {
        "label": "1,000 node → ~10 tur",
        "sub": "her tur bilenleri ikiye katlar"
      }
    },
    "edges": {
      "n1-n8": "ping"
    },
    "steps": [
      {
        "title": "Kim canlı? Kimse sorumlu değil",
        "text": [
          "Bir depolama cluster'ının merkezi bir üye kaydı yok. Her node kendi <b>üyelik listesini</b> tutar: hangi eşler canlı. Biri öldüğünde, herkese söyleyen bir sunucu olmadan her node'un bunu öğrenmesi gerekir.",
          "Burada 8 node var; gerçek cluster'larda 1,000."
        ],
        "metrics": [
          {
            "label": "Node",
            "value": "8"
          },
          {
            "label": "Merkezi sunucu",
            "value": "yok"
          }
        ]
      },
      {
        "title": "N1, N8'in gittiğini fark eder",
        "text": [
          "N8 çöker. N1 onu ping'ler, birkaç denemeden sonra cevap alamaz ve onu ölü olarak işaretler: buna <b>hata tespiti</b> denir. Şu an yalnızca N1 biliyor. Haberi diğer 999 node'a kendisi göndermek, büyük bir cluster'da N1'i bir darboğaz yapar."
        ],
        "metrics": [
          {
            "label": "N8'in öldüğünü bilen",
            "value": "1 / 7"
          }
        ],
        "flows": [
          "ping"
        ],
        "callout": "N8: cevap yok ×3 → ölü"
      },
      {
        "title": "Tur 1: iki rastgele eşe anlat",
        "text": [
          "Saniyede bir, her node rastgele 2 eş seçer ve haberini paylaşır. Bu <b>gossip</b>'tir, bir partideki dedikodu gibi. N1 tesadüfen N3 ve N6'yı seçer."
        ],
        "metrics": [
          {
            "label": "Tur",
            "value": "1"
          },
          {
            "label": "N8'in öldüğünü bilen",
            "value": "3 / 7"
          }
        ],
        "flows": [
          "N8 öldü",
          "N8 öldü"
        ]
      },
      {
        "title": "Tur 2: dedikodu ikiye katlanır",
        "text": [
          "Şimdi üç node aynı anda dedikodu yapar. N1 N2'ye, N3 N4'e, N6 N7'ye anlatır. N3 ayrıca zaten duymuş olan N2'yi seçer: boşa giden bir mesaj, ve bu sorun değil. Bilenlerin sayısı her turda kabaca <b>ikiye katlanır</b>."
        ],
        "metrics": [
          {
            "label": "Tur",
            "value": "2"
          },
          {
            "label": "N8'in öldüğünü bilen",
            "value": "6 / 7"
          }
        ],
        "flows": [
          "N8 öldü",
          null,
          null,
          null
        ]
      },
      {
        "title": "Tur 3: herkes biliyor",
        "text": [
          "3. turda N4 sonuncuya, N5'e anlatır. Artık her canlı node N8'i ölü olarak işaretlemiştir ve ona trafik göndermeyi bırakır: cluster <b>yakınsamıştır</b>. Hiçbir node turda 2'den fazla mesaj göndermedi ve hiçbir node özel değildi."
        ],
        "takeaway": "Gossip: koordinatör yok, node başına az trafik, ve haber yine herkese ulaşır.",
        "metrics": [
          {
            "label": "Tur",
            "value": "3"
          },
          {
            "label": "N8'in öldüğünü bilen",
            "value": "7 / 7"
          }
        ],
        "flows": [
          "N8 öldü"
        ]
      },
      {
        "title": "Neden ölçeklenir: O(log N) tur",
        "text": [
          "Her turda ikiye katlanmak, gereken tur sayısının <b>log₂ N</b> gibi büyümesi demektir. 1,000 node için bu yaklaşık 10 tur, yani saniyede bir turla yaklaşık 10 saniye. Cluster boyutu ne olursa olsun her node yine saniyede yalnızca 2 mesaj gönderir. Cassandra ve Consul üyeliği bu şekilde yayar."
        ],
        "takeaway": "Gossip, node başına sabit işle N node'a O(log N) turda ulaşır.",
        "metrics": [
          {
            "label": "Node",
            "value": "1,000"
          },
          {
            "label": "Tur",
            "value": "~10"
          },
          {
            "label": "Mesaj / node / s",
            "value": "2"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir cluster 1,000'den 1,000,000 node'a büyüyor. Haberin artık kabaca kaç gossip turuna ihtiyacı var?",
        "options": [
          "Yaklaşık 10, aynı",
          "Yaklaşık 20",
          "Yaklaşık 10,000",
          "Yaklaşık 1,000,000"
        ],
        "why": "Turlar log₂ N ile büyür: log₂ 1,000 ≈ 10 ve log₂ 1,000,000 ≈ 20. Bin kat fazla node yalnızca iki kat tura mal olur."
      },
      {
        "q": "Değişiklikleri yayınlayan merkezi bir sunucuya kıyasla gossip'in ana trade-off'u nedir?",
        "options": [
          "Gossip bir leader gerektirir",
          "Haber birkaç tur sürer ve bazı mesajlar tekrardır",
          "Gossip 100'den fazla node ile çalışamaz",
          "Her node her turda diğer her node ile konuşmalı"
        ],
        "why": "Gossip, tek bir hata noktası olmaması ve node başına sabit, düşük yük için anında ve kesin teslimattan vazgeçer."
      }
    ]
  }
});
