/* Subject content file: "The 4 Disciplines of Execution" (Scoreboard).
   Same shape as subjects/goals.js. Uses S.words, S.cast 'coach', S.drawArt (scoreboard art),
   chart tables with { unit, pre, note } and the 'quest' puzzle type.
   Ideas from the book The 4 Disciplines of Execution (McChesney, Covey, Huling), taught in our own words:
   the whirlwind, Discipline 1 focus on the wildly important (WIG, from X to Y by when, battles that win the war),
   Discipline 2 act on lead measures (predictive + influenceable), Discipline 3 keep a compelling scoreboard,
   Discipline 4 create a cadence of accountability (the weekly WIG session). */
window.SUBJECT = {
  id: '4dx',
  title: 'Scoreboard',
  subtitle: 'Learn The 4 Disciplines of Execution by coaching teams to a win',
  story: 'You’re an execution coach. Each level a team leader is losing to the whirlwind of the day job. Teach them one discipline and their team starts winning. Every win adds season points.',
  unitNote: '',
  cast: 'coach',
  words: {
    back: 'Back to the locker room', next: 'Next team', practice: 'Practice a random huddle', stat1: 'Season points', closed: 'Teams won', list: 'Teams to coach',
    intro: (n, b) => `Hi, I’m ${n}. Can you help with ${b}?`, passGoal: 'to win the game', start: 'Start the huddle',
    win: 'Game won', capWin: 'Championship won', stamp: 'WIN', winLines: ['We’re actually winning!', 'The team is fired up.', 'I can see the scoreboard moving!'],
    joins: (b, v) => `${b}: won${v ? `. +${v}` : ''}.`,
    capText: '<b>You can run all four disciplines.</b> Pick one goal in your own work and try it this week. Daily reviews keep it sharp.',
    failTitle: 'Lost this one', failHead: 'Final whistle', failLine: 'The whirlwind got us this time. Run it back?', failNeed: 'to win', retry: 'Run it back',
    nextBtn: 'Next team', who: 'Leader', price: v => v.toLocaleString('en-US') + ' pts'
  },
  lines: {
    talk: ['Here’s where we are.', 'My team is slammed.', 'Tell me what you’d do.', 'Coach, what’s the call?'],
    caught: ['That’s the play!', 'Oh, now I see it.', 'Writing that on the whiteboard.', 'The team will love that.'],
    smug: ['Hmm, that’s what we tried last time…', 'I’m not sure that wins it.', 'The whirlwind would eat that.', 'Are you sure, coach?']
  },
  /* Level art: a stadium scoreboard with the level's sign. */
  drawArt(l, locked, esc) {
    const c = locked ? '#9aa5c0' : l.color, i = this.levels.indexOf(l), lit = locked ? '#55607a' : '#ffd166';
    const home = locked ? '--' : String(10 + i * 7), away = locked ? '--' : String(7 + i * 3);
    return `<svg class="shop" viewBox="0 0 160 120" role="img" aria-label="${esc(l.biz)}">
<rect x="4" y="4" width="152" height="112" rx="10" fill="${locked ? '#dfe4ee' : '#14233f'}"/>
<path d="M4 92 Q80 78 156 92 V116 H4 Z" fill="${locked ? '#a9b3c7' : '#2f8f4e'}"/><path d="M80 84 V116" stroke="#fff" stroke-width="1.5" opacity=".6"/>
<rect x="40" y="70" width="6" height="22" fill="#0b1f4b"/><rect x="114" y="70" width="6" height="22" fill="#0b1f4b"/>
<rect x="18" y="12" width="124" height="62" rx="6" fill="#0b1f4b" stroke="${c}" stroke-width="3"/>
<rect x="26" y="18" width="108" height="14" rx="3" fill="${c}"/>
<text x="80" y="29" text-anchor="middle" font-family="Red Hat Display,sans-serif" font-weight="800" font-size="10" letter-spacing="1.2" fill="#fff">${esc(l.sign)}</text>
<text x="50" y="44" text-anchor="middle" font-family="Red Hat Display,sans-serif" font-weight="700" font-size="7" fill="#9fb3d9">LEAD</text>
<text x="110" y="44" text-anchor="middle" font-family="Red Hat Display,sans-serif" font-weight="700" font-size="7" fill="#9fb3d9">LAG</text>
<text x="50" y="66" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="800" font-size="20" fill="${lit}">${home}</text>
<text x="110" y="66" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="800" font-size="20" fill="${lit}">${away}</text>
<path d="M80 40 V68" stroke="#26375e" stroke-width="2"/>
${locked ? '<g transform="translate(64 30)"><rect x="4" y="12" width="24" height="20" rx="4" fill="#9aa5c0"/><path d="M9 12V8a7 7 0 0 1 14 0v4" fill="none" stroke="#9aa5c0" stroke-width="4"/></g>' : ''}
</svg>`;
  },
  levels: [
    {
      id: 'whirlwind', seller: { name: 'Marcus', hair: '#1a1a1a', skin: '#8d5a3b' }, name: 'The whirlwind', biz: 'Marcus’s hotel', sign: 'WHIRLWIND', color: '#e8590c', price: 100,
      concept: {
        title: 'Urgent beats important, every time',
        body: [
          'Every team has a whirlwind: the daily work that keeps the lights on. Guests check in, phones ring, problems pop up. It’s urgent and it never stops.',
          'Big goals need people to do something new. But the new thing is never urgent today, so the whirlwind wins and the goal quietly dies.',
          'The answer isn’t to kill the whirlwind. It’s to protect a small slice of time, around a fifth of the week, for the few things that move your goal.'
        ]
      },
      puzzles: [
        { type: 'sort', prompt: 'Marcus manages a busy hotel. Is each task whirlwind (keeps the day running) or goal work (moves a big goal)?',
          buckets: ['Whirlwind', 'Goal work'],
          items: [['Checking in guests', 0], ['Fixing a broken ice machine', 0], ['Training staff to greet every guest by name', 1], ['Answering the front-desk phone', 0], ['Calling back every guest who left a low rating', 1]],
          hint: 'Would it happen anyway, even with no new goal?',
          why: 'Check-ins, repairs and phones happen no matter what. Training and call-backs only happen if someone protects time for them.' },
        { type: 'choice', prompt: 'In January Marcus announced “raise guest scores.” By March nothing had changed. What most likely happened?',
          options: ['The daily whirlwind took all the time, so nobody did anything new', 'The team didn’t care about guests', 'The goal was too small', 'Guest scores can’t be changed'], answer: 0,
          hint: 'What fills every hour of a hotel day?',
          why: 'Good people, good goal, but the urgent day job ate every hour. Goals rarely die from a bad plan; they die from never getting time.' },
        { type: 'tap', prompt: 'Hours Marcus’s team spent on the goal each week. Tap the week the whirlwind took over.',
          pnl: { chart: true, unit: ' h', note: 'Team hours spent on the guest-score goal', cols: ['Hours'], rows: [['Week 1', [12], 'sub'], ['Week 2', [10], 'sub'], ['Week 3', [9], 'sub'], ['Week 4', [2], 'sub'], ['Week 5', [0], 'sub'], ['Week 6', [0], 'sub']] },
          answer: 3, hint: 'Look for the first big drop.',
          why: 'Week 4 is where goal time collapsed, and it never came back. This is the usual pattern: a strong start, then the whirlwind slowly swallows it.' },
        { type: 'slider', prompt: 'Marcus’s team works 160 hours a week. Drag how much of the week they protect for the goal until it gets at least 30 hours, but the whirlwind still gets at least 120.',
          inputs: [{ k: 'p', label: 'Protected for the goal', min: 0, max: 50, step: 5, start: 0, suf: '%' }],
          rows: [['g', 'Hours on the goal', '160*p/100', 'in', 'n'], ['w', 'Hours left for the whirlwind', '160-160*p/100', 'sub', 'n'], ['ok', 'Both covered? (1 = yes)', '(160*p/100>=30 && 160-160*p/100>=120) ? 1 : 0', 'sub', 'n']],
          target: { k: 'ok', min: 1, max: 1 }, hint: 'Around a fifth of the week.',
          why: '20% to 25% gives the goal 32 to 40 hours while the whirlwind keeps 120 or more. You don’t stop the day job; you protect a slice of the week from it.' },
        { type: 'order', prompt: 'How a new goal usually dies. Put the steps in order.',
          items: ['The leader announces an exciting new goal', 'The team is fired up for a week or two', 'Urgent problems pile up', 'Goal work gets skipped “just this week”', 'Nobody mentions the goal again'],
          hint: 'Start with the announcement; end with silence.',
          why: 'Nobody decides to drop the goal. It just loses to urgent work one week at a time, until it’s forgotten.' },
        { type: 'choice', prompt: 'What’s the real point of the 4 Disciplines?',
          options: ['Get a few big goals done while the whirlwind keeps running', 'Get rid of the whirlwind for good', 'Get everyone to work longer hours', 'Write a better strategy document'], answer: 0,
          hint: 'The hotel still has to check in guests tomorrow.',
          why: 'The whirlwind is the business, so it isn’t going away. The disciplines are about executing on a goal in the middle of it.' }
      ]
    },
    {
      id: 'focus', seller: { name: 'Nina', long: true, hair: '#2b1a10', skin: '#e2a878' }, name: 'Focus on the wildly important', biz: 'Nina’s nine priorities', sign: 'D1: FOCUS', color: '#2563eb', price: 150,
      concept: {
        title: 'Discipline 1: fewer goals, more wins',
        body: [
          'The more goals a team chases at once, the fewer it finishes. Two goals can get real attention. Ten get a little attention each and none get done.',
          'Pick one Wildly Important Goal (a WIG), two at most. A WIG is the goal where, if you miss it, nothing else you hit really matters.',
          'Ask: “If everything else stayed the same, which one change would make the biggest difference?” Everything else still runs in the whirlwind. It just isn’t a WIG.'
        ]
      },
      puzzles: [
        { type: 'slider', prompt: 'Nina’s support team has 100 units of attention. A goal needs at least 40 to really move. Drag how many goals they chase until each one gets enough.',
          inputs: [{ k: 'g', label: 'Goals at once', min: 1, max: 9, step: 1, start: 9 }],
          rows: [['a', 'Attention per goal', '100/g', 'sub', 'n']],
          target: { k: 'a', min: 40, max: 100 }, hint: '100 ÷ goals has to be 40 or more.',
          why: 'Nine goals get about 11 each, so nothing moves. One or two goals get 50 to 100 each, enough to actually win.' },
        { type: 'choice', prompt: 'Nina has nine priorities. Which question best finds her WIG?',
          options: ['If everything else stayed the same, which one change would matter most?', 'Which goal is the easiest to hit?', 'Which goal does the team like most?', 'Which goal has the most tasks in it?'], answer: 0,
          hint: 'Look for the biggest difference, not the easiest win.',
          why: 'That question cuts through the noise. It points to the one result that would change everything else, not just the most comfortable one.' },
        { type: 'tap', prompt: 'Nina’s support team is losing customers because tickets sit for days. Tap the best WIG.',
          pnl: { cols: [], rows: [['Redesign the team logo', []], ['Cut average ticket wait from 4 days to 1 day by June 30', []], ['Answer every phone call', []], ['Hold more team meetings', []]] },
          answer: 1, hint: 'Which one attacks the reason customers leave?',
          why: 'Slow tickets are losing customers, so cutting wait time is the goal that matters most. Answering calls is whirlwind; the logo and meetings don’t move the needle.' },
        { type: 'sort', prompt: 'Nina picked her WIG: faster tickets. WIG, or keep running in the whirlwind?',
          buckets: ['The WIG', 'Whirlwind'],
          items: [['Cut ticket wait from 4 days to 1 day', 0], ['Weekly payroll', 1], ['Answer incoming calls', 1], ['Keep the help center up to date', 1]],
          hint: 'Only one is the wildly important goal; the rest still matter, but they run as normal.',
          why: 'Payroll, calls and the help center still get done; they just aren’t the focus. Saying “not a WIG” isn’t saying “stop doing it.”' },
        { type: 'choice', prompt: 'Nina’s boss wants five WIGs because “they’re all important.” Best reply?',
          options: ['“They are. Let’s keep them all running, and make one the WIG.”', '“Sure, five is fine if we try hard.”', '“Let’s drop four of them completely.”', '“Let’s pick five and review them yearly.”'], answer: 0,
          hint: 'Important and wildly important aren’t the same thing.',
          why: 'Everything important keeps running in the whirlwind. The WIG is where the extra effort goes. Five WIGs means no WIG.' },
        { type: 'choice', prompt: 'Why is saying no to a good idea part of Discipline 1?',
          options: ['There are always more good ideas than time; each yes steals focus from the WIG', 'Good ideas are usually wrong', 'It shows the boss you’re in charge', 'Teams work better when they’re bored'], answer: 0,
          hint: 'What does every new yes take from the WIG?',
          why: 'Focus means saying no to good ideas, not just bad ones. Each new project takes hours the WIG needed.' }
      ]
    },
    {
      id: 'xy', seller: { name: 'Owen', hair: '#8a4b20', skin: '#f0c19c' }, name: 'From X to Y by When', biz: 'Owen’s coffee shops', sign: 'X → Y', color: '#7c3aed', price: 200,
      concept: {
        title: 'Write the WIG so you know if you won',
        body: [
          'Every WIG has the same shape: from X (where you are) to Y (where you want to be) by When (a date). “From 4,000 to 6,000 cups a week by June 30.”',
          'Each team picks a WIG that helps win the bigger goal above it. Think battles that win the war: if every team wins its battle, the organization wins.',
          'The leader can veto, but the team helps choose its own WIG. People commit to goals they helped pick.'
        ]
      },
      puzzles: [
        { type: 'tap', prompt: 'Owen wrote four WIGs. Tap the one written the right way.',
          pnl: { cols: [], rows: [['Sell a lot more coffee', []], ['Grow weekly cups from 4,000 to 6,000 by June 30', []], ['Be the best coffee shop in town', []], ['Increase sales soon', []]] },
          answer: 1, hint: 'Look for an X, a Y and a When.',
          why: 'Only “from 4,000 to 6,000 by June 30” has a start, a finish line and a deadline. The others can’t be scored.' },
        { type: 'order', prompt: 'Build Owen’s WIG in the right order.',
          items: ['Grow weekly cups', 'from 4,000', 'to 6,000', 'by June 30'],
          hint: 'What, from X, to Y, by When.',
          why: 'Result, starting line, finish line, deadline. Anyone can read it and know if the team is winning.' },
        { type: 'number', prompt: 'Owen’s shops sell 4,000 cups a week. The WIG is 6,000 in 20 weeks, growing the same amount each week. How many more cups each week?',
          answer: 100, tol: 0, unit: '', hint: '(6,000 − 4,000) ÷ 20.',
          why: '2,000 extra cups over 20 weeks is 100 more each week. Now every week has its own small target.' },
        { type: 'sort', prompt: 'Owen’s company WIG: 6,000 cups a week. Does each team WIG help win that war?',
          buckets: ['Helps win it', 'Doesn’t help'],
          items: [['Morning shift: cut drive-thru wait from 5 to 3 minutes', 0], ['Marketing: sign up 800 new rewards members', 0], ['Office: repaint the break room', 1], ['Catering: add 30 office orders a week', 0], ['IT: switch email providers', 1]],
          hint: 'Does winning that battle sell more cups?',
          why: 'Faster drive-thru, rewards members and catering all add cups. Painting and email may be fine, but they don’t win this war.' },
        { type: 'choice', prompt: 'Who should choose the morning shift’s WIG?',
          options: ['The shift team proposes it, and Owen can veto', 'Owen alone, then announces it', 'A consultant from outside', 'Whoever shouts loudest in the meeting'], answer: 0,
          hint: 'People commit to what they help build.',
          why: 'When the team picks the WIG, they own it. Owen keeps the veto so it still serves the bigger goal.' },
        { type: 'choice', prompt: 'Why does the “by When” matter so much?',
          options: ['Without a date, today never feels urgent and the whirlwind wins', 'It makes the goal look official', 'Dates are required by law', 'It doesn’t; the number is enough'], answer: 0,
          hint: 'How does “someday” compete with a ringing phone?',
          why: 'A deadline gives the goal a little urgency of its own, so it can compete with the urgent day job.' }
      ]
    },
    {
      id: 'lead', seller: { name: 'Grace', long: true, hair: '#1b1b1b', skin: '#b9825a' }, name: 'Act on lead measures', biz: 'Grace’s sales team', sign: 'D2: LEAD', color: '#0d9488', price: 250,
      concept: {
        title: 'Discipline 2: move the levers, not the score',
        body: [
          'A lag measure is the WIG’s result: sales, scores, cups sold. By the time you see it, it’s already happened.',
          'A lead measure is something the team does that drives the lag. A good lead passes two tests: it’s predictive (if it moves, the lag moves) and influenceable (the team can make it happen).',
          'Lags are easy to measure and hard to change. Leads are easy to change and often harder to measure. That’s why most teams stare at the lag.'
        ]
      },
      puzzles: [
        { type: 'sort', prompt: 'Grace’s WIG: grow monthly sales from $80K to $120K. Lead or lag?',
          buckets: ['Lead', 'Lag'],
          items: [['Monthly sales dollars', 1], ['Product demos given per week', 0], ['Deals closed this quarter', 1], ['Follow-up calls within 24 hours of a demo', 0], ['Proposals sent per week', 0]],
          hint: 'Which ones can the team do this week, just by deciding to?',
          why: 'Demos, fast follow-ups and proposals are actions the team controls. Sales and closed deals are results that come later.' },
        { type: 'tap', prompt: 'Grace’s ideas for lead measures. Tap the one that fails the influence test.',
          pnl: { cols: [], rows: [['Demos given per rep each week', []], ['A competitor raising their prices', []], ['Proposals sent within 2 days of a demo', []], ['Past customers called each week', []]] },
          answer: 1, hint: 'Which can the team not make happen?',
          why: 'A competitor’s prices might help sales, but the team can’t control them. A lead measure has to be something the team can actually do.' },
        { type: 'choice', prompt: 'Which lead measure is most likely predictive of more sales?',
          options: ['Product demos given to qualified buyers', 'Emails cleaned out of the inbox', 'Hours spent at the desk', 'Number of team lunches'], answer: 0,
          hint: 'Which action actually leads to a purchase?',
          why: 'Demos to real buyers drive sales. Inbox cleaning and desk hours are things you can do, but they don’t predict the result.' },
        { type: 'slider', prompt: '1 in 4 demos turns into a sale, and a sale averages $2,000. Drag Grace’s demos per month until sales reach $120K.',
          inputs: [{ k: 'd', label: 'Demos per month', min: 100, max: 300, step: 10, start: 160 }],
          rows: [['s', 'Sales per month', 'd/4', 'in', 'n'], ['r', 'Sales ($K)', 'd/4*2', 'sub', 'n']],
          target: { k: 'r', min: 120, max: 120 }, hint: 'Each demo is worth $2,000 ÷ 4 = $500.',
          why: '240 demos make 60 sales, which is $120K. Now the team has a weekly number they can hit: about 60 demos a week.' },
        { type: 'tap', prompt: 'Sales dropped in month 3. Tap the first week the lead measure slipped.',
          pnl: { chart: true, unit: '', note: 'Demos given each week (target 60)', cols: ['Demos'], rows: [['Week 5', [61], 'sub'], ['Week 6', [59], 'sub'], ['Week 7', [62], 'sub'], ['Week 8', [38], 'sub'], ['Week 9', [35], 'sub'], ['Week 10', [60], 'sub']] },
          answer: 3, hint: 'First week well under 60.',
          why: 'Demos fell in week 8, weeks before sales showed it. Watching the lead gives you time to fix it before the lag tells you it’s too late.' },
        { type: 'choice', prompt: 'Why do most teams track the lag instead of the lead?',
          options: ['Lags are easy to measure; leads often need a new way to track them', 'Lags are more important', 'Lead measures don’t really work', 'Bosses only care about leads'], answer: 0,
          hint: 'Where does the sales number come from? Where does the demo count come from?',
          why: 'The sales number shows up in a report automatically. Counting demos takes a new habit. That extra effort is exactly where the leverage is.' }
      ]
    },
    {
      id: 'leadcraft', seller: { name: 'Tomás', hair: '#2a1a0e', skin: '#c68b5e' }, name: 'Pick great leads', biz: 'Tomás’s restaurant', sign: 'LEVERS', color: '#db2777', price: 300,
      concept: {
        title: 'Find the few actions that move the WIG',
        body: [
          'Lead measures come in two kinds. Small outcomes: a result the team controls week to week, letting them choose how (“every table greeted within 60 seconds”). Leveraged behaviors: a specific action everyone does (“offer the dessert tray at every table”).',
          'Choose two or three leads, not ten. Each one should be something new, not just “do your job better.”',
          'If you can’t track it weekly, it isn’t a lead yet. Build a simple way to count it, even a tally sheet.'
        ]
      },
      puzzles: [
        { type: 'sort', prompt: 'Tomás’s WIG: raise the average check from $42 to $48 by August 31. Small outcome or leveraged behavior?',
          buckets: ['Small outcome', 'Leveraged behavior'],
          items: [['Offer the dessert tray at every table', 1], ['90% of tables order a starter', 0], ['Suggest a wine pairing with every main', 1], ['Every table greeted within 60 seconds', 0]],
          hint: 'Is it a specific action, or a result the team can reach however they like?',
          why: 'Offering desserts and pairings are exact behaviors. “90% order a starter” and “greeted in 60 seconds” are small results the team controls, but can reach in their own way.' },
        { type: 'tap', prompt: 'Tap the weakest lead measure for raising the average check.',
          pnl: { cols: [], rows: [['Offer the dessert tray at every table', []], ['Work harder on sales', []], ['Suggest a wine pairing with every main', []], ['Tell every table the daily special', []]] },
          answer: 1, hint: 'Which one can’t be counted?',
          why: '“Work harder” can’t be counted or checked. A lead must be specific enough that you can tally it every shift.' },
        { type: 'choice', prompt: 'Tomás wants to track nine lead measures. What should you tell him?',
          options: ['Pick the two or three that move the check most', 'Great, more measures means more control', 'Track all nine but only review them yearly', 'Skip leads and just watch the average check'], answer: 0,
          hint: 'Focus applies to leads too.',
          why: 'Nine leads scatter the team the same way nine goals do. Two or three strong ones get done every shift.' },
        { type: 'choice', prompt: 'Which is a real lead, not just the whirlwind?',
          options: ['Suggest a pairing with every main course', 'Take orders accurately', 'Keep the kitchen clean', 'Show up on time'], answer: 0,
          hint: 'Which one is something new, aimed at the WIG?',
          why: 'Accurate orders, a clean kitchen and showing up are the whirlwind; they already have to happen. A lead is a new action that pushes the WIG.' },
        { type: 'number', prompt: 'A dessert adds $9 to a check. If 1 in 3 tables says yes when offered, how much does offering at every table add to the average check?',
          answer: 3, tol: 0, unit: '$', hint: '$9 × 1/3.',
          why: '$9 ÷ 3 = $3 more per table on average. Half of the $6 gap from one lead measure.' },
        { type: 'order', prompt: 'Turn “offer desserts” into a lead the team can track. Put the steps in order.',
          items: ['Pick the behavior: offer the tray at every table', 'Make a tally sheet at the server station', 'Servers mark each offer during the shift', 'Count the totals every week'],
          hint: 'Choose it, build a way to count it, count it, review it.',
          why: 'A lead only works if you track it. A simple tally sheet turns a good intention into a weekly number.' }
      ]
    },
    {
      id: 'board', seller: { name: 'Keisha', long: true, hair: '#0d0d0d', skin: '#6b4226' }, name: 'A compelling scoreboard', biz: 'Keisha’s warehouse', sign: 'D3: SCORE', color: '#ca8a04', price: 350,
      concept: {
        title: 'Discipline 3: people play differently when they keep score',
        body: [
          'Watch a pickup game: when nobody keeps score, it’s casual. Start keeping score and everyone plays harder. Teams are the same.',
          'Build a players’ scoreboard, not a coach’s. A coach’s board is a dense spreadsheet. A players’ board is simple, visible to the whole team, shows the lead and the lag, and tells you in five seconds if you’re winning.',
          'Let the team build it. People care about a scoreboard they made.'
        ]
      },
      puzzles: [
        { type: 'sort', prompt: 'Keisha’s WIG: cut picking errors from 2% to 0.5% by May 31. Players’ scoreboard or coach’s scoreboard?',
          buckets: ['Players’', 'Coach’s'],
          items: [['A big chart by the time clock: errors this week vs target', 0], ['A 40-column spreadsheet emailed monthly', 1], ['Green or red: did each shift double-scan every order?', 0], ['A dashboard only managers can log into', 1], ['A whiteboard tally the team updates each shift', 0]],
          hint: 'Can the whole team see it and read it in five seconds?',
          why: 'Players’ boards are simple and in plain sight. Spreadsheets and manager-only dashboards are for coaches, and the team never looks at them.' },
        { type: 'tap', prompt: 'Tap what’s missing from Keisha’s first scoreboard.',
          pnl: { cols: ['On the board?'], rows: [['The WIG: 2% → 0.5% by May 31', ['Yes']], ['Error rate this week', ['Yes']], ['Lead: orders double-scanned', ['No']], ['Posted where the team works', ['Yes']]] },
          answer: 2, hint: 'A good board shows both kinds of measure.',
          why: 'Without the lead measure, the team only sees results after the fact. Showing the lead lets them see today whether they’re doing what wins.' },
        { type: 'choice', prompt: 'Keisha wants a fancy dashboard with 15 charts. What makes a scoreboard compelling?',
          options: ['Anyone can tell in five seconds if the team is winning', 'It has as much data as possible', 'It uses the company’s brand colors', 'Only managers can see it'], answer: 0,
          hint: 'Think of a stadium scoreboard.',
          why: 'A stadium board shows the score and the time left. That’s it. If the team has to study it, they won’t look.' },
        { type: 'number', prompt: 'This week the warehouse picked 8,000 orders with 56 errors. What’s the error rate in percent? (The target is 0.5%.)',
          answer: 0.7, tol: 0.01, unit: '%', hint: '56 ÷ 8,000 × 100.',
          why: '56 ÷ 8,000 = 0.7%. Down from 2%, but not at 0.5% yet. A clear number tells the team exactly how far they have to go.' },
        { type: 'tap', prompt: 'The double-scan lead (target 95% of orders). Tap the first shift the team fell behind.',
          pnl: { chart: true, unit: '%', note: 'Orders double-scanned each shift', cols: ['Scanned'], rows: [['Mon', [97], 'sub'], ['Tue', [96], 'sub'], ['Wed', [95], 'sub'], ['Thu', [81], 'sub'], ['Fri', [78], 'sub'], ['Sat', [96], 'sub']] },
          answer: 3, hint: 'First shift under 95%.',
          why: 'Thursday dropped to 81%. With a visible board, the team sees it that day and fixes it Friday, not at the end of the month.' },
        { type: 'choice', prompt: 'Why should the team build the scoreboard themselves?',
          options: ['They own it and care whether it’s green or red', 'It saves the manager time', 'Managers are bad at drawing', 'It doesn’t matter who builds it'], answer: 0,
          hint: 'Which board would you check more: yours or someone else’s?',
          why: 'When people make the board, it becomes their game. A board handed down from above is just another report.' }
      ]
    },
    {
      id: 'cadence', seller: { name: 'Ravi', hair: '#111', skin: '#a8714a' }, name: 'A cadence of accountability', biz: 'Ravi’s call center', sign: 'D4: CADENCE', color: '#16a34a', price: 400,
      concept: {
        title: 'Discipline 4: the weekly WIG session',
        body: [
          'Once a week, same day and time, the team meets for 20 to 30 minutes about the WIG and nothing else. No whirlwind allowed.',
          'Three parts. Account: each person reports on last week’s commitments. Review the scoreboard: are we winning, what did we learn? Plan: each person makes one or two commitments for this week that will move a lead measure.',
          'People commit to the team, not just the boss, and they choose their own commitments. The leader’s job is to clear the path: remove whatever is blocking someone.'
        ]
      },
      puzzles: [
        { type: 'order', prompt: 'Put Ravi’s weekly WIG session in order.',
          items: ['Account: everyone reports on last week’s commitments', 'Review the scoreboard: are we winning? What did we learn?', 'Plan: clear the path and make new commitments for this week'],
          hint: 'Look back at promises, look at the score, look ahead.',
          why: 'Account, review, plan. Reporting first makes each promise matter; the scoreboard shows what’s working; new commitments keep the leads moving.' },
        { type: 'sort', prompt: 'Ravi’s WIG: raise first-call resolution from 70% to 85%. Strong commitment or weak one?',
          buckets: ['Strong', 'Weak'],
          items: [['I’ll shadow Lee on 5 billing calls by Thursday', 0], ['I’ll try to do better', 1], ['I’ll answer my calls this week', 1], ['I’ll write a cheat sheet for the 3 most common refund issues by Friday', 0], ['I’ll focus on quality', 1]],
          hint: 'Specific, done this week, and aimed at a lead measure, not the whirlwind.',
          why: 'Strong commitments are specific, finished this week and move a lead. “Try harder” can’t be checked and “answer calls” is just the whirlwind.' },
        { type: 'tap', prompt: 'Tap the item that doesn’t belong in the WIG session.',
          pnl: { cols: [], rows: [['Maria: I finished my cheat sheet. Resolution on refunds is up.', []], ['Review: first-call resolution is 76%, up from 74%', []], ['Discuss the new parking rules for the lot', []], ['Jon: this week I’ll shadow Lee on 5 billing calls', []]] },
          answer: 2, hint: 'Which one is whirlwind?',
          why: 'Parking rules are real, but they’re whirlwind. Letting them in turns a 20-minute WIG session into another long staff meeting.' },
        { type: 'choice', prompt: 'Jon missed his commitment because the phones were slammed. What’s the best response?',
          options: ['Respect the whirlwind, but ask how he’ll keep his commitment this week', 'Let it go, the phones matter more', 'Call him out harshly in front of everyone', 'Cancel the WIG session until it’s quieter'], answer: 0,
          hint: 'Be kind about the reason, firm about the promise.',
          why: 'The whirlwind is real, but it’s always there. Acknowledge it, then ask for a plan to keep the promise. That keeps accountability without blame.' },
        { type: 'number', prompt: 'Ravi has 12 people, and each makes 1 commitment a week. Over a 12-week season, how many commitments move the lead measures?',
          answer: 144, tol: 0, unit: '', hint: '12 × 1 × 12.',
          why: '12 × 12 = 144 small actions aimed straight at the WIG. Weekly commitments add up to the change no single meeting could produce.' },
        { type: 'choice', prompt: 'Maria says she can’t write the cheat sheet because she doesn’t have the refund rules. What’s Ravi’s job?',
          options: ['Clear the path: get her the rules this week', 'Tell her to figure it out', 'Write the cheat sheet himself', 'Drop her commitment'], answer: 0,
          hint: 'What can the leader do that the player can’t?',
          why: 'The leader clears the path. Removing a blocker is one of the most valuable commitments a leader can make in the session.' }
      ]
    },
    {
      id: 'season', capstone: true, seller: { name: 'Marcus', hair: '#1a1a1a', skin: '#8d5a3b' }, name: 'The championship season', biz: 'Marcus’s full 4DX season', sign: 'CHAMPIONS', color: '#e0115f', price: 600,
      intro: 'Marcus from the hotel again! The whirlwind beat us last time. This time I want to run all four disciplines for a full season. Coach me?',
      winLine: 'Guest score 8.7! The team rang the bell at the front desk.',
      concept: {
        title: 'Put all four disciplines together',
        body: [
          'Marcus’s hotel guest score is stuck at 7.8 out of 10. You’ll coach him through a full 12-week season.',
          'Use everything: protect time from the whirlwind, pick one WIG written from X to Y by When, choose lead measures, build a players’ scoreboard and run the weekly WIG session.',
          'Expect the whirlwind to fight back. How you respond decides whether the team wins.'
        ]
      },
      puzzles: [
        { type: 'choice', prompt: 'Marcus wants to fix guest scores, cut costs, renovate the lobby and launch a spa. Pick the WIG.',
          options: ['Raise the guest score from 7.8 to 8.5 by September 30', 'All four, written as one big goal', 'Improve the hotel this year', 'Launch the spa, it’s the most exciting'], answer: 0,
          hint: 'One goal, X to Y by When.',
          why: 'One WIG with a start, a finish line and a date. Costs and the lobby keep running in the whirlwind; the spa goes on the “not now” list.' },
        { type: 'sort', prompt: 'Lead or lag for the guest-score WIG?',
          buckets: ['Lead', 'Lag'],
          items: [['Guest score out of 10', 1], ['Guests greeted by name at check-in', 0], ['Rooms inspected before check-in', 0], ['Online review stars', 1], ['Problem guests called back within 1 hour', 0]],
          hint: 'Which can the staff do on today’s shift?',
          why: 'Greeting by name, room inspections and fast call-backs are actions the staff control. Scores and stars come after.' },
        { type: 'tap', prompt: 'Marcus drafted the scoreboard. Tap the part that breaks the five-second rule.',
          pnl: { cols: [], rows: [['Big number: guest score this week vs 8.5 target', []], ['Green/red: % of guests greeted by name', []], ['A 12-tab spreadsheet of every review', []], ['Weeks left in the season', []]] },
          answer: 2, hint: 'Which one would nobody read at a glance?',
          why: 'A 12-tab spreadsheet is a coach’s tool. The players’ board needs the score, the lead and the time left, readable in five seconds.' },
        { type: 'quest', prompt: 'The season is on. At each moment, coach Marcus. Reach 80 momentum to win the championship.',
          meter: 'Momentum', target: 80, good: 15, open: 'Okay coach, week 1. The team is ready!',
          winLine: 'Guest score 8.7! The team rang the bell at the front desk.', loseLine: 'We got close, but the whirlwind wore us down.',
          steps: [
            { when: 'Week 1', event: 'The owner asks Marcus to also take on a cost-cutting project and a lobby redesign “as WIGs.”',
              options: [{ t: 'Keep them in the whirlwind; only the guest score is a WIG', pts: 20, reply: 'One WIG. The team knows exactly what matters.' },
                        { t: 'Make cost-cutting a second WIG', pts: 8, reply: 'Two WIGs is doable, but we’re a bit stretched.' },
                        { t: 'Make all three WIGs', pts: -10, reply: 'Three WIGs. Nobody remembers which one comes first.' }] },
            { when: 'Week 3', event: 'The guest score hasn’t moved. Marcus wants to scrap the plan.',
              options: [{ t: 'Check the lead: are staff greeting guests by name?', pts: 20, reply: 'Only 40% are. That’s what we fix.' },
                        { t: 'Pick a new WIG', pts: -5, reply: 'Starting over… again.' },
                        { t: 'Wait for the score to catch up', pts: 5, reply: 'Waiting feels risky.' }] },
            { when: 'Week 5', event: 'The scoreboard is a spreadsheet nobody opens.',
              options: [{ t: 'Let the front-desk team build a big board by the staff room', pts: 20, reply: 'They drew it themselves. Everyone checks it now.' },
                        { t: 'Email the spreadsheet more often', pts: 0, reply: 'More emails, same nobody reading.' },
                        { t: 'Add more charts to the spreadsheet', pts: -5, reply: 'Now it’s 15 tabs.' }] },
            { when: 'Week 8', event: 'A big conference books the hotel. Everyone is slammed and wants to skip the WIG session.',
              options: [{ t: 'Keep the session: 20 minutes, same time, whirlwind stays out', pts: 20, reply: 'Short and sharp. Everyone left with a commitment.' },
                        { t: 'Skip it just this week', pts: 0, reply: 'One skip turned into two.' },
                        { t: 'Turn it into a 2-hour conference prep meeting', pts: -5, reply: 'The WIG never came up.' }] },
            { when: 'Week 10', event: 'In the WIG session, Ana says the room-inspection lead is blocked: housekeeping has no checklist.',
              options: [{ t: 'Marcus commits to getting her the checklist by Wednesday', pts: 20, reply: 'Path cleared. Inspections hit 95%.' },
                        { t: 'Tell Ana to work around it', pts: 5, reply: 'She tried. Half the rooms got missed.' },
                        { t: 'Drop the inspection lead', pts: -5, reply: 'Complaints about dirty rooms came back.' }] }
          ],
          hint: 'At each moment, ask which discipline fits: focus, leads, scoreboard or cadence.',
          why: 'Each best move used one discipline: focus (week 1), check the lead (week 3), a players’ scoreboard (week 5), keep the cadence (week 8) and clear the path (week 10).' },
        { type: 'number', prompt: 'The guest score went from 7.8 to 8.7 in 12 weeks. How much did it rise per week on average? Round to 2 decimals.',
          answer: 0.08, tol: 0.006, unit: '', hint: '(8.7 − 7.8) ÷ 12.',
          why: '0.9 ÷ 12 = 0.075, about 0.08 a week. Small weekly gains, kept up for a season, beat the target.' },
        { type: 'choice', prompt: 'Last time the whirlwind beat Marcus. What made the difference this season?',
          options: ['All four disciplines: one WIG, lead measures, a players’ scoreboard and a weekly WIG session', 'A bigger budget', 'Hiring new staff', 'Working longer hours'], answer: 0,
          hint: 'Think about every level you just played.',
          why: 'Same team, same whirlwind. Focus, leads, a scoreboard and a weekly rhythm turned a forgotten goal into a win.' }
      ]
    }
  ]
};
