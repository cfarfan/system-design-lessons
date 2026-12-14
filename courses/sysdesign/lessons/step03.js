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
