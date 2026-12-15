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
      flows: [{ edge: 'a-c', label: 'p:42?' }, { edge: 'c-a', label: 'miss', tone: 'warn', delay: 0.8 }],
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

window.LESSONS.push({
  id: 'cache-invalidation',
  step: 1,
  title: 'Stale data and TTLs',
  summary: 'A shop cuts a price from $20 to $15, but the cached copy keeps showing $20 until a TTL expires or the app deletes it on write.',
  nodes: [
    { id: 'admin', label: 'Shop admin', sub: 'edits prices', kind: 'user', icon: 'edit', x: 110, y: 110, w: 160 },
    { id: 'shop', label: 'Shopper', sub: 'views product 42', kind: 'user', icon: 'cart', x: 110, y: 430, w: 160 },
    { id: 'app', label: 'App server', sub: 'cache-aside', kind: 'service', icon: 'server', x: 410, y: 270, w: 160 },
    { id: 'cache', label: 'Cache', sub: 'p:42 = $20 · TTL 60 s', kind: 'data', tag: 'redis', icon: 'zap', x: 790, y: 100, w: 230 },
    { id: 'db', label: 'Database', sub: 'p:42 = $20', kind: 'data', icon: 'database', x: 780, y: 440, w: 200 },
  ],
  edges: [
    { id: 'ad-a', from: 'admin', to: 'app', label: 'new price', appear: 1 },
    { id: 's-a', from: 'shop', to: 'app', label: 'GET', bend: 30 },
    { id: 'a-s', from: 'app', to: 'shop', label: 'price', bend: 30 },
    { id: 'a-c', from: 'app', to: 'cache', label: 'get p:42', bend: -55 },
    { id: 'c-a', from: 'cache', to: 'app', label: 'hit', bend: -55 },
    { id: 'a-d', from: 'app', to: 'db', label: 'UPDATE', bend: 55, appear: 1 },
    { id: 'd-a', from: 'db', to: 'app', label: 'row', bend: 55, appear: 3 },
  ],
  steps: [
    {
      title: 'A cached price with a 60-second TTL',
      text: [
        'Product 42 costs $20, and the cache holds a copy. Each cached key has a <b>TTL</b> (time to live): after 60 seconds the cache drops it on its own.',
        'Shoppers get the price from memory in 1 ms.',
      ],
      focus: ['shop', 'app', 'cache', 's-a', 'a-c', 'c-a', 'a-s'],
      flows: [
        { edge: 's-a', label: 'GET' },
        { edge: 'a-c', label: 'p:42?', delay: 0.6 },
        { edge: 'c-a', label: '$20', tone: 'good', delay: 1.2 },
        { edge: 'a-s', label: '$20', tone: 'good', delay: 1.8 },
      ],
      metrics: [{ label: 'Price', value: '$20', tone: 'info' }, { label: 'TTL', value: '60 s', tone: 'info' }],
    },
    {
      title: 'The admin cuts the price to $15',
      text: [
        'A sale starts. The admin sets the price to $15, and the app writes it to the database, the <b>source of truth</b>.',
        'Nobody told the cache. It still holds $20 for up to 60 more seconds.',
      ],
      focus: ['admin', 'app', 'db', 'cache', 'ad-a', 'a-d'],
      flows: [{ edge: 'ad-a', label: '$15' }, { edge: 'a-d', label: 'UPDATE $15', tone: 'good', delay: 0.8 }],
      subs: { db: 'p:42 = $15' },
      states: { db: 'good', cache: 'warn' },
      metrics: [{ label: 'Database', value: '$15', tone: 'good' }, { label: 'Cache', value: '$20', tone: 'warn' }],
    },
    {
      title: 'Shoppers still see $20',
      text: [
        'The next shopper hits the cache and gets $20. The copy has outlived the change: it is <b>stale</b>.',
        'Customers see one price on the page and another at checkout. Support tickets follow.',
      ],
      focus: ['shop', 'app', 'cache', 's-a', 'a-c', 'c-a', 'a-s'],
      flows: [
        { edge: 's-a', label: 'GET' },
        { edge: 'a-c', label: 'p:42?', delay: 0.6 },
        { edge: 'c-a', label: '$20', tone: 'bad', delay: 1.2 },
        { edge: 'a-s', label: '$20', tone: 'bad', delay: 1.8 },
      ],
      states: { cache: 'bad', shop: 'bad' },
      callout: { node: 'shop', text: 'Page: $20. Checkout: $15?', below: true },
      metrics: [{ label: 'Stale for', value: 'up to 60 s', tone: 'bad' }],
    },
    {
      title: 'Fix 1: the TTL runs out',
      text: [
        'After 60 seconds the key <b>expires</b>. The next read misses, the app loads $15 from the database and fills the cache again.',
        'A shorter TTL means less staleness but more misses. The TTL is how stale you are willing to be.',
      ],
      focus: ['app', 'cache', 'db', 'a-c', 'c-a', 'a-d', 'd-a'],
      flows: [
        { edge: 'c-a', label: 'miss', tone: 'warn' },
        { edge: 'a-d', label: 'read', delay: 0.7 },
        { edge: 'd-a', label: '$15', tone: 'good', delay: 1.3 },
        { edge: 'a-c', label: 'set $15', tone: 'good', delay: 2 },
      ],
      labels: { 'c-a': 'miss', 'a-d': 'SELECT', 'a-c': 'set p:42' },
      subs: { cache: 'p:42 = $15 · TTL 60 s' },
      states: { cache: 'good' },
      metrics: [{ label: 'Worst case', value: '60 s stale', tone: 'warn' }],
      takeaway: 'A TTL caps how long a stale copy can live.',
    },
    {
      title: 'Fix 2: delete the key on every write',
      text: [
        'Better: when the app writes a new price, it also deletes the cached key. This is <b>invalidation</b> on write.',
        'Next time the price changes, to $12, the old copy disappears in the same request.',
      ],
      focus: ['admin', 'app', 'db', 'cache', 'ad-a', 'a-d', 'a-c'],
      flows: [
        { edge: 'ad-a', label: '$12' },
        { edge: 'a-d', label: 'UPDATE $12', tone: 'good', delay: 0.7 },
        { edge: 'a-c', label: 'DEL p:42', tone: 'warn', delay: 1.4 },
      ],
      labels: { 'a-d': 'UPDATE', 'a-c': 'DEL p:42' },
      subs: { db: 'p:42 = $12', cache: 'p:42 deleted' },
      states: { db: 'good' },
      metrics: [{ label: 'Database', value: '$12', tone: 'good' }, { label: 'Cache', value: 'empty', tone: 'info' }],
    },
    {
      title: 'The next read gets the new price',
      text: [
        'The next shopper misses, the app reads $12 and fills the cache. Staleness drops from up to 60 s to almost <b>zero</b>.',
        'Keep the TTL too, as a safety net in case a delete ever fails.',
      ],
      focus: ['shop', 'app', 'cache', 'db', 's-a', 'a-d', 'd-a', 'a-c', 'a-s'],
      flows: [
        { edge: 's-a', label: 'GET' },
        { edge: 'a-d', label: 'read', delay: 0.6 },
        { edge: 'd-a', label: '$12', tone: 'good', delay: 1.2 },
        { edge: 'a-c', label: 'set $12', tone: 'good', delay: 1.8 },
        { edge: 'a-s', label: '$12', tone: 'good', delay: 2.2 },
      ],
      labels: { 'a-d': 'SELECT', 'a-c': 'set p:42' },
      subs: { cache: 'p:42 = $12 · TTL 60 s' },
      states: { cache: 'good', db: 'good', shop: 'good' },
      metrics: [{ label: 'Stale for', value: '≈ 0 s', tone: 'good' }],
      takeaway: 'Delete on write for freshness; keep a TTL as the backstop.',
    },
  ],
  quiz: [
    {
      q: 'Your cache uses only a 10-minute TTL. A user changes their display name. What is the worst case?',
      options: [
        'The old name shows for up to 10 minutes',
        'The new name is lost',
        'The cache crashes',
        'The database keeps the old name',
      ],
      answer: 0,
      why: 'The database has the new name right away; a cached copy can keep showing the old one until its TTL expires.',
    },
    {
      q: 'Why keep a TTL even when you delete keys on every write?',
      options: [
        'It makes cache hits faster',
        'It removes the need for a database',
        'If a delete ever fails, the stale copy still expires',
      ],
      answer: 2,
      why: 'Deletes can be lost (a crash, a network error). A TTL guarantees that any stale copy dies eventually.',
    },
  ],
  readMore: [
    { title: 'Caching', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/patterns/caching.md' },
  ],
});

window.LESSONS.push({
  id: 'cdn-edge',
  step: 1,
  title: 'CDN: serve from the edge',
  summary: 'A shopper in Lima loads photos from a server in Virginia; a CDN edge in Lima keeps a copy, so only the first request makes the long trip.',
  groups: [
    { id: 'lima', label: 'Lima, Peru', x: 20, y: 250, w: 500, h: 270 },
    { id: 'va', label: 'Virginia, USA', x: 560, y: 30, w: 380, h: 200 },
  ],
  nodes: [
    { id: 'user', label: 'Shopper', sub: 'phone in Lima', kind: 'user', icon: 'mobile', x: 115, y: 330, w: 160 },
    { id: 'more', label: 'More shoppers', sub: 'same city', kind: 'user', icon: 'users', x: 115, y: 455, w: 160, appear: 4 },
    { id: 'edge', label: 'CDN edge', sub: 'empty cache', kind: 'infra', tag: 'edge server', icon: 'globe', x: 420, y: 395, w: 170, appear: 1 },
    { id: 'origin', label: 'Origin', sub: 'photo.jpg', kind: 'service', icon: 'server', x: 750, y: 130, w: 170 },
  ],
  edges: [
    { id: 'u-o', from: 'user', to: 'origin', label: '6,000 km', hide: 1 },
    { id: 'u-e', from: 'user', to: 'edge', label: 'GET', appear: 1 },
    { id: 'e-o', from: 'edge', to: 'origin', label: 'first time only', appear: 2 },
    { id: 'm-e', from: 'more', to: 'edge', label: 'GET', appear: 4 },
  ],
  steps: [
    {
      title: 'Every photo crosses a continent',
      text: [
        'An online store runs its servers in Virginia. That server is the <b>origin</b>: it holds the real copy of every product photo.',
        'A shopper in Lima loads a page with 30 photos. Each request travels about 6,000 km and back.',
      ],
      focus: ['user', 'origin', 'u-o'],
      flows: [{ edge: 'u-o', label: 'GET' }, { edge: 'u-o', label: 'photo', reverse: true, tone: 'warn', delay: 1.2 }],
      metrics: [{ label: 'Round trip', value: '180 ms', tone: 'bad' }, { label: 'Photos / page', value: '30', tone: 'info' }],
    },
    {
      title: 'Put a server near the user',
      text: [
        'A CDN (content delivery network) runs servers in hundreds of cities. The one closest to the shopper is the <b>edge server</b>.',
        'The shopper\'s requests now go to Lima, a few kilometers away, instead of Virginia.',
      ],
      focus: ['user', 'edge', 'u-e', 'lima'],
      flows: [{ edge: 'u-e', label: 'GET' }],
      metrics: [{ label: 'Distance', value: '~10 km', tone: 'good' }],
    },
    {
      title: 'The first request goes to the origin',
      text: [
        'The edge has never seen <code>photo.jpg</code>, so it fetches it from Virginia, keeps a copy, and passes it on. This is a <b>pull</b> CDN: it fills itself on demand.',
        'This first shopper still waits the long trip.',
      ],
      focus: ['user', 'edge', 'origin', 'u-e', 'e-o'],
      flows: [
        { edge: 'u-e', label: 'GET' },
        { edge: 'e-o', label: 'miss', tone: 'warn', delay: 0.7 },
        { edge: 'e-o', label: 'photo', reverse: true, delay: 1.7 },
        { edge: 'u-e', label: 'photo', reverse: true, tone: 'good', delay: 2.6 },
      ],
      subs: { edge: 'photo.jpg cached' },
      metrics: [{ label: 'First request', value: '~195 ms', tone: 'warn' }],
    },
    {
      title: 'Every later request stays local',
      text: [
        'The next time, the edge already has the photo and answers right away: an <b>edge hit</b>.',
        '15 ms instead of 180 ms. For a page with 30 photos, that is the difference between instant and sluggish.',
      ],
      focus: ['user', 'edge', 'u-e'],
      flows: [{ edge: 'u-e', label: 'GET' }, { edge: 'u-e', label: 'photo', reverse: true, tone: 'good', delay: 0.8 }],
      states: { edge: 'good' },
      metrics: [{ label: 'Edge hit', value: '15 ms', tone: 'good' }, { label: 'Origin', value: '180 ms', tone: 'bad' }],
      takeaway: 'Distance is latency: serve files from the city the user is in.',
    },
    {
      title: 'The origin barely notices',
      text: [
        'Thousands of shoppers in Lima now get the photo from the edge. The origin sent it once.',
        'This <b>offload</b> is the second win: the origin serves each file roughly once per city, not once per visitor.',
      ],
      focus: ['user', 'more', 'edge', 'origin', 'u-e', 'm-e', 'e-o'],
      flows: [
        { edge: 'u-e', label: 'GET', count: 2 },
        { edge: 'm-e', label: 'GET', count: 3, delay: 0.3 },
        { edge: 'u-e', label: 'photo', reverse: true, tone: 'good', delay: 0.9 },
        { edge: 'm-e', label: 'photo', reverse: true, tone: 'good', delay: 1.2 },
      ],
      states: { edge: 'good', origin: 'good' },
      metrics: [{ label: 'Hits at edge', value: '99%', tone: 'good' }, { label: 'Origin load', value: '1 per file', tone: 'good' }],
      takeaway: 'A CDN is a cache for files, placed near users: faster pages and a quieter origin.',
    },
  ],
  quiz: [
    {
      q: 'A video site adds a CDN. Which request is still slow?',
      options: [
        'Every request from far away',
        'The first request for a video at each edge',
        'Requests for popular videos',
        'None: the CDN makes every request fast',
      ],
      answer: 1,
      why: 'A pull CDN fills on demand: the first request for a file at an edge goes to the origin; later ones are served locally.',
    },
    {
      q: 'Which content benefits most from a CDN?',
      options: ['A user\'s private bank balance', 'Product images seen by millions', 'A one-time password'],
      answer: 1,
      why: 'CDNs shine for files that many people request and that rarely change, like images, video and scripts.',
    },
  ],
  readMore: [
    { title: 'CDN', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/patterns/cdn.md' },
    { title: 'Caching', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/patterns/caching.md' },
  ],
});
