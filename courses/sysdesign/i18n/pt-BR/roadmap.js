// Português (Brasil): roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "A entrevista",
      "phase": "Enquadrar",
      "intro": [
        "Uma entrevista de system design são 45 minutos para mostrar como você pensa, não uma prova com uma única resposta certa. Um **framework** fixo evita que você se afogue em detalhes cedo demais.",
        "• Use a primeira parte para alinhar o problema: requisitos, números aproximados, a API e os dados.",
        "• Use a maior parte do tempo no design em si, num deep dive e nos gargalos.",
        "• Contas rápidas (requisições por segundo, armazenamento por ano) decidem de quais blocos você precisa."
      ]
    },
    "step-1": {
      "title": "Cache e CDN",
      "phase": "Blocos básicos",
      "intro": [
        "Ler da memória é dezenas de vezes mais rápido que uma consulta ao banco de dados pela rede. Um **cache** mantém os dados quentes por perto para o banco trabalhar menos.",
        "• Cache-aside: olhe o cache; num miss, leia o banco e preencha o cache.",
        "• Toda cópia em cache pode ficar velha; TTLs e invalidação decidem quanto atraso você aceita.",
        "• Uma CDN é um cache de arquivos, colocado em cidades perto dos seus usuários."
      ]
    },
    "step-2": {
      "title": "Load balancing",
      "phase": "Blocos básicos",
      "intro": [
        "Um servidor uma hora fica sem CPU. Um **load balancer** espalha as requisições entre muitos servidores iguais e para de mandar tráfego para os que caíram.",
        "• Algoritmos: round-robin, menos conexões, hash por usuário.",
        "• Health checks e heartbeats acham servidores mortos em segundos.",
        "• Gateways e reverse proxies juntam auth, rate limits e roteamento num só lugar."
      ]
    },
    "step-3": {
      "title": "Índices e replicação",
      "phase": "Dados em escala",
      "intro": [
        "Bancos ficam lentos de dois jeitos: leem demais, ou uma máquina leva toda a carga. Um **índice** resolve o primeiro; a **replicação** espalha as leituras e sobrevive a uma máquina morta.",
        "• Um índice é uma cópia ordenada de uma coluna que aponta para as linhas.",
        "• Os followers copiam as escritas do leader, um pouco atrasados: esse atraso é o replication lag.",
        "• Quóruns (ler R, escrever W de N cópias) trocam velocidade por dados frescos."
      ]
    },
    "step-4": {
      "title": "Sharding",
      "phase": "Dados em escala",
      "intro": [
        "Quando os dados não cabem mais numa máquina, você os divide: cada **shard** guarda parte das chaves. O difícil é escolher como dividir.",
        "• Sharding por faixa mantém vizinhos juntos, mas pode criar hot spots.",
        "• Sharding por hash espalha as chaves por igual; consistent hashing mantém a maioria no lugar quando você adiciona um nó.",
        "• Uma chave famosa (uma celebridade, uma flash sale) ainda pode sobrecarregar um shard."
      ]
    },
    "step-5": {
      "title": "Consistência",
      "phase": "Dados em escala",
      "intro": [
        "Com cópias em muitas máquinas, uma leitura pode ver dados velhos. **Modelos de consistência** dizem o que um leitor pode ver, e o CAP diz o que você perde quando a rede se divide.",
        "• Consistência forte: toda leitura vê a última escrita, ao custo de latência.",
        "• Consistência eventual: as cópias concordam logo, e as leituras são rápidas.",
        "• Um Bloom filter responde \"com certeza não está aqui\" quase sem memória."
      ]
    },
    "step-6": {
      "title": "Filas e streams",
      "phase": "Assíncrono",
      "intro": [
        "Nem tudo precisa acontecer enquanto o usuário espera. Uma **fila de mensagens** deixa um producer rápido passar trabalho para consumers mais lentos e absorve picos.",
        "• O producer responde na hora; os workers esvaziam a fila no próprio ritmo.",
        "• Backpressure pede aos producers que desacelerem antes de a fila transbordar.",
        "• Jobs em batch processam os dados de ontem; streams processam cada evento quando chega."
      ]
    },
    "step-7": {
      "title": "Proteja o sistema",
      "phase": "Confiabilidade",
      "intro": [
        "Falhas e enxurradas são normais em escala. Esses padrões impedem que um cliente ruim ou um serviço lento derrube tudo.",
        "• Rate limiting limita quantas vezes um cliente pode chamar você.",
        "• Um circuit breaker para de chamar um serviço que continua falhando.",
        "• Chaves de idempotência tornam retries seguros, para um pagamento nunca ser cobrado duas vezes."
      ]
    },
    "step-8": {
      "title": "Coordenação",
      "phase": "Confiabilidade",
      "intro": [
        "Às vezes exatamente uma máquina deve fazer um trabalho: ser o leader, segurar o lock, rodar o cron. **Coordenação** é como as máquinas concordam sobre quem é, mesmo quando algumas caem.",
        "• Leader election escolhe um nó e o substitui quando os heartbeats dele param.",
        "• Um lock distribuído precisa de um fencing token, senão um cliente pausado pode corromper dados.",
        "• Gossip espalha notícias de membership de nó em nó, sem servidor central."
      ]
    },
    "step-9": {
      "title": "Não perca dados",
      "phase": "Confiabilidade",
      "intro": [
        "Uma queda pode acontecer entre quaisquer duas linhas de código. Esses padrões garantem que uma escrita fique completa ou seja desfeita com segurança.",
        "• Um write-ahead log registra a mudança antes de aplicá-la, para a recuperação poder repeti-la.",
        "• O padrão outbox salva o evento na mesma transação que os dados.",
        "• Uma saga divide uma transação grande em passos, cada um com um desfazer."
      ]
    },
    "step-10": {
      "title": "Push para clientes",
      "phase": "Tempo real",
      "intro": [
        "Chats, feeds e placares ao vivo precisam que o servidor avise o cliente de algo novo. Como você faz o **push** decide latência e custo.",
        "• Polling pergunta de novo e de novo; long polling espera; WebSockets e SSE mantêm uma conexão aberta.",
        "• Um feed pode ser montado quando o post é escrito (fan-out on write) ou quando é lido (fan-out on read).",
        "• Celebridades com milhões de seguidores costumam ir pelo caminho da leitura."
      ]
    },
    "step-11": {
      "title": "Designs clássicos",
      "phase": "Junte tudo",
      "intro": [
        "Agora combine os blocos. Cada pergunta clássica é basicamente dois ou três padrões bem usados, e a entrevista é sobre escolher os certos e dizer por quê.",
        "• TinyURL: geração de IDs, um key-value store e um cache.",
        "• Chat: WebSockets, um store de mensagens e confirmações de entrega.",
        "• Feed e typeahead: fan-out e resultados pré-calculados."
      ]
    },
    "step-12": {
      "title": "Designs difíceis",
      "phase": "Junte tudo",
      "intro": [
        "Perguntas de nível expert trazem uma pegadinha: objetos em movimento, uma enxurrada de compradores ou dinheiro que nunca pode se perder. Os padrões são os mesmos; os trade-offs ficam mais afiados.",
        "• Matching de corridas: um índice geográfico de motoristas, atualizado a cada poucos segundos.",
        "• Flash sales: uma fila na frente de um estoque estritamente limitado.",
        "• Pagamentos: idempotência, um ledger e reconciliação."
      ]
    }
  }
}
);
