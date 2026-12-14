// Step 1: Caching & CDN
window.LESSONS.push({
  id: 'cache-aside',
  step: 1,
  title: 'Cache-aside: hit and miss',
  summary: 'A shop puts a cache next to its database: the app checks the cache first and fills it on a miss, so most product pages never touch the database.',
  nodes: [
    { id: 'shop', label: 'Shopper', sub: 'opens product 42', kind: 'user', icon: 'cart', x: 100, y: 270, w: 150 },
    { id: 'app', label: 'App server', sub: 'your code', kind: 'service', icon: 'server', x: 390, y: 270, w: 160 },
    { id: 'cache', label: 'Cache', sub: 'in memory · empty', kind: 'data', tag: 'redis', icon: 'zap', x: 770, y: 100, w: 180, appear: 1 },
    { id: 'db', label: 'Database', sub: 'on disk · 40 ms', kind: 'data', icon: 'database', x: 770, y: 440, w: 180 },
  ],
  edges: [
    { id: 's-a', from: 'shop', to: 'app', label: 'GET /product/42' },
    { id: 'a-c', from: 'app', to: 'cache', label: 'get p:42', bend: -55, appear: 1 },
    { id: 'c-a', from: 'cache', to: 'app', label: 'miss', bend: -55, appear: 1 },
    { id: 'a-d', from: 'app', to: 'db', label: 'SELECT', bend: 55 },
    { id: 'd-a', from: 'db', to: 'app', label: 'row', bend: 55 },
  ],
  steps: [
    {
      title: 'Every page view hits the database',
      text: [
        'An online shop shows product pages. Each view runs a query that takes about 40 ms on the database.',
        'At 2,000 views a second, the database does all the work, and the same popular products are read again and again. That repeated data is <b>hot data</b>.',
      ],
      focus: ['shop', 'app', 'db', 's-a', 'a-d', 'd-a'],
      flows: [{ edge: 's-a', label: 'GET' }, { edge: 'a-d', label: 'query', delay: 0.6 }, { edge: 'd-a', label: 'row', delay: 1.4 }],
      states: { db: 'warn' },
      metrics: [{ label: 'DB read', value: '40 ms', tone: 'warn' }, { label: 'DB load', value: '2,000 / s', tone: 'bad' }],
    },
    {
      title: 'Ask the cache first',
      text: [
        'Add a cache: a fast key-value store in memory. In <b>cache-aside</b>, the app itself checks the cache before going to the database.',
        'The cache has never seen product 42, so the answer is a miss.',
      ],
      focus: ['app', 'cache', 'a-c', 'c-a'],
      flows: [{ edge: 'a-c', label: 'p:42?' }, { edge: 'c-a', label: 'miss', tone: 'bad', delay: 0.8 }],
      callout: { node: 'cache', text: 'p:42 → (nothing)', below: true },
    },
    {
      title: 'On a miss: read the DB, then fill the cache',
      text: [
        'After a miss, the app reads the row from the database as before, then writes a copy into the cache.',
        'This <b>fill</b> step is what makes the next request fast.',
      ],
      focus: ['app', 'db', 'cache', 'a-d', 'd-a', 'a-c'],
      flows: [
        { edge: 'a-d', label: 'query' },
        { edge: 'd-a', label: 'row', delay: 0.7 },
        { edge: 'a-c', label: 'set p:42', tone: 'good', delay: 1.4 },
      ],
      labels: { 'a-c': 'set p:42' },
      subs: { cache: 'in memory · p:42 stored' },
      metrics: [{ label: 'This request', value: '~42 ms', tone: 'warn' }],
    },
    {
      title: 'The next view is a hit',
      text: [
        'Another shopper opens product 42. The cache has it, so the app returns it straight away: a <b>cache hit</b>.',
        'Memory answers in about 1 ms. The database is not touched at all.',
      ],
      focus: ['shop', 'app', 'cache', 's-a', 'a-c', 'c-a'],
      flows: [{ edge: 's-a', label: 'GET' }, { edge: 'a-c', label: 'p:42?', delay: 0.6 }, { edge: 'c-a', label: 'hit', tone: 'good', delay: 1.3 }],
      labels: { 'a-c': 'get p:42', 'c-a': 'hit' },
      states: { cache: 'good' },
      metrics: [{ label: 'Cache hit', value: '1 ms', tone: 'good' }, { label: 'DB read', value: '40 ms', tone: 'warn' }],
    },
    {
      title: 'A 90% hit rate cuts DB load 10×',
      text: [
        'Popular products stay in the cache, so 9 of every 10 views are hits. That share is the <b>hit rate</b>.',
        'Only the 10% of misses reach the database: 200 queries a second instead of 2,000.',
      ],
      focus: ['app', 'cache', 'db', 'c-a', 'a-d'],
      flows: [
        { edge: 'c-a', label: '90% hits', tone: 'good', count: 3 },
        { edge: 'a-d', label: '10% misses', tone: 'warn', delay: 0.6 },
      ],
      states: { cache: 'good', db: 'good' },
      subs: { db: 'on disk · 200 / s' },
      metrics: [{ label: 'Hit rate', value: '90%', tone: 'good' }, { label: 'DB load', value: '200 / s', tone: 'good' }],
      takeaway: 'Check the cache, fall back to the database, fill the cache on the way back.',
    },
  ],
  quiz: [
    {
      q: 'With cache-aside, who writes a value into the cache after a miss?',
      options: ['The database, automatically', 'The application code', 'The user\'s browser', 'Nobody: the cache stays empty'],
      answer: 1,
      why: 'In cache-aside the cache is passive: the app reads the database on a miss and puts the result in the cache itself.',
    },
    {
      q: 'A database gets 5,000 reads/s. You add a cache with an 80% hit rate. How many reads/s still reach the database?',
      options: ['4,000', '1,000', '500'],
      answer: 1,
      why: 'Only misses reach the database: 20% of 5,000 = 1,000 reads per second.',
    },
  ],
  readMore: [
    { title: 'Caching', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/patterns/caching.md' },
  ],
});
