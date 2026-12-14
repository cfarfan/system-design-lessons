// System design steps. Adapted from Grokking System Design (https://github.com/design-gurus/grokking-system-design)
// by DesignGurus.io, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
// Changed: topics regrouped into 13 steps; step titles and intros rewritten; reading lists link to the source pages.
// This is not endorsed by DesignGurus.io. Lessons in lessons/ are original.
window.ROADMAP = {
 "source": "https://github.com/design-gurus/grokking-system-design",
 "steps": [
  {
   "id": "step-0",
   "number": 0,
   "title": "The Interview",
   "phase": "Frame",
   "intro": [
    "A system design interview is 45 minutes to show how you think, not a test of the one right answer. A fixed **framework** keeps you from drowning in details too early.",
    "• Spend the first part agreeing on the problem: requirements, rough numbers, the API and the data.",
    "• Spend most of the time on the design itself, a deep dive, and its bottlenecks.",
    "• Rough math (requests per second, storage per year) decides which building blocks you need."
   ],
   "links": [
    {
     "title": "The interview framework",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/interview-framework.md",
     "video": false
    },
    {
     "title": "System design in one page",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/system-design-in-one-page.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-1",
   "number": 1,
   "title": "Caching & CDN",
   "phase": "Building blocks",
   "intro": [
    "Reading from memory is about a thousand times faster than reading from disk across the network. A **cache** keeps hot data close so the database does less work.",
    "• Cache-aside: check the cache, on a miss read the database and fill the cache.",
    "• Every cached copy can go stale; TTLs and invalidation decide how stale you allow.",
    "• A CDN is a cache for files, placed in cities near your users."
   ],
   "links": [
    {
     "title": "Caching",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/caching.md",
     "video": false
    },
    {
     "title": "CDN",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/cdn.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-2",
   "number": 2,
   "title": "Load Balancing",
   "phase": "Building blocks",
   "intro": [
    "One server eventually runs out of CPU. A **load balancer** spreads requests over many identical servers and stops sending traffic to the ones that are down.",
    "• Algorithms: round-robin, least connections, hashing by user.",
    "• Health checks and heartbeats find dead servers in seconds.",
    "• Gateways and reverse proxies add auth, rate limits and routing in one place."
   ],
   "links": [
    {
     "title": "Load balancing",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/load-balancing.md",
     "video": false
    },
    {
     "title": "Heartbeats",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/heartbeats.md",
     "video": false
    },
    {
     "title": "Proxies",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/proxies.md",
     "video": false
    },
    {
     "title": "API gateway",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/api-gateway.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-3",
   "number": 3,
   "title": "Indexes & Replication",
   "phase": "Data at scale",
   "intro": [
    "Databases get slow in two ways: they read too much, or one machine takes all the load. An **index** fixes the first; **replication** spreads reads and survives a dead machine.",
    "• An index is a sorted copy of one column that points to the rows.",
    "• Followers copy the leader's writes, a little behind: that delay is replication lag.",
    "• Quorums (read R, write W of N copies) trade speed for freshness."
   ],
   "links": [
    {
     "title": "Database indexing",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/database-indexing.md",
     "video": false
    },
    {
     "title": "Replication",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/replication.md",
     "video": false
    },
    {
     "title": "Quorum",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/quorum.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-4",
   "number": 4,
   "title": "Sharding",
   "phase": "Data at scale",
   "intro": [
    "When the data no longer fits on one machine, you split it: each **shard** holds part of the keys. The hard part is choosing how to split.",
    "• Range sharding keeps neighbours together but can create hot spots.",
    "• Hash sharding spreads keys evenly; consistent hashing keeps most keys in place when you add a node.",
    "• One famous key (a celebrity, a flash sale) can still overload one shard."
   ],
   "links": [
    {
     "title": "Sharding and partitioning",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/sharding-partitioning.md",
     "video": false
    },
    {
     "title": "Consistent hashing",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/consistent-hashing.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-5",
   "number": 5,
   "title": "Consistency",
   "phase": "Data at scale",
   "intro": [
    "With copies on many machines, a read can see old data. **Consistency models** say what a reader is allowed to see, and CAP says what you lose when the network splits.",
    "• Strong consistency: every read sees the latest write, at the cost of latency.",
    "• Eventual consistency: copies agree soon, and reads are fast.",
    "• A bloom filter answers \"definitely not here\" with almost no memory."
   ],
   "links": [
    {
     "title": "CAP theorem",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/cap-theorem.md",
     "video": false
    },
    {
     "title": "Consistency models",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/consistency-models.md",
     "video": false
    },
    {
     "title": "Logical clocks",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/logical-clocks.md",
     "video": false
    },
    {
     "title": "Bloom filters",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/bloom-filters.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-6",
   "number": 6,
   "title": "Queues & Streams",
   "phase": "Async",
   "intro": [
    "Not everything must happen while the user waits. A **message queue** lets a fast producer hand work to slower consumers, and absorbs spikes.",
    "• The producer returns right away; workers drain the queue at their own pace.",
    "• Backpressure tells producers to slow down before the queue overflows.",
    "• Batch jobs process yesterday's data; streams process each event as it arrives."
   ],
   "links": [
    {
     "title": "Message queues",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/message-queues.md",
     "video": false
    },
    {
     "title": "Backpressure",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/backpressure.md",
     "video": false
    },
    {
     "title": "Batch vs stream processing",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/batch-vs-stream-processing.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-7",
   "number": 7,
   "title": "Protect the System",
   "phase": "Reliability",
   "intro": [
    "Failures and floods are normal at scale. These patterns keep one bad client or one slow service from taking everything down.",
    "• Rate limiting caps how often a client may call you.",
    "• A circuit breaker stops calling a service that keeps failing.",
    "• Idempotency keys make retries safe, so a payment is never charged twice."
   ],
   "links": [
    {
     "title": "Rate limiting",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/rate-limiting.md",
     "video": false
    },
    {
     "title": "Circuit breaker",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/circuit-breaker.md",
     "video": false
    },
    {
     "title": "Idempotency",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/idempotency.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-8",
   "number": 8,
   "title": "Coordination",
   "phase": "Reliability",
   "intro": [
    "Sometimes exactly one machine must do a job: be the leader, hold the lock, run the cron. **Coordination** is how machines agree on who that is, even when some crash.",
    "• Leader election picks one node and replaces it when its heartbeats stop.",
    "• A distributed lock needs a fencing token, or a paused client can corrupt data.",
    "• Gossip spreads membership news from node to node without a central server."
   ],
   "links": [
    {
     "title": "Leader election",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/leader-election.md",
     "video": false
    },
    {
     "title": "Distributed locking",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/distributed-locking.md",
     "video": false
    },
    {
     "title": "Gossip protocol",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/gossip-protocol.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-9",
   "number": 9,
   "title": "Don't Lose Data",
   "phase": "Reliability",
   "intro": [
    "A crash can hit between any two lines of code. These patterns make sure a write is either fully done or safely undone.",
    "• A write-ahead log records the change before applying it, so recovery can replay it.",
    "• The outbox pattern saves the event in the same transaction as the data.",
    "• A saga splits a big transaction into steps, each with an undo."
   ],
   "links": [
    {
     "title": "Write-ahead log",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/write-ahead-log.md",
     "video": false
    },
    {
     "title": "Outbox pattern",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/outbox-pattern.md",
     "video": false
    },
    {
     "title": "Distributed transactions",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/distributed-transactions.md",
     "video": false
    },
    {
     "title": "Event sourcing and CQRS",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/event-sourcing-cqrs.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-10",
   "number": 10,
   "title": "Push to Clients",
   "phase": "Real time",
   "intro": [
    "Chats, feeds and live scores need the server to tell the client something new happened. How you **push** decides latency and cost.",
    "• Polling asks again and again; long polling waits; WebSockets and SSE keep a connection open.",
    "• A feed can be built when a post is written (fan-out on write) or when it is read (fan-out on read).",
    "• Celebrities with millions of followers usually get the read-time path."
   ],
   "links": [
    {
     "title": "Long polling, WebSockets and SSE",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/patterns/long-polling-websockets-sse.md",
     "video": false
    },
    {
     "title": "Design Twitter",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/questions/design-twitter.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-11",
   "number": 11,
   "title": "Classic Designs",
   "phase": "Put it together",
   "intro": [
    "Now combine the blocks. Each classic question is mostly two or three patterns used well, and the interview is about picking the right ones and saying why.",
    "• TinyURL: ID generation, a key-value store and a cache.",
    "• Chat: WebSockets, a message store and delivery receipts.",
    "• Feed and typeahead: fan-out and precomputed results."
   ],
   "links": [
    {
     "title": "Design TinyURL",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/questions/design-tinyurl.md",
     "video": false
    },
    {
     "title": "Design WhatsApp",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/questions/design-whatsapp.md",
     "video": false
    },
    {
     "title": "Design Twitter",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/questions/design-twitter.md",
     "video": false
    },
    {
     "title": "Design typeahead",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/questions/design-typeahead-autocomplete.md",
     "video": false
    }
   ]
  },
  {
   "id": "step-12",
   "number": 12,
   "title": "Hard Designs",
   "phase": "Put it together",
   "intro": [
    "Expert questions add a twist: moving objects, a flood of buyers, or money that must never be lost. The patterns are the same; the trade-offs get sharper.",
    "• Ride matching: a geo index of drivers, updated every few seconds.",
    "• Flash sales: a queue in front of a strictly limited stock.",
    "• Payments: idempotency, a ledger and reconciliation."
   ],
   "links": [
    {
     "title": "Design Uber",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/questions/design-uber.md",
     "video": false
    },
    {
     "title": "Design a proximity service",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/questions/design-proximity-service.md",
     "video": false
    },
    {
     "title": "Design Ticketmaster",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/questions/design-ticketmaster.md",
     "video": false
    },
    {
     "title": "Design a flash sale",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/questions/design-flash-sale-system.md",
     "video": false
    },
    {
     "title": "Design a payment system",
     "url": "https://github.com/design-gurus/grokking-system-design/blob/main/questions/design-payment-system.md",
     "video": false
    }
   ]
  }
 ]
};
