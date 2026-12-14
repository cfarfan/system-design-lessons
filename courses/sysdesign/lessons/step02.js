// Step 2: Load Balancing
window.LESSONS.push({
  id: 'lb-algorithms',
  step: 2,
  title: 'Spreading the load',
  summary: 'A load balancer spreads requests over three servers; round-robin works until one server gets stuck with slow reports, and least-connections fixes it.',
  nodes: [
    { id: 'users', label: 'Users', sub: '900 requests/s', kind: 'user', icon: 'users', x: 110, y: 270, w: 160 },
    { id: 'lb', label: 'Load balancer', sub: 'one address', kind: 'infra', icon: 'split', x: 380, y: 270, w: 180 },
    { id: 's1', label: 'Server 1', sub: 'idle', kind: 'service', icon: 'server', x: 770, y: 90, w: 200 },
    { id: 's2', label: 'Server 2', sub: 'idle', kind: 'service', icon: 'server', x: 770, y: 270, w: 200 },
    { id: 's3', label: 'Server 3', sub: 'idle', kind: 'service', icon: 'server', x: 770, y: 450, w: 200 },
  ],
  edges: [
    { id: 'u-l', from: 'users', to: 'lb', label: 'requests' },
    { id: 'l-1', from: 'lb', to: 's1' },
    { id: 'l-2', from: 'lb', to: 's2' },
    { id: 'l-3', from: 'lb', to: 's3' },
  ],
  steps: [
    {
      title: 'Three servers behind one address',
      text: [
        'One server can no longer keep up, so you run three identical copies. Users still call one address: the <b>load balancer</b>.',
        'It receives every request and picks a server for it.',
      ],
      focus: ['users', 'lb', 'u-l', 'l-1', 'l-2', 'l-3'],
      flows: [
        { edge: 'u-l', label: 'req', count: 3 },
        { edge: 'l-1', delay: 0.8 },
        { edge: 'l-2', delay: 1.1 },
        { edge: 'l-3', delay: 1.4 },
      ],
      metrics: [{ label: 'Traffic', value: '900 / s', tone: 'info' }, { label: 'Servers', value: '3', tone: 'info' }],
    },
    {
      title: 'Round-robin: take turns',
      text: [
        'The simplest rule is <b>round-robin</b>: request 1 to server 1, request 2 to server 2, request 3 to server 3, then start again.',
        'When every request costs about the same, each server gets a fair third.',
      ],
      focus: ['lb', 's1', 's2', 's3', 'l-1', 'l-2', 'l-3'],
      flows: [
        { edge: 'l-1', label: '1', tone: 'good' },
        { edge: 'l-2', label: '2', tone: 'good', delay: 0.5 },
        { edge: 'l-3', label: '3', tone: 'good', delay: 1 },
      ],
      subs: { lb: 'round-robin', s1: '300/s · CPU 40%', s2: '300/s · CPU 40%', s3: '300/s · CPU 40%' },
      states: { s1: 'good', s2: 'good', s3: 'good' },
      metrics: [{ label: 'Per server', value: '300 / s', tone: 'good' }],
    },
    {
      title: 'Not every request costs the same',
      text: [
        'Some requests build a sales report and take 5 seconds; most take 20 ms. A few reports pile up on server 2.',
        'Round-robin counts turns, not <b>work</b>, so it keeps giving server 2 its third of new requests while it is drowning.',
      ],
      focus: ['lb', 's2', 'l-2', 'l-1', 'l-3'],
      flows: [
        { edge: 'l-2', label: 'report', tone: 'bad' },
        { edge: 'l-2', label: 'next turn', tone: 'warn', delay: 0.8 },
        { edge: 'l-1', delay: 0.4 },
        { edge: 'l-3', delay: 1.2 },
      ],
      subs: { s1: '3 open · CPU 35%', s2: '12 open · CPU 98%', s3: '4 open · CPU 40%' },
      states: { s2: 'bad' },
      metrics: [{ label: 'Slowest 1%', value: '4 s', tone: 'bad' }],
    },
    {
      title: 'Least connections: pick the least busy',
      text: [
        'With <b>least connections</b>, the load balancer tracks how many requests each server is still working on and sends the next one to the lowest count.',
        'Server 2 gets nothing new until it catches up.',
      ],
      focus: ['lb', 's1', 's3', 'l-1', 'l-3', 's2'],
      flows: [
        { edge: 'l-1', label: 'next', tone: 'good' },
        { edge: 'l-3', label: 'next', tone: 'good', delay: 0.6 },
        { edge: 'l-1', tone: 'good', delay: 1.2 },
      ],
      subs: { lb: 'least connections' },
      states: { s2: 'warn', s1: 'good', s3: 'good' },
      callout: { node: 'lb', text: 'open now: s1 3 · s2 12 · s3 4', below: true },
      metrics: [{ label: 'Slowest 1%', value: '400 ms', tone: 'good' }],
      takeaway: 'Round-robin counts turns; least connections counts work in progress.',
    },
    {
      title: 'Server 2 catches up and rejoins',
      text: [
        'The reports finish, server 2\'s count drops, and it starts receiving requests again. The rule <b>adapts</b> on its own.',
        'Use round-robin when requests cost the same; use least connections when they vary a lot.',
      ],
      focus: ['lb', 's1', 's2', 's3', 'l-1', 'l-2', 'l-3'],
      flows: [
        { edge: 'l-2', label: 'next', tone: 'good' },
        { edge: 'l-1', tone: 'good', delay: 0.5 },
        { edge: 'l-3', tone: 'good', delay: 1 },
      ],
      subs: { s1: '4 open · CPU 45%', s2: '3 open · CPU 40%', s3: '4 open · CPU 45%' },
      states: { s1: 'good', s2: 'good', s3: 'good' },
      metrics: [{ label: 'Slowest 1%', value: '350 ms', tone: 'good' }, { label: 'Servers busy', value: 'even', tone: 'good' }],
      takeaway: 'Pick the algorithm by how much request costs differ.',
    },
  ],
  quiz: [
    {
      q: 'A video-transcoding service gets jobs that take from 2 seconds to 10 minutes. Which load-balancing rule fits best?',
      options: ['Round-robin', 'Least connections', 'Random', 'Always the first server'],
      answer: 1,
      why: 'When job costs differ widely, sending work to the server with the fewest jobs in progress avoids piling long jobs on one machine.',
    },
    {
      q: 'Why does round-robin work well for a simple read-only API where every call takes ~10 ms?',
      options: [
        'Because equal-cost requests spread evenly when servers simply take turns',
        'Because round-robin knows each server\'s CPU',
        'Because it sends each user to the same server',
      ],
      answer: 0,
      why: 'Round-robin ignores load; that is fine when every request costs about the same, since equal turns mean equal work.',
    },
  ],
  readMore: [
    { title: 'Load balancing', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/patterns/load-balancing.md' },
  ],
});

window.LESSONS.push({
  id: 'health-checks',
  step: 2,
  title: 'Health checks drop dead servers',
  summary: 'A load balancer pings each server every 5 seconds; a server that misses 3 checks in a row stops getting traffic until it is healthy again.',
  nodes: [
    { id: 'users', label: 'Users', sub: 'steady traffic', kind: 'user', icon: 'users', x: 110, y: 270, w: 160 },
    { id: 'lb', label: 'Load balancer', sub: 'checks every 5 s', kind: 'infra', icon: 'split', x: 380, y: 270, w: 180 },
    { id: 's1', label: 'Server 1', sub: 'healthy', kind: 'service', icon: 'server', x: 780, y: 90, w: 190 },
    { id: 's2', label: 'Server 2', sub: 'healthy', kind: 'service', icon: 'server', x: 780, y: 270, w: 190 },
    { id: 's3', label: 'Server 3', sub: 'healthy', kind: 'service', icon: 'server', x: 780, y: 450, w: 190 },
    { id: 'rule', label: 'Rule', sub: '3 misses → out · 2 passes → back in', kind: 'note', x: 380, y: 455, w: 250, appear: 2 },
  ],
  edges: [
    { id: 'u-l', from: 'users', to: 'lb', label: 'requests' },
    { id: 'l-1', from: 'lb', to: 's1' },
    { id: 'l-2', from: 'lb', to: 's2', hide: 3 },
    { id: 'l-2b', from: 'lb', to: 's2', appear: 4 },
    { id: 'l-3', from: 'lb', to: 's3' },
    { id: 'h-1', from: 'lb', to: 's1', dashed: true, bend: -45, appear: 1 },
    { id: 'h-2', from: 'lb', to: 's2', label: '/health', dashed: true, bend: -45, appear: 1 },
    { id: 'h-3', from: 'lb', to: 's3', dashed: true, bend: -45, appear: 1 },
  ],
  steps: [
    {
      title: 'What if a server dies?',
      text: [
        'A load balancer spreads requests over three servers. But servers crash, run out of memory or hang.',
        'A load balancer that never checks is <b>blind</b>: it keeps sending a third of all users to a dead machine.',
      ],
      focus: ['users', 'lb', 'u-l', 'l-1', 'l-2', 'l-3'],
      flows: [
        { edge: 'u-l', label: 'req', count: 3 },
        { edge: 'l-1', delay: 0.8 },
        { edge: 'l-2', delay: 1.1 },
        { edge: 'l-3', delay: 1.4 },
      ],
      metrics: [{ label: 'Healthy', value: '3 / 3', tone: 'good' }],
    },
    {
      title: 'Ping every 5 seconds',
      text: [
        'Every 5 seconds the load balancer calls <code>/health</code> on each server. A quick "200 OK" means alive and ready.',
        'This regular <b>health check</b> is a heartbeat: silence means trouble.',
      ],
      focus: ['lb', 's1', 's2', 's3', 'h-1', 'h-2', 'h-3'],
      flows: [
        { edge: 'h-1', label: 'ping' },
        { edge: 'h-1', label: '200 OK', reverse: true, tone: 'good', delay: 0.9 },
        { edge: 'h-2', delay: 0.3 },
        { edge: 'h-2', reverse: true, tone: 'good', delay: 1.2 },
        { edge: 'h-3', delay: 0.6 },
        { edge: 'h-3', reverse: true, tone: 'good', delay: 1.5 },
      ],
      states: { s1: 'good', s2: 'good', s3: 'good' },
      metrics: [{ label: 'Check every', value: '5 s', tone: 'info' }],
    },
    {
      title: 'Server 2 stops answering',
      text: [
        'Server 2 runs out of memory. Its checks time out: one miss, two, three. One slow answer is not enough to act; three in a row crosses the <b>threshold</b>.',
        'Meanwhile, its share of user requests fails.',
      ],
      focus: ['lb', 's2', 'h-2', 'l-2', 'rule'],
      flows: [
        { edge: 'h-2', label: 'ping', tone: 'warn' },
        { edge: 'l-2', label: 'req', tone: 'bad', delay: 0.8 },
      ],
      subs: { s2: 'no answer · 3 misses' },
      states: { s2: 'bad' },
      callout: { node: 's2', text: 'timeout, timeout, timeout', below: true },
      metrics: [{ label: 'Time to detect', value: '15 s', tone: 'warn' }, { label: 'Failed requests', value: '1 in 3', tone: 'bad' }],
    },
    {
      title: 'Out of rotation',
      text: [
        'The load balancer marks server 2 unhealthy and takes it <b>out of rotation</b>. All new requests go to servers 1 and 3.',
        'It keeps pinging server 2 in the background, waiting for it to come back.',
      ],
      focus: ['users', 'lb', 's1', 's3', 'u-l', 'l-1', 'l-3', 'h-2'],
      flows: [
        { edge: 'u-l', label: 'req', count: 2 },
        { edge: 'l-1', tone: 'good', delay: 0.8 },
        { edge: 'l-3', tone: 'good', delay: 1.1 },
        { edge: 'h-2', label: 'ping', tone: 'warn', delay: 0.4 },
      ],
      subs: { s2: 'out of rotation' },
      states: { s2: 'bad', s1: 'good', s3: 'good' },
      metrics: [{ label: 'Healthy', value: '2 / 3', tone: 'warn' }, { label: 'Failed requests', value: '0', tone: 'good' }],
      takeaway: 'Users stop seeing errors once the dead server is out of rotation.',
    },
    {
      title: 'Back when healthy',
      text: [
        'Server 2 restarts and passes two checks in a row. The load balancer puts it back and traffic <b>recovers</b> to three servers, with nobody paging an engineer at 3 a.m.',
      ],
      focus: ['lb', 's1', 's2', 's3', 'l-1', 'l-2b', 'l-3', 'h-2'],
      flows: [
        { edge: 'h-2', label: '200 OK', reverse: true, tone: 'good' },
        { edge: 'l-2b', label: 'req', tone: 'good', delay: 0.9 },
        { edge: 'l-1', tone: 'good', delay: 1.2 },
        { edge: 'l-3', tone: 'good', delay: 1.5 },
      ],
      subs: { s2: 'healthy again' },
      states: { s1: 'good', s2: 'good', s3: 'good' },
      metrics: [{ label: 'Healthy', value: '3 / 3', tone: 'good' }],
      takeaway: 'Check often, act after a few misses, and let healthy servers rejoin on their own.',
    },
  ],
  quiz: [
    {
      q: 'Checks run every 10 s and a server is removed after 3 misses. Roughly how long can users hit a dead server?',
      options: ['About 1 second', 'About 30 seconds', 'About 10 minutes', 'Never: removal is instant'],
      answer: 1,
      why: 'Detection time ≈ check interval × misses needed: 10 s × 3 = 30 s.',
    },
    {
      q: 'Why not remove a server after a single missed check?',
      options: [
        'It would use too much bandwidth',
        'One slow reply can be a blip; removing on one miss makes servers flap in and out',
        'Load balancers can only count to three',
      ],
      answer: 1,
      why: 'A threshold of a few misses filters out short hiccups, so healthy servers are not kicked out by one slow response.',
    },
  ],
  readMore: [
    { title: 'Heartbeats', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/patterns/heartbeats.md' },
    { title: 'Load balancing', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/patterns/load-balancing.md' },
  ],
});
