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
