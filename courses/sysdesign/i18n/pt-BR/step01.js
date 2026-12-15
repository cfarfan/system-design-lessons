// Português (Brasil): lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cache-aside": {
    "title": "Cache-aside: hit e miss",
    "summary": "Uma loja põe um cache ao lado do banco: o app olha o cache primeiro e o preenche num miss, então a maioria das páginas de produto nunca toca o banco.",
    "nodes": {
      "shop": {
        "label": "Cliente",
        "sub": "abre o produto 42"
      },
      "app": {
        "label": "Servidor de app",
        "sub": "seu código"
      },
      "cache": {
        "label": "Cache",
        "sub": "em memória · vazio",
        "tag": "redis"
      },
      "db": {
        "label": "Banco",
        "sub": "em disco · 40 ms"
      }
    },
    "edges": {
      "s-a": "GET /product/42",
      "a-c": "get p:42",
      "c-a": "miss",
      "a-d": "SELECT",
      "d-a": "linha"
    },
    "steps": [
      {
        "title": "Toda visita bate no banco",
        "text": [
          "Uma loja online mostra páginas de produto. Cada visita roda uma query que leva cerca de 40 ms no banco.",
          "Com 2.000 visitas por segundo, o banco faz todo o trabalho, e os mesmos produtos populares são lidos de novo e de novo. Esses dados repetidos são os <b>dados quentes</b>."
        ],
        "metrics": [
          {
            "label": "Leitura no DB",
            "value": "40 ms"
          },
          {
            "label": "Carga no DB",
            "value": "2.000 / s"
          }
        ],
        "flows": [
          "GET",
          "query",
          "linha"
        ]
      },
      {
        "title": "Pergunte ao cache primeiro",
        "text": [
          "Adicione um cache: um key-value store rápido em memória. No <b>cache-aside</b>, o próprio app olha o cache antes de ir ao banco.",
          "O cache nunca viu o produto 42, então a resposta é um miss."
        ],
        "flows": [
          "p:42?",
          "miss"
        ],
        "callout": "p:42 → (nada)"
      },
      {
        "title": "Num miss: leia o DB e preencha o cache",
        "text": [
          "Depois de um miss, o app lê a linha do banco como antes e escreve uma cópia no cache.",
          "Esse passo de <b>preenchimento</b> é o que deixa a próxima requisição rápida."
        ],
        "subs": {
          "cache": "em memória · p:42 salvo"
        },
        "labels": {
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Esta requisição",
            "value": "~42 ms"
          }
        ],
        "flows": [
          "query",
          "linha",
          "set p:42"
        ]
      },
      {
        "title": "A próxima visita é um hit",
        "text": [
          "Outro cliente abre o produto 42. O cache tem o dado, então o app responde na hora: um <b>cache hit</b>.",
          "A memória responde em cerca de 1 ms. O banco nem é tocado."
        ],
        "labels": {
          "a-c": "get p:42",
          "c-a": "hit"
        },
        "metrics": [
          {
            "label": "Cache hit",
            "value": "1 ms"
          },
          {
            "label": "Leitura no DB",
            "value": "40 ms"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "hit"
        ]
      },
      {
        "title": "90% de hit rate corta a carga 10×",
        "text": [
          "Produtos populares ficam no cache, então 9 de cada 10 visitas são hits. Essa fração é o <b>hit rate</b>.",
          "Só os 10% de misses chegam ao banco: 200 queries por segundo em vez de 2.000."
        ],
        "takeaway": "Olhe o cache, caia para o banco, preencha o cache na volta.",
        "subs": {
          "db": "em disco · 200 / s"
        },
        "metrics": [
          {
            "label": "Hit rate",
            "value": "90%"
          },
          {
            "label": "Carga no DB",
            "value": "200 / s"
          }
        ],
        "flows": [
          "90% hits",
          "10% misses"
        ]
      }
    ],
    "quiz": [
      {
        "q": "No cache-aside, quem escreve um valor no cache depois de um miss?",
        "options": [
          "O banco, automaticamente",
          "O código da aplicação",
          "O navegador do usuário",
          "Ninguém: o cache fica vazio"
        ],
        "why": "No cache-aside o cache é passivo: o app lê o banco num miss e ele mesmo põe o resultado no cache."
      },
      {
        "q": "Um banco recebe 5.000 leituras/s. Você adiciona um cache com 80% de hit rate. Quantas leituras/s ainda chegam ao banco?",
        "options": [
          "4.000",
          "1.000",
          "500"
        ],
        "why": "Só os misses chegam ao banco: 20% de 5.000 = 1.000 leituras por segundo."
      }
    ]
  },
  "cache-invalidation": {
    "title": "Dados velhos e TTLs",
    "summary": "Uma loja baixa um preço de $20 para $15, mas a cópia em cache segue mostrando $20 até um TTL expirar ou o app apagá-la na escrita.",
    "nodes": {
      "admin": {
        "label": "Admin da loja",
        "sub": "edita preços"
      },
      "shop": {
        "label": "Cliente",
        "sub": "vê o produto 42"
      },
      "app": {
        "label": "Servidor de app",
        "sub": "cache-aside"
      },
      "cache": {
        "label": "Cache",
        "sub": "p:42 = $20 · TTL 60 s",
        "tag": "redis"
      },
      "db": {
        "label": "Banco",
        "sub": "p:42 = $20"
      }
    },
    "edges": {
      "ad-a": "preço novo",
      "s-a": "GET",
      "a-s": "preço",
      "a-c": "get p:42",
      "c-a": "hit",
      "a-d": "UPDATE",
      "d-a": "linha"
    },
    "steps": [
      {
        "title": "Um preço em cache com TTL de 60 segundos",
        "text": [
          "O produto 42 custa $20, e o cache guarda uma cópia. Cada chave em cache tem um <b>TTL</b> (time to live): depois de 60 segundos o cache a descarta sozinho.",
          "Os clientes recebem o preço da memória em 1 ms."
        ],
        "metrics": [
          {
            "label": "Preço",
            "value": "$20"
          },
          {
            "label": "TTL",
            "value": "60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ]
      },
      {
        "title": "O admin baixa o preço para $15",
        "text": [
          "Começa uma promoção. O admin define o preço em $15, e o app grava no banco, a <b>fonte da verdade</b>.",
          "Ninguém avisou o cache. Ele ainda guarda $20 por até mais 60 segundos."
        ],
        "subs": {
          "db": "p:42 = $15"
        },
        "metrics": [
          {
            "label": "Banco",
            "value": "$15"
          },
          {
            "label": "Cache",
            "value": "$20"
          }
        ],
        "flows": [
          "$15",
          "UPDATE $15"
        ]
      },
      {
        "title": "Os clientes ainda veem $20",
        "text": [
          "O próximo cliente bate no cache e recebe $20. A cópia sobreviveu à mudança: está <b>stale</b> (velha).",
          "Os clientes veem um preço na página e outro no checkout. Chegam os tickets de suporte."
        ],
        "metrics": [
          {
            "label": "Velho por",
            "value": "até 60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ],
        "callout": "Página: $20. Checkout: $15?"
      },
      {
        "title": "Correção 1: o TTL acaba",
        "text": [
          "Depois de 60 segundos a chave <b>expira</b>. A próxima leitura dá miss, o app carrega $15 do banco e preenche o cache de novo.",
          "Um TTL menor significa menos dado velho, mas mais misses. O TTL é o quanto de atraso você aceita."
        ],
        "takeaway": "Um TTL limita quanto tempo uma cópia velha pode viver.",
        "subs": {
          "cache": "p:42 = $15 · TTL 60 s"
        },
        "labels": {
          "c-a": "miss",
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Pior caso",
            "value": "60 s velho"
          }
        ],
        "flows": [
          "miss",
          "ler",
          "$15",
          "set $15"
        ]
      },
      {
        "title": "Correção 2: apague a chave em toda escrita",
        "text": [
          "Melhor: quando o app grava um preço novo, também apaga a chave do cache. Isso é <b>invalidação</b> na escrita.",
          "Na próxima mudança de preço, para $12, a cópia antiga some na mesma requisição."
        ],
        "subs": {
          "db": "p:42 = $12",
          "cache": "p:42 apagado"
        },
        "labels": {
          "a-d": "UPDATE",
          "a-c": "DEL p:42"
        },
        "metrics": [
          {
            "label": "Banco",
            "value": "$12"
          },
          {
            "label": "Cache",
            "value": "vazio"
          }
        ],
        "flows": [
          "$12",
          "UPDATE $12",
          "DEL p:42"
        ]
      },
      {
        "title": "A próxima leitura pega o preço novo",
        "text": [
          "O próximo cliente dá miss, o app lê $12 e preenche o cache. O atraso cai de até 60 s para quase <b>zero</b>.",
          "Mantenha o TTL também, como rede de segurança caso um delete falhe."
        ],
        "takeaway": "Apague na escrita para ter dados frescos; mantenha um TTL como reserva.",
        "subs": {
          "cache": "p:42 = $12 · TTL 60 s"
        },
        "labels": {
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Velho por",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET",
          "ler",
          "$12",
          "set $12",
          "$12"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Seu cache usa só um TTL de 10 minutos. Um usuário muda o nome de exibição. Qual é o pior caso?",
        "options": [
          "O nome antigo aparece por até 10 minutos",
          "O nome novo se perde",
          "O cache cai",
          "O banco mantém o nome antigo"
        ],
        "why": "O banco tem o nome novo na hora; uma cópia em cache pode seguir mostrando o antigo até o TTL expirar."
      },
      {
        "q": "Por que manter um TTL mesmo apagando chaves em toda escrita?",
        "options": [
          "Deixa os cache hits mais rápidos",
          "Dispensa o banco",
          "Se um delete falhar, a cópia velha ainda expira"
        ],
        "why": "Deletes podem se perder (uma queda, um erro de rede). Um TTL garante que toda cópia velha morre uma hora."
      }
    ]
  },
  "cdn-edge": {
    "title": "CDN: sirva pela borda",
    "summary": "Um cliente em Lima carrega fotos de um servidor na Virgínia; um edge da CDN em Lima guarda uma cópia, então só a primeira requisição faz a viagem longa.",
    "nodes": {
      "user": {
        "label": "Cliente",
        "sub": "celular em Lima"
      },
      "more": {
        "label": "Mais clientes",
        "sub": "mesma cidade"
      },
      "edge": {
        "label": "Edge da CDN",
        "sub": "cache vazio",
        "tag": "edge server"
      },
      "origin": {
        "label": "Origem",
        "sub": "photo.jpg"
      }
    },
    "edges": {
      "u-o": "6.000 km",
      "u-e": "GET",
      "e-o": "só a 1ª vez",
      "m-e": "GET"
    },
    "groups": {
      "lima": "Lima, Peru",
      "va": "Virgínia, EUA"
    },
    "steps": [
      {
        "title": "Cada foto cruza um continente",
        "text": [
          "Uma loja online roda seus servidores na Virgínia. Esse servidor é a <b>origem</b>: guarda a cópia real de cada foto de produto.",
          "Um cliente em Lima carrega uma página com 30 fotos. Cada requisição viaja uns 6.000 km, ida e volta."
        ],
        "metrics": [
          {
            "label": "Ida e volta",
            "value": "180 ms"
          },
          {
            "label": "Fotos / página",
            "value": "30"
          }
        ],
        "flows": [
          "GET",
          "foto"
        ]
      },
      {
        "title": "Ponha um servidor perto do usuário",
        "text": [
          "Uma CDN (content delivery network) roda servidores em centenas de cidades. O mais perto do cliente é o <b>edge server</b>.",
          "As requisições do cliente agora vão para Lima, a poucos quilômetros, em vez da Virgínia."
        ],
        "metrics": [
          {
            "label": "Distância",
            "value": "~10 km"
          }
        ],
        "flows": [
          "GET"
        ]
      },
      {
        "title": "A primeira requisição vai à origem",
        "text": [
          "O edge nunca viu <code>photo.jpg</code>, então busca na Virgínia, guarda uma cópia e repassa. Essa é uma CDN <b>pull</b>: ela se preenche sob demanda.",
          "Esse primeiro cliente ainda espera a viagem longa."
        ],
        "subs": {
          "edge": "photo.jpg em cache"
        },
        "metrics": [
          {
            "label": "1ª requisição",
            "value": "~195 ms"
          }
        ],
        "flows": [
          "GET",
          "miss",
          "foto",
          "foto"
        ]
      },
      {
        "title": "Toda requisição seguinte fica local",
        "text": [
          "Da próxima vez, o edge já tem a foto e responde na hora: um <b>edge hit</b>.",
          "15 ms em vez de 180 ms. Numa página com 30 fotos, é a diferença entre instantâneo e arrastado."
        ],
        "takeaway": "Distância é latência: sirva arquivos da cidade onde o usuário está.",
        "metrics": [
          {
            "label": "Edge hit",
            "value": "15 ms"
          },
          {
            "label": "Origem",
            "value": "180 ms"
          }
        ],
        "flows": [
          "GET",
          "foto"
        ]
      },
      {
        "title": "A origem mal percebe",
        "text": [
          "Milhares de clientes em Lima agora recebem a foto do edge. A origem a enviou uma vez.",
          "Esse <b>offload</b> é o segundo ganho: a origem serve cada arquivo mais ou menos uma vez por cidade, não uma vez por visitante."
        ],
        "takeaway": "Uma CDN é um cache de arquivos perto dos usuários: páginas mais rápidas e uma origem mais tranquila.",
        "metrics": [
          {
            "label": "Hits no edge",
            "value": "99%"
          },
          {
            "label": "Carga na origem",
            "value": "1 por arquivo"
          }
        ],
        "flows": [
          "GET",
          "GET",
          "foto",
          "foto"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um site de vídeo adiciona uma CDN. Qual requisição ainda é lenta?",
        "options": [
          "Toda requisição de longe",
          "A primeira requisição de um vídeo em cada edge",
          "Requisições de vídeos populares",
          "Nenhuma: a CDN deixa tudo rápido"
        ],
        "why": "Uma CDN pull se preenche sob demanda: a primeira requisição de um arquivo num edge vai à origem; as seguintes são servidas localmente."
      },
      {
        "q": "Que conteúdo ganha mais com uma CDN?",
        "options": [
          "O saldo bancário privado de um usuário",
          "Imagens de produto vistas por milhões",
          "Uma senha de uso único"
        ],
        "why": "CDNs brilham com arquivos que muita gente pede e que mudam pouco, como imagens, vídeo e scripts."
      }
    ]
  }
});
