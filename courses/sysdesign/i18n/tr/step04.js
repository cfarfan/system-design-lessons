// Türkçe: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "range-vs-hash": {
    "title": "Range ve hash sharding",
    "summary": "Kullanıcıları id aralığına göre bölmek komşuları bir arada tutar ama her yeni kaydı son shard'a gönderir; id'yi hash'lemek onları eşit dağıtır.",
    "nodes": {
      "app": {
        "label": "Uygulama",
        "sub": "100M kullanıcı"
      },
      "router": {
        "label": "Shard router",
        "sub": "id aralığına göre böl"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "id 0–25M"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "id 25M–50M"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "id 50M–75M"
      },
      "s4": {
        "label": "Shard 4",
        "sub": "id 75M+ (en yeni)"
      }
    },
    "edges": {
      "a-r": "user id'ye göre"
    },
    "steps": [
      {
        "title": "Tek makine için fazla büyük",
        "text": [
          "Bir sosyal uygulamanın 100 milyon kullanıcısı var; tek bir veritabanının saklayıp sunabileceğinden fazla. Bu yüzden tabloyu her biri kendi makinesinde dört parçaya bölersin.",
          "Her parça bir <b>shard</b>'dır. Küçük bir router hangi kullanıcının hangi shard'da olduğuna karar verir."
        ],
        "metrics": [
          {
            "label": "Kullanıcı",
            "value": "100M"
          },
          {
            "label": "Shard",
            "value": "4"
          }
        ],
        "flows": [
          "kullanıcı 42",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Range sharding: komşular bir arada kalır",
        "text": [
          "İlk fikir: her shard'a bir id dilimi ver, 0–25M, 25M–50M ve böyle devam. Bu <b>range sharding</b>'dir.",
          "\"1,000 ile 2,000 arası kullanıcılar\" sorgusu tek bir shard'a dokunur; taramalar ve raporlar için harika."
        ],
        "metrics": [
          {
            "label": "Sorulan shard",
            "value": "1"
          }
        ],
        "flows": [
          "id 1k–2k",
          "id 1k–2k"
        ]
      },
      {
        "title": "Tuzak: her yeni kullanıcı son shard'a düşer",
        "text": [
          "Id'ler kayıt zamanıyla artar, bu yüzden her yeni kullanıcı 75M'nin üstünde bir id alır. Tüm kayıtlar ve arkalarındaki yoğun yeni hesaplar shard 4'e gider.",
          "Üç shard boşta beklerken biri yanıyor: bir <b>hot spot</b>."
        ],
        "subs": {
          "s1": "id 0–25M · sakin",
          "s2": "id 25M–50M · sakin",
          "s3": "id 50M–75M · sakin",
          "s4": "tüm yeni kayıtlar"
        },
        "metrics": [
          {
            "label": "Shard 4'te yazma",
            "value": "%100"
          }
        ],
        "flows": [
          "kayıtlar",
          "yeni id'ler"
        ]
      },
      {
        "title": "Hash sharding: karıştır, sonra böl",
        "text": [
          "Bunun yerine router id'yi bir hash fonksiyonundan geçirir ve sonucun mod 4'ünü alır. 100M ve 100M+1 id'leri birbiriyle ilgisiz shard'lara düşer.",
          "Bu <b>hash sharding</b> yeni kayıtları eşit dağıtır, böylece hiçbir shard ısınmaz."
        ],
        "takeaway": "Hash'leme, key sırası ile shard arasındaki bağı koparır, böylece yük eşit dağılır.",
        "subs": {
          "router": "hash(id) mod 4",
          "s1": "≈ kullanıcıların %25'i",
          "s2": "≈ kullanıcıların %25'i",
          "s3": "≈ kullanıcıların %25'i",
          "s4": "≈ kullanıcıların %25'i"
        },
        "metrics": [
          {
            "label": "Shard başı yazma",
            "value": "≈ %25"
          }
        ],
        "flows": [
          "kayıtlar",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Bedeli: aralık sorguları herkese sorar",
        "text": [
          "Artık \"1,000 ile 2,000 arası kullanıcılar\" dört shard'a dağılmış durumda. Router her birine sormalı ve cevapları birleştirmeli: bir <b>scatter-gather</b> sorgusu.",
          "Sık aralık taraması yapıyorsan range, eşit yük en önemliyse hash seç."
        ],
        "takeaway": "Range komşuları bir arada tutar; hash yükü dengeli tutar. İkisini birden nadiren alırsın.",
        "metrics": [
          {
            "label": "Sorulan shard",
            "value": "4"
          }
        ],
        "flows": [
          "id 1k–2k",
          null,
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir uygulama sensör ölçümlerini timestamp aralığına göre shard'lıyor. En olası sorun nedir?",
        "options": [
          "Eski ölçümler kaybolur",
          "Tüm güncel yazmalar \"şimdi\"yi tutan shard'a gider ve onu bir hot spot yapar",
          "Tek bir günün sorguları her shard'ı gerektirir",
          "Hash'leme çok yavaş olur"
        ],
        "why": "Zaman yalnızca ileri gider, bu yüzden range sharding'de her yeni ölçüm tek bir shard'daki en yeni aralığa düşer."
      },
      {
        "q": "Siparişleri order_id'ye göre hash-shard'lıyorsun. Hangi sorgu pahalı hale gelir?",
        "options": [
          "#8812 numaralı siparişi getir",
          "Id'si 5,000 ile 6,000 arasındaki tüm siparişler",
          "Yeni bir sipariş ekle"
        ],
        "why": "Hash'leme komşu id'leri shard'lara dağıtır, bu yüzden bir aralık sorgusu her shard'a sormalı ve birleştirmelidir."
      }
    ]
  },
  "consistent-hashing": {
    "title": "Consistent hashing",
    "summary": "Bir cache cluster'ını 4'ten 5 node'a büyütmek hash-mod-N ile key'lerin yaklaşık %80'ini taşır, ama key'ler ve node'lar bir halka üzerindeyken yalnızca yaklaşık %20'sini.",
    "nodes": {
      "keys": {
        "label": "Key'ler",
        "sub": "100M cache öğesi"
      },
      "how": {
        "label": "Halka kuralı",
        "sub": "key'i bir noktaya hash'le, saat yönünde sonraki node'a yürü"
      },
      "router": {
        "label": "Router",
        "sub": "hash(key) mod 4",
        "tag": "router"
      },
      "A": {
        "label": "Node A",
        "sub": "key'lerin %25'i"
      },
      "B": {
        "label": "Node B",
        "sub": "key'lerin %25'i"
      },
      "C": {
        "label": "Node C",
        "sub": "key'lerin %25'i"
      },
      "D": {
        "label": "Node D",
        "sub": "key'lerin %25'i"
      },
      "E": {
        "label": "Node E",
        "sub": "yeni"
      },
      "E2": {
        "label": "Node E",
        "sub": "yeni"
      },
      "cmp": {
        "label": "5. node'u eklemek",
        "sub": "mod N: ~%80 taşınır · halka: ~%20"
      }
    },
    "edges": {
      "k-r": "key 7"
    },
    "steps": [
      {
        "title": "Akla gelen yol: hash mod N",
        "text": [
          "Bir cache cluster'ında 4 node var. Bir key'in node'unu bulmak için key'i hash'le ve kalanı al: <b>hash mod N</b>.",
          "Key 7 → 7 mod 4 = 3 → node D. Basit, hızlı ve dengeli."
        ],
        "metrics": [
          {
            "label": "Node",
            "value": "4"
          }
        ],
        "flows": [
          "key 7",
          "key 7"
        ]
      },
      {
        "title": "Bir node ekle, neredeyse her şey taşınsın",
        "text": [
          "Trafik büyür, bu yüzden node E'yi eklersin. Artık mod 5 ve key 7 → 7 mod 5 = 2 → farklı bir node. Key'lerin çoğuna aynısı olur.",
          "Key'lerin yaklaşık %80'i bir anda <b>yeniden dağılır</b>: cache birden büyük ölçüde boşalır ve darbeyi veritabanı yer."
        ],
        "subs": {
          "router": "hash(key) mod 5"
        },
        "metrics": [
          {
            "label": "Taşınan key",
            "value": "~%80"
          },
          {
            "label": "Cache hit rate",
            "value": "çöker"
          }
        ],
        "flows": [
          "taşındı",
          null,
          null,
          null,
          null
        ],
        "callout": "key 7: mod 4 → D, mod 5 → C"
      },
      {
        "title": "Key'leri ve node'ları bir halkaya koy",
        "text": [
          "4 node ile baştan başla. Her node'u bir çember üzerinde bir noktaya hash'le ve her key'i aynı çembere hash'le.",
          "Bir key, kendi noktasından saat yönündeki ilk node'a aittir. Bu çember <b>hash ring</b>'dir; her node kendinden hemen önceki yayın sahibidir."
        ],
        "subs": {
          "A": "D→A yayının sahibi",
          "B": "A→B yayının sahibi",
          "C": "B→C yayının sahibi",
          "D": "C→D yayının sahibi"
        },
        "metrics": [
          {
            "label": "Node",
            "value": "4"
          }
        ],
        "flows": [
          "key 7",
          "key 12"
        ]
      },
      {
        "title": "Node E'yi ekle: yalnızca bir yay el değiştirir",
        "text": [
          "Node E, A ile B arasına düşer. A'dan E'ye olan yaydaki key'ler artık B'ye yürümek yerine E'de durur.",
          "Diğer tüm key'ler olduğu yerde kalır. Key'lerin yalnızca yaklaşık 1/N'i taşınır, hepsi tek bir <b>komşudan</b>."
        ],
        "takeaway": "Bir halkada node eklemek yalnızca tek bir yayın key'lerini taşır.",
        "subs": {
          "E2": "A→E yayını aldı",
          "B": "E→B yayının sahibi"
        },
        "metrics": [
          {
            "label": "Taşınan key",
            "value": "~%20"
          },
          {
            "label": "Etkilenen node",
            "value": "5'te 2"
          }
        ],
        "flows": [
          "key 12",
          "diğerleri"
        ]
      },
      {
        "title": "Halkayı virtual node'larla düzleştirmek",
        "text": [
          "Az node varken yaylar eşit olmayabilir. Gerçek sistemler her makineyi halkada 100+ noktaya yerleştirir; bunlara <b>virtual node</b> denir. Böylece her makine adil ve eşit dağılmış bir pay alır.",
          "Memcached client'ları gibi cache'ler ve Cassandra ile DynamoDB gibi veritabanları bu halkayı kullanır."
        ],
        "takeaway": "Consistent hashing, key'lerin çoğu yerinde kalırken bir cluster'ın büyümesine ya da küçülmesine izin verir.",
        "subs": {
          "A": "key'lerin ~%20'si",
          "B": "key'lerin ~%20'si",
          "C": "key'lerin ~%20'si",
          "D": "key'lerin ~%20'si",
          "E2": "key'lerin ~%20'si"
        },
        "metrics": [
          {
            "label": "mod N",
            "value": "~%80 taşınır"
          },
          {
            "label": "Halka",
            "value": "~%20 taşınır"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir halkada 10 node var ve 11.'yi ekliyorsun. Key'lerin kabaca ne kadarı taşınır?",
        "options": [
          "Yaklaşık %9",
          "Yaklaşık %50",
          "Yaklaşık %90",
          "Hiçbiri"
        ],
        "why": "Yalnızca yeni node'un yayındaki key'ler taşınır, tüm key'lerin yaklaşık 1/11'i (≈ %9)."
      },
      {
        "q": "Sık büyüyen bir cache cluster'ı için hash mod N neden kötü bir seçimdir?",
        "options": [
          "Hash'leme cache'ler için çok yavaştır",
          "N'i değiştirmek key'lerin çoğunu yeniden eşler, cache bir anda neredeyse her şeyi miss eder",
          "4'ten fazla node'u kaldıramaz"
        ],
        "why": "Mod N ile N değiştikten sonra bir key node'unu ancak tesadüfen korur; toplu miss'ler sonra veritabanını boğar."
      }
    ]
  },
  "hot-keys": {
    "title": "Hot key'ler",
    "summary": "Bir ünlünün gönderisi, saniyede 10,000'i kaldırabilen tek bir shard'a saniyede 50,000 okuma çeker; key'i cache'lemek ya da alt key'lere bölmek sıcaklığı dağıtır.",
    "nodes": {
      "fans": {
        "label": "Hayranlar",
        "sub": "50k okuma/s"
      },
      "app": {
        "label": "Uygulama sunucuları",
        "sub": "hash(key) → shard"
      },
      "cache": {
        "label": "Cache",
        "sub": "post:777 bellekte"
      },
      "more": {
        "label": "+ shard 4–10",
        "sub": "aynı hikâye"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "2k okuma/s"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "post:777'yi tutar"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "2k okuma/s"
      }
    },
    "edges": {
      "f-a": "GET"
    },
    "steps": [
      {
        "title": "Bir gönderi, bir shard, 50,000 okuyucu",
        "text": [
          "Bir pop yıldızı bir fotoğraf paylaşır. Her hayranın uygulaması saniyede 50,000 kez <code>post:777</code>'yi ister.",
          "Hash'leme bu tek key'i saniyede en fazla 10,000 okuma kaldıran tek bir shard'a gönderir. Bu kadar popüler tek bir key bir <b>hot key</b>'dir."
        ],
        "metrics": [
          {
            "label": "Shard 2'de okuma",
            "value": "50k / s"
          },
          {
            "label": "Shard limiti",
            "value": "10k / s"
          }
        ],
        "flows": [
          "post:777",
          "50k/s"
        ]
      },
      {
        "title": "Daha fazla shard işe yaramaz",
        "text": [
          "Shard 1 ve 3 saniyede 2,000 okumayla neredeyse boşta. Ortalamada yük sorun değil; sadece tek bir key'e yığılmış.",
          "Shard eklemenin işe yaramamasının nedeni bu <b>dengesizliktir</b> (skew): aynı key yine tek bir yere hash'lenir."
        ],
        "subs": {
          "s2": "post:777 · 50k okuma/s"
        },
        "metrics": [
          {
            "label": "Shard 2",
            "value": "%500"
          },
          {
            "label": "Shard 1, 3",
            "value": "%20"
          }
        ],
        "flows": [
          "post:777",
          null,
          null
        ]
      },
      {
        "title": "Çözüm 1: hot key'i cache'le",
        "text": [
          "<code>post:777</code>'yi uygulama sunucularının yanındaki bellek içi bir cache'te tut. Neredeyse her okuma orada cevaplanır ve shard'a hiç ulaşmaz.",
          "Okuma ağırlıklı bir hot key için <b>caching</b> ilk ve en ucuz çözümdür."
        ],
        "takeaway": "Sıcak bir okumayı veritabanına ulaşmadan bir cache'te emer.",
        "subs": {
          "s2": "post:777 · 500 okuma/s"
        },
        "metrics": [
          {
            "label": "Cache hit",
            "value": "%99"
          },
          {
            "label": "Shard 2",
            "value": "500 / s"
          }
        ],
        "flows": [
          "%99 hit",
          "miss'ler"
        ]
      },
      {
        "title": "Çözüm 2: key'i alt key'lere böl",
        "text": [
          "Ya da on kopya sakla: <code>post:777#0</code>'dan <code>post:777#9</code>'a. Hash'leme onları on shard'a dağıtır ve her okuma rastgele bir kopya seçer.",
          "Bu <b>key bölme</b> ile her shard saniyede yaklaşık 5,000 okuma sunar. Yazmalar artık on kopyanın hepsini güncellemeli."
        ],
        "subs": {
          "s1": "post:777#3 · 5k/s",
          "s2": "post:777#0 · 5k/s",
          "s3": "post:777#7 · 5k/s"
        },
        "metrics": [
          {
            "label": "Shard başı",
            "value": "5k / s"
          },
          {
            "label": "Kopya",
            "value": "10"
          }
        ],
        "flows": [
          "#3",
          "#0",
          "#7"
        ]
      },
      {
        "title": "Bölmek sıcak yazmaları da çözer",
        "text": [
          "Gönderiye beğeniler saniyede 30,000 geliyor; bir cache yazmaları karşılayamaz. Sayacı on alt sayaca böl, her beğeniyi rastgele birine ekle ve okurken topla.",
          "Sıcak okumalar için cache, sıcak yazmalar için <b>alt key'ler</b> kullan."
        ],
        "takeaway": "Tek bir ünlü key her hash fonksiyonunu yener; onu cache'le ya da böl.",
        "subs": {
          "fans": "30k beğeni/s",
          "s1": "likes#3 · 3k/s",
          "s2": "likes#0 · 3k/s",
          "s3": "likes#7 · 3k/s"
        },
        "labels": {
          "f-a": "beğeniler"
        },
        "metrics": [
          {
            "label": "Shard başı yazma",
            "value": "3k / s"
          }
        ],
        "flows": [
          "+1 beğeni",
          "+1",
          "+1",
          "+1"
        ],
        "callout": "likes = 10 alt sayacın toplamı"
      }
    ],
    "quiz": [
      {
        "q": "Bir flash sale, shard'lanmış bir veritabanında tek bir ürün key'ine saniyede 80,000 okuma gönderiyor. Önce neyi denemelisin?",
        "options": [
          "Daha fazla shard eklemek",
          "Ürünü veritabanının önünde bellekte cache'lemek",
          "Hash'ten range sharding'e geçmek",
          "Shard'ın diskini büyütmek"
        ],
        "why": "Daha fazla shard tek bir key'e yardım etmez; bir cache aynı değerin tekrarlanan okumalarını ucuza emer."
      },
      {
        "q": "Viral bir videonun görüntülenme sayacı saniyede 40,000 artış alıyor. Bir cache bunu neden çözmez?",
        "options": [
          "Cache'ler sayı saklayamaz",
          "Yük yazmalardır; her artış yine kaydedilmeli, bu yüzden sayacı alt key'lere böl",
          "Video cache'lemek için çok büyük"
        ],
        "why": "Cache'ler okumalara yardım eder. Sıcak yazmaların dağıtılması gerekir, örneğin okurken toplanan alt sayaçlara."
      }
    ]
  }
});
