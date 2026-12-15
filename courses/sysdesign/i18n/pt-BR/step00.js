// Português (Brasil): lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "interview-framework": {
    "title": "O plano de 45 minutos",
    "summary": "Um candidato recebe \"projete um app de fotos\" e usa os 45 minutos em sete passos fixos, em vez de desenhar caixas ao acaso.",
    "nodes": {
      "ask": {
        "label": "\"Projete um app de fotos\"",
        "sub": "o enunciado inteiro"
      },
      "req": {
        "label": "Requisitos",
        "sub": "~5 min · features, escala",
        "tag": "passo 1"
      },
      "est": {
        "label": "Estimativa",
        "sub": "~5 min · números brutos",
        "tag": "passo 2"
      },
      "api": {
        "label": "API",
        "sub": "~4 min · as chamadas",
        "tag": "passo 3"
      },
      "data": {
        "label": "Modelo de dados",
        "sub": "~3 min · as tabelas",
        "tag": "passo 4"
      },
      "hld": {
        "label": "Design de alto nível",
        "sub": "~10 min · caixas, setas",
        "tag": "passo 5"
      },
      "deep": {
        "label": "Deep dive",
        "sub": "~13 min · uma parte difícil",
        "tag": "passo 6"
      },
      "bott": {
        "label": "Gargalos",
        "sub": "~5 min · o que quebra",
        "tag": "passo 7"
      }
    },
    "edges": {},
    "groups": {
      "agree": "Parte 1 · Alinhar o problema · ~17 min",
      "design": "Parte 2 · Projetar e defender · ~28 min"
    },
    "steps": [
      {
        "title": "Um enunciado vago, 45 minutos",
        "text": [
          "O entrevistador diz uma frase: \"Projete um app de compartilhar fotos.\" E o relógio começa.",
          "O erro comum é desenhar servidores no primeiro minuto. Um <b>framework</b> fixo de sete passos diz o que fazer a seguir, para você nunca travar nem se perder."
        ],
        "takeaway": "A entrevista testa como você pensa, não uma resposta certa.",
        "metrics": [
          {
            "label": "Relógio",
            "value": "0 / 45 min"
          }
        ]
      },
      {
        "title": "Passo 1: o que exatamente vamos construir?",
        "text": [
          "Pergunte antes de projetar. Quais features importam: upload, feed, seguir? Quantos usuários? Tudo bem se uma foto nova aparecer alguns segundos depois?",
          "Essas respostas são os <b>requisitos</b>: o que o app faz, e quão rápido e confiável ele precisa ser."
        ],
        "metrics": [
          {
            "label": "Relógio",
            "value": "5 / 45 min"
          }
        ],
        "flows": [
          "perguntas"
        ],
        "callout": "Respostas: upload, feed, seguir. 10M usuários/dia."
      },
      {
        "title": "Passo 2: números aproximados",
        "text": [
          "Transforme o número de usuários em requisições por segundo e armazenamento por ano. Essa <b>estimativa</b> leva poucos minutos com números redondos.",
          "Ela diz se um banco basta ou se você precisa de caches e muitos servidores."
        ],
        "subs": {
          "est": "~2.300 leituras/s, 730 TB/ano"
        },
        "metrics": [
          {
            "label": "Relógio",
            "value": "10 / 45 min"
          }
        ],
        "flows": [
          "10M usuários"
        ]
      },
      {
        "title": "Passos 3–4: as chamadas e as tabelas",
        "text": [
          "Escreva as poucas chamadas de <b>API</b> que o app precisa, como <code>uploadPhoto</code> e <code>getFeed</code>, e depois as tabelas por trás delas: usuários, fotos, follows.",
          "Agora você e o entrevistador concordam sobre o problema. Já foram uns 17 minutos, e tudo bem."
        ],
        "takeaway": "A parte 1 termina quando os dois concordam sobre o que será construído.",
        "metrics": [
          {
            "label": "Relógio",
            "value": "17 / 45 min"
          }
        ],
        "flows": [
          "escopo",
          "chamadas"
        ]
      },
      {
        "title": "Passo 5: a visão geral",
        "text": [
          "Desenhe o <b>design de alto nível</b>: clientes, load balancer, servidores de app, banco, armazenamento de fotos, cache. Passe um upload e um pedido de feed por ele.",
          "Mantenha simples. Cada caixa deve responder a um requisito do passo 1."
        ],
        "metrics": [
          {
            "label": "Relógio",
            "value": "27 / 45 min"
          }
        ],
        "flows": [
          "tabelas"
        ]
      },
      {
        "title": "Passo 6: aprofunde uma parte difícil",
        "text": [
          "Escolha a parte mais difícil deste app, muitas vezes a que o entrevistador pergunta. Para fotos, é montar o feed rápido.",
          "Esse <b>deep dive</b> é onde você compara opções e explica o trade-off que escolheu."
        ],
        "metrics": [
          {
            "label": "Relógio",
            "value": "40 / 45 min"
          }
        ],
        "flows": [
          "feed"
        ],
        "callout": "Montar feeds na escrita ou na leitura?"
      },
      {
        "title": "Passo 7: o que quebra primeiro?",
        "text": [
          "Termine nomeando os <b>gargalos</b>: um banco único, uma conta de celebridade quente, uma região lenta. Diga como corrigiria cada um.",
          "Sete passos, 45 minutos, e o entrevistador viu cada decisão que você tomou."
        ],
        "takeaway": "Alinhe o problema (~17 min), depois projete e defenda (~28 min).",
        "metrics": [
          {
            "label": "Relógio",
            "value": "45 / 45 min"
          }
        ],
        "flows": [
          "riscos"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Pedem para você \"projetar um app de chat\". O que você faz nos primeiros cinco minutos?",
        "options": [
          "Desenha os servidores e o banco que usava no último emprego",
          "Pergunta quais features importam e quantos usuários esperar",
          "Explica em detalhe como WebSockets funcionam",
          "Calcula o armazenamento por ano na hora"
        ],
        "why": "Requisitos vêm primeiro: cada número e caixa depois depende do que você constrói e para quantas pessoas."
      },
      {
        "q": "É o minuto 30 e o entrevistador pergunta como funciona a entrega de mensagens offline. Que passo é esse?",
        "options": [
          "Requisitos",
          "Modelo de dados",
          "Deep dive"
        ],
        "why": "O deep dive pega uma parte difícil do design e explora suas opções e trade-offs em detalhe."
      }
    ]
  },
  "back-of-envelope": {
    "title": "Contas de guardanapo",
    "summary": "Transforme \"10 milhões de usuários por dia\" em leituras por segundo e terabytes por ano, e deixe esses dois números escolherem os blocos.",
    "nodes": {
      "users": {
        "label": "Usuários/dia",
        "sub": "10M, 20 views cada"
      },
      "avg": {
        "label": "Leituras médias",
        "sub": "?"
      },
      "peak": {
        "label": "Leituras no pico",
        "sub": "?"
      },
      "cache": {
        "label": "Cache + réplicas",
        "sub": "servem as leituras"
      },
      "ups": {
        "label": "Uploads",
        "sub": "1M fotos por dia"
      },
      "day": {
        "label": "Por dia",
        "sub": "?"
      },
      "year": {
        "label": "Por ano",
        "sub": "?"
      },
      "obj": {
        "label": "Object storage",
        "sub": "guarda as fotos"
      }
    },
    "edges": {
      "u-a": "÷ 86.400 s",
      "a-p": "× 5",
      "u-d": "× 2 MB",
      "d-y": "× 365"
    },
    "steps": [
      {
        "title": "Dois números dos requisitos",
        "text": [
          "O entrevistador diz: 10 milhões de pessoas usam o app por dia, cada uma vê cerca de 20 fotos, e juntas sobem 1 milhão de fotos.",
          "Fazer contas rápidas e arredondadas com isso se chama estimativa de <b>guardanapo</b> (back-of-the-envelope). Você quer a ordem de grandeza certa, não números exatos."
        ],
        "metrics": [
          {
            "label": "Usuários/dia",
            "value": "10M"
          },
          {
            "label": "Uploads / dia",
            "value": "1M"
          }
        ]
      },
      {
        "title": "Por dia → por segundo",
        "text": [
          "10M usuários × 20 views = 200M leituras por dia. Um dia tem 86.400 segundos; arredonde para <b>~100.000</b> para fazer de cabeça.",
          "200M ÷ 86.400 ≈ 2.300 leituras por segundo, em média."
        ],
        "subs": {
          "avg": "≈ 2.300 / s"
        },
        "metrics": [
          {
            "label": "Leituras médias",
            "value": "≈ 2.300 / s"
          }
        ],
        "flows": [
          "200M/dia"
        ]
      },
      {
        "title": "Planeje para a hora de pico",
        "text": [
          "O tráfego não é plano: noites e grandes eventos trazem picos. Um <b>fator de pico</b> de cerca de 5× é um chute seguro quando ninguém te dá um.",
          "Então o sistema precisa aguentar cerca de 12.000 leituras por segundo."
        ],
        "takeaway": "Dimensione para o pico, não para a média.",
        "subs": {
          "peak": "≈ 12.000 / s"
        },
        "metrics": [
          {
            "label": "Média",
            "value": "2.300 / s"
          },
          {
            "label": "Pico",
            "value": "≈ 12.000 / s"
          }
        ],
        "flows": [
          "2.300/s"
        ]
      },
      {
        "title": "Armazenamento por ano",
        "text": [
          "Cada foto tem cerca de 2 MB. 1M fotos × 2 MB = 2 TB de dados novos por dia.",
          "Vezes 365 dias dá cerca de 730 TB por ano. Esse <b>crescimento de armazenamento</b> é muito mais do que um disco de banco aguenta."
        ],
        "subs": {
          "day": "2 TB",
          "year": "≈ 730 TB"
        },
        "metrics": [
          {
            "label": "Dados novos / dia",
            "value": "2 TB"
          },
          {
            "label": "Por ano",
            "value": "≈ 730 TB"
          }
        ],
        "flows": [
          "1M fotos",
          "2 TB"
        ]
      },
      {
        "title": "Os números escolhem as peças",
        "text": [
          "12.000 leituras/s é demais para um banco, então você adiciona um cache e réplicas de leitura. 730 TB de arquivos por ano vão para object storage, não para linhas do banco.",
          "Chegam só 12 uploads por segundo, então o app é <b>read-heavy</b>: cerca de 200 leituras para cada escrita."
        ],
        "takeaway": "Números aproximados transformam um enunciado vago em blocos concretos.",
        "metrics": [
          {
            "label": "Leituras : escritas",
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
        "q": "Um serviço recebe 50M requisições por dia. Quantas por segundo, em média, mais ou menos?",
        "options": [
          "≈ 50 / s",
          "≈ 580 / s",
          "≈ 5.800 / s",
          "≈ 50.000 / s"
        ],
        "why": "Divida pelos ~86.400 segundos de um dia (≈ 100.000 de cabeça): 50M ÷ 86.400 ≈ 580 por segundo."
      },
      {
        "q": "Sua estimativa mostra 300 TB de vídeo novo por ano e 5.000 leituras/s. O que o número de armazenamento te diz primeiro?",
        "options": [
          "Guarde os arquivos em object storage, não no banco",
          "Adicione mais servidores de app",
          "Coloque um cache na frente do banco de dados"
        ],
        "why": "Centenas de terabytes de arquivos grandes vão para object storage barato e escalável; o banco guarda só os metadados."
      }
    ]
  }
});
