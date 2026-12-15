// Türkçe: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Mülakat",
      "phase": "Çerçeve",
      "intro": [
        "Bir system design mülakatı, tek doğru cevabın sınavı değil; nasıl düşündüğünü göstermen için 45 dakikadır. Sabit bir **framework** seni çok erken ayrıntılarda boğulmaktan korur.",
        "• İlk kısmı problem üzerinde anlaşmaya ayır: gereksinimler, kaba sayılar, API ve veri.",
        "• Zamanın çoğunu tasarımın kendisine, bir derin dalışa ve darboğazlara ayır.",
        "• Kaba hesap (saniyedeki istek, yıllık depolama) hangi yapı taşlarına ihtiyacın olduğunu belirler."
      ]
    },
    "step-1": {
      "title": "Caching ve CDN",
      "phase": "Yapı taşları",
      "intro": [
        "Bellekten okumak, ağ üzerinden bir veritabanı sorgusundan onlarca kat hızlıdır. Bir **cache** sık kullanılan veriyi yakında tutar, böylece veritabanı daha az iş yapar.",
        "• Cache-aside: önce cache'e bak, miss olursa veritabanından oku ve cache'i doldur.",
        "• Cache'teki her kopya bayatlayabilir; TTL ve invalidation ne kadar bayatlığa izin verdiğini belirler.",
        "• CDN, dosyalar için bir cache'tir; kullanıcılarına yakın şehirlere yerleştirilir."
      ]
    },
    "step-2": {
      "title": "Load Balancing",
      "phase": "Yapı taşları",
      "intro": [
        "Tek bir sunucunun CPU'su eninde sonunda yetmez. Bir **load balancer** istekleri birçok aynı sunucuya dağıtır ve çökmüş olanlara trafik göndermeyi keser.",
        "• Algoritmalar: round-robin, least connections, kullanıcıya göre hashing.",
        "• Health check ve heartbeat'ler ölü sunucuları saniyeler içinde bulur.",
        "• Gateway'ler ve reverse proxy'ler auth, rate limit ve yönlendirmeyi tek bir yerde ekler."
      ]
    },
    "step-3": {
      "title": "Index ve Replication",
      "phase": "Ölçekte veri",
      "intro": [
        "Veritabanları iki şekilde yavaşlar: çok fazla okurlar ya da tüm yükü tek makine taşır. Bir **index** ilkini çözer; **replication** okumaları dağıtır ve ölen bir makineye dayanır.",
        "• Index, bir sütunun satırlara işaret eden sıralı bir kopyasıdır.",
        "• Follower'lar leader'ın yazmalarını biraz geriden kopyalar: bu gecikme replication lag'dir.",
        "• Quorum'lar (N kopyadan R oku, W yaz) hızı tazelikle takas eder."
      ]
    },
    "step-4": {
      "title": "Sharding",
      "phase": "Ölçekte veri",
      "intro": [
        "Veri artık tek makineye sığmadığında onu bölersin: her **shard** anahtarların bir kısmını tutar. Zor olan, nasıl böleceğini seçmektir.",
        "• Range sharding komşuları bir arada tutar ama hot spot yaratabilir.",
        "• Hash sharding anahtarları eşit dağıtır; consistent hashing bir node eklediğinde anahtarların çoğunu yerinde tutar.",
        "• Tek bir ünlü anahtar (bir celebrity, bir flash sale) yine de bir shard'ı aşırı yükleyebilir."
      ]
    },
    "step-5": {
      "title": "Consistency",
      "phase": "Ölçekte veri",
      "intro": [
        "Kopyalar birçok makinedeyken bir okuma eski veriyi görebilir. **Consistency modelleri** bir okuyucunun neyi görmesine izin verildiğini söyler; CAP ise ağ bölündüğünde neyi kaybettiğini.",
        "• Strong consistency: her okuma son yazmayı görür, bedeli latency'dir.",
        "• Eventual consistency: kopyalar kısa sürede uzlaşır ve okumalar hızlıdır.",
        "• Bir Bloom filter, neredeyse hiç bellek harcamadan \"kesinlikle burada değil\" der."
      ]
    },
    "step-6": {
      "title": "Queue ve Stream",
      "phase": "Async",
      "intro": [
        "Her şeyin kullanıcı beklerken olması gerekmez. Bir **message queue**, hızlı bir producer'ın işi daha yavaş consumer'lara devretmesini sağlar ve ani yükleri emer.",
        "• Producer hemen döner; worker'lar kuyruğu kendi hızlarında boşaltır.",
        "• Backpressure, kuyruk taşmadan önce producer'lara yavaşlamalarını söyler.",
        "• Batch job'lar dünün verisini işler; stream'ler her olayı geldiği anda işler."
      ]
    },
    "step-7": {
      "title": "Sistemi Koru",
      "phase": "Güvenilirlik",
      "intro": [
        "Ölçekte hatalar ve trafik selleri normaldir. Bu pattern'ler tek bir kötü client'ın ya da tek bir yavaş servisin her şeyi çökertmesini engeller.",
        "• Rate limiting, bir client'ın seni ne sıklıkla çağırabileceğine sınır koyar.",
        "• Circuit breaker, sürekli hata veren bir servisi çağırmayı bırakır.",
        "• Idempotency key'ler retry'ları güvenli kılar, böylece bir ödeme asla iki kez çekilmez."
      ]
    },
    "step-8": {
      "title": "Koordinasyon",
      "phase": "Güvenilirlik",
      "intro": [
        "Bazen bir işi tam olarak tek makine yapmalıdır: leader olmak, lock'u tutmak, cron'u çalıştırmak. **Koordinasyon**, bazıları çökse bile makinelerin bunun kim olduğunda anlaşma yoludur.",
        "• Leader election bir node seçer ve heartbeat'leri durunca onu değiştirir.",
        "• Dağıtık bir lock'un fencing token'a ihtiyacı vardır, yoksa duraklamış bir client veriyi bozabilir.",
        "• Gossip, üyelik haberlerini merkezi bir sunucu olmadan node'dan node'a yayar."
      ]
    },
    "step-9": {
      "title": "Veri Kaybetme",
      "phase": "Güvenilirlik",
      "intro": [
        "Bir çökme herhangi iki kod satırı arasında olabilir. Bu pattern'ler bir yazmanın ya tamamen yapıldığından ya da güvenle geri alındığından emin olur.",
        "• Write-ahead log değişikliği uygulamadan önce kaydeder, böylece recovery onu yeniden oynatabilir.",
        "• Outbox pattern olayı veriyle aynı transaction içinde kaydeder.",
        "• Bir saga büyük bir transaction'ı her birinin geri alması olan adımlara böler."
      ]
    },
    "step-10": {
      "title": "Client'lara Push",
      "phase": "Gerçek zamanlı",
      "intro": [
        "Sohbetler, feed'ler ve canlı skorlar, sunucunun client'a yeni bir şey olduğunu söylemesini gerektirir. Nasıl **push** ettiğin latency'yi ve maliyeti belirler.",
        "• Polling tekrar tekrar sorar; long polling bekler; WebSocket ve SSE bir bağlantıyı açık tutar.",
        "• Bir feed, gönderi yazıldığında (fan-out on write) ya da okunduğunda (fan-out on read) kurulabilir.",
        "• Milyonlarca takipçisi olan ünlüler genelde okuma anı yolunu alır."
      ]
    },
    "step-11": {
      "title": "Klasik Tasarımlar",
      "phase": "Hepsini birleştir",
      "intro": [
        "Şimdi blokları birleştir. Her klasik soru çoğunlukla iyi kullanılmış iki üç pattern'dir; mülakat da doğru olanları seçip nedenini söylemekle ilgilidir.",
        "• TinyURL: ID üretimi, bir key-value store ve bir cache.",
        "• Chat: WebSocket'ler, bir mesaj deposu ve teslim bildirimleri.",
        "• Feed ve typeahead: fan-out ve önceden hesaplanmış sonuçlar."
      ]
    },
    "step-12": {
      "title": "Zor Tasarımlar",
      "phase": "Hepsini birleştir",
      "intro": [
        "Uzman soruları bir ek zorluk getirir: hareket eden nesneler, bir alıcı seli ya da asla kaybolmaması gereken para. Pattern'ler aynıdır; trade-off'lar keskinleşir.",
        "• Sürüş eşleştirme: birkaç saniyede bir güncellenen bir sürücü geo index'i.",
        "• Flash sale'ler: sıkı sınırlı bir stoğun önünde bir queue.",
        "• Ödemeler: idempotency, bir ledger ve mutabakat."
      ]
    }
  }
});
