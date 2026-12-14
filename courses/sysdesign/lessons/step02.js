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
