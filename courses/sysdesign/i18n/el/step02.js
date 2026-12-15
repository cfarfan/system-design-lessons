// Ελληνικά: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "Μοιράζοντας το φορτίο",
    "summary": "Ένας load balancer μοιράζει requests σε τρεις servers· το round-robin δουλεύει μέχρι ένας server να κολλήσει με αργά reports, και το least connections το διορθώνει.",
    "nodes": {
      "users": { "label": "Χρήστες", "sub": "900 requests/s" },
      "lb": { "label": "Load balancer", "sub": "μία διεύθυνση" },
      "s1": { "label": "Server 1", "sub": "αδρανής" },
      "s2": { "label": "Server 2", "sub": "αδρανής" },
      "s3": { "label": "Server 3", "sub": "αδρανής" }
    },
    "edges": { "u-l": "requests" },
    "steps": [
      {
        "title": "Τρεις servers πίσω από μία διεύθυνση",
        "text": [
          "Ένας server δεν προλαβαίνει πια, οπότε τρέχεις τρία ίδια αντίγραφα. Οι χρήστες καλούν ακόμα μία διεύθυνση: τον <b>load balancer</b>.",
          "Αυτός δέχεται κάθε request και διαλέγει server γι' αυτό."
        ],
        "metrics": [
          { "label": "Κίνηση", "value": "900 / s" },
          { "label": "Servers", "value": "3" }
        ],
        "flows": [ "req", null, null, null ]
      },
      {
        "title": "Round-robin: με τη σειρά",
        "text": [
          "Ο πιο απλός κανόνας είναι το <b>round-robin</b>: request 1 στον server 1, request 2 στον server 2, request 3 στον server 3, και από την αρχή.",
          "Όταν κάθε request κοστίζει περίπου το ίδιο, κάθε server παίρνει ένα δίκαιο τρίτο."
        ],
        "subs": {
          "lb": "round-robin",
          "s1": "300/s · CPU 40%",
          "s2": "300/s · CPU 40%",
          "s3": "300/s · CPU 40%"
        },
        "metrics": [ { "label": "Ανά server", "value": "300 / s" } ],
        "flows": [ "1", "2", "3" ]
      },
      {
        "title": "Δεν κοστίζει κάθε request το ίδιο",
        "text": [
          "Κάποια requests φτιάχνουν ένα report πωλήσεων και θέλουν 5 δευτερόλεπτα· τα περισσότερα θέλουν 20 ms. Μερικά reports στοιβάζονται στον server 2.",
          "Το round-robin μετρά σειρές, όχι <b>δουλειά</b>, οπότε συνεχίζει να δίνει στον server 2 το τρίτο του από τα νέα requests ενώ αυτός πνίγεται."
        ],
        "subs": {
          "s1": "3 ανοιχτά · CPU 35%",
          "s2": "12 ανοιχτά · CPU 98%",
          "s3": "4 ανοιχτά · CPU 40%"
        },
        "metrics": [ { "label": "p99 (Πιο αργό 1%)", "value": "4 s" } ],
        "flows": [ "report", "σειρά του", null, null ]
      },
      {
        "title": "Least connections: διάλεξε τον λιγότερο φορτωμένο",
        "text": [
          "Με <b>least connections</b>, ο load balancer μετρά πόσα requests έχει ακόμα ανοιχτά κάθε server και στέλνει το επόμενο στον μικρότερο αριθμό.",
          "Ο server 2 δεν παίρνει τίποτα νέο μέχρι να προλάβει."
        ],
        "takeaway": "Το round-robin μετρά σειρές· το least connections μετρά τη δουλειά σε εξέλιξη.",
        "subs": { "lb": "least connections" },
        "metrics": [ { "label": "p99 (Πιο αργό 1%)", "value": "400 ms" } ],
        "flows": [ "επόμενο", "επόμενο", null ],
        "callout": "ανοιχτά: s1 3 · s2 12 · s3 4"
      },
      {
        "title": "Ο server 2 προλαβαίνει και επιστρέφει",
        "text": [
          "Τα reports τελειώνουν, ο αριθμός του server 2 πέφτει, και αρχίζει να παίρνει ξανά requests. Ο κανόνας <b>προσαρμόζεται</b> μόνος του.",
          "Χρησιμοποίησε round-robin όταν τα requests κοστίζουν το ίδιο· least connections όταν διαφέρουν πολύ."
        ],
        "takeaway": "Διάλεξε αλγόριθμο ανάλογα με το πόσο διαφέρει το κόστος των requests.",
        "subs": {
          "s1": "4 ανοιχτά · CPU 45%",
          "s2": "3 ανοιχτά · CPU 40%",
          "s3": "4 ανοιχτά · CPU 45%"
        },
        "metrics": [
          { "label": "p99 (Πιο αργό 1%)", "value": "350 ms" },
          { "label": "Φόρτος servers", "value": "ίσος" }
        ],
        "flows": [ "επόμενο", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Ένα service μετατροπής βίντεο παίρνει jobs που διαρκούν από 2 δευτερόλεπτα έως 10 λεπτά. Ποιος κανόνας load balancing ταιριάζει καλύτερα;",
        "options": [ "Round-robin", "Least connections", "Τυχαία", "Πάντα ο πρώτος server" ],
        "why": "Όταν το κόστος των jobs διαφέρει πολύ, αν στέλνεις δουλειά στον server με τα λιγότερα jobs σε εξέλιξη, δεν στοιβάζονται τα μεγάλα jobs σε ένα μηχάνημα."
      },
      {
        "q": "Γιατί το round-robin δουλεύει καλά για ένα απλό read-only API όπου κάθε κλήση θέλει ~10 ms;",
        "options": [
          "Γιατί requests ίδιου κόστους μοιράζονται ομοιόμορφα όταν οι servers απλώς παίρνουν σειρά",
          "Γιατί το round-robin ξέρει τη CPU κάθε server",
          "Γιατί στέλνει κάθε χρήστη στον ίδιο server"
        ],
        "why": "Το round-robin αγνοεί το φορτίο· αυτό είναι εντάξει όταν κάθε request κοστίζει περίπου το ίδιο, αφού ίσες σειρές σημαίνουν ίση δουλειά."
      }
    ]
  },
  "health-checks": {
    "title": "Τα health checks πετούν τους νεκρούς servers",
    "summary": "Ένας load balancer κάνει ping σε κάθε server κάθε 5 δευτερόλεπτα· ένας server που χάνει 3 checks στη σειρά σταματά να παίρνει κίνηση μέχρι να γίνει ξανά υγιής.",
    "nodes": {
      "users": { "label": "Χρήστες", "sub": "σταθερή κίνηση" },
      "lb": { "label": "Load balancer", "sub": "έλεγχος κάθε 5 s" },
      "s1": { "label": "Server 1", "sub": "υγιής" },
      "s2": { "label": "Server 2", "sub": "υγιής" },
      "s3": { "label": "Server 3", "sub": "υγιής" },
      "rule": { "label": "Κανόνας", "sub": "3 αποτυχίες → έξω · 2 επιτυχίες → μέσα" }
    },
    "edges": { "u-l": "requests", "h-2": "/health" },
    "steps": [
      {
        "title": "Κι αν πεθάνει ένας server;",
        "text": [
          "Ένας load balancer μοιράζει requests σε τρεις servers. Αλλά οι servers κρασάρουν, ξεμένουν από μνήμη ή κολλάνε.",
          "Ένας load balancer που δεν ελέγχει ποτέ είναι <b>τυφλός</b>: συνεχίζει να στέλνει το ένα τρίτο των χρηστών σε ένα νεκρό μηχάνημα."
        ],
        "metrics": [ { "label": "Υγιείς", "value": "3 / 3" } ],
        "flows": [ "req", null, null, null ]
      },
      {
        "title": "Ping κάθε 5 δευτερόλεπτα",
        "text": [
          "Κάθε 5 δευτερόλεπτα ο load balancer καλεί το <code>/health</code> σε κάθε server. Ένα γρήγορο «200 OK» σημαίνει ζωντανός και έτοιμος.",
          "Αυτό το τακτικό <b>health check</b> είναι ένα heartbeat: η σιωπή σημαίνει πρόβλημα."
        ],
        "metrics": [ { "label": "Έλεγχος κάθε", "value": "5 s" } ],
        "flows": [ "ping", "200 OK", null, null, null, null ]
      },
      {
        "title": "Ο server 2 σταματά να απαντά",
        "text": [
          "Ο server 2 ξεμένει από μνήμη. Τα checks του κάνουν timeout: μία αποτυχία, δύο, τρεις. Μία αργή απάντηση δεν φτάνει για δράση· τρεις στη σειρά περνούν το <b>threshold</b>.",
          "Στο μεταξύ, το μερίδιό του από τα requests των χρηστών αποτυγχάνει."
        ],
        "subs": { "s2": "καμία απάντηση · 3 αποτυχίες" },
        "metrics": [
          { "label": "Χρόνος εντοπισμού", "value": "15 s" },
          { "label": "Αποτυχημένα", "value": "1 στα 3" }
        ],
        "flows": [ "ping", "req" ],
        "callout": "timeout, timeout, πάλι timeout"
      },
      {
        "title": "Εκτός rotation",
        "text": [
          "Ο load balancer σημαδεύει τον server 2 ως μη υγιή και τον βγάζει <b>εκτός rotation</b>. Όλα τα νέα requests πάνε στους servers 1 και 3.",
          "Συνεχίζει να κάνει ping στον server 2 στο παρασκήνιο, περιμένοντας να επιστρέψει."
        ],
        "takeaway": "Οι χρήστες σταματούν να βλέπουν σφάλματα μόλις ο νεκρός server βγει εκτός rotation.",
        "subs": { "s2": "εκτός rotation" },
        "metrics": [
          { "label": "Υγιείς", "value": "2 / 3" },
          { "label": "Αποτυχημένα", "value": "0" }
        ],
        "flows": [ "req", null, null, "ping" ]
      },
      {
        "title": "Πίσω όταν γίνει υγιής",
        "text": [
          "Ο server 2 κάνει restart και περνά δύο checks στη σειρά. Ο load balancer τον ξαναβάζει και η κίνηση <b>επανέρχεται</b> σε τρεις servers, χωρίς να ξυπνήσει κανείς engineer στις 3 τα ξημερώματα."
        ],
        "takeaway": "Έλεγχε συχνά, δράσε μετά από λίγες αποτυχίες, και άσε τους υγιείς servers να επιστρέφουν μόνοι τους.",
        "subs": { "s2": "ξανά υγιής" },
        "metrics": [ { "label": "Υγιείς", "value": "3 / 3" } ],
        "flows": [ "200 OK", "req", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Τα checks τρέχουν κάθε 10 s και ένας server βγαίνει μετά από 3 αποτυχίες. Περίπου πόσο μπορεί οι χρήστες να χτυπούν έναν νεκρό server;",
        "options": [
          "Περίπου 1 δευτερόλεπτο",
          "Περίπου 30 δευτερόλεπτα",
          "Περίπου 10 λεπτά",
          "Ποτέ: η αφαίρεση είναι άμεση"
        ],
        "why": "Χρόνος εντοπισμού ≈ διάστημα ελέγχου × απαιτούμενες αποτυχίες: 10 s × 3 = 30 s."
      },
      {
        "q": "Γιατί να μη βγάζεις έναν server μετά από ένα μόνο αποτυχημένο check;",
        "options": [
          "Θα κατανάλωνε πολύ bandwidth",
          "Μια αργή απάντηση μπορεί να είναι στιγμιαία· αν βγάζεις με μία αποτυχία, οι servers μπαινοβγαίνουν συνέχεια",
          "Οι load balancers μετράνε μόνο μέχρι το τρία"
        ],
        "why": "Ένα threshold λίγων αποτυχιών φιλτράρει τα σύντομα σκαμπανεβάσματα, ώστε υγιείς servers να μη βγαίνουν έξω για μία αργή απάντηση."
      }
    ]
  },
  "api-gateway": {
    "title": "Μία εξώπορτα: το API gateway",
    "summary": "Μια mobile εφαρμογή καλεί τρία services· ένα API gateway ελέγχει logins, περιορίζει την κατάχρηση και δρομολογεί κάθε κλήση σε ένα σημείο, ώστε τα services να μένουν απλά.",
    "nodes": {
      "app": { "label": "Mobile app", "sub": "ένα από 2M κινητά" },
      "gw": { "label": "API gateway", "sub": "api.shop.com", "tag": "gateway" },
      "users": { "label": "Users service", "sub": "auth · limits · λογική" },
      "orders": { "label": "Orders service", "sub": "auth · limits · λογική" },
      "pay": { "label": "Payments service", "sub": "auth · limits · λογική" }
    },
    "edges": {
      "a-g": "HTTPS",
      "g-u": "/users",
      "g-o": "/orders",
      "g-p": "/payments"
    },
    "steps": [
      {
        "title": "Τρία services, τρεις εξώπορτες",
        "text": [
          "Μια εφαρμογή αγορών μιλά με τρία backend services. Καθένα είναι ανοιχτό στο internet, οπότε καθένα πρέπει να ελέγχει logins, να μπλοκάρει καταχραστές και να καταγράφει κλήσεις.",
          "Είναι ο ίδιος <b>cross-cutting</b> κώδικας γραμμένος τρεις φορές, με τρεις λίγο διαφορετικούς τρόπους."
        ],
        "metrics": [
          { "label": "Αντίγραφα κώδικα auth", "value": "3" },
          { "label": "Δημόσιες διευθ.", "value": "3" }
        ],
        "flows": [ "κλήση", "κλήση", "κλήση" ]
      },
      {
        "title": "Βάλε μία πόρτα μπροστά",
        "text": [
          "Ένα <b>API gateway</b> γίνεται η μόνη δημόσια διεύθυνση. Κάθε κλήση από την εφαρμογή περνά πρώτα από αυτό.",
          "Τα services μπαίνουν από πίσω, στο ιδιωτικό δίκτυο, και κρατούν μόνο τη δική τους business logic."
        ],
        "subs": { "users": "μόνο λογική", "orders": "μόνο λογική", "pay": "μόνο λογική" },
        "metrics": [
          { "label": "Αντίγραφα κώδικα auth", "value": "1" },
          { "label": "Δημόσιες διευθ.", "value": "1" }
        ],
        "flows": [ "GET /orders", "GET /orders" ]
      },
      {
        "title": "Έλεγξε το login μία φορά",
        "text": [
          "Φτάνει μια κλήση με ληγμένο token. Το gateway το ελέγχει και απαντά «401» αμέσως: αυτό είναι <b>authentication</b> στο edge.",
          "Το orders service δεν βλέπει ποτέ την κακή κλήση και δεν χρειάζεται δικό του κώδικα login."
        ],
        "flows": [ "παλιό token", "401" ],
        "callout": "401: έληξε το token"
      },
      {
        "title": "Περιόρισε πόσο γρήγορα καλεί ένας client",
        "text": [
          "Μια έκδοση της εφαρμογής με bug κάνει retries σε loop, 500 κλήσεις το λεπτό. Το gateway επιτρέπει 100 το λεπτό ανά χρήστη και διώχνει τις υπόλοιπες. Αυτό είναι ένα <b>rate limit</b>.",
          "Τα services μένουν ήρεμα ό,τι κι αν κάνει ένας client."
        ],
        "metrics": [
          { "label": "Όριο", "value": "100 / λεπ." },
          { "label": "Μπλοκαρισμένες", "value": "400 / λεπ." }
        ],
        "flows": [ "κλήση #101", "429", "κλήση #7" ],
        "callout": "429: πάνω από 100 κλήσεις/λεπ."
      },
      {
        "title": "Δρομολόγησε κάθε path στο service του",
        "text": [
          "Οι έγκυρες κλήσεις προωθούνται ανά path: <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Αυτός ο πίνακας <b>routing</b> ζει σε ένα σημείο, οπότε μπορείς να χωρίσεις ή να μετακινήσεις ένα service χωρίς να αλλάξεις την εφαρμογή."
        ],
        "takeaway": "Μία εξώπορτα κάνει auth, limits και routing μία φορά· τα services κρατούν μόνο τη λογική τους.",
        "flows": [ "κλήσεις", null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Η ομάδα σου προσθέτει ένα τέταρτο service, «reviews». Με API gateway στη θέση του, τι πρέπει να αλλάξει στη mobile εφαρμογή;",
        "options": [
          "Χρειάζεται τη διεύθυνση του νέου service και δικό του login flow",
          "Τίποτα νέο: καλεί το /reviews στην ίδια διεύθυνση του gateway",
          "Πρέπει να ξαναγραφτεί για να μιλά με τέσσερις servers"
        ],
        "why": "Οι clients ξέρουν μόνο το gateway· ένα νέο route εκεί εκθέτει το νέο service χωρίς νέες διευθύνσεις ή κώδικα auth στην εφαρμογή."
      },
      {
        "q": "Ποια δουλειά ΔΕΝ ανήκει σε ένα API gateway;",
        "options": [
          "Έλεγχος access tokens",
          "Rate limiting ανά χρήστη",
          "Routing του /orders στο orders service",
          "Υπολογισμός του φόρου μιας παραγγελίας"
        ],
        "why": "Τα gateways χειρίζονται cross-cutting θέματα· κανόνες business όπως ο φόρος μένουν στο service που τους κατέχει."
      }
    ]
  }
});
