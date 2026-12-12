/* Subject content file: "Set goals and hit them" (Summit).
   Same shape as subjects/pnl.js. Uses S.words, S.cast 'coach', S.art 'peak',
   chart tables with { unit, pre, note } and the 'quest' puzzle type:
     quest – a run of events; each choice adds points { meter, target, good, steps: [{ when, event, options: [{ t, pts, reply }] }], winLine, loseLine }
   Ideas from goal research and well-known methods: specific hard goals (Locke & Latham), lead vs lag measures (4DX),
   12-week chunks (The 12 Week Year), WOOP (Oettingen), if-then plans (Gollwitzer), habits and friction (Atomic Habits),
   "never miss twice". */
window.SUBJECT = {
  id: 'goals',
  title: 'Summit',
  subtitle: 'Learn to set goals and hit them by coaching climbers',
  story: 'You’re a goal coach. Each level a client walks in with a goal and a shaky plan. Fix the plan and they reach the summit. Every summit adds to your altitude.',
  unitNote: '',
  cast: 'coach',
  art: 'peak',
  words: {
    back: 'Back to base camp', next: 'Next climb', practice: 'Practice a random climb', stat1: 'Altitude', closed: 'Summits', list: 'Peaks to climb',
    intro: (n, b) => `Hi, I’m ${n}. Can you help with ${b}?`, passGoal: 'to reach the summit', start: 'Start coaching',
    win: 'Summit reached', capWin: 'Final summit reached', stamp: 'SUMMIT', winLines: ['I couldn’t have done it without you.', 'On to the next one!', 'I actually did it!'],
    joins: (b, v) => `${b}: done${v ? `. You climbed ${v}` : ''}.`,
    capText: '<b>You know how to set a goal and actually hit it.</b> Now try it on one of your own. Daily reviews keep it sharp.',
    failTitle: 'Turned back', failHead: 'Not this time', failLine: 'Let’s rethink the plan and try again.', failNeed: 'to summit', retry: 'Try the climb again',
    nextBtn: 'Next climb', who: 'Client', price: v => v.toLocaleString('en-US') + ' m'
  },
  lines: {
    talk: ['Here’s my plan so far.', 'I really want this one.', 'Tell me where I’m going wrong.', 'Coach, what do you think?'],
    caught: ['Oh, that makes sense!', 'Yes! I can do that.', 'That changes everything.', 'Writing that down.'],
    smug: ['Hmm, I’m not sure that’ll work…', 'Wait, that feels off.', 'That’s what I tried last year.', 'Are you sure, coach?']
  },
  levels: [
    {
      id: 'clear', seller: { name: 'Maya', long: true, hair: '#2b1a10', skin: '#c68b5e' }, name: 'A clear target', biz: 'Maya’s half marathon', sign: 'CLARITY', color: '#e8590c', price: 600,
      concept: {
        title: 'You can’t hit a fuzzy target',
        body: [
          '“Get fit” never ends, so it never starts. A real goal says what exactly, how much (a number) and by when (a date): “Run a half marathon by May 3.”',
          'Hard, specific goals beat “do your best.” Decades of research show people with a clear, stretching target work harder and longer than people told to try their best.',
          'Stretch, but keep it believable. If you don’t think it’s possible, you won’t start.'
        ]
      },
      puzzles: [
        { type: 'tap', prompt: 'Maya wrote four goals. Tap the one she could actually check off as done.',
          pnl: { cols: [], rows: [['Get in better shape', []], ['Run more this year', []], ['Run a half marathon by May 3', []], ['Be healthier and happier', []]] },
          answer: 2, hint: 'Which one has a finish line and a date?',
          why: 'Only “half marathon by May 3” has a clear finish line and a deadline. The others can never be checked off, so they never feel urgent.' },
        { type: 'sort', prompt: 'Clear goal or vague wish?',
          buckets: ['Clear goal', 'Vague wish'],
          items: [['Save $6,000 by December 31', 0], ['Read more', 1], ['Read 24 books this year', 0], ['Grow the business', 1], ['Sign 10 new clients by June 30', 0]],
          hint: 'A clear goal has a number and a date.',
          why: 'Each clear goal has a number and a deadline, so you know exactly when you’ve won. “Read more” and “grow the business” can’t be measured.' },
        { type: 'choice', prompt: 'Maya’s friend wants to “get better at Spanish.” Which rewrite is the best goal?',
          options: ['Pass the B1 Spanish exam by October 1', 'Become fluent in Spanish', 'Practice Spanish as much as I can', 'Learn Spanish someday'], answer: 0,
          hint: 'Which one could you prove you hit, on a specific day?',
          why: 'A B1 exam by October 1 is specific, measurable and dated. “Fluent” has no clear finish line and “someday” has no deadline.' },
        { type: 'order', prompt: 'Rank Maya’s drafts from vaguest (top) to clearest (bottom).',
          items: ['Be healthier', 'Exercise more', 'Run three times a week', 'Run a half marathon in under 2:15 by May 3'],
          hint: 'Each step adds something: an activity, then a number, then a finish line and date.',
          why: 'Each rewrite adds detail: an activity, then a number, then a finish line, a time and a date. The last one tells Maya exactly what winning looks like.' },
        { type: 'number', prompt: 'Maya’s long run is 10 km. A half marathon is 21 km. She has 11 weeks and adds the same distance every week. How many km per week?',
          answer: 1, tol: 0, unit: '', hint: 'Distance to cover ÷ weeks available.',
          why: '21 − 10 = 11 km to add over 11 weeks = 1 km a week. A big goal becomes a small weekly step.' },
        { type: 'choice', prompt: 'Two runners with the same fitness. Sam’s goal is “do my best.” Maya’s is “half marathon under 2:15 by May 3.” Who most likely trains harder?',
          options: ['Maya: a specific, hard target pulls more effort', 'Sam: no pressure means more fun', 'Same, goals don’t change effort', 'Sam: “best” is higher than any number'], answer: 0,
          hint: 'How does Sam know when “best” is good enough?',
          why: '“Do your best” lets you stop whenever it feels hard enough. A specific, hard target shows you the gap, and people work to close it.' }
      ]
    },
    {
      id: 'lead', seller: { name: 'Dev', hair: '#111', skin: '#a8714a' }, name: 'Lead vs lag', biz: 'Dev’s side business', sign: 'LEVERS', color: '#2563eb', price: 900,
      concept: {
        title: 'Steer by what you control',
        body: [
          'A lag measure is the result: revenue, weight, race time. It tells you if you got there, but only after it’s too late to change.',
          'A lead measure is an action you control that drives the result: sales calls made, workouts done, pages written.',
          'Set the goal as a lag. Run your week on the lead. If the result stalls, first check: did I actually do the lead?'
        ]
      },
      puzzles: [
        { type: 'sort', prompt: 'Is each one a lead (an action you control) or a lag (the result)?',
          buckets: ['Lead', 'Lag'],
          items: [['Monthly revenue', 1], ['Sales calls made each day', 0], ['Weight on the scale', 1], ['Workouts done this week', 0], ['Pages written per day', 0], ['Book published', 1]],
          hint: 'Could you do it today, just by deciding to?',
          why: 'Calls, workouts and pages are actions you can do today. Revenue, weight and a published book are results that follow those actions.' },
        { type: 'slider', prompt: 'Dev wants $5,000 a month. 1 in 5 calls books a meeting, 1 in 4 meetings buys, and a sale is $500. Drag his calls per week until revenue hits $5,000.',
          inputs: [{ k: 'c', label: 'Calls per week', min: 10, max: 100, step: 5, start: 20 }],
          rows: [['m', 'Meetings a month', 'c*4*0.2', 'in', 'n'], ['s', 'Sales a month', 'c*4*0.2*0.25', 'in', 'n'], ['r', 'Revenue a month ($)', 'c*4*0.2*0.25*500', 'sub', 'n']],
          target: { k: 'r', min: 4999, max: 5001 }, hint: 'Each call is worth $500 × 0.2 × 0.25 = $25. There are 4 weeks in a month.',
          why: '50 calls a week is 200 a month, which makes 40 meetings, 10 sales and $5,000. Now Dev has a number he can hit every single week.' },
        { type: 'choice', prompt: 'Dev’s revenue has been flat for two months. What should he check first?',
          options: ['Whether he actually made his 50 calls each week', 'Whether the goal is too high', 'Whether he should wait a few more months', 'Whether to change his whole business'], answer: 0,
          hint: 'Start with the thing he controls.',
          why: 'Check the lead first. If he made the calls and revenue still stalled, then adjust the plan. Usually the lead activity quietly slipped.' },
        { type: 'tap', prompt: 'Revenue dropped in month two. Tap the first week where the real problem started.',
          pnl: { chart: true, unit: '', note: 'Sales calls Dev made each week', cols: ['Calls'], rows: [['Week 1', [52], 'sub'], ['Week 2', [48], 'sub'], ['Week 3', [50], 'sub'], ['Week 4', [18], 'sub'], ['Week 5', [15], 'sub'], ['Week 6', [51], 'sub']] },
          answer: 3, hint: 'Look for the first week the lead measure fell well under 50.',
          why: 'Calls collapsed in week 4. Revenue only showed it weeks later. Watching the lead measure would have flagged it right away.' },
        { type: 'choice', prompt: 'Why is “make 10 calls a day” better to focus on each morning than “earn $5,000 this month”?',
          options: ['He can do it today, and it drives the result', 'It’s a smaller number, so it feels easier', 'Revenue doesn’t really matter', 'Calls are easier to show the boss'], answer: 0,
          hint: 'Which one can he change before lunch?',
          why: 'You can’t “do” $5,000 today, but you can make 10 calls. Lead measures turn a goal into today’s to-do.' },
        { type: 'number', prompt: 'Dev gets better at selling: now 1 in 20 calls becomes a $500 sale. How many calls a month for $5,000?',
          answer: 200, tol: 0, unit: '', hint: 'How many sales does he need? Then multiply by 20.',
          why: '$5,000 ÷ $500 = 10 sales. 10 × 20 = 200 calls a month, about 50 a week.' }
      ]
    },
    {
      id: 'chunks', seller: { name: 'Priya', long: true, hair: '#1b1b1b', skin: '#b9825a' }, name: 'Break it down', biz: 'Priya’s first novel', sign: '12 WEEKS', color: '#7c3aed', price: 1100,
      concept: {
        title: 'Work backwards to today',
        body: [
          'A year feels like forever, so nothing feels urgent today. Big goals die from “I’ll start next week.”',
          'Work backwards: the goal → 12-week chunks → a weekly target → what you do today. Twelve weeks is close enough to feel urgent and long enough to get real work done.',
          'Every milestone needs its own clear finish line, so you know if you’re on track.'
        ]
      },
      puzzles: [
        { type: 'order', prompt: 'Plan Priya’s book backwards. Tap from the biggest goal down to today.',
          items: ['A 60,000-word draft by December 31', '15,000 words this quarter', '1,250 words this week', '250 words before work today'],
          hint: 'Year, then quarter, then week, then day.',
          why: 'The year goal splits into quarters, then weeks, then today. Each level is the one above divided down, so today’s 250 words adds up to the book.' },
        { type: 'number', prompt: '60,000 words, 48 writing weeks. How many words a week?',
          answer: 1250, tol: 0, unit: '', hint: '60,000 ÷ 48.',
          why: '60,000 ÷ 48 = 1,250 words a week. About one page a day, five days a week.' },
        { type: 'choice', prompt: 'Priya gave herself a whole year. By March she’d written 2,000 words. What most likely went wrong?',
          options: ['The deadline was so far away that nothing felt urgent today', 'She isn’t talented enough', 'She needed to wait for inspiration', '60,000 words is impossible'], answer: 0,
          hint: 'How urgent does December feel in January?',
          why: 'With a year-long deadline, every single day feels optional. Short chunks with weekly targets make today count.' },
        { type: 'slider', prompt: 'Priya writes 5 days a week. Drag her words per session until she finishes the 15,000-word quarter in 12 weeks.',
          inputs: [{ k: 'w', label: 'Words per session', min: 100, max: 600, step: 25, start: 150 }],
          rows: [['wk', 'Words per week', 'w*5', 'in', 'n'], ['q', 'Words in 12 weeks', 'w*5*12', 'sub', 'n']],
          target: { k: 'q', min: 15000, max: 15000 }, hint: '15,000 ÷ 12 weeks ÷ 5 days.',
          why: '250 words × 5 days × 12 weeks = 15,000. One short session a day finishes a quarter of the book.' },
        { type: 'tap', prompt: 'Tap the milestone that’s too fuzzy to check off.',
          pnl: { cols: ['Due'], rows: [['Outline all 20 chapters', ['Jan 31']], ['Draft chapters 1 to 5', ['Mar 31']], ['Make good progress on the middle', ['Jun 30']], ['Full first draft', ['Dec 31']]] },
          answer: 2, hint: 'On June 30, could she say yes or no for sure?',
          why: '“Good progress” can’t be checked. “Draft chapters 6 to 12 by June 30” could. Each milestone needs a yes-or-no finish line.' },
        { type: 'choice', prompt: 'Priya misses one week by 400 words. What’s the best move?',
          options: ['Add 200 words to each of the next two weeks', 'Give up on weekly targets, they don’t work', 'Restart the whole plan next month', 'Ignore it and catch up in December'], answer: 0,
          hint: 'Small slip, small fix.',
          why: 'Spread a small miss over the next couple of weeks and keep going. Restarting or ignoring it turns one slip into a lost quarter.' }
      ]
    },
    {
      id: 'woop', seller: { name: 'Jamal', hair: '#0d0d0d', skin: '#6b4226' }, name: 'Why and obstacles', biz: 'Jamal’s certification', sign: 'WOOP', color: '#0d9488', price: 1300,
      concept: {
        title: 'Picture the wall, then plan for it',
        body: [
          'Only daydreaming about the result can actually lower effort: your brain feels like it already got there.',
          'Use WOOP. Wish: the goal. Outcome: the best result, your real why. Obstacle: the thing inside you most likely to stop you. Plan: “If that obstacle shows up, then I will…”',
          'A strong why is your own reason, not someone else’s.'
        ]
      },
      puzzles: [
        { type: 'order', prompt: 'Put Jamal’s WOOP in order.',
          items: ['Wish: pass the PMP exam by June 15', 'Outcome: lead bigger projects and earn 15% more', 'Obstacle: I’m wiped out after work and scroll my phone', 'Plan: if it’s 8 pm, then my phone goes in a drawer and I open the study app'],
          hint: 'W, O, O, P.',
          why: 'Wish, Outcome, Obstacle, Plan. The order matters: feel the why first, then face the obstacle, then plan around it.' },
        { type: 'choice', prompt: 'Which obstacle is the most useful one for Jamal to plan for?',
          options: ['I get tired at night and scroll my phone', 'The economy might change', 'The exam might be cancelled', 'My boss might move away'], answer: 0,
          hint: 'Which one is inside his control and likely to happen this week?',
          why: 'The best obstacle is inside you and likely: tiredness, phone, doubt. You can plan for that. You can’t plan away the economy.' },
        { type: 'sort', prompt: 'Is each reason Jamal’s own why, or someone else’s?',
          buckets: ['His own why', 'Someone else’s'],
          items: [['I want to lead bigger projects', 0], ['My mom thinks I should', 1], ['I want enough to buy a house', 0], ['Everyone on LinkedIn has it', 1], ['I want to prove I can finish something hard', 0]],
          hint: 'Would he still want it if nobody ever found out?',
          why: 'Reasons you own keep you going on tired nights. Reasons borrowed from others fade the first time the work gets boring.' },
        { type: 'choice', prompt: 'Two people want to get fit. A spends 10 minutes picturing how great she’ll look. B pictures the result, then the obstacle (skipping when tired), then makes a plan. Who sticks with it?',
          options: ['B, who pictured the obstacle and planned for it', 'A, positive thinking wins', 'Both the same', 'Neither, motivation never lasts'], answer: 0,
          hint: 'Who is ready when the tired evening comes?',
          why: 'Studies on mental contrasting show B wins. Pure fantasy feels good but drains drive. Contrasting the dream with the obstacle builds a plan for the hard moment.' },
        { type: 'tap', prompt: 'Here’s another client’s WOOP. Tap the weakest part.',
          pnl: { cols: [], rows: [['Wish: run a 5K by April 1', []], ['Outcome: feel strong and keep up with my kids', []], ['Obstacle: bad luck', []], ['Plan: if it rains, then I do the treadmill', []]] },
          answer: 2, hint: 'Which part can’t be planned for?',
          why: '“Bad luck” isn’t something you can plan around. A real obstacle is specific and inner, like “I hit snooze when it’s cold.”' },
        { type: 'choice', prompt: 'Why does WOOP name an obstacle instead of just staying positive?',
          options: ['Naming it lets you plan for it before it shows up', 'It lowers your hopes so you’re not disappointed', 'It gives you an excuse to quit', 'It doesn’t matter, positivity is enough'], answer: 0,
          hint: 'What happens when the obstacle arrives and you have no plan?',
          why: 'Obstacles always show up. If you’ve already decided what to do, you just follow the plan instead of negotiating with yourself.' }
      ]
    },
    {
      id: 'systems', seller: { name: 'Lena', long: true, hair: '#d9a441', skin: '#f3cfb3' }, name: 'If-then plans', biz: 'Lena’s workout habit', sign: 'IF-THEN', color: '#db2777', price: 1600,
      concept: {
        title: 'Willpower runs out. Systems don’t.',
        body: [
          'An if-then plan ties an action to a cue: “If it’s 7 am Monday, then I put on my running shoes.” People who write these follow through far more often.',
          'Make the good action easy (gear ready, in plain sight) and the bad one hard (out of the house, out of reach).',
          'Start tiny. A two-minute version you actually do beats an hour you skip. Grow it later.'
        ]
      },
      puzzles: [
        { type: 'choice', prompt: 'Which plan is most likely to actually happen?',
          options: ['If it’s 6:30 am Mon, Wed or Fri, then I put on the gym clothes I laid out the night before', 'I’ll work out when I feel motivated', 'I’ll try to exercise more this week', 'I’ll go to the gym whenever I have time'], answer: 0,
          hint: 'Which one has a when, a where, and no decision left to make?',
          why: 'The if-then plan has a cue (6:30 am), a day and a first step, with gear ready. The others wait for motivation, which rarely shows up on time.' },
        { type: 'sort', prompt: 'Lena wants to run before work. Does each setup make it easier or harder?',
          buckets: ['Easier', 'Harder'],
          items: [['Gym bag packed by the front door', 0], ['Running shoes in a basement closet', 1], ['A friend waiting at the corner at 7 am', 0], ['Phone in bed for late-night scrolling', 1], ['Clothes laid out the night before', 0]],
          hint: 'Count the steps and decisions between waking up and running.',
          why: 'Fewer steps and a friend waiting make it easy. Hidden shoes and late scrolling add friction and kill the morning.' },
        { type: 'tap', prompt: 'Tap the plan that’s missing its “if.”',
          pnl: { cols: [], rows: [['If I finish my morning coffee, then I do 10 push-ups', []], ['If it’s Monday at 7 am, then I go for a run', []], ['I will stretch more', []], ['If I park at work, then I take the stairs', []]] },
          answer: 2, hint: 'Which one has no cue that tells her when?',
          why: '“Stretch more” has no cue, so it never fires. “If I brush my teeth, then I stretch for 2 minutes” would.' },
        { type: 'order', prompt: 'Grow Lena’s habit. Tap from week 1 down to week 10.',
          items: ['Put on running shoes and walk 2 minutes', 'Walk 10 minutes', 'Jog 10 minutes', 'Run 30 minutes'],
          hint: 'Start so small she can’t say no.',
          why: 'First make showing up automatic, then add effort. A habit that exists can be grown; one that’s too big on day one never starts.' },
        { type: 'number', prompt: 'Lena planned 4 workouts a week for 12 weeks and did 39. What percent did she hit? Round to a whole number.',
          answer: 81, tol: 0.5, unit: '%', hint: '39 ÷ (4 × 12).',
          why: '39 ÷ 48 = 81%. Not perfect, and that’s fine. 39 workouts is far more than the zero she managed with “when I feel like it.”' },
        { type: 'choice', prompt: 'Lena also wants to stop snacking at night. What’s the strongest move?',
          options: ['Don’t keep chips in the house', 'Promise herself to use more willpower', 'Keep chips on the counter to test herself', 'Eat them, but feel guilty after'], answer: 0,
          hint: 'Friction beats willpower.',
          why: 'Remove the cue and add friction. If the chips aren’t there, there’s no fight to win at 10 pm.' }
      ]
    },
    {
      id: 'focus', seller: { name: 'Sam', hair: '#8a4b20', skin: '#f0c19c' }, name: 'Focus', biz: 'Sam’s seven goals', sign: 'FOCUS', color: '#ca8a04', price: 1900,
      concept: {
        title: 'One or two goals at a time',
        body: [
          'Every goal you add takes time and attention from the others. Seven goals at once usually means seven half-finished ones.',
          'Pick one or two that matter most this season. Put the rest on a “not now” list, so saying no feels like “later,” not “never.”',
          'Within your goal, a few actions drive most of the results. Find them and do those first.'
        ]
      },
      puzzles: [
        { type: 'slider', prompt: 'Sam has 10 free hours a week. A goal needs at least 4 hours a week to really move. Drag how many goals he works on until each gets enough.',
          inputs: [{ k: 'g', label: 'Goals at once', min: 1, max: 7, step: 1, start: 7 }],
          rows: [['t', 'Free hours a week', '10', 'in', 'n'], ['h', 'Hours per goal', '10/g', 'sub', 'n']],
          target: { k: 'h', min: 4, max: 10 }, hint: '10 hours ÷ goals has to be at least 4.',
          why: 'With 7 goals each gets about 1.4 hours: nothing moves. Two goals get 5 hours each and actually finish.' },
        { type: 'sort', prompt: 'Sam’s one goal this season: get promoted by June. Focus now, or the “not now” list?',
          buckets: ['Focus now', 'Not now'],
          items: [['Finish the leadership course his boss asked for', 0], ['Learn guitar', 1], ['Lead the Q2 project', 0], ['Renovate the kitchen', 1], ['Start a podcast', 1]],
          hint: 'Does it move the promotion forward?',
          why: 'The course and the Q2 project move the promotion. The rest are good goals for later, written down so they aren’t lost.' },
        { type: 'choice', prompt: 'A friend asks Sam to co-host a podcast. It sounds fun. Best reply?',
          options: ['“Not now. Ask me again in July.”', '“Yes, I’ll squeeze it in.”', '“Yes, but only 2 hours a week.”', '“Never ask me again.”'], answer: 0,
          hint: 'Protect the goal without slamming the door.',
          why: 'A clear “not now” protects the promotion and keeps the friendship. Squeezing it in steals the hours the main goal needs.' },
        { type: 'tap', prompt: 'Tap the task most likely to get Sam promoted.',
          pnl: { cols: [], rows: [['Answering every email within 5 minutes', []], ['Leading the Q2 project his boss cares about', []], ['Reorganizing his desktop folders', []], ['Going to every optional meeting', []]] },
          answer: 1, hint: 'Which one would his boss notice in his review?',
          why: 'A few actions drive most results. Delivering the project his boss cares about outweighs a hundred fast email replies.' },
        { type: 'number', prompt: 'Sam cuts from 7 goals to 2. With 10 free hours, how many hours a week does each goal get now?',
          answer: 5, tol: 0, unit: '', hint: '10 ÷ 2.',
          why: '10 ÷ 2 = 5 hours each, more than three times what each got before.' },
        { type: 'choice', prompt: 'Why does focusing on one or two goals usually get more done than chasing seven?',
          options: ['Time and attention are limited; spread thin, nothing reaches the finish line', 'Fewer goals means less ambition', 'Seven goals are fine if you’re motivated', 'Focus only matters for big companies'], answer: 0,
          hint: 'What happens to each goal’s share of the week?',
          why: 'Your week is fixed. Finishing two goals, then picking the next two, beats having seven forever “in progress.”' }
      ]
    },
    {
      id: 'review', seller: { name: 'Ana', long: true, hair: '#4a2c1a', skin: '#e2a878' }, name: 'Track and bounce back', biz: 'Ana’s emergency fund', sign: 'REVIEW', color: '#16a34a', price: 2300,
      concept: {
        title: 'Scoreboard, weekly review, never miss twice',
        body: [
          'Keep a scoreboard you can read in five seconds: a chart on the fridge, Xs on a calendar.',
          'Every week, take 15 minutes: Did I hit my numbers? What worked? What got in the way? What’s the plan for next week?',
          'You will slip. The rule is never miss twice: one miss is an accident, two in a row is the start of a new habit. Change the plan before you give up on the goal.'
        ]
      },
      puzzles: [
        { type: 'tap', prompt: 'Ana’s target is $500 a month. Tap the month her review should have caught the slip.',
          pnl: { chart: true, unit: '', pre: '$', note: 'Saved each month', cols: ['Saved'], rows: [['Jan', [500], 'sub'], ['Feb', [500], 'sub'], ['Mar', [480], 'sub'], ['Apr', [120], 'sub'], ['May', [90], 'sub'], ['Jun', [500], 'sub']] },
          answer: 3, hint: 'March is close enough. Which month is a real miss?',
          why: 'April was the first real miss. Caught then, she could have fixed it in May instead of missing twice.' },
        { type: 'number', prompt: 'Ana needs $6,000 in 12 months. After 6 months she has $2,190. How much per month for the last 6?',
          answer: 635, tol: 0, unit: '$', hint: 'What’s left ÷ months left.',
          why: '$6,000 − $2,190 = $3,810. $3,810 ÷ 6 = $635 a month. Tracking tells you the new number before it’s too late.' },
        { type: 'choice', prompt: 'Ana missed April. What does “never miss twice” tell her to do?',
          options: ['Save something in May, even a smaller amount', 'Accept that the plan failed', 'Wait until January to restart', 'Double May’s target to punish herself'], answer: 0,
          hint: 'Keep the chain from breaking twice.',
          why: 'A small save in May keeps her identity as “someone who saves.” Two misses in a row is how goals quietly die.' },
        { type: 'order', prompt: 'Put Ana’s 15-minute weekly review in order.',
          items: ['Check the scoreboard: did I hit last week’s number?', 'Ask what worked and what got in the way', 'Change one thing in the plan', 'Put next week’s actions in the calendar'],
          hint: 'Look, learn, adjust, schedule.',
          why: 'Look at the facts, learn from them, adjust one thing, then lock next week into the calendar so it actually happens.' },
        { type: 'sort', prompt: 'Good scoreboard or bad scoreboard?',
          buckets: ['Good', 'Bad'],
          items: [['A jar chart on the fridge she colors in every Friday', 0], ['A spreadsheet she opens once a year', 1], ['The savings total she checks every Sunday', 0], ['A general feeling of “doing okay”', 1], ['A calendar where she marks each week she saved', 0]],
          hint: 'Can she see it often, in five seconds?',
          why: 'Good scoreboards are simple, visible and checked often. A yearly spreadsheet or a feeling can’t warn you in time.' },
        { type: 'choice', prompt: 'Ana’s rent goes up $200 a month. She can’t save $635 anymore. Best move?',
          options: ['Keep the $6,000 goal and move the date out three months', 'Drop the goal for good', 'Stop tracking so it doesn’t stress her', 'Pretend nothing changed'], answer: 0,
          hint: 'Change the plan, not the reason she started.',
          why: 'Life changes, so the plan changes. A later date keeps the goal alive. Quitting or not looking just hides the problem.' }
      ]
    },
    {
      id: 'sprint', capstone: true, seller: { name: 'Rosie', long: true, hair: '#7a3e1d', skin: '#f1c7a5' }, name: 'The 12-week sprint', biz: 'Rosie’s online orders', sign: 'SUMMIT', color: '#e0115f', price: 3000,
      intro: 'Rosie from the bakery here! I want online orders to take off. Can you coach me for 12 weeks?',
      winLine: '104 orders! I’m framing that chart.',
      concept: {
        title: 'Put it all together',
        body: [
          'Rosie wants her bakery’s online orders to grow. You’ll coach her through a full 12-week sprint.',
          'Use everything: a clear target, lead measures, a plan broken into weeks, obstacles planned for, if-then habits, focus, and weekly reviews.',
          'Setbacks will happen. How you respond decides whether she reaches the summit.'
        ]
      },
      puzzles: [
        { type: 'choice', prompt: 'Rosie’s goal: “grow online sales.” Pick the best rewrite.',
          options: ['100 online orders a month by March 31', 'Get a lot more online orders', 'Be the best bakery online', 'Grow online sales as fast as possible'], answer: 0,
          hint: 'Number and date.',
          why: '100 orders a month by March 31 is clear, measurable and dated. Now every week can be checked against it.' },
        { type: 'sort', prompt: 'Lead or lag for Rosie’s goal?',
          buckets: ['Lead', 'Lag'],
          items: [['Online orders per month', 1], ['Instagram posts per week', 0], ['Emails sent to past customers', 0], ['Monthly online revenue', 1], ['Free-delivery flyers handed out', 0]],
          hint: 'Which can Rosie do tomorrow morning?',
          why: 'Posts, emails and flyers are actions she controls. Orders and revenue are the results they produce.' },
        { type: 'number', prompt: 'Rosie gets 25 online orders a month now. To reach 100 in 3 months, growing by the same amount each month, how many more orders each month?',
          answer: 25, tol: 0, unit: '', hint: '(100 − 25) ÷ 3.',
          why: '75 more orders over 3 months is 25 more each month: 50, then 75, then 100. Monthly milestones she can check.' },
        { type: 'tap', prompt: 'Rosie’s if-then plans. Tap the weak one.',
          pnl: { cols: [], rows: [['If it’s Monday at 9 am, then I post the week’s specials', []], ['If an order comes in, then I send a thank-you coupon', []], ['I’ll do more marketing when things are slow', []], ['If it’s Friday at 3 pm, then I email past customers', []]] },
          answer: 2, hint: 'Which one has no clear cue?',
          why: '“When things are slow” never comes for a busy baker. A fixed time cue makes the action automatic.' },
        { type: 'quest', prompt: 'The sprint is on. At each check-in, coach Rosie. Reach 80 momentum to hit her goal.',
          meter: 'Momentum', target: 80, good: 15, open: 'Okay coach, week 1. Let’s go!',
          winLine: '104 orders! I’m framing that chart.', loseLine: 'We got close, but I ran out of steam.',
          steps: [
            { when: 'Week 1', event: 'Rosie is fired up. She also wants to launch catering, a podcast and a new menu this quarter.',
              options: [{ t: 'Put them on a “not now” list; online orders only', pts: 20, reply: 'One thing. I can already feel the focus.' },
                        { t: 'Add catering too, it’s related', pts: 5, reply: 'Two things… I’m a bit stretched.' },
                        { t: 'Do it all while the energy is high', pts: -10, reply: 'Week one and I’m already drowning.' }] },
            { when: 'Week 3', event: 'Orders haven’t moved yet. Rosie wants to quit Instagram.',
              options: [{ t: 'Check the lead first: is she posting the planned 5 times a week?', pts: 20, reply: 'Oh. I’ve posted twice a week. Fixing that.' },
                        { t: 'Switch to TikTok right away', pts: 5, reply: 'New app, starting from zero again…' },
                        { t: 'Lower the goal to 50 orders', pts: -5, reply: 'That feels like giving up already.' }] },
            { when: 'Week 6', event: 'The oven broke. She missed a whole week of posts and emails.',
              options: [{ t: 'Never miss twice: do a small version this week', pts: 20, reply: 'One post and one email. Back on the chain.' },
                        { t: 'Double everything next week to catch up', pts: 8, reply: 'I burnt out by Wednesday.' },
                        { t: 'Write off the month and restart in week 10', pts: -5, reply: 'Four weeks gone…' }] },
            { when: 'Week 8', event: 'After closing every night, Rosie is too tired to post.',
              options: [{ t: 'If-then: if it’s 9 am with coffee, then she posts. Batch photos on Mondays.', pts: 20, reply: 'Morning posts with coffee. So much easier.' },
                        { t: 'Hire an agency for $3,000', pts: 5, reply: 'Pricey, and they don’t know my bread.' },
                        { t: 'Just try harder at night', pts: 0, reply: 'I tried. I fell asleep on the couch.' }] },
            { when: 'Week 10', event: 'Weekly review: 70 orders a month. Emails bring 3 times more orders than posts.',
              options: [{ t: 'Move time from posts to emails for the last two weeks', pts: 20, reply: 'More emails it is. They work!' },
                        { t: 'Keep everything exactly the same', pts: 8, reply: 'Steady… but is it enough?' },
                        { t: 'Change the goal to 70 and relax', pts: -5, reply: 'So close, and we stopped?' }] }
          ],
          hint: 'At every check-in, ask: which lesson fits? Focus, lead measures, never miss twice, if-then, weekly review.',
          why: 'Each best answer used a lesson: focus (week 1), check the lead (week 3), never miss twice (week 6), if-then (week 8) and weekly review (week 10).' },
        { type: 'choice', prompt: 'Rosie hit 104 orders a month. What made the difference?',
          options: ['A clear target, lead measures, if-then plans and weekly reviews', 'Luck with the algorithm', 'Working longer hours every day', 'A bigger marketing budget'], answer: 0,
          hint: 'Think about every level you just played.',
          why: 'The system did it: a clear target, actions she controlled, habits tied to cues, focus, and weekly course-correcting. That’s goal setting that works.' }
      ]
    }
  ]
};
