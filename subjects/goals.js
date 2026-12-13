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

/* ---------- More puzzles: each level draws from its puzzles plus these, so replays and reviews rotate.
   gen: R => puzzle builds fresh numbers every time. take: n shows n items from a bigger sort bank. ---------- */
(function () {
  const M = {
    clear: [
      { gen: R => { const w = R.rnd(6, 16), start = R.rnd(3, 12), step = R.pick([1, 2, 3]), goal = start + w * step;
        return { type: 'number', prompt: `A client can do ${start} push-ups. Her goal is ${goal} in ${w} weeks, adding the same number every week. How many more push-ups each week?`, answer: step, tol: 0, unit: '',
          hint: 'Gap to close ÷ weeks.', why: `${goal} − ${start} = ${goal - start} to add over ${w} weeks = ${step} a week. A big target becomes a small weekly step.` }; } },
      { type: 'sort', take: 5, prompt: 'More drafts from Maya’s running group. Clear goal or vague wish?', buckets: ['Clear goal', 'Vague wish'],
        items: [['Run 5 km in under 30 minutes by June 1', 0], ['Pay off the $4,000 card by September 30', 0], ['Publish 12 blog posts by March 31', 0], ['Lose 8 kg by July 15', 0], ['Land 3 new clients this quarter', 0],
          ['Be more organized', 1], ['Spend less money', 1], ['Get serious about writing', 1], ['Be a better leader', 1], ['Travel more', 1]],
        hint: 'Could you prove on a specific day that you hit it?', why: 'Clear goals have a number and a date, so you know when you’ve won. Vague wishes never finish, so they never feel urgent.' },
      { type: 'choice', prompt: 'Maya’s coworker wants to “save more money.” Which rewrite is the best goal?',
        options: ['Save $3,000 for an emergency fund by December 31', 'Save as much as I can', 'Stop wasting money', 'Be better with money this year'], answer: 0,
        hint: 'Look for a number and a date.', why: 'Only the first has a number and a deadline. The others can’t be measured, so there’s no day you can say “done.”' },
      { type: 'choice', prompt: 'Maya can run 10 km. Which target will push her hardest while still feeling possible?',
        options: ['A half marathon in 12 weeks', 'A 10 km run next weekend', 'An ultramarathon next month', 'Whatever distance feels good'], answer: 0,
        hint: 'Hard enough to stretch, not so hard she won’t start.', why: 'A half marathon in 12 weeks is a real stretch but believable. 10 km is too easy, an ultra next month feels impossible, and “whatever feels good” has no target.' }
    ],
    lead: [
      { gen: R => { const rate = R.pick([4, 5, 8, 10]), val = R.pick([250, 400, 500, 1000]), sales = R.rnd(4, 10), goal = sales * val;
        return { type: 'number', prompt: `Dev wants $${goal.toLocaleString('en-US')} a month. 1 in ${rate} calls becomes a sale worth $${val}. How many calls a month does he need?`, answer: sales * rate, tol: 0, unit: '',
          hint: `Sales needed: $${goal.toLocaleString('en-US')} ÷ $${val}. Then times ${rate}.`, why: `$${goal.toLocaleString('en-US')} ÷ $${val} = ${sales} sales. ${sales} × ${rate} calls = ${sales * rate} calls. That’s the lead he controls every day.` }; } },
      { type: 'sort', take: 5, prompt: 'Lead (an action you control) or lag (the result)?', buckets: ['Lead', 'Lag'],
        items: [['Calls made each day', 0], ['Workouts done this week', 0], ['Pages written each morning', 0], ['Follow-up emails sent', 0], ['Healthy dinners cooked', 0],
          ['Monthly revenue', 1], ['Weight on the scale', 1], ['Race time', 1], ['Books sold', 1], ['Clients signed', 1]],
        hint: 'Can you simply decide to do it today?', why: 'Leads are actions you can choose to do today. Lags are results that show up later, after it’s too late to change them.' },
      { type: 'choice', prompt: 'Dev’s friend wants to lose 10 kg. Which is the best lead measure to track every day?',
        options: ['Minutes walked each day', 'Kilograms lost this month', 'Clothing size', 'How fit he feels'], answer: 0,
        hint: 'Which one can he do today, no matter what the scale says?', why: 'Minutes walked is an action he controls today. Kilograms and clothing size are lags: they report the result after the fact.' },
      { type: 'tap', prompt: 'Dev’s weekly plan. Tap the one that’s a lag, not a lead.',
        pnl: { cols: [], rows: [['Make 50 calls', []], ['Send 10 proposals', []], ['Earn $5,000', []], ['Follow up with every lead in 24 hours', []]] },
        answer: 2, hint: 'Which one can’t he just do?', why: '“Earn $5,000” is the result. The calls, proposals and follow-ups are actions he controls that drive it.' }
    ],
    chunks: [
      { gen: R => { const wk = R.pick([10, 12, 16, 20, 24]), per = R.rnd(5, 30) * 100, total = wk * per;
        return { type: 'number', prompt: `A ${total.toLocaleString('en-US')}-word book, written over ${wk} weeks. How many words a week?`, answer: per, tol: 0, unit: '',
          hint: 'Total ÷ weeks.', why: `${total.toLocaleString('en-US')} ÷ ${wk} = ${per.toLocaleString('en-US')} words a week. That’s a number she can check every Friday.` }; } },
      { gen: R => { const days = R.pick([4, 5, 6]), wk = R.pick([10, 12]), per = R.rnd(3, 12) * 50, total = per * days * wk;
        return { type: 'number', prompt: `Priya writes ${days} days a week for ${wk} weeks and wants ${total.toLocaleString('en-US')} words. How many words per writing day?`, answer: per, tol: 0, unit: '',
          hint: `Writing days: ${days} × ${wk}. Then total ÷ days.`, why: `${days} × ${wk} = ${days * wk} writing days. ${total.toLocaleString('en-US')} ÷ ${days * wk} = ${per} words a day.` }; } },
      { type: 'tap', prompt: 'Priya’s 12-week milestones. Tap the one she can actually check off.',
        pnl: { cols: [], rows: [['Make good progress on the book', []], ['Finish chapters 1–5 (15,000 words) by March 31', []], ['Get into a writing groove', []], ['Work on the middle part', []]] },
        answer: 1, hint: 'A milestone needs a finish line and a date.', why: 'Only “chapters 1–5 by March 31” has a clear finish line and a date, so she’ll know if she’s on track.' },
      { type: 'choice', prompt: 'Why do 12-week chunks beat one-year plans?',
        options: ['The deadline is close enough to feel urgent today', 'You can do less total work', 'A year is too short for big goals', 'Plans don’t matter if you’re motivated'], answer: 0,
        hint: 'How urgent does December feel in January?', why: 'With a year, there’s always “next month.” Twelve weeks puts the deadline close enough that today matters.' }
    ],
    woop: [
      { type: 'sort', take: 5, prompt: 'Is each obstacle inside Jamal (useful to plan for) or outside his control?', buckets: ['Inside him', 'Outside'],
        items: [['Scrolling his phone instead of studying', 0], ['Feeling too tired after work', 0], ['Doubting he’s smart enough', 0], ['Saying yes to every invite', 0], ['Putting off the hard chapters', 0],
          ['The exam date changes', 1], ['A power cut', 1], ['His boss adds a project', 1], ['The test center is far away', 1]],
        hint: 'WOOP looks for the obstacle in you.', why: 'WOOP plans for inner obstacles, the habits and feelings most likely to stop you, because those are the ones you can plan a response to.' },
      { type: 'choice', prompt: 'Jamal’s obstacle: “I get home tired and turn on the TV.” Which is the best WOOP plan?',
        options: ['If I get home tired, then I study 20 minutes before the TV goes on', 'Try harder to want it', 'Get rid of the TV forever', 'Study when I feel like it'], answer: 0,
        hint: 'A plan has an if and a then.', why: 'An if-then plan names the exact moment (home tired) and the exact action (20 minutes first). “Try harder” isn’t a plan.' },
      { type: 'order', prompt: 'Put this client’s WOOP in order: she wants to run a 10K.',
        items: ['Wish: run a 10K by October', 'Outcome: feel strong and proud crossing the line', 'Obstacle: I hit snooze on cold mornings', 'Plan: if the alarm rings, then I put my feet on the floor and my shoes on'],
        hint: 'W-O-O-P.', why: 'Wish, Outcome, Obstacle, Plan. Picture the result, then the wall, then exactly how you’ll get over it.' },
      { type: 'tap', prompt: 'Tap the strongest “why” for Jamal’s certification.',
        pnl: { cols: [], rows: [['My boss said I should', []], ['Everyone at work has one', []], ['It’ll let me lead projects and earn $10K more for my family', []], ['It looks good on paper', []]] },
        answer: 2, hint: 'Which reason is his own and vivid?', why: 'A strong why is your own and specific. Leading projects and $10K more for his family will still pull him when he’s tired.' }
    ],
    systems: [
      { gen: R => { const per = R.pick([3, 4, 5]), wk = R.pick([8, 10, 12]), planned = per * wk, done = R.rnd(Math.ceil(planned * 0.55), planned), pct = Math.round(done / planned * 100);
        return { type: 'number', prompt: `Lena planned ${per} workouts a week for ${wk} weeks and did ${done}. What percent did she hit? Round to a whole number.`, answer: pct, tol: 0.6, unit: '%',
          hint: `Planned: ${per} × ${wk} = ${planned}. Then done ÷ planned × 100.`, why: `${done} ÷ ${planned} = ${pct}%. ${pct >= 80 ? 'A strong system.' : 'Time to tweak the system, not to quit.'}` }; } },
      { type: 'sort', take: 5, prompt: 'Lena wants to eat healthier. Does each setup make it easier or harder?', buckets: ['Easier', 'Harder'],
        items: [['Chopped veggies at eye level in the fridge', 0], ['Lunch packed the night before', 0], ['Fruit bowl on the counter', 0], ['Water bottle on her desk', 0],
          ['Chips in the pantry', 1], ['Food delivery app on her home screen', 1], ['Skipping the grocery list', 1], ['Candy jar at work', 1]],
        hint: 'Is the healthy choice the easy one?', why: 'Make the good choice the easy, visible one and the bad choice take effort. Environment beats willpower.' },
      { type: 'choice', prompt: 'Lena wants to start meditating. What’s the best first step?',
        options: ['Two minutes after her morning coffee, every day', 'An hour every evening', 'Whenever she feels stressed', 'A weekend retreat next year'], answer: 0,
        hint: 'Tiny and tied to a cue.', why: 'Two minutes tied to coffee is small enough to never skip and has a clear cue. She can grow it once the habit sticks.' },
      { type: 'tap', prompt: 'Tap the strongest if-then plan.',
        pnl: { cols: [], rows: [['I’ll read more', []], ['If I get into bed, then I read 5 pages before my phone', []], ['Read when I have time', []], ['If I feel like it, I’ll read', []]] },
        answer: 1, hint: 'A clear cue and a specific action.', why: 'Getting into bed is a cue that happens every night, and 5 pages is specific. “If I feel like it” leaves it to willpower.' }
    ],
    focus: [
      { gen: R => { const hrs = R.pick([8, 10, 12, 15]), goals = R.pick([4, 5, 6]), per = Math.round(hrs / goals * 10) / 10;
        return { type: 'number', prompt: `Sam has ${hrs} free hours a week and ${goals} goals. If he splits time evenly, how many hours does each goal get? Round to 1 decimal.`, answer: per, tol: 0.06, unit: '',
          hint: 'Hours ÷ goals.', why: `${hrs} ÷ ${goals} = ${per} hours each. Spread that thin, nothing really moves. Cut to one or two goals.` }; } },
      { type: 'sort', take: 5, prompt: 'Sam’s goal this season: run a half marathon by May. Focus now, or the “not now” list?', buckets: ['Focus now', 'Not now'],
        items: [['Three runs a week', 0], ['A long run every Saturday', 0], ['Bed by 10:30 on weeknights', 0], ['Stretching after runs', 0],
          ['Learning guitar', 1], ['Starting a podcast', 1], ['Renovating the kitchen', 1], ['A new language app', 1], ['Training for a triathlon too', 1]],
        hint: 'Does it move the half marathon?', why: 'Only the actions that drive the race get the hours now. The rest go on the “not now” list: later, not never.' },
      { type: 'choice', prompt: 'Sam has 7 goals. How should he pick his one or two?',
        options: ['Ask which one, if achieved, would make the biggest difference', 'Pick the easiest ones', 'Do all seven a little each day', 'Let his boss decide'], answer: 0,
        hint: 'Impact, not ease.', why: 'Choose the goal that changes the most. The easy ones feel good but don’t move his life.' },
      { type: 'tap', prompt: 'Sam’s to-do list this week. Tap the one that most moves his promotion goal.',
        pnl: { cols: [], rows: [['Reorganize his inbox folders', []], ['Lead the client presentation his boss asked about', []], ['Reply to every Slack message right away', []], ['Clean his desk', []]] },
        answer: 1, hint: 'Which task would his boss notice in a promotion review?', why: 'Leading the client presentation is the high-impact task. The rest is busy work that feels productive.' }
    ],
    review: [
      { gen: R => { const goal = R.pick([3600, 4800, 6000, 7200]), months = 12, done = R.rnd(4, 8), have = R.rnd(Math.round(goal * done / 12 * 0.6 / 10), Math.round(goal * done / 12 / 10)) * 10, left = months - done, per = Math.round((goal - have) / left);
        return { type: 'number', prompt: `Ana needs $${goal.toLocaleString('en-US')} in ${months} months. After ${done} months she has $${have.toLocaleString('en-US')}. How much per month for the last ${left}? Round to the nearest dollar.`, answer: per, tol: 1, unit: '$',
          hint: `Still needed: $${goal.toLocaleString('en-US')} − $${have.toLocaleString('en-US')}. Then ÷ ${left}.`, why: `$${(goal - have).toLocaleString('en-US')} ÷ ${left} = $${per} a month. The weekly review turns a slip into a new number instead of a quit.` }; } },
      { type: 'sort', take: 5, prompt: 'Ana’s friends shared their trackers. Good scoreboard or bad?', buckets: ['Good', 'Bad'],
        items: [['A jar with $ marked toward the goal', 0], ['Xs on a wall calendar for each workout', 0], ['A chart on the fridge: target line vs actual', 0], ['One number on a sticky note by the mirror', 0],
          ['A 40-tab spreadsheet', 1], ['A bank app she checks once a quarter', 1], ['Notes in her head', 1], ['A report with no target on it', 1]],
        hint: 'Can she tell in five seconds if she’s winning?', why: 'A good scoreboard is simple, visible and shows the target, so she knows in five seconds if she’s winning.' },
      { type: 'choice', prompt: 'Ana skipped her workout Monday. What does “never miss twice” say about Tuesday?',
        options: ['Do Tuesday’s, even a short one', 'Skip the week and restart Monday', 'Do two workouts Tuesday to make up', 'Quit, the streak is broken'], answer: 0,
        hint: 'One miss is an accident.', why: 'One miss is an accident; two is the start of a new habit. Even a short workout Tuesday keeps the habit alive.' },
      { type: 'order', prompt: 'Ana’s monthly review found a slip. Put her response in order.',
        items: ['Check the scoreboard', 'Spot the gap: $300 behind', 'Find what got in the way: eating out', 'Change the plan: cook on Sundays', 'Write next month’s target'],
        hint: 'See it, explain it, fix it.', why: 'Look at the numbers, find the gap, find the cause, change the plan and set the next target. That’s how a slip becomes a correction.' }
    ],
    sprint: [
      { gen: R => { const now = R.rnd(2, 6) * 5, m = R.pick([3, 4]), step = R.rnd(4, 10) * 5, goal = now + step * m;
        return { type: 'number', prompt: `Rosie gets ${now} online orders a month. To reach ${goal} in ${m} months, growing by the same amount each month, how many more orders each month?`, answer: step, tol: 0, unit: '',
          hint: 'Gap ÷ months.', why: `${goal} − ${now} = ${goal - now}. ÷ ${m} months = ${step} more each month.` }; } },
      { type: 'choice', prompt: 'Week 5: Rosie’s online orders are behind. Her lead measure (emails sent) is on target. What next?',
        options: ['Test a different lead: the emails may not be the right lever', 'Send fewer emails', 'Lower the goal right away', 'Wait and see for another month'], answer: 0,
        hint: 'She did the lead, but the lag didn’t move.', why: 'If the lead is done and the lag doesn’t move, the lead isn’t predictive. Test a better one at the weekly review.' },
      { type: 'sort', take: 5, prompt: 'Which lesson does each move use?', buckets: ['Focus', 'Systems & habits'],
        items: [['Pausing the catering idea until after the sprint', 0], ['One goal: 100 online orders a month', 0], ['Saying no to a market stall this season', 0],
          ['If it’s Monday 9 am, then she photographs new bakes', 1], ['Order form link printed on every box', 1], ['Email template saved and ready', 1], ['Two-minute post after coffee', 1]],
        hint: 'Cutting things vs making things automatic.', why: 'Focus is saying no to good ideas for now. Systems and habits make the right action automatic and easy.' }
    ]
  };
  window.SUBJECT.levels.forEach(l => { if (M[l.id]) l.more = M[l.id]; });
})();

