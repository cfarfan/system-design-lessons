// Ελληνικά: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "Σχεδίασε το TinyURL",
    "summary": "Φτιάξε έναν link shortener για 100M νέα links τον μήνα: IDs σε base62, ένα key-value store, ένα cache και το σωστό redirect.",
    "nodes": {
      "user": { "label": "Browser", "sub": "επικολλά ένα μακρύ URL" },
      "api": { "label": "URL service", "sub": "stateless, 6 μηχανήματα" },
      "est": { "label": "Πρόχειρος υπολογισμός", "sub": "≈ 40 εγγραφές/s · ≈ 4,000 αναγνώσεις/s" },
      "ids": { "label": "ID service", "sub": "μπλοκ των 1,000 IDs" },
      "kv": { "label": "Key-value store", "sub": "code → μακρύ URL" },
      "cache": { "label": "Cache", "sub": "hot codes" }
    },
    "edges": {
      "u-a": "μακρύ URL",
      "a-u": "σύντομο URL",
      "i-a": "εύρος IDs",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Πρώτα απαιτήσεις και νούμερα",
        "text": [
          "Οι χρήστες επικολλούν ένα μακρύ URL και παίρνουν ένα σύντομο· όποιος το πατά γίνεται redirect. Περίμενε 100M νέα links τον μήνα και 100 κλικ για κάθε link που φτιάχνεται.",
          "Αυτό κάνει περίπου 40 writes και 4,000 reads το δευτερόλεπτο. Ένα σύστημα <b>read-heavy</b>: βελτιστοποίησε το redirect."
        ],
        "metrics": [
          { "label": "Νέα links", "value": "100M / μήνα" },
          { "label": "Read : write", "value": "100 : 1" }
        ],
        "flows": [ "μακρύ URL" ]
      },
      {
        "title": "Ένας σύντομος code από έναν μετρητή",
        "text": [
          "Πάρε έναν μοναδικό αριθμό και γράψ' τον σε <b>base62</b> (0–9, a–z, A–Z). Επτά χαρακτήρες δίνουν 62⁷ ≈ 3.5 τρισεκατομμύρια codes, αρκετά για 2,900 χρόνια με αυτόν τον ρυθμό.",
          "Ένα ID service δίνει σε κάθε server ένα μπλοκ 1,000 αριθμών, οπότε οι servers δεν συγκρούονται ποτέ και σπάνια ρωτούν."
        ],
        "takeaway": "Μετρητής + base62: σύντομο, μοναδικό, χωρίς ελέγχους συγκρούσεων.",
        "subs": { "ids": "επόμενο: 125,000,002,000" },
        "metrics": [ { "label": "Χώρος codes", "value": "3.5 τρισ." } ],
        "flows": [ "1,000 IDs" ],
        "callout": "125,000,001,234 → «2crtgwa»"
      },
      {
        "title": "Αποθήκευσε code → URL σε key-value store",
        "text": [
          "Κάθε link είναι μία αναζήτηση με κλειδί, χωρίς joins. Ένα <b>key-value store</b> όπως η DynamoDB ή η Cassandra ταιριάζει και κάνει εύκολα sharding ανά code.",
          "Με ~500 bytes τη γραμμή, ένας χρόνος links είναι περίπου 600 GB."
        ],
        "metrics": [ { "label": "Αποθήκευση / έτος", "value": "≈ 600 GB" } ],
        "flows": [ "2crtgwa", "tiny.ly/2crtgwa" ]
      },
      {
        "title": "Το redirect: 301 ή 302",
        "text": [
          "Ένα κλικ στέλνει <code>GET /2crtgwa</code>. Το service βρίσκει το URL και απαντά με redirect.",
          "Ένα <b>301</b> (μόνιμο) το κρατούν οι browsers στο cache, γλιτώνει φορτίο αλλά κρύβει τα επαναλαμβανόμενα κλικ. Ένα <b>302</b> (προσωρινό) φέρνει πίσω κάθε κλικ, που το θέλεις για analytics κλικ."
        ],
        "subs": { "user": "πατά το link" },
        "labels": { "u-a": "κλικ", "a-u": "redirect", "a-k": "get" },
        "metrics": [ { "label": "Reads", "value": "4,000 / s" } ],
        "flows": [ "GET /2crtgwa", "get", "302" ]
      },
      {
        "title": "Βάλε σε cache τα hot links",
        "text": [
          "Λίγα links παίρνουν τα περισσότερα κλικ: ένα viral post μπορεί να πάρει εκατομμύρια σε μία ώρα. Ένα <b>cache</b> όπως το Redis μπροστά από το store τα απαντά από τη μνήμη.",
          "Κοίτα πρώτα το cache· σε miss, διάβασε το store και γέμισε το cache."
        ],
        "subs": { "cache": "20% codes, 90% hits" },
        "metrics": [
          { "label": "Cache hit rate", "value": "90%" },
          { "label": "Redirect", "value": "≈ 5 ms" }
        ],
        "flows": [ "hit", "miss" ]
      },
      {
        "title": "Όλο το design",
        "text": [
          "IDs από μετρητή σε base62, ένα key-value store, ένα cache για τα hot codes, και ένα 302 για analytics. Κάθε κομμάτι κλιμακώνεται μόνο του.",
          "Στη συνέντευξη, πες τα νούμερα δυνατά: δικαιολογούν κάθε επιλογή."
        ],
        "takeaway": "Πρώτα εκτίμηση· ένα σύστημα read-heavy ζει ή πεθαίνει από το cache του.",
        "flows": [ "κλικ", "hit", "302" ]
      }
    ],
    "quiz": [
      {
        "q": "Το marketing θέλει να μετρά κάθε κλικ σε κάθε σύντομο link. Ποιο status redirect πρέπει να επιστρέφει το service;",
        "options": [
          "301, ώστε να το κρατούν οι browsers στο cache",
          "302, ώστε κάθε κλικ να φτάνει στο service",
          "200 με το περιεχόμενο της σελίδας",
          "404 μέχρι να επιβεβαιωθεί το link"
        ],
        "why": "Ένα 301 το θυμάται ο browser, οπότε τα επαναλαμβανόμενα κλικ δεν σε φτάνουν ποτέ. Ένα 302 δεν μπαίνει έτσι στο cache, οπότε βλέπεις κάθε κλικ."
      },
      {
        "q": "Γιατί να δίνεις σε κάθε URL server ένα μπλοκ IDs αντί να ρωτά το ID service για κάθε νέο link;",
        "options": [
          "Τα μπλοκ κάνουν τους codes πιο σύντομους",
          "Γλιτώνει μια κλήση δικτύου ανά link και κρατά τα IDs μοναδικά",
          "Αφήνει δύο servers να ξαναχρησιμοποιούν με ασφάλεια το ίδιο ID",
          "Τα μπλοκ τα απαιτεί το base62"
        ],
        "why": "Ένα request αγοράζει 1,000 μοναδικούς αριθμούς. Οι servers δουλεύουν τοπικά και δεν συγκρούονται ποτέ, ακόμα κι αν χαθούν μερικοί αριθμοί σε ένα crash."
      }
    ]
  },
  "design-chat": {
    "title": "Σχεδίασε μια εφαρμογή chat",
    "summary": "Η Άννα στέλνει μήνυμα στον Μπεν ενώ ο Μπεν είναι offline: gateways, message store, presence, push notifications και αποδείξεις.",
    "nodes": {
      "ana": { "label": "Άννα", "sub": "κινητό, online" },
      "gwa": { "label": "Gateway A", "sub": "socket της Άννας" },
      "chat": { "label": "Chat service", "sub": "βάζει σειρά, αποθηκεύει" },
      "store": { "label": "Message store", "sub": "ανά συνομιλία" },
      "pres": { "label": "Presence", "sub": "χρήστης → gateway" },
      "ben": { "label": "Μπεν", "sub": "κινητό, offline" },
      "push": { "label": "Push service", "sub": "APNs / FCM" },
      "gwb": { "label": "Gateway B", "sub": "socket του Μπεν" }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "αποστολή",
      "c-s": "append",
      "c-p": "πού είναι ο Μπεν;",
      "c-n": "ειδοποίηση",
      "n-b": "banner",
      "c-g": "παράδοση",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Κάθε κινητό κρατά ένα socket ανοιχτό",
        "text": [
          "Η εφαρμογή της Άννας ανοίγει ένα WebSocket σε ένα <b>gateway</b>, έναν server που η μόνη του δουλειά είναι να κρατά συνδέσεις. Με 50M χρήστες online και ~50k sockets ανά μηχάνημα, αυτό κάνει περίπου 1,000 gateways.",
          "Η Άννα γράφει «Φαγητό στις 8;» και πατά αποστολή."
        ],
        "metrics": [
          { "label": "Online", "value": "50M" },
          { "label": "Gateways", "value": "≈ 1,000" }
        ],
        "flows": [ "Φαγητό στις 8;", "μήνυμα" ]
      },
      {
        "title": "Αποθήκευσέ το πριν από οτιδήποτε",
        "text": [
          "Το chat service δίνει στο μήνυμα έναν <b>sequence number</b> μέσα στη συνομιλία και το προσθέτει στο message store, που είναι partitioned ανά id συνομιλίας.",
          "Μόνο τότε βλέπει η Άννα ένα τικ: στάλθηκε. Το μήνυμα δεν μπορεί πια να χαθεί."
        ],
        "subs": { "store": "Άννα–Μπεν: seq 812" },
        "metrics": [ { "label": "Μηνύματα / μέρα", "value": "20B" } ],
        "flows": [ "seq 812", "✓ στάλθηκε", "✓" ]
      },
      {
        "title": "Πού είναι ο Μπεν αυτή τη στιγμή;",
        "text": [
          "Το service <b>presence</b> κρατά έναν χάρτη από κάθε χρήστη στο gateway που κρατά το socket του, ανανεωμένο με heartbeats κάθε 30 s.",
          "Για τον Μπεν λέει: κανένα socket, τελευταία φορά 9:41."
        ],
        "subs": { "pres": "Μπεν: εκτός από 9:41" },
        "flows": [ "Μπεν;", "offline" ]
      },
      {
        "title": "Offline: ειδοποίησε, μην πετάς",
        "text": [
          "Το μήνυμα περιμένει στο store ως μη παραδομένο. Το chat service ζητά από το <b>push service</b> της Apple ή της Google να δείξει ένα banner στο κινητό του Μπεν.",
          "Το push είναι μόνο ένα σκούντημα· η source of truth είναι το store."
        ],
        "takeaway": "Πρώτα αποθήκευση, μετά push.",
        "flows": [ "ειδοποίηση", "Άννα: Φαγητό…" ]
      },
      {
        "title": "Ο Μπεν μπαίνει online και συγχρονίζει",
        "text": [
          "Ο Μπεν ανοίγει την εφαρμογή. Το κινητό του συνδέεται στο gateway B και αναφέρει τον τελευταίο sequence number που έχει: 811.",
          "Το chat service στέλνει όλα όσα είναι μετά το 811 από το store, και η Άννα παίρνει δεύτερο τικ: <b>παραδόθηκε</b>."
        ],
        "subs": { "ben": "κινητό, online", "pres": "Μπεν: gateway B" },
        "flows": [ "από 811", "seq 812", "seq 812", "✓✓" ]
      },
      {
        "title": "Οι αποδείξεις ανάγνωσης γυρίζουν πίσω",
        "text": [
          "Όταν ο Μπεν ανοίγει τη συνομιλία, η εφαρμογή του στέλνει μια <b>απόδειξη ανάγνωσης</b>: «διαβάστηκαν ως το 812». Κάνει την ίδια διαδρομή ανάποδα και τα τικ της Άννας γίνονται μπλε.",
          "Οι αποδείξεις είναι κι αυτές μικρά μηνύματα, που αποθηκεύονται και παραδίδονται με τον ίδιο τρόπο."
        ],
        "subs": { "ana": "βλέπει ✓✓ διαβάστηκε" },
        "flows": [ "read 812", "read", "read", "read" ]
      },
      {
        "title": "Όλο το design",
        "text": [
          "Τα gateways κρατούν sockets, το chat service βάζει σειρά και αποθηκεύει, το presence ξέρει ποιος είναι πού, το push ξυπνά τα offline κινητά, και οι sequence numbers αφήνουν κάθε συσκευή να προλάβει.",
          "Κάθε κομμάτι κλιμακώνεται μόνο του: τα gateways ανά συνδέσεις, το store ανά συνομιλίες."
        ],
        "takeaway": "Ανθεκτικό store + sequence numbers = τίποτα χαμένο, τίποτα εκτός σειράς.",
        "flows": [ "μήνυμα", "μήνυμα", "μήνυμα", "μήνυμα" ]
      }
    ],
    "quiz": [
      {
        "q": "Το κινητό του Μπεν ήταν offline μία μέρα. Πώς παίρνει κάθε χαμένο μήνυμα με τη σειρά;",
        "options": [
          "Το push service ξαναπαίζει όλες τις ειδοποιήσεις",
          "Στέλνει τον τελευταίο του sequence number και φέρνει όλα όσα είναι μετά από αυτόν από το store",
          "Το gateway B κράτησε τα μηνύματα στη μνήμη",
          "Το κινητό της Άννας τα ξαναστέλνει όταν μπει ο Μπεν online"
        ],
        "why": "Οι sequence numbers ανά συνομιλία κάνουν το συγχρονισμό ένα «δώσε μου όλα μετά το N» από το ανθεκτικό store."
      },
      {
        "q": "Πότε πρέπει να δει η Άννα το ένα τικ «στάλθηκε»;",
        "options": [
          "Όταν το κινητό της δώσει το μήνυμα στο gateway",
          "Αφού γραφτεί το μήνυμα στο message store",
          "Όταν το παραλάβει το κινητό του Μπεν",
          "Όταν εμφανιστεί η push ειδοποίηση"
        ],
        "why": "Στάλθηκε σημαίνει ανθεκτικό: μόλις είναι στο store, επιβιώνει από crashes και θα παραδοθεί. Το παραδόθηκε και το διαβάστηκε έρχονται μετά."
      }
    ]
  },
  "design-news-feed": {
    "title": "Σχεδίασε ένα news feed",
    "summary": "Η Σάρα ανεβάζει μια φωτογραφία και οι 300 followers της τη βλέπουν μέσα σε δευτερόλεπτα: post service, queue, fan-out workers, feed cache και ranking.",
    "nodes": {
      "sara": { "label": "Σάρα", "sub": "300 followers" },
      "post": { "label": "Post service", "sub": "σώζει τη γραμμή του post" },
      "blob": { "label": "Object storage", "sub": "φωτογρ. + CDN" },
      "queue": { "label": "Queue", "sub": "events νέων posts" },
      "work": { "label": "Fan-out workers", "sub": "βρίσκουν followers" },
      "cache": { "label": "Feed cache", "sub": "ids posts ανά χρήστη" },
      "feed": { "label": "Feed service", "sub": "διαβάζει, κατατάσσει" },
      "leo": { "label": "Λέων", "sub": "ένας follower" }
    },
    "edges": {
      "s-p": "φωτογρ.",
      "p-b": "upload",
      "p-q": "νέο post",
      "q-w": "event",
      "w-c": "push id",
      "c-f": "ids",
      "f-l": "feed"
    },
    "steps": [
      {
        "title": "Η Σάρα ανεβάζει μια φωτογραφία",
        "text": [
          "Η Σάρα μοιράζεται μια φωτογραφία 3 MB με λεζάντα. Οι 300 followers της, ανάμεσά τους ο Λέων, πρέπει να τη δουν στα feeds τους μέσα σε λίγα δευτερόλεπτα.",
          "Το <b>post service</b> σώζει το post: δημιουργό, λεζάντα, ώρα. Ξεκίνα από εκεί και μεγάλωνε το design ένα κομμάτι τη φορά."
        ],
        "metrics": [
          { "label": "Followers", "value": "300" },
          { "label": "Στόχος", "value": "< 5 s" }
        ],
        "flows": [ "post" ]
      },
      {
        "title": "Οι φωτογραφίες πάνε σε object storage",
        "text": [
          "Η εικόνα των 3 MB δεν ανήκει στη βάση. Πάει σε <b>object storage</b> όπως το S3, σερβίρεται μέσω CDN· η γραμμή του post κρατά μόνο το URL της.",
          "Η βάση μένει μικρή και γρήγορη, και η εικόνα φορτώνει από server κοντά σε κάθε αναγνώστη."
        ],
        "subs": { "post": "λεζάντα + URL φωτογρ." },
        "metrics": [ { "label": "Γραμμή post", "value": "≈ 1 KB" } ],
        "flows": [ "3 MB" ]
      },
      {
        "title": "Απάντα στη Σάρα τώρα, fan-out μετά",
        "text": [
          "Αν ενημερώνεις 300 feeds πριν απαντήσεις, η Σάρα θα περίμενε. Αντί γι' αυτό το post service βάζει ένα event «νέο post» σε ένα <b>queue</b> και επιστρέφει αμέσως.",
          "Η Σάρα βλέπει «Δημοσιεύτηκε» σε 80 ms· το αργό κομμάτι γίνεται στο παρασκήνιο."
        ],
        "takeaway": "Κάνε το ελάχιστο στο request· βάλε τα υπόλοιπα σε queue.",
        "metrics": [ { "label": "Η Σάρα περιμένει", "value": "80 ms" } ],
        "flows": [ "post 9001", "Δημοσιεύτηκε" ]
      },
      {
        "title": "Οι workers βρίσκουν τους followers",
        "text": [
          "Οι <b>fan-out workers</b> τραβούν events από το queue. Για το post 9001 φορτώνουν τη λίστα followers της Σάρας από το social graph: 300 user ids.",
          "Πρόσθεσε workers όταν μεγαλώνει το queue· κάθε event είναι ανεξάρτητο."
        ],
        "subs": { "work": "300 ids followers" },
        "flows": [ "post 9001" ]
      },
      {
        "title": "Push σε κάθε feed",
        "text": [
          "Οι workers βάζουν το post id 9001 στην αρχή της λίστας κάθε follower στο <b>feed cache</b>, μία λίστα Redis ανά χρήστη με όριο τα 800 νεότερα ids.",
          "Τριακόσια μικρά writes θέλουν συνολικά περίπου 2 δευτερόλεπτα."
        ],
        "subs": { "cache": "Λέων: [9001, 8996, …]" },
        "metrics": [
          { "label": "Writes", "value": "300" },
          { "label": "Σε όλα τα feeds", "value": "≈ 2 s" }
        ],
        "flows": [ "9001" ]
      },
      {
        "title": "Ο Λέων ανοίγει την εφαρμογή: read και ranking",
        "text": [
          "Το <b>feed service</b> διαβάζει τη λίστα ids του Λέοντα, φορτώνει αυτά τα posts και τα URLs των φωτογραφιών, και μετά τα κατατάσσει: πρόσφατα, κοντινοί φίλοι, πιθανό ενδιαφέρον.",
          "Η φωτογραφία της Σάρας πέφτει κοντά στην κορυφή του feed του Λέοντα."
        ],
        "subs": { "leo": "βλέπει τη φωτογρ." },
        "metrics": [ { "label": "Φόρτωση feed", "value": "≈ 60 ms" } ],
        "flows": [ "GET /feed", "50 ids", "κατάταξη" ]
      },
      {
        "title": "Όλο το design",
        "text": [
          "Διαδρομή write: post service, object storage, queue, fan-out workers, feed cache. Διαδρομή read: feed cache, feed service, ranking.",
          "Κάθε διαδρομή κλιμακώνεται μόνη της, και οι celebrities περνούν σε merge-at-read όπως στο μάθημα για το fan-out."
        ],
        "takeaway": "Χώρισε το feed σε διαδρομή write και διαδρομή read· ένα queue τις ενώνει.",
        "flows": [ "event", "event", "id", "ids", "feed" ]
      }
    ],
    "quiz": [
      {
        "q": "Οι fan-out workers μένουν 10 λεπτά πίσω σε ένα μεγάλο γεγονός. Τι κάνεις πρώτα;",
        "options": [
          "Βάζεις το post service να ενημερώνει μόνο του τα feeds",
          "Προσθέτεις κι άλλους fan-out workers που διαβάζουν το queue",
          "Πετάς το feed cache και ρωτάς τη βάση στο read",
          "Σταματάς τους χρήστες από το να ανεβάζουν φωτογραφίες"
        ],
        "why": "Το queue απορροφά τις εκρήξεις και τα events είναι ανεξάρτητα, οπότε περισσότεροι consumers το αδειάζουν πιο γρήγορα χωρίς να αγγίξεις τη διαδρομή του post."
      },
      {
        "q": "Γιατί η γραμμή του post κρατά ένα URL φωτογραφίας αντί για την εικόνα;",
        "options": [
          "Οι βάσεις δεν αποθηκεύουν binary δεδομένα",
          "Τα μεγάλα blobs φουσκώνουν τη βάση· το object storage με CDN τα σερβίρει φθηνότερα και πιο κοντά",
          "Τα URLs είναι κρυπτογραφημένα",
          "Οι εικόνες θα χαλούσαν το ranking"
        ],
        "why": "Κράτα τη βάση μικρή και hot. Τα πολλά bytes ανήκουν σε object storage, σε cache στο edge από ένα CDN."
      }
    ]
  },
  "design-typeahead": {
    "title": "Σχεδίασε typeahead",
    "summary": "Η πληκτρολόγηση «sys» πρέπει να επιστρέφει 5 προτάσεις σε κάτω από 50 ms: ένα trie με έτοιμες λίστες top-5, ένα cache, και ωριαίο rebuild από τα query logs.",
    "nodes": {
      "user": { "label": "Πεδίο αναζήτησης", "sub": "γράφτηκε «sys»" },
      "api": { "label": "Suggest service", "sub": "≈ 100k req/s" },
      "c1": { "label": "s" },
      "c2": { "label": "sy" },
      "c3": { "label": "sys" },
      "cache": { "label": "Cache", "sub": "hot prefixes" },
      "logs": { "label": "Query logs", "sub": "κάθε αναζήτηση" },
      "build": { "label": "Trie builder", "sub": "batch, κάθε ώρα" }
    },
    "edges": {
      "u-a": "πλήκτρο",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get «sys»",
      "a-l": "αναζητήθηκε",
      "l-b": "μετρήσεις",
      "b-t": "νέο trie"
    },
    "groups": { "trie": "trie στη μνήμη" },
    "steps": [
      {
        "title": "Πέντε προτάσεις ανά πλήκτρο",
        "text": [
          "Κάθε πλήκτρο στέλνει το τρέχον prefix. Η πληκτρολόγηση «sys» πρέπει να δείχνει 5 προτάσεις σε κάτω από 50 ms, αλλιώς μοιάζει να κολλάει.",
          "Στην αιχμή αυτό είναι περίπου <b>100k requests το δευτερόλεπτο</b>, σχεδόν όλα reads. Τα writes (νέα δημοφιλή queries) μπορούν να καθυστερούν μία ώρα."
        ],
        "metrics": [
          { "label": "Περιθώριο", "value": "< 50 ms" },
          { "label": "Αιχμή", "value": "100k req/s" }
        ],
        "flows": [ "s", "sy", "sys" ]
      },
      {
        "title": "Ένα trie: ένα node ανά prefix",
        "text": [
          "Ένα <b>trie</b> αποθηκεύει strings ανά χαρακτήρα: από τη ρίζα ακολουθείς «s», μετά «y», μετά «s». Κάθε node αντιστοιχεί σε ένα prefix.",
          "Για τρεις χαρακτήρες κάνεις τρία βήματα, όσα εκατομμύρια queries κι αν είναι αποθηκευμένα."
        ],
        "flows": [ "s", "y", "s" ]
      },
      {
        "title": "Αποθήκευσε την απάντηση στο node",
        "text": [
          "Το ψάξιμο σε όλο το υποδέντρο κάτω από το «sys» θα ήταν αργό. Αντί γι' αυτό κάθε node κρατά τις <b>top 5</b> πιο δημοφιλείς συμπληρώσεις, υπολογισμένες από πριν.",
          "Η απάντηση είναι τώρα: περπάτα ως το node, επέστρεψε τη λίστα του."
        ],
        "takeaway": "Υπολόγισε την απάντηση από πριν· μην ψάχνεις τη στιγμή του request.",
        "metrics": [ { "label": "Αναζήτηση", "value": "≈ 1 ms" } ],
        "flows": [ "top 5" ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Βάλε σε cache τα hot prefixes",
        "text": [
          "Σύντομα prefixes όπως «s» ή «sys» τα γράφουν εκατομμύρια άνθρωποι. Ένα <b>cache</b> μπροστά τα απαντά χωρίς να αγγίξει το trie, και οι browsers μπορούν να κρατούν ένα αποτέλεσμα για μία ώρα.",
          "Το ίδιο το trie είναι αντιγραμμένο σε πολλούς servers."
        ],
        "metrics": [
          { "label": "Cache hits", "value": "85%" },
          { "label": "p99", "value": "20 ms" }
        ],
        "flows": [ "sys" ]
      },
      {
        "title": "Κατάγραψε τι ψάχνουν οι άνθρωποι",
        "text": [
          "Κάθε ολοκληρωμένη αναζήτηση προστίθεται στα <b>query logs</b>. Η δημοτικότητα βγαίνει από αυτές τις μετρήσεις, όχι από τα πλήκτρα.",
          "Το logging είναι fire-and-forget, ώστε να μην καθυστερεί ποτέ την απάντηση."
        ],
        "subs": { "logs": "2B αναζητήσεις / μέρα" },
        "flows": [ "system design" ]
      },
      {
        "title": "Rebuild σε batches, ατομική αλλαγή",
        "text": [
          "Κάθε ώρα ένα <b>batch job</b> συγκεντρώνει τα logs, ξαναχτίζει το trie με φρέσκες λίστες top-5, και οι servers αλλάζουν στο νέο αντίγραφο με ένα βήμα.",
          "Αν ενημέρωνες μετρήσεις live σε κάθε αναζήτηση, μια δομή μόνο για reads θα γινόταν hotspot για writes."
        ],
        "metrics": [ { "label": "Φρεσκάδα", "value": "≤ 1 h" } ],
        "flows": [ "μετρήσεις", "trie v2" ]
      },
      {
        "title": "Όλο το design",
        "text": [
          "Διαδρομή read: cache, μετά ένα trie στη μνήμη με nodes που κρατούν έτοιμες λίστες top-5. Διαδρομή write: logs, ωριαία συγκέντρωση, rebuild και αλλαγή.",
          "Τα γρήγορα reads αγοράζονται με λίγο stale προτάσεις, καλό trade εδώ."
        ],
        "takeaway": "Typeahead = έτοιμες απαντήσεις, από τη μνήμη, ανανεωμένες σε batches.",
        "flows": [ "sys", "hit", "top 5" ]
      }
    ],
    "quiz": [
      {
        "q": "Ένας όρος από έκτακτη είδηση γίνεται trending. Με ωριαία rebuilds, πότε εμφανίζεται στις προτάσεις;",
        "options": [
          "Στο επόμενο πλήκτρο",
          "Μετά το επόμενο rebuild, έως μία ώρα αργότερα",
          "Ποτέ, τα tries δεν αλλάζουν",
          "Μόνο αφού καθαριστεί το cache με το χέρι"
        ],
        "why": "Οι ενημερώσεις σε batches θυσιάζουν τη φρεσκάδα για γρήγορα, απλά reads. Οι ομάδες που θέλουν λεπτά προσθέτουν ένα μικρό real-time layer για τους trending όρους."
      },
      {
        "q": "Γιατί αποθηκεύεις τις top 5 συμπληρώσεις σε κάθε node του trie;",
        "options": [
          "Για να γλιτώσεις μνήμη",
          "Ώστε ένα request να μη χρειάζεται ποτέ να σαρώσει το υποδέντρο κάτω από το prefix",
          "Γιατί τα tries χωρούν μόνο 5 παιδιά",
          "Για να γίνονται πιο γρήγορα τα rebuilds"
        ],
        "why": "Η σάρωση όλων των συμπληρώσεων ενός σύντομου prefix μπορεί να αγγίξει εκατομμύρια nodes. Μια έτοιμη λίστα κάνει κάθε request ένα σύντομο περπάτημα και ένα read."
      }
    ]
  }
});
