// Step 4: Sharding
window.LESSONS.push({
  id: 'range-vs-hash',
  step: 4,
  title: 'Range vs hash sharding',
  summary: 'Splitting users by id range keeps neighbours together but sends every new signup to the last shard; hashing the id spreads them evenly.',
  nodes: [
    { id: 'app', label: 'App', sub: '100M users', kind: 'app', icon: 'users', x: 110, y: 265, w: 160 },
    { id: 'router', label: 'Shard router', sub: 'split by id range', kind: 'service', icon: 'route', x: 400, y: 265, w: 190 },
    { id: 's1', label: 'Shard 1', sub: 'ids 0–25M', kind: 'data', icon: 'database', x: 790, y: 75, w: 230 },
    { id: 's2', label: 'Shard 2', sub: 'ids 25M–50M', kind: 'data', icon: 'database', x: 790, y: 200, w: 230 },
    { id: 's3', label: 'Shard 3', sub: 'ids 50M–75M', kind: 'data', icon: 'database', x: 790, y: 325, w: 230 },
    { id: 's4', label: 'Shard 4', sub: 'ids 75M+ (newest)', kind: 'data', icon: 'database', x: 790, y: 450, w: 230 },
  ],
  edges: [
    { id: 'a-r', from: 'app', to: 'router', label: 'by user id' },
    { id: 'r-1', from: 'router', to: 's1' },
    { id: 'r-2', from: 'router', to: 's2' },
    { id: 'r-3', from: 'router', to: 's3' },
    { id: 'r-4', from: 'router', to: 's4' },
  ],
  steps: [
    {
      title: 'Too big for one machine',
      text: [
        'A social app has 100 million users, more than one database can store and serve. So you split the table into four parts, each on its own machine.',
        'Each part is a <b>shard</b>. A small router decides which shard holds which user.',
      ],
      focus: ['app', 'router', 'a-r', 'r-1', 'r-2', 'r-3', 'r-4'],
      flows: [
        { edge: 'a-r', label: 'user 42', count: 2 },
        { edge: 'r-1', delay: 0.8 },
        { edge: 'r-2', delay: 1 },
        { edge: 'r-3', delay: 1.2 },
        { edge: 'r-4', delay: 1.4 },
      ],
      metrics: [{ label: 'Users', value: '100M', tone: 'info' }, { label: 'Shards', value: '4', tone: 'info' }],
    },
    {
      title: 'Range sharding: neighbours stay together',
      text: [
        'The first idea: give each shard a slice of ids, 0–25M, 25M–50M and so on. That is <b>range sharding</b>.',
        'A query for "users 1,000 to 2,000" touches just one shard, which is great for scans and reports.',
      ],
      focus: ['app', 'router', 's1', 'a-r', 'r-1'],
      flows: [{ edge: 'a-r', label: 'ids 1k–2k' }, { edge: 'r-1', label: 'ids 1k–2k', tone: 'good', delay: 0.8 }],
      states: { s1: 'good' },
      metrics: [{ label: 'Shards asked', value: '1', tone: 'good' }],
    },
    {
      title: 'The trap: every new user lands on the last shard',
      text: [
        'Ids grow with signup time, so every new user gets an id above 75M. All signups, and the busy new accounts behind them, hit shard 4.',
        'One shard is on fire while three sit idle: a <b>hot spot</b>.',
      ],
      focus: ['app', 'router', 's4', 'a-r', 'r-4', 's1', 's2', 's3'],
      flows: [
        { edge: 'a-r', label: 'signups', count: 3 },
        { edge: 'r-4', label: 'new ids', tone: 'bad', count: 3, delay: 0.8 },
      ],
      subs: { s1: 'ids 0–25M · quiet', s2: 'ids 25M–50M · quiet', s3: 'ids 50M–75M · quiet', s4: 'all new signups' },
      states: { s4: 'bad' },
      metrics: [{ label: 'Writes on shard 4', value: '100%', tone: 'bad' }],
    },
    {
      title: 'Hash sharding: scramble, then split',
      text: [
        'Instead, the router runs the id through a hash function and takes the result mod 4. Ids 100M and 100M+1 land on unrelated shards.',
        'This <b>hash sharding</b> spreads new signups evenly, so no shard runs hot.',
      ],
      focus: ['app', 'router', 's1', 's2', 's3', 's4', 'a-r', 'r-1', 'r-2', 'r-3', 'r-4'],
      flows: [
        { edge: 'a-r', label: 'signups', count: 3 },
        { edge: 'r-1', tone: 'good', delay: 0.8 },
        { edge: 'r-3', tone: 'good', delay: 1 },
        { edge: 'r-2', tone: 'good', delay: 1.2 },
        { edge: 'r-4', tone: 'good', delay: 1.4 },
      ],
      subs: { router: 'hash(id) mod 4', s1: '≈ 25% of users', s2: '≈ 25% of users', s3: '≈ 25% of users', s4: '≈ 25% of users' },
      states: { s1: 'good', s2: 'good', s3: 'good', s4: 'good' },
      metrics: [{ label: 'Writes per shard', value: '≈ 25%', tone: 'good' }],
      takeaway: 'Hashing breaks the link between key order and shard, so load spreads evenly.',
    },
    {
      title: 'The price: range queries ask everyone',
      text: [
        'Now "users 1,000 to 2,000" are scattered across all four shards. The router must ask each one and merge the answers: a <b>scatter-gather</b> query.',
        'Pick range when you scan ranges often; pick hash when even load matters most.',
      ],
      focus: ['app', 'router', 's1', 's2', 's3', 's4', 'a-r', 'r-1', 'r-2', 'r-3', 'r-4'],
      flows: [
        { edge: 'a-r', label: 'ids 1k–2k' },
        { edge: 'r-1', tone: 'warn', delay: 0.8 },
        { edge: 'r-2', tone: 'warn', delay: 0.8 },
        { edge: 'r-3', tone: 'warn', delay: 0.8 },
        { edge: 'r-4', tone: 'warn', delay: 0.8 },
      ],
      states: { router: 'warn' },
      metrics: [{ label: 'Shards asked', value: '4', tone: 'warn' }],
      takeaway: 'Range keeps neighbours together; hash keeps load even. You rarely get both.',
    },
  ],
  quiz: [
    {
      q: 'An app shards sensor readings by timestamp range. What will most likely go wrong?',
      options: [
        'Old readings will be lost',
        'All current writes go to the shard holding "now", making it a hot spot',
        'Queries for one day will need every shard',
        'Hashing will be too slow',
      ],
      answer: 1,
      why: 'Time only moves forward, so with range sharding every new reading lands in the newest range on one shard.',
    },
    {
      q: 'You hash-shard orders by order_id. Which query becomes expensive?',
      options: ['Get order #8812', 'All orders with ids between 5,000 and 6,000', 'Insert a new order'],
      answer: 1,
      why: 'Hashing scatters neighbouring ids across shards, so a range query must ask every shard and merge.',
    },
  ],
  readMore: [
    { title: 'Sharding and partitioning', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/patterns/sharding-partitioning.md' },
  ],
});
