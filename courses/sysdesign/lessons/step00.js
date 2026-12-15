// Step 0: The Interview
window.LESSONS.push({
  id: 'interview-framework',
  step: 0,
  title: 'The 45-minute plan',
  summary: 'A candidate gets "design a photo-sharing app" and spends the 45 minutes in seven fixed steps instead of drawing boxes at random.',
  groups: [
    { id: 'agree', label: 'Part 1 · Agree on the problem · ~17 min', x: 20, y: 50, w: 920, h: 190, appear: 1 },
    { id: 'design', label: 'Part 2 · Design and defend · ~28 min', x: 235, y: 290, w: 705, h: 210, appear: 4 },
  ],
  nodes: [
    { id: 'ask', label: '"Design a photo-sharing app"', sub: 'the whole prompt', kind: 'note', x: 135, y: 395, w: 200 },
    { id: 'req', label: 'Requirements', sub: '~5 min · features, scale', kind: 'service', tag: 'step 1', icon: 'list', x: 110, y: 150, w: 170, appear: 1 },
    { id: 'est', label: 'Estimation', sub: '~5 min · rough numbers', kind: 'service', tag: 'step 2', icon: 'sum', x: 343, y: 150, w: 170, appear: 2 },
    { id: 'api', label: 'API', sub: '~4 min · the calls', kind: 'service', tag: 'step 3', icon: 'api', x: 577, y: 150, w: 170, appear: 3 },
    { id: 'data', label: 'Data model', sub: '~3 min · the tables', kind: 'service', tag: 'step 4', icon: 'database', x: 810, y: 150, w: 170, appear: 3 },
    { id: 'hld', label: 'High-level design', sub: '~10 min · boxes, arrows', kind: 'service', tag: 'step 5', icon: 'network', x: 810, y: 400, w: 170, appear: 4 },
    { id: 'deep', label: 'Deep dive', sub: '~13 min · one hard part', kind: 'service', tag: 'step 6', icon: 'search', x: 577, y: 400, w: 170, appear: 5 },
    { id: 'bott', label: 'Bottlenecks', sub: '~5 min · what breaks', kind: 'service', tag: 'step 7', icon: 'alert', x: 343, y: 400, w: 170, appear: 6 },
  ],
  edges: [
    { id: 'a-r', from: 'ask', to: 'req', appear: 1 },
    { id: 'r-e', from: 'req', to: 'est', appear: 2 },
    { id: 'e-a', from: 'est', to: 'api', appear: 3 },
    { id: 'a-d', from: 'api', to: 'data', appear: 3 },
    { id: 'd-h', from: 'data', to: 'hld', appear: 4 },
    { id: 'h-dp', from: 'hld', to: 'deep', appear: 5 },
    { id: 'dp-b', from: 'deep', to: 'bott', appear: 6 },
  ],
  steps: [
    {
      title: 'One vague prompt, 45 minutes',
      text: [
        'The interviewer says one sentence: "Design a photo-sharing app." Then the clock starts.',
        'The usual mistake is to start drawing servers in minute one. A fixed <b>framework</b> of seven steps tells you what to do next, so you never freeze and never wander.',
      ],
      focus: ['ask'],
      states: { ask: 'pulse' },
      metrics: [{ label: 'Clock', value: '0 / 45 min', tone: 'info' }],
      takeaway: 'The interview tests how you think, not one right answer.',
    },
    {
      title: 'Step 1: what exactly are we building?',
      text: [
        'Ask before you design. Which features matter: upload, feed, follow? How many users? Is it fine if a new photo shows up a few seconds late?',
        'These answers are the <b>requirements</b>: what the app does, and how fast and reliable it must be.',
      ],
      focus: ['ask', 'req', 'a-r'],
      flows: [{ edge: 'a-r', label: 'questions' }],
      callout: { node: 'ask', text: 'Answers: upload, feed, follow. 10M daily users.', below: true },
      metrics: [{ label: 'Clock', value: '5 / 45 min', tone: 'info' }],
    },
    {
      title: 'Step 2: rough numbers',
      text: [
        'Turn the user count into requests per second and storage per year. This <b>estimation</b> takes a few minutes with round numbers.',
        'It tells you whether one database is enough or whether you need caches and many servers.',
      ],
      focus: ['req', 'est', 'r-e'],
      flows: [{ edge: 'r-e', label: '10M users' }],
      subs: { est: '~2,300 reads/s, 730 TB/yr' },
      metrics: [{ label: 'Clock', value: '10 / 45 min', tone: 'info' }],
    },
    {
      title: 'Steps 3–4: the calls and the tables',
      text: [
        'Write the few <b>API</b> calls the app needs, like <code>uploadPhoto</code> and <code>getFeed</code>, then the tables behind them: users, photos, follows.',
        'Now you and the interviewer agree on the problem. About 17 minutes are gone, and that is fine.',
      ],
      focus: ['est', 'api', 'data', 'e-a', 'a-d', 'agree'],
      flows: [{ edge: 'e-a', label: 'scope' }, { edge: 'a-d', label: 'calls', delay: 0.8 }],
      states: { req: 'good', est: 'good', api: 'good', data: 'good' },
      metrics: [{ label: 'Clock', value: '17 / 45 min', tone: 'good' }],
      takeaway: 'Part 1 ends when you both agree what is being built.',
    },
    {
      title: 'Step 5: the big picture',
      text: [
        'Draw the <b>high-level design</b>: clients, load balancer, app servers, database, photo storage, cache. Walk one upload and one feed request through it.',
        'Keep it simple. Every box should answer a requirement from step 1.',
      ],
      focus: ['data', 'hld', 'd-h', 'design'],
      flows: [{ edge: 'd-h', label: 'tables' }],
      metrics: [{ label: 'Clock', value: '27 / 45 min', tone: 'info' }],
    },
    {
      title: 'Step 6: go deep on one hard part',
      text: [
        'Pick the part that is hardest for this app, often the one the interviewer asks about. For photos, it is building the feed fast.',
        'This <b>deep dive</b> is where you compare options and explain the trade-off you choose.',
      ],
      focus: ['hld', 'deep', 'h-dp'],
      flows: [{ edge: 'h-dp', label: 'feed' }],
      callout: { node: 'deep', text: 'Build feeds on write or on read?', below: true },
      metrics: [{ label: 'Clock', value: '40 / 45 min', tone: 'warn' }],
    },
    {
      title: 'Step 7: what breaks first?',
      text: [
        'End by naming the <b>bottlenecks</b>: a single database, a hot celebrity account, a slow region. Say how you would fix each.',
        'Seven steps, 45 minutes, and the interviewer saw every decision you made.',
      ],
      focus: ['deep', 'bott', 'dp-b'],
      flows: [{ edge: 'dp-b', label: 'risks', tone: 'warn' }],
      states: { req: 'good', est: 'good', api: 'good', data: 'good', hld: 'good', deep: 'good', bott: 'good' },
      metrics: [{ label: 'Clock', value: '45 / 45 min', tone: 'good' }],
      takeaway: 'Agree on the problem (~17 min), then design and defend it (~28 min).',
    },
  ],
  quiz: [
    {
      q: 'You are asked to "design a chat app." What do you do in the first five minutes?',
      options: [
        'Draw the servers and database you used at your last job',
        'Ask which features matter and how many users to expect',
        'Explain how WebSockets work in detail',
        'Calculate storage per year right away',
      ],
      answer: 1,
      why: 'Requirements come first: every later number and box depends on what you are building and for how many people.',
    },
    {
      q: 'It is minute 30 and the interviewer asks how message delivery works offline. Which step is this?',
      options: ['Requirements', 'Data model', 'Deep dive'],
      answer: 2,
      why: 'The deep dive takes one hard part of the design and explores its options and trade-offs in detail.',
    },
  ],
  readMore: [
    { title: 'The interview framework', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/interview-framework.md' },
    { title: 'System design in one page', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/system-design-in-one-page.md' },
  ],
});

window.LESSONS.push({
  id: 'back-of-envelope',
  step: 0,
  title: 'Back-of-the-envelope math',
  summary: 'Turn "10 million daily users" into reads per second and terabytes per year, and let those two numbers pick the building blocks.',
  nodes: [
    { id: 'users', label: 'Daily users', sub: '10M, 20 views each', kind: 'user', icon: 'users', x: 95, y: 160, w: 150 },
    { id: 'avg', label: 'Average reads', sub: '?', kind: 'metric', icon: 'gauge', x: 340, y: 160, w: 150, appear: 1 },
    { id: 'peak', label: 'Peak reads', sub: '?', kind: 'metric', icon: 'trend', x: 590, y: 160, w: 150, appear: 2 },
    { id: 'cache', label: 'Cache + replicas', sub: 'serve the reads', kind: 'infra', icon: 'layers', x: 860, y: 160, w: 150, appear: 4 },
    { id: 'ups', label: 'Uploads', sub: '1M photos a day', kind: 'user', icon: 'mobile', x: 95, y: 400, w: 150 },
    { id: 'day', label: 'Per day', sub: '?', kind: 'metric', icon: 'database', x: 340, y: 400, w: 150, appear: 3 },
    { id: 'year', label: 'Per year', sub: '?', kind: 'metric', icon: 'chart', x: 590, y: 400, w: 150, appear: 3 },
    { id: 'obj', label: 'Object storage', sub: 'holds the photos', kind: 'infra', icon: 'cloud', x: 860, y: 400, w: 150, appear: 4 },
  ],
  edges: [
    { id: 'u-a', from: 'users', to: 'avg', label: '÷ 86,400 s', appear: 1 },
    { id: 'a-p', from: 'avg', to: 'peak', label: '× 5', appear: 2 },
    { id: 'p-c', from: 'peak', to: 'cache', appear: 4 },
    { id: 'u-d', from: 'ups', to: 'day', label: '× 2 MB', appear: 3 },
    { id: 'd-y', from: 'day', to: 'year', label: '× 365', appear: 3 },
    { id: 'y-o', from: 'year', to: 'obj', appear: 4 },
  ],
  steps: [
    {
      title: 'Two numbers from the requirements',
      text: [
        'The interviewer says: 10 million people use the app each day, each views about 20 photos, and together they upload 1 million photos.',
        'Quick, rounded math on these is called <b>back-of-the-envelope</b> estimation. You want the right order of magnitude, not exact figures.',
      ],
      focus: ['users', 'ups'],
      metrics: [{ label: 'Daily users', value: '10M', tone: 'info' }, { label: 'Uploads / day', value: '1M', tone: 'info' }],
    },
    {
      title: 'Per day → per second',
      text: [
        '10M users × 20 views = 200M reads a day. A day has 86,400 seconds; round it to <b>~100,000</b> to do it in your head.',
        '200M ÷ 86,400 ≈ 2,300 reads every second, on average.',
      ],
      focus: ['users', 'avg', 'u-a'],
      flows: [{ edge: 'u-a', label: '200M/day' }],
      subs: { avg: '≈ 2,300 / s' },
      metrics: [{ label: 'Average reads', value: '≈ 2,300 / s', tone: 'info' }],
    },
    {
      title: 'Plan for the busy hour',
      text: [
        'Traffic is not flat: evenings and big events bring bursts. A <b>peak factor</b> of about 5× is a safe guess when nobody gives you one.',
        'So the system must handle about 12,000 reads per second.',
      ],
      focus: ['avg', 'peak', 'a-p'],
      flows: [{ edge: 'a-p', label: '2,300/s', tone: 'warn' }],
      states: { peak: 'warn' },
      subs: { peak: '≈ 12,000 / s' },
      metrics: [{ label: 'Average', value: '2,300 / s', tone: 'info' }, { label: 'Peak', value: '≈ 12,000 / s', tone: 'warn' }],
      takeaway: 'Size for the peak, not the average.',
    },
    {
      title: 'Storage per year',
      text: [
        'Each photo is about 2 MB. 1M photos × 2 MB = 2 TB of new data every day.',
        'Times 365 days gives about 730 TB a year. That <b>storage growth</b> is far more than one database disk can hold.',
      ],
      focus: ['ups', 'day', 'year', 'u-d', 'd-y'],
      flows: [{ edge: 'u-d', label: '1M photos' }, { edge: 'd-y', label: '2 TB', tone: 'warn', delay: 0.8 }],
      subs: { day: '2 TB', year: '≈ 730 TB' },
      states: { year: 'warn' },
      metrics: [{ label: 'New data / day', value: '2 TB', tone: 'info' }, { label: 'Per year', value: '≈ 730 TB', tone: 'warn' }],
    },
    {
      title: 'The numbers pick the parts',
      text: [
        '12,000 reads/s is too much for one database, so you add a cache and read replicas. 730 TB a year of files belongs in object storage, not in database rows.',
        'Only 12 uploads a second arrive, so the app is <b>read-heavy</b>: about 200 reads for every write.',
      ],
      focus: ['peak', 'cache', 'year', 'obj', 'p-c', 'y-o'],
      flows: [{ edge: 'p-c', label: '12k/s', tone: 'good' }, { edge: 'y-o', label: '730 TB', tone: 'good', delay: 0.5 }],
      states: { cache: 'good', obj: 'good' },
      metrics: [{ label: 'Reads : writes', value: '≈ 200 : 1', tone: 'good' }],
      takeaway: 'Rough numbers turn a vague prompt into concrete building blocks.',
    },
  ],
  quiz: [
    {
      q: 'A service gets 50M requests a day. Roughly how many per second on average?',
      options: ['≈ 50 / s', '≈ 580 / s', '≈ 5,800 / s', '≈ 50,000 / s'],
      answer: 1,
      why: 'Divide by ~86,400 seconds in a day (≈ 100,000 for mental math): 50M ÷ 86,400 ≈ 580 per second.',
    },
    {
      q: 'Your estimate shows 300 TB of new video a year and 5,000 reads/s. What does the storage number tell you first?',
      options: [
        'Store the files in object storage, not in the database',
        'Add more app servers',
        'Put a cache in front of the database',
      ],
      answer: 0,
      why: 'Hundreds of terabytes of large files belong in cheap, scalable object storage; the database keeps only the metadata.',
    },
  ],
  readMore: [
    { title: 'The interview framework', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/interview-framework.md' },
    { title: 'System design in one page', url: 'https://github.com/design-gurus/grokking-system-design/blob/main/cheat-sheets/system-design-in-one-page.md' },
  ],
});
