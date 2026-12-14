// Step 3: Indexes & Replication
window.LESSONS.push({
  id: 'db-index',
  step: 3,
  title: 'An index turns a scan into a lookup',
  summary: 'Finding one user by email among 50 million rows takes 8 seconds as a scan and 3 ms with an index, at the price of slightly slower writes.',
  groups: [
    { id: 'tbl', label: 'users table · 50M rows', x: 640, y: 60, w: 300, h: 450 },
  ],
  nodes: [
    { id: 'app', label: 'Login service', sub: 'find ana@y.com', kind: 'service', icon: 'usercheck', x: 120, y: 270, w: 180 },
    { id: 't1', label: '#1 · bo@x.com', kind: 'cell', x: 790, y: 130, w: 240 },
    { id: 't2', label: '#2 · ana@y.com', kind: 'cell', x: 790, y: 210, w: 240 },
    { id: 't3', label: '#3 · cy@z.com', kind: 'cell', x: 790, y: 290, w: 240 },
    { id: 't4', label: '… 49,999,996 more …', kind: 'cell', x: 790, y: 370, w: 240 },
    { id: 't5', label: '#50M · zoe@q.com', kind: 'cell', x: 790, y: 450, w: 240 },
    { id: 'ix', label: 'Email index', sub: 'sorted: ana, bo, cy…', kind: 'data', tag: 'b-tree', icon: 'list', x: 400, y: 440, w: 200, appear: 2 },
  ],
  edges: [
    { id: 'a-t1', from: 'app', to: 't1', label: 'WHERE email = ?' },
    { id: 't1-t2', from: 't1', to: 't2' },
    { id: 't2-t3', from: 't2', to: 't3' },
    { id: 't3-t4', from: 't3', to: 't4' },
    { id: 't4-t5', from: 't4', to: 't5' },
    { id: 'a-ix', from: 'app', to: 'ix', label: 'lookup', appear: 2 },
    { id: 'ix-t2', from: 'ix', to: 't2', label: 'row #2', appear: 3 },
  ],
  steps: [
    {
      title: 'Find one user among 50 million',
      text: [
        'Every login runs <code>SELECT * FROM users WHERE email = ?</code>. The table has 50 million rows, stored in signup order, not by email.',
        'The database has no idea where <b>ana@y.com</b> is.',
      ],
      focus: ['app', 'a-t1', 'tbl', 't1'],
      flows: [{ edge: 'a-t1', label: 'ana@y.com?' }],
      metrics: [{ label: 'Rows', value: '50M', tone: 'info' }, { label: 'Logins', value: '300 / s', tone: 'info' }],
    },
    {
      title: 'Without help: read every row',
      text: [
        'So it reads row 1, row 2, row 3… to the end, because there might be a second match. This is a <b>full table scan</b>.',
        'It takes about 8 seconds and keeps the disk busy for everyone else.',
      ],
      focus: ['tbl', 't1', 't2', 't3', 't4', 't5', 't1-t2', 't2-t3', 't3-t4', 't4-t5'],
      flows: [
        { edge: 't1-t2', tone: 'bad', duration: 0.8 },
        { edge: 't2-t3', tone: 'bad', duration: 0.8, delay: 0.6 },
        { edge: 't3-t4', tone: 'bad', duration: 0.8, delay: 1.2 },
        { edge: 't4-t5', label: 'still reading', tone: 'bad', duration: 0.8, delay: 1.8 },
      ],
      states: { t1: 'warn', t2: 'warn', t3: 'warn', t4: 'warn', t5: 'warn' },
      metrics: [{ label: 'Rows read', value: '50M', tone: 'bad' }, { label: 'Time', value: '~8 s', tone: 'bad' }],
    },
    {
      title: 'Build a sorted copy of one column',
      text: [
        'An <b>index</b> on <code>email</code> keeps every email in sorted order, each with the number of its row. Like the index at the back of a book.',
        'Sorted data can be searched by halving: 50M entries need only about 26 steps.',
      ],
      focus: ['app', 'ix', 'a-ix'],
      flows: [{ edge: 'a-ix', label: 'ana@y.com?', tone: 'good' }],
      states: { ix: 'pulse' },
      callout: { node: 'ix', text: 'ana → #2 · bo → #1 · cy → #3 …', below: false },
      metrics: [{ label: 'Steps to find', value: '~26', tone: 'good' }],
    },
    {
      title: 'Jump straight to the row',
      text: [
        'The index entry holds a <b>pointer</b> to row #2. The database reads that one row and nothing else.',
        'Same query, same data: 3 ms instead of 8 seconds.',
      ],
      focus: ['app', 'ix', 't2', 'a-ix', 'ix-t2'],
      flows: [{ edge: 'a-ix', label: 'ana@y.com?' }, { edge: 'ix-t2', label: '#2', tone: 'good', delay: 0.9 }],
      states: { t2: 'good', ix: 'good' },
      metrics: [{ label: 'Rows read', value: '1', tone: 'good' }, { label: 'Time', value: '~3 ms', tone: 'good' }],
      takeaway: 'An index trades a scan of every row for a short search plus one read.',
    },
    {
      title: 'The price: every write updates the index',
      text: [
        'When a new user signs up, the database writes the row and also inserts the email into the index in sorted position.',
        'Each index adds this <b>write cost</b> and takes disk space, so index the columns you search by, not every column.',
      ],
      focus: ['app', 'ix', 'a-ix', 'a-t1', 't5'],
      flows: [{ edge: 'a-t1', label: 'new row' }, { edge: 'a-ix', label: 'insert key', tone: 'warn', delay: 0.4 }],
      labels: { 'a-t1': 'INSERT', 'a-ix': 'add key' },
      states: { ix: 'warn' },
      metrics: [{ label: 'Index size', value: '~1.5 GB', tone: 'warn' }, { label: 'Extra per write', value: '+1 insert', tone: 'warn' }],
      takeaway: 'Faster reads, slightly slower writes: index what you query.',
    },
  ],
  quiz: [
    {
      q: 'Orders are often searched by customer_id, but the table has no index on it. What happens on each search?',
      options: ['A full table scan', 'An index lookup', 'The query fails', 'Only the newest rows are read'],
      answer: 0,
      why: 'Without an index on the filtered column, the database must check every row to find all matches.',
    },
    {
      q: 'A table receives 50,000 inserts/s and is rarely read. Someone proposes indexing 8 columns. What is the main risk?',
      options: [
        'Reads become slower',
        'Every insert must also update 8 indexes, slowing writes and using disk',
        'The table can no longer be sorted',
      ],
      answer: 1,
      why: 'Indexes speed up reads but each one is extra work on every write; on a write-heavy table they cost more than they give.',
    },
  ],
  readMore: [
    { title: 'Database indexing', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/patterns/database-indexing.md' },
  ],
});

window.LESSONS.push({
  id: 'leader-follower',
  step: 3,
  title: 'Leader, followers and replication lag',
  summary: 'Writes go to one leader and reads to copies that trail 200 ms behind, so a user who just edited their profile can read the old one.',
  nodes: [
    { id: 'user', label: 'Maya', sub: 'edits her profile', kind: 'user', icon: 'user', x: 100, y: 270, w: 160 },
    { id: 'leader', label: 'Leader', sub: 'takes every write', kind: 'data', icon: 'database', x: 460, y: 270, w: 200 },
    { id: 'f1', label: 'Follower 1', sub: 'read copy', kind: 'data', icon: 'database', x: 810, y: 100, w: 200, appear: 1 },
    { id: 'f2', label: 'Follower 2', sub: 'read copy', kind: 'data', icon: 'database', x: 810, y: 440, w: 200, appear: 1 },
  ],
  edges: [
    { id: 'u-l', from: 'user', to: 'leader', label: 'write' },
    { id: 'l-f1', from: 'leader', to: 'f1', label: 'replicate', dashed: true, appear: 1 },
    { id: 'l-f2', from: 'leader', to: 'f2', label: 'replicate', dashed: true, appear: 1 },
    { id: 'u-f1', from: 'user', to: 'f1', label: 'read', appear: 1 },
    { id: 'u-f2', from: 'user', to: 'f2', label: 'read', appear: 1 },
  ],
  steps: [
    {
      title: 'One leader takes all the writes',
      text: [
        'A social app keeps its profiles in one database, the <b>leader</b>. Every change, like Maya\'s new bio, is written there.',
        'But 95% of traffic is reads, and one machine cannot serve them all.',
      ],
      focus: ['user', 'leader', 'u-l'],
      flows: [{ edge: 'u-l', label: 'new bio' }],
      metrics: [{ label: 'Reads', value: '95%', tone: 'warn' }, { label: 'Writes', value: '5%', tone: 'info' }],
    },
    {
      title: 'Followers copy the leader and serve reads',
      text: [
        'Add two <b>followers</b>: each receives a stream of the leader\'s changes and applies them to its own copy.',
        'Reads are spread over the followers, so read capacity grows with every copy you add.',
      ],
      focus: ['leader', 'f1', 'f2', 'l-f1', 'l-f2', 'user', 'u-f1', 'u-f2'],
      flows: [
        { edge: 'l-f1', label: 'changes' },
        { edge: 'l-f2', label: 'changes', delay: 0.3 },
        { edge: 'u-f1', label: 'read', tone: 'good', delay: 0.9 },
        { edge: 'u-f2', label: 'read', tone: 'good', delay: 1.2 },
      ],
      states: { f1: 'good', f2: 'good' },
      metrics: [{ label: 'Read copies', value: '2', tone: 'good' }],
    },
    {
      title: 'Copies arrive a little late',
      text: [
        'Copying takes time: the change crosses the network and waits in line. Follower 1 is 200 ms behind the leader.',
        'That delay is <b>replication lag</b>. Usually small, it grows when a follower is busy or far away.',
      ],
      focus: ['leader', 'f1', 'l-f1'],
      flows: [{ edge: 'l-f1', label: 'new bio', tone: 'warn', duration: 3 }],
      subs: { f1: '200 ms behind' },
      states: { f1: 'warn' },
      metrics: [{ label: 'Lag', value: '200 ms', tone: 'warn' }],
    },
    {
      title: 'Maya reads her old profile',
      text: [
        'Maya saves her new bio and the page reloads at once. The reload is a read, sent to follower 1, which has not received the change yet.',
        'She sees her old bio. This breaks <b>read-your-writes</b>: you should always see your own changes.',
      ],
      focus: ['user', 'leader', 'f1', 'u-l', 'u-f1', 'l-f1'],
      flows: [
        { edge: 'u-l', label: 'new bio' },
        { edge: 'u-f1', label: 'reload', delay: 0.5 },
        { edge: 'u-f1', label: 'old bio', reverse: true, tone: 'bad', delay: 1.6 },
        { edge: 'l-f1', label: 'new bio', tone: 'warn', delay: 0.6, duration: 3 },
      ],
      states: { user: 'bad', f1: 'warn' },
      callout: { node: 'user', text: '"Where did my new bio go?"', below: true },
    },
    {
      title: 'Fix: read your own data from the leader',
      text: [
        'For a few seconds after Maya writes, the app sends her own profile reads to the leader, which always has the latest data.',
        'Everyone else keeps reading from followers. This <b>read-from-leader</b> rule fixes the bug while followers still carry most of the load.',
      ],
      focus: ['user', 'leader', 'u-l', 'f2', 'u-f2'],
      flows: [
        { edge: 'u-l', label: 'new bio' },
        { edge: 'u-l', label: 'reload', delay: 0.8 },
        { edge: 'u-l', label: 'new bio', reverse: true, tone: 'good', delay: 2.4 },
        { edge: 'u-f2', label: 'others', tone: 'good', delay: 0.3 },
      ],
      labels: { 'u-l': 'write + own reads' },
      states: { user: 'good', leader: 'good' },
      metrics: [{ label: 'Own reads', value: 'leader', tone: 'good' }, { label: 'Other reads', value: 'followers', tone: 'good' }],
      takeaway: 'Followers scale reads but lag; send a user\'s own fresh reads to the leader.',
    },
  ],
  quiz: [
    {
      q: 'A user posts a comment and refreshes; the comment is missing, then appears a second later. What is the most likely cause?',
      options: ['The write failed and was retried', 'The refresh read from a follower that had not caught up yet', 'The cache TTL is too long', 'The load balancer dropped the request'],
      answer: 1,
      why: 'Replication lag: the read hit a follower before the leader\'s change reached it.',
    },
    {
      q: 'Why not send all reads to the leader to avoid lag?',
      options: [
        'The leader cannot answer reads',
        'Then followers would add no read capacity and the leader would be overloaded',
        'Leader reads are always stale',
      ],
      answer: 1,
      why: 'Followers exist to share the read load; route only the reads that must be fresh to the leader.',
    },
  ],
  readMore: [
    { title: 'Replication', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/patterns/replication.md' },
  ],
});