/* ---------- Deeper explanations ("Explain it more" button, deep.js). One entry per level id. */
(function () {
  const D = {
    clear: [
      { h: 'In plain English', p: ['Your brain can’t aim at a fog. “Get fit” has no finish line, so there is never a day when it feels urgent to start, and never a day you can say “done.”', 'A clear goal answers three questions: **what exactly**, **how much** (a number) and **by when** (a date).'] },
      { h: 'Turning a wish into a goal', ex: { cols: ['Fuzzy', 'Clear'], rows: [['Get fit', 'Run a half marathon by May 3'], ['Save more', 'Have $3,000 in savings by Sept 1'], ['Grow the business', '40 new customers by March 31'], ['Read more', 'Finish 12 books by Dec 31']] },
        after: ['Test: on the deadline, could a stranger look at the facts and say “yes, you did it” or “no, you didn’t”? If so, it’s clear.'] },
      { h: 'Why hard goals work', p: ['Researchers Edwin Locke and Gary Latham studied goals for decades. People given a specific, hard target consistently did more than people told “do your best,” because “do your best” lets you quit whenever it gets uncomfortable and still feel fine.'] },
      { h: 'The stretch sweet spot', li: ['**Too easy:** you hit it without changing anything, so you don’t grow.', '**Too hard:** you don’t believe it, so you never really start.', '**Just right:** you’d have to work for it, and you can picture how you might get there.'],
        note: 'Try it now: rewrite one goal you have today with a number and a date.' }
    ],
    lead: [
      { h: 'In plain English', p: ['A **lag** measure is the score: it tells you the result after the fact. A **lead** measure is the thing you do that pushes the score.', 'Think of losing weight. The scale is the lag: you can’t make it move today by staring at it. Meals logged and workouts done are leads: you can do them today.'] },
      { h: 'Examples', ex: { cols: ['Lag (result)', 'Lead (action you control)'], rows: [['Revenue', 'Sales calls made each week'], ['Weight', 'Workouts done, meals logged'], ['Race time', 'Training runs completed'], ['Book finished', 'Pages written per day']] } },
      { h: 'How to use it', p: ['Set the goal as the lag (“$5K a month from the side business by June”). Then run every week on the lead (“20 pitches a week”).', 'When the result stalls, ask first: **did I actually do the lead?** If you did and the lag still doesn’t move, you picked the wrong lead. Change it.'] },
      { h: 'Common mistakes', li: ['Tracking only the result, so you find out you’re behind when it’s too late.', 'Picking a lead you can’t control (“get 3 clients to say yes”). That’s still a result.', 'Picking a lead that doesn’t really drive the result (“update my website” when nobody visits it).'] }
    ],
    chunks: [
      { h: 'In plain English', p: ['A year-long goal is like a deadline that’s always far away: nothing ever feels urgent today. So you put it off until it’s too late.', 'The fix is to cut the goal into pieces small enough that this week matters.'] },
      { h: 'Working backwards, step by step', p: ['Goal: a 60,000-word novel draft in 12 weeks.'],
        ex: { rows: [['Goal', '60,000 words', 'sub'], ['÷ 12 weeks', '5,000 words a week', ''], ['÷ 5 writing days', '1,000 words a day', ''], ['Today', 'Write 1,000 words before work', 'tot']] },
        after: ['Now “write a novel” has become “1,000 words before work,” which you can actually do today.'] },
      { h: 'Why 12 weeks', p: ['Twelve weeks is long enough to get real work done and short enough that week 1 already feels like it counts. If you fall behind in week 3, you notice, because there are only 9 weeks left.'] },
      { h: 'Milestones need finish lines too', li: ['“Work on chapters” is fuzzy.', '“Chapters 1–4 drafted by week 4” is clear: on the last day of week 4 you know if you’re on track.'] }
    ],
    woop: [
      { h: 'In plain English', p: ['Picturing your goal feels great, and that’s the problem. Psychologist Gabriele Oettingen found that only daydreaming about success can relax you, as if you’d already arrived, so you try less.', 'WOOP fixes this by pairing the dream with the real obstacle.'] },
      { h: 'The four steps', li: ['**Wish:** the goal. “Pass my certification exam.”', '**Outcome:** the best result and why it matters to you. “A raise, and proof I can do it.”', '**Obstacle:** the thing inside you most likely to stop you. “I get home tired and scroll my phone.”', '**Plan:** “If I sit on the couch after work, then I open my study app before my phone.”'] },
      { h: 'Inside obstacles, not outside', p: ['“My job is busy” is outside; you can’t change it. “When I’m tired I put things off” is inside; you can plan for it. WOOP works best on the inner obstacle, because that’s the one you can actually do something about.'] },
      { h: 'Your own why', p: ['A why someone else gave you (“my boss wants me to”) fades fast. A why that is yours (“I want my kids to see me finish”) keeps you going on the hard days.'], note: 'Try it now: WOOP one goal in four short sentences.' }
    ],
    systems: [
      { h: 'In plain English', p: ['Willpower is like a phone battery: full in the morning, low by evening. If your plan depends on feeling motivated, it fails on the low days.', 'A system decides ahead of time, so you don’t have to decide when you’re tired.'] },
      { h: 'If-then plans', p: ['An if-then plan ties the action to a cue you’ll definitely meet: **“If [situation], then I will [action].”**'],
        li: ['“If it’s 7 am Monday, Wednesday or Friday, then I put on my running shoes.”', '“If I pour my morning coffee, then I write one sentence of my plan.”', '“If someone offers dessert, then I ask for coffee instead.”'],
        after: ['Research by Peter Gollwitzer and others found people who write if-then plans follow through far more often than people who only set the goal.'] },
      { h: 'Easy and hard', p: ['Make the good action easy: gym clothes laid out the night before, the book on your pillow. Make the bad action hard: snacks out of the house, the phone charging in another room.'] },
      { h: 'Start tiny', p: ['“Two minutes of stretching” beats “an hour at the gym” that you skip. The tiny version builds the habit of showing up. Once it’s automatic, make it bigger.'] }
    ],
    focus: [
      { h: 'In plain English', p: ['You have a fixed amount of time and attention each week. Every goal you add takes a slice. Seven goals means each gets a sliver, and none get enough to finish.'] },
      { h: 'The math of too many goals', ex: { cols: ['', 'Hours a week each'], rows: [['10 free hours ÷ 7 goals', 'about 1.4 hours', ''], ['10 free hours ÷ 2 goals', '5 hours', 'tot']] },
        after: ['Five hours a week on one thing for 12 weeks is 60 hours: enough to really change something. 1.4 hours spread thin rarely is.'] },
      { h: 'The “not now” list', p: ['Saying no to a goal feels like giving up on it. So don’t say no, say **“not now.”** Write the rest on a list you’ll revisit next season. It’s easier to let go when you know it’s waiting for you.'] },
      { h: 'The few actions that matter most', p: ['Inside one goal, a few actions do most of the work (often called the 80/20 rule). For a side business, talking to customers usually beats designing a logo. Find those actions and do them first each week.'] }
    ],
    review: [
      { h: 'In plain English', p: ['A goal without tracking is like driving without a dashboard. You find out you ran out of gas when the car stops. A scoreboard and a weekly check-in tell you early, while you can still fix it.'] },
      { h: 'A five-second scoreboard', li: ['An X on a wall calendar for every day you did the lead.', 'A jar you drop a marble in for every $100 saved.', 'A line chart on the fridge.'], after: ['If you can’t tell in five seconds whether you’re winning, it’s too complicated.'] },
      { h: 'The 15-minute weekly review', li: ['**Did I hit my numbers?** Look at the scoreboard.', '**What worked?** Keep doing it.', '**What got in the way?** Be honest, not harsh.', '**What’s the plan for next week?** Write the specific actions and when.'] },
      { h: 'Never miss twice', p: ['You will slip; everyone does. One miss is an accident. Two in a row is the start of a new habit, the wrong one. So the rule is: after a miss, the next one is not optional, even if you do a tiny version.'], note: 'If you keep missing, change the plan (smaller, different time, easier) before you give up on the goal.' }
    ],
    sprint: [
      { h: 'The whole playbook in order', li: ['**Clear target:** what, how much, by when.', '**Lead measure:** the weekly action you control.', '**Break it down:** 12 weeks → weekly target → today.', '**WOOP:** name the inner obstacle and plan for it.', '**If-then:** tie the action to a cue; make it easy.', '**Focus:** one or two goals; the rest go on “not now.”', '**Review:** five-second scoreboard, 15 minutes a week, never miss twice.'] },
      { h: 'Example: Rosie’s online orders', ex: { rows: [['Goal', '100 → 160 online orders a week by week 12', 'sub'], ['Lead', '3 Instagram posts and 1 email a week', ''], ['If-then', 'If it’s Tuesday 8 am, I post', ''], ['Obstacle plan', 'If the shop is slammed, I post a phone photo', ''], ['Review', 'Friday 15 min: orders vs target', 'tot']] } },
      { h: 'When a setback hits', p: ['A setback doesn’t mean the goal is wrong. Ask: did we do the lead? If not, fix the system. If yes, change the lead. Only change the goal itself when the facts say it’s truly out of reach.'] }
    ]
  };
  window.SUBJECT.levels.forEach(l => { if (D[l.id]) l.deep = D[l.id]; });
})();
