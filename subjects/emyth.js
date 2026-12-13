/* Subject content file: the ideas of The E-Myth Revisited (Michael Gerber), taught in our own words.
   Same shape as subjects/pnl.js and subjects/goals.js. Cast 'coach' (clients react), art 'shop'.
   Framing: you're a business coach. Owners who are stuck doing everything walk in; fix their thinking
   and they get hours of their week back. Concepts: the fatal assumption, the three roles, the three
   stages of growth, the franchise prototype, systems (innovate, quantify, orchestrate), primary aim and
   strategic objective, organizing by positions, marketing to the customer's mind, capstone. */
window.SUBJECT = {
  id: 'emyth',
  title: 'Turnkey',
  subtitle: 'Learn The E-Myth by coaching owners who are stuck doing everything',
  story: 'You’re a business coach. Each client is great at their craft and drowning in their own business. Teach them to build a business that works without them, and they get hours of their life back.',
  unitNote: '',
  cast: 'coach',
  art: 'shop',
  words: {
    back: 'Back to the office', next: 'Next client', practice: 'Practice a random client', stat1: 'Hours a week freed', closed: 'Owners freed', list: 'Clients waiting',
    intro: (n, b) => `Hi, I’m ${n}. ${b} is running me ragged. Can you help?`, passGoal: 'to free the owner', start: 'Start coaching',
    win: 'Owner freed', capWin: 'Turnkey business built', stamp: 'TURNKEY', winLines: ['I got my evenings back!', 'It finally works without me.', 'Why didn’t I do this years ago?'],
    joins: (b, v) => `${b} now needs less of its owner${v ? `: ${v} a week back` : ''}.`,
    capText: '<b>You think like an E-Myth owner now:</b> build the business as a product, run it on systems, and work on it, not just in it. Daily reviews keep it sharp.',
    failTitle: 'Still stuck', failHead: 'Back to the grind', failLine: 'The owner is still doing everything. Let’s rethink it and try again.', failNeed: 'to free the owner', retry: 'Coach them again',
    nextBtn: 'Next client', who: 'Owner', price: v => v + ' hrs'
  },
  lines: {
    talk: ['I’m working every hour there is.', 'Nobody does it as well as me.', 'Where do I even start?', 'Coach, what am I missing?'],
    caught: ['Oh, that makes sense!', 'I never saw it that way.', 'Okay, I can build that.', 'Writing that down.'],
    smug: ['Hmm, but nobody can do it like me…', 'That’s what I’ve been doing.', 'I don’t have time for that.', 'Are you sure, coach?']
  },
  levels: [
    {
      id: 'fatal', seller: { name: 'Tony', hair: '#1f1a17', skin: '#d6a27a' }, name: 'The fatal assumption', biz: 'Tony’s Plumbing', sign: 'PLUMBING', color: '#2563eb', price: 5,
      concept: {
        title: 'Being good at the work isn’t running a business',
        body: [
          'Most small businesses are started by a technician: someone who’s great at a craft, like plumbing, baking or code. One day they get fed up with their boss and think, “Why am I making him rich? I could do this myself.” Gerber calls that moment the entrepreneurial seizure.',
          'Then comes the fatal assumption: “If I understand the technical work, I understand how to run a business that does that work.” They are two different jobs.',
          'So the technician swaps one boss for a far tougher one: the business itself. It needs them for everything, so they work more hours for less.'
        ]
      },
      puzzles: [
        { type: 'choice', prompt: 'Tony is the best plumber in town. He quits his job to open his own shop. What’s his biggest blind spot?',
          options: ['Knowing plumbing isn’t the same as knowing how to run a plumbing business', 'He isn’t skilled enough as a plumber yet', 'He should have waited for a better economy', 'He needs a nicer van'], answer: 0,
          hint: 'His plumbing is fine. What new job did he just take on?',
          why: 'Tony’s craft is great, but he just took a second job he’s never done: running a business. That’s the fatal assumption.' },
        { type: 'sort', prompt: 'Tony’s week. Plumbing work or business work?',
          buckets: ['Plumbing work', 'Business work'],
          items: [['Fix a leaking pipe', 0], ['Set prices for next year', 1], ['Install a water heater', 0], ['Hire a helper', 1], ['Plan how to find new customers', 1], ['Solder a copper joint', 0]],
          hint: 'Would a plumber employed by someone else do it?',
          why: 'Pipes, heaters and joints are the craft. Pricing, hiring and marketing are the business. Tony now owns both jobs, and he only trained for one.' },
        { type: 'number', prompt: 'At his old job Tony made $60,000 working 45 hours a week. Now he takes home $66,000 working 75 hours a week. Both are 50 weeks a year. What does he earn per hour now?',
          answer: 17.6, tol: 0.1, unit: '$', hint: '$66,000 ÷ (75 hours × 50 weeks).',
          why: '75 × 50 = 3,750 hours. $66,000 ÷ 3,750 = $17.60 an hour, down from $26.67. More money, much worse pay. The business became his boss.' },
        { type: 'tap', prompt: 'Tony’s thoughts on day one. Tap the fatal assumption.',
          pnl: { cols: [], rows: [['I’ll finally be my own boss', []], ['I’m the best plumber around, so I’ll run a great plumbing business', []], ['I’ll need to find my own customers', []], ['I’ll need a van and tools', []]] },
          answer: 1, hint: 'Which thought mixes up two different skills?',
          why: 'Being the best plumber says nothing about pricing, hiring, cash or marketing. Assuming the craft covers the business is the fatal assumption.' },
        { type: 'order', prompt: 'Put Tony’s story in order.',
          items: ['Works for a boss as a plumber', 'Thinks “why am I making him rich?”', 'Opens his own shop', 'Drowns in work: the business is now his boss'],
          hint: 'It starts with a job and ends with a tougher boss.',
          why: 'Job, then the entrepreneurial seizure, then the leap, then the trap. It happens to most technicians who start a business.' },
        { type: 'choice', prompt: 'Why did Tony’s own business turn out to be a worse boss than his old one?',
          options: ['It depends on him for everything, so it can’t run without him', 'Customers are harder to please than bosses', 'Plumbing pays less when you own the shop', 'He picked the wrong town'], answer: 0,
          hint: 'What happens if Tony takes a week off?',
          why: 'Tony built a job, not a business. Everything runs through his hands, so the business never lets him rest. That’s the problem the rest of this game solves.' }
      ]
    },
    {
      id: 'roles', seller: { name: 'Jess', long: true, hair: '#e0b04a', skin: '#f3cfb0' }, name: 'Three people in one owner', biz: 'Jess’s Dog Grooming', sign: 'GROOMING', color: '#db2777', price: 6,
      concept: {
        title: 'The Entrepreneur, the Manager and the Technician',
        body: [
          'Every owner is really three people. The Entrepreneur lives in the future and asks “what could this become?” The Manager lives in the past and wants order: “how do we keep it running smoothly?” The Technician lives in the present and just wants to do the work.',
          'They fight. The Entrepreneur dreams up change, the Manager wants things stable, and the Technician wants everyone to leave them alone.',
          'A typical owner is about 10% Entrepreneur, 20% Manager and 70% Technician. A healthy business needs all three in balance.'
        ]
      },
      puzzles: [
        { type: 'sort', prompt: 'Who’s talking inside Jess’s head?',
          buckets: ['Entrepreneur', 'Manager', 'Technician'],
          items: [['What if we had grooming vans that drive to people’s homes?', 0], ['Let’s set up online booking so nobody gets double-booked', 1], ['Just hand me the clippers, it’s faster if I do it', 2], ['Where should this be in five years?', 0], ['We need to count supplies every Friday', 1], ['I’ll redo that trim myself', 2]],
          hint: 'Future dreams, order and routines, or doing the work right now?',
          why: 'Vans and five-year plans are the Entrepreneur. Booking and supply counts are the Manager. Grabbing the clippers is the Technician.' },
        { type: 'choice', prompt: 'Jess grooms dogs all day, does the books at midnight and never plans ahead. Who is running her business?',
          options: ['The Technician', 'The Entrepreneur', 'The Manager', 'All three equally'], answer: 0,
          hint: 'Which part of her gets nearly all her hours?',
          why: 'The Technician runs the show. The Manager only gets leftover midnight hours, and the Entrepreneur gets none, so nothing ever changes.' },
        { type: 'number', prompt: 'Jess works 70 hours a week: 49 grooming, 14 on admin and 7 planning. What percent of her week is Technician work?',
          answer: 70, tol: 0.5, unit: '%', hint: 'Grooming hours ÷ total hours.',
          why: '49 ÷ 70 = 70%. That’s the classic owner split: about 70% Technician, 20% Manager, 10% Entrepreneur.' },
        { type: 'tap', prompt: 'Jess’s to-do list. Tap the one only the Entrepreneur would write.',
          pnl: { cols: [], rows: [['Groom 8 dogs', []], ['Order more shampoo', []], ['Decide what this business should look like in 3 years', []], ['Pay the supplier invoice', []]] },
          answer: 2, hint: 'Which one is about the future of the business, not today?',
          why: 'A picture of the future is the Entrepreneur’s job. Grooming is the Technician; ordering and paying are the Manager.' },
        { type: 'slider', prompt: 'Jess works 60 hours a week. Drag her grooming hours down until 12 hours a week go to Manager and Entrepreneur work.',
          inputs: [{ k: 'g', label: 'Grooming hours', min: 30, max: 60, step: 2, start: 58 }],
          rows: [['g2', 'Hours on the tools', 'g', 'in', 'n'], ['b', 'Hours building the business', '60-g', 'sub', 'n']],
          target: { k: 'b', min: 12, max: 12 }, hint: '60 − 12 = ?',
          why: '48 hours grooming leaves 12 hours to plan, organize and build. Without that time the Technician wins by default.' },
        { type: 'choice', prompt: 'Why is a business run only by the Technician a problem?',
          options: ['With no vision or order, it’s just a job that depends on her hands', 'Technicians don’t care about quality', 'Grooming doesn’t make money', 'Customers prefer managers'], answer: 0,
          hint: 'What happens when her hands stop?',
          why: 'The Technician does great work, but without the Entrepreneur’s vision and the Manager’s systems, the business can never grow past what Jess can do herself.' }
      ]
    },
    {
      id: 'stages', seller: { name: 'Marco', hair: '#3b2416', skin: '#c99068' }, name: 'Infancy, adolescence, maturity', biz: 'Marco’s Café', sign: 'CAFE', color: '#92400e', price: 8,
      concept: {
        title: 'How businesses grow up (or don’t)',
        body: [
          'Infancy: the owner is the business. Take the owner away and it stops. It ends when the owner realizes this can’t go on.',
          'Adolescence: the owner gets help and hands off work. The trap is management by abdication: dumping a job on someone with no system, then taking it all back when it goes wrong. Many owners shrink back to a size they can do alone.',
          'Maturity: the business was built from the start with a picture of how it will work when it’s finished, without the owner doing everything.'
        ]
      },
      puzzles: [
        { type: 'tap', prompt: 'Marco’s diary. Tap the moment his café entered adolescence.',
          pnl: { cols: [], rows: [['Opened the café. I love making coffee!', []], ['Hired Ana to help behind the counter', []], ['Working 80 hours. Haven’t seen my kids in weeks.', []], ['Ana quit. Doing it all myself again.', []]] },
          answer: 1, hint: 'Adolescence starts when the owner gets help.',
          why: 'Adolescence begins the day Marco gets help. The question is whether he hands off work with a system or just dumps it.' },
        { type: 'sort', prompt: 'Which stage is each café in?',
          buckets: ['Infancy', 'Adolescence', 'Maturity'],
          items: [['Marco does everything himself', 0], ['Marco tells Ana “you handle the register, figure it out”', 1], ['Every new hire learns from the café’s written playbook', 2], ['If Marco gets sick, the café closes', 0], ['Marco takes back all the work after Ana makes mistakes', 1]],
          hint: 'Owner is everything, owner hands off without a system, or the business runs on a plan.',
          why: 'Doing it all or closing when he’s sick is infancy. Dumping and taking back is adolescence. A playbook every hire follows is maturity.' },
        { type: 'choice', prompt: 'Marco told Ana “you do the bookkeeping now” and never checked. Three months later the books are a mess. What went wrong?',
          options: ['Management by abdication: he handed off the work with no system or follow-up', 'Ana is bad with numbers', 'Bookkeeping should never be handed off', 'He should have hired an accountant'], answer: 0,
          hint: 'What did Marco give Ana besides the job?',
          why: 'He gave her the job and nothing else: no steps, no standards, no check-ins. That’s abdication, and it sets up the take-it-all-back cycle.' },
        { type: 'order', prompt: 'Put the adolescence trap in order.',
          items: ['Marco does everything and is overwhelmed', 'He hires help and dumps work on them', 'Things go wrong because there’s no system', 'He takes all the work back and feels trapped again'],
          hint: 'It’s a loop that ends where it started.',
          why: 'Overwhelm, dump, failure, take back. Without systems the owner keeps landing back in infancy.' },
        { type: 'number', prompt: 'With Marco there, the café makes $4,000 profit a week. When he’s away it makes $500 a week. How much does each week away cost him?',
          answer: 3500, tol: 0, unit: '$', hint: 'Profit with him minus profit without him.',
          why: '$4,000 − $500 = $3,500 a week. The café is still an infant: the profit is really Marco’s labor.' },
        { type: 'choice', prompt: 'Marco has to move to another city for a year. Which café is most likely to still be thriving when he gets back?',
          options: ['One where every job follows a written system any trained employee can run', 'One staffed by his most talented friend', 'One where he calls in every day to make decisions', 'One that cuts its hours in half'], answer: 0,
          hint: 'Which one doesn’t depend on any one person?',
          why: 'A mature business runs on systems, not on a star. Talent leaves and phone calls burn out; a written system keeps working.' }
      ]
    },
    {
      id: 'proto', seller: { name: 'Lena', long: true, hair: '#111', skin: '#8d5a3b' }, name: 'The franchise prototype', biz: 'Lena’s Salon', sign: 'SALON', color: '#7c3aed', price: 10,
      concept: {
        title: 'Work on the business, not just in it',
        body: [
          'Treat the business itself as your product. Your job isn’t only to do the work; it’s to design a business that does the work.',
          'Build it as if it were the model for 5,000 copies, even if you’ll only ever own one. Gerber calls this the franchise prototype.',
          'A good prototype gives customers consistent value beyond what they expect, can be run by people with the lowest possible skill level, is a place of order, has all its work written down, serves every customer in the same predictable way, and has a uniform look: colors, dress and space.'
        ]
      },
      puzzles: [
        { type: 'choice', prompt: 'Lena’s salon is packed because clients love her cuts. What product should Lena be working on most?',
          options: ['The salon itself: how it delivers great cuts without her', 'Her own haircuts', 'New trendy styles', 'A bigger sign'], answer: 0,
          hint: 'What happens if Lena breaks her wrist?',
          why: 'Right now the product is Lena’s hands. The E-Myth move is to make the salon the product, so it delivers the same great experience whoever is cutting.' },
        { type: 'sort', prompt: 'Is Lena working IN the salon or ON it?',
          buckets: ['In it', 'On it'],
          items: [['Cutting a client’s hair', 0], ['Writing the welcome script every stylist uses', 1], ['Answering the phone', 0], ['Designing how new stylists are trained', 1], ['Sweeping the floor', 0], ['Testing a new booking reminder and measuring no-shows', 1]],
          hint: 'In = doing today’s work. On = improving how the work gets done.',
          why: 'Cutting, phones and sweeping are the daily work. Scripts, training and tested reminders change how the salon works for every client after today.' },
        { type: 'tap', prompt: 'Lena’s prototype checklist. Tap the one that breaks the franchise prototype.',
          pnl: { cols: [], rows: [['Every client gets the same welcome and consultation', []], ['Only Lena does color because only she knows the formulas', []], ['Stylists wear the same black aprons', []], ['The opening checklist is written down', []]] },
          answer: 1, hint: 'Which one couldn’t be copied to a second salon?',
          why: 'Formulas in Lena’s head can’t be copied. Writing them down lets any trained stylist get the same result.' },
        { type: 'slider', prompt: 'Lena works 60 hours a week. Each written system she builds frees 4 hours of her week. Drag how many systems she builds until she’s down to 40 hours.',
          inputs: [{ k: 's', label: 'Systems built', min: 0, max: 10, step: 1, start: 0 }],
          rows: [['f', 'Hours freed', 's*4', 'in', 'n'], ['h', 'Lena’s hours a week', '60-s*4', 'sub', 'n']],
          target: { k: 'h', min: 40, max: 40 }, hint: '20 hours to free, 4 hours each.',
          why: 'Five systems free 20 hours. Each one is a piece of Lena’s job the salon can now do without her.' },
        { type: 'order', prompt: 'Rank from most dependent on Lena (top) to most franchise-ready (bottom).',
          items: ['Lena does every cut herself', 'Stylists learn by watching Lena', 'Stylists follow a written cut-and-color guide', 'A manager runs the salon from the guide; Lena checks the numbers monthly'],
          hint: 'Each step moves knowledge out of Lena’s head.',
          why: 'Knowledge moves from Lena’s hands, to her example, to a written guide, to a business that runs on the guide. The last one could be copied 5,000 times.' },
        { type: 'choice', prompt: 'Why design the salon to be run by people with the lowest possible skill level?',
          options: ['So it works with people you can actually find and train, not rare stars', 'Because skilled people are bad employees', 'To pay everyone as little as possible', 'Because quality doesn’t matter'], answer: 0,
          hint: 'What happens when your star stylist leaves?',
          why: 'If only stars can run it, you’re stuck when they leave. When the system carries the skill, ordinary people can deliver extraordinary results.' }
      ]
    },
    {
      id: 'systems', seller: { name: 'Ray', hair: '#6b6b6b', skin: '#e0ac86' }, name: 'Systems run the business', biz: 'Ray’s Auto Repair', sign: 'AUTO', color: '#0f766e', price: 12,
      concept: {
        title: 'Systems run the business; people run the systems',
        body: [
          'A system is a fixed set of steps that produces the same result every time. Build one for everything that repeats: greeting customers, oil changes, quotes, closing up.',
          'Develop each one in three moves: innovate (try a better way), quantify (measure whether it’s better), orchestrate (make the winner the standard, every time).',
          'Write every system into an operations manual. Then the business runs on the manual, not on anyone’s memory, and a mistake becomes a reason to fix the system, not to blame a person.'
        ]
      },
      puzzles: [
        { type: 'order', prompt: 'Ray wants fewer comebacks on brake jobs. Put his steps in order.',
          items: ['Notice a task that keeps going wrong', 'Try a new way of doing it', 'Measure whether it works better', 'Write it into the manual so everyone does it every time'],
          hint: 'Spot it, then innovate, quantify, orchestrate.',
          why: 'Find the problem, innovate, quantify, orchestrate. Skipping the measuring step means you never know if the “better way” is better.' },
        { type: 'number', prompt: 'Ray tests a new phone script. Old script: 30 of 100 callers book. New script: 45 of 100 book. By what percent did bookings rise?',
          answer: 50, tol: 0.5, unit: '%', hint: 'Change ÷ starting point: 15 ÷ 30.',
          why: '45 − 30 = 15 more bookings. 15 ÷ 30 = 50% more. That’s quantifying: now Ray knows the new script wins.' },
        { type: 'tap', prompt: 'Ray’s oil-change checklist. Tap the step that isn’t really a system.',
          pnl: { cols: [], rows: [['1. Confirm the customer’s name and car', []], ['2. Drain oil into the yellow pan', []], ['3. Do whatever else looks needed', []], ['4. Put a next-service sticker on the windshield', []]] },
          answer: 2, hint: 'Which step would two mechanics do differently?',
          why: '“Whatever looks needed” leaves it to each mechanic’s judgment, so customers get different results. A system spells out what to check.' },
        { type: 'choice', prompt: 'A new mechanic made three mistakes in his first week. What’s the E-Myth response?',
          options: ['Find the step the system is missing, fix the manual and retrain', 'Fire him and hire someone better', 'Ray does those jobs himself from now on', 'Tell him to be more careful'], answer: 0,
          hint: 'Systems run the business; people run the systems.',
          why: 'If a new hire can fail, the system has a gap. Fix the manual once and every future mechanic gets it right.' },
        { type: 'sort', prompt: 'Does it belong in Ray’s operations manual?',
          buckets: ['In the manual', 'Leave it out'],
          items: [['How to greet a customer at the counter', 0], ['How to inspect brakes, step by step', 0], ['Ray’s favorite radio station', 1], ['What to say when a repair runs late', 0], ['Ray’s lunch order', 1], ['How to close out the register each night', 0]],
          hint: 'Does it repeat, and does it affect what the customer gets?',
          why: 'Greetings, inspections, delay scripts and closing are repeating work that shapes results. Ray’s personal habits aren’t.' },
        { type: 'slider', prompt: 'Ray’s shop gets 200 calls a month and the average job is $300. Drag the booking rate until monthly revenue from calls reaches $27,000.',
          inputs: [{ k: 'r', label: 'Booking rate (%)', min: 20, max: 60, step: 5, start: 30 }],
          rows: [['j', 'Jobs booked a month', '200*r/100', 'in', 'n'], ['v', 'Revenue a month ($)', '200*r/100*300', 'sub', 'n']],
          target: { k: 'v', min: 27000, max: 27000 }, hint: '$27,000 ÷ $300 = 90 jobs. 90 of 200 calls = ?',
          why: 'A 45% booking rate gives 90 jobs and $27,000. A tested script turns into real money every single month.' }
      ]
    },
    {
      id: 'aim', seller: { name: 'Nina', long: true, hair: '#5a2d0c', skin: '#e9b48f' }, name: 'Primary aim and strategic objective', biz: 'Nina’s Landscaping', sign: 'LAWNS', color: '#15803d', price: 14,
      concept: {
        title: 'Start with your life, then design the business',
        body: [
          'Your primary aim is the life you want: how you spend your days, who with, and what you want to be known for. The business exists to serve your life, not the other way around.',
          'Your strategic objective is a clear picture of the finished business that delivers that life: how big (revenue and profit), by when, which customers it serves and the standards it meets. It must be measurable.',
          'Every opportunity gets one test: does it move the business toward the objective, and the objective toward the aim?'
        ]
      },
      puzzles: [
        { type: 'choice', prompt: 'Nina is planning her landscaping business. What should she write down first?',
          options: ['The life she wants the business to give her', 'How many mowers to buy', 'Her logo and colors', 'Next month’s jobs'], answer: 0,
          hint: 'What is the business for?',
          why: 'The primary aim comes first. Without it, the business grows into whatever shape it falls into, and often eats her life.' },
        { type: 'sort', prompt: 'Primary aim or strategic objective?',
          buckets: ['Primary aim', 'Strategic objective'],
          items: [['Coach my daughter’s soccer team on weekday afternoons', 0], ['$1M revenue by year 5 with 4 crews', 1], ['Be known as someone who leaves places greener', 0], ['Serve homeowners within 20 miles who want weekly care', 1], ['Take 6 weeks off every year', 0], ['Every crew finishes a standard yard in 45 minutes', 1]],
          hint: 'Is it about Nina’s life, or about how the business is built?',
          why: 'Soccer, legacy and time off describe Nina’s life. Revenue, customers and standards describe the business that pays for it.' },
        { type: 'number', prompt: 'Nina wants $150,000 a year in profit. Her business keeps 15% of revenue as profit. How much revenue does she need?',
          answer: 1000000, tol: 0, unit: '$', hint: '$150,000 ÷ 0.15.',
          why: '$150,000 ÷ 15% = $1,000,000. That’s how a life goal becomes a business number.' },
        { type: 'tap', prompt: 'Nina’s strategic objective drafts. Tap the one she can actually build toward.',
          pnl: { cols: [], rows: [['Grow a lot', []], ['Be the best landscaper in the county', []], ['$1M revenue by 2030 with 4 crews and a manager, me working 20 hours a week', []], ['Make every customer happy', []]] },
          answer: 2, hint: 'Which one has numbers, a date and a picture of her role?',
          why: 'Only that one says how big, by when, how it’s staffed and what Nina’s job is. You can check progress against it every quarter.' },
        { type: 'slider', prompt: 'Each crew brings in $250K a year and the business keeps 15% as profit. Drag the number of crews until profit reaches $150K.',
          inputs: [{ k: 'c', label: 'Crews', min: 1, max: 8, step: 1, start: 1 }],
          rows: [['r', 'Revenue', 'c*250', 'in', 'k'], ['p', 'Profit', 'c*250*0.15', 'sub', 'k']],
          target: { k: 'p', min: 149, max: 151 }, hint: '$1M revenue ÷ $250K per crew.',
          why: 'Four crews make $1M and $150K profit. Now the objective has a shape: four crews, each running the same system.' },
        { type: 'choice', prompt: 'A big commercial client offers Nina a contract that needs nights and weekends from her for two years. What should she ask first?',
          options: ['Does it move me toward my strategic objective and primary aim?', 'How much does it pay?', 'Will my competitors get it if I don’t?', 'Can I start tomorrow?'], answer: 0,
          hint: 'Remember her weekday afternoons and 6 weeks off.',
          why: 'Money that costs her the life she wants is a bad trade. The aim and objective are the filter for every big decision.' }
      ]
    },
    {
      id: 'org', seller: { name: 'Omar', hair: '#0f0f0f', skin: '#b07a52' }, name: 'Positions, not personalities', biz: 'Omar’s Cleaning Co.', sign: 'CLEANING', color: '#0891b2', price: 16,
      concept: {
        title: 'Organize around positions, not people',
        body: [
          'Most small businesses organize around personalities: “Kim handles whatever comes up.” When Kim leaves, nobody knows what she did.',
          'Instead, draw the org chart of the finished business: every position, like CEO, Sales, Operations and Finance, with managers and workers below.',
          'At first the owner’s name sits in most boxes. Write a position contract for each box: the results it’s responsible for and the standards it’s judged by. Then replace yourself one box at a time.'
        ]
      },
      puzzles: [
        { type: 'tap', prompt: 'Omar’s team list. Tap the one that’s a real position, not a personality.',
          pnl: { cols: [], rows: [['Kim: handles whatever comes up', []], ['Operations Manager: every job passes the 42-point clean checklist', []], ['Omar’s cousin: helps out sometimes', []], ['Lee: the one who’s good with computers', []]] },
          answer: 1, hint: 'Which one says what results the job is responsible for?',
          why: 'A position is defined by its results and standards, not by who fills it. Anyone trained on the checklist could step into it.' },
        { type: 'sort', prompt: 'Which box on Omar’s org chart owns each task?',
          buckets: ['Sales', 'Operations', 'Finance'],
          items: [['Follow up on quotes', 0], ['Schedule cleaning crews', 1], ['Send invoices', 2], ['Run ads', 0], ['Inspect finished jobs', 1], ['Pay suppliers', 2]],
          hint: 'Winning customers, doing the work, or handling money?',
          why: 'Quotes and ads win customers. Scheduling and inspections deliver the work. Invoices and bills move the money. Each task has one clear owner.' },
        { type: 'number', prompt: 'Omar’s name is in 7 of the 9 boxes on his chart. He’ll replace himself in one box every 4 months. How many months until only the CEO box has his name?',
          answer: 24, tol: 0, unit: '', hint: 'He needs to hand off 6 boxes.',
          why: '7 − 1 = 6 boxes to hand off, × 4 months = 24 months. A two-year plan to go from doing everything to leading.' },
        { type: 'choice', prompt: 'Lee, Omar’s best cleaner, quits. Nobody knows how Lee scheduled the crews. What prevents this next time?',
          options: ['A Scheduler position contract with its results and the written system', 'Paying the next Lee more so they stay', 'Omar doing the scheduling himself', 'Hiring two people for every job'], answer: 0,
          hint: 'Where did the knowledge live?',
          why: 'The knowledge lived in Lee. A position contract and a written system keep it in the business, so the next hire can pick it up.' },
        { type: 'order', prompt: 'Put Omar’s steps to replace himself in order.',
          items: ['Draw the org chart of the finished business', 'Write his name in every box he fills today', 'Write a position contract for each box', 'Hire into one box and train them on its system'],
          hint: 'Picture, reality, rules, then hand-off.',
          why: 'First the picture of the finished business, then an honest look at what he does now, then the rules for each box, then one hand-off at a time.' },
        { type: 'choice', prompt: 'Omar only has 3 people. Why draw a 9-box chart now?',
          options: ['It shows the business he’s building and which box to hand off next', 'Big charts impress the bank', 'So everyone gets a fancy title', 'It doesn’t matter yet; wait until he has 9 people'], answer: 0,
          hint: 'Is the chart about today or about the finished business?',
          why: 'The chart is the blueprint of the finished business. It turns “I do everything” into a clear list of positions to fill, one at a time.' }
      ]
    },
    {
      id: 'market', seller: { name: 'Pia', long: true, hair: '#c2410c', skin: '#f6d5bd' }, name: 'Marketing to the customer’s mind', biz: 'Pia’s Bike Shop', sign: 'BIKES', color: '#ea580c', price: 18,
      concept: {
        title: 'The customer decides, and they decide with feelings',
        body: [
          'It doesn’t matter what you think your product is. What matters is what your customer perceives and feels. Most people buy on emotion and then find reasons.',
          'Know your central customer two ways. Demographics: who they are (age, income, where they live). Psychographics: why they buy (what they want to feel, what they hope for and fear).',
          'Then shape everything around them, from the name and colors to the words, and test it. Marketing is a system too: innovate, quantify, orchestrate.'
        ]
      },
      puzzles: [
        { type: 'sort', prompt: 'Pia’s central customer. Demographic or psychographic?',
          buckets: ['Demographic', 'Psychographic'],
          items: [['Age 35 to 50', 0], ['Lives within 10 miles', 0], ['Wants to feel young and adventurous again', 1], ['Earns over $90K', 0], ['Worries about looking out of shape on group rides', 1], ['Loves gear that looks pro', 1]],
          hint: 'Who they are, or why they buy?',
          why: 'Age, location and income describe who. Feelings, worries and tastes explain why they buy, and that’s what Pia’s ads should speak to.' },
        { type: 'choice', prompt: 'Pia’s ad says: “21 gears, aluminum frame, $899.” Which rewrite speaks to her central customer?',
          options: ['“Weekend rides that make you feel 25 again. Fitted to you in 30 minutes.”', '“Now with 24 gears!”', '“Lowest prices in town, guaranteed.”', '“Family owned since 1998.”'], answer: 0,
          hint: 'Which one is about the feeling she found in their psychographics?',
          why: 'Her customer wants to feel young and not look out of place. The rewrite sells that feeling; specs and prices come after.' },
        { type: 'number', prompt: 'Ad A: 2,000 people see it and 40 come in. Ad B costs the same: 2,000 see it and 70 come in. If Pia runs Ad B to 10,000 people, how many more come in than with Ad A?',
          answer: 150, tol: 0, unit: '', hint: 'Ad B brings 30 more per 2,000 people.',
          why: '30 more per 2,000 is 150 more per 10,000. Same cost, way more customers, just from the right words.' },
        { type: 'tap', prompt: 'Pia tested four headlines. Tap the one she should make standard.',
          pnl: { chart: true, unit: '', note: 'Customers per 1,000 people who saw it', cols: ['Customers'], rows: [['Best prices', [12], 'sub'], ['Ride like you’re 25', [41], 'sub'], ['Huge selection', [18], 'sub'], ['Since 1998', [9], 'sub']] },
          answer: 1, hint: 'Let the numbers pick, not Pia’s favorite.',
          why: '“Ride like you’re 25” pulled 41 per 1,000, more than double the rest. Quantify, then orchestrate the winner.' },
        { type: 'order', prompt: 'Put Pia’s marketing system in order.',
          items: ['Picture the central customer', 'Learn what they want to feel', 'Design the offer, words and look around that', 'Test it and measure the response'],
          hint: 'Start with the person, end with the numbers.',
          why: 'Who, then why, then what you show them, then measure. Then repeat with the next idea.' },
        { type: 'choice', prompt: 'Why does Pia test headlines instead of just picking the one she likes?',
          options: ['The customer’s reaction, not her opinion, decides what works', 'Testing is cheaper than thinking', 'Her taste is bad', 'Ads don’t really matter'], answer: 0,
          hint: 'Who is the ad for?',
          why: 'Pia isn’t the customer. Measured responses tell her what her customers actually feel, so the shop grows on facts.' }
      ]
    },
    {
      id: 'turnkey', capstone: true, seller: { name: 'Tony', hair: '#1f1a17', skin: '#d6a27a' }, name: 'The turnkey business', biz: 'Tony’s Plumbing', sign: 'TURNKEY', color: '#e0115f', price: 30,
      intro: 'Tony again. Two years in, I’m working 80 hours a week. Can you help me build a business that runs without me?',
      winLine: 'Two weeks at the lake and the vans kept rolling. I’m free!',
      concept: {
        title: 'Put it all together',
        body: [
          'Tony from your first level is back. He’s still the best plumber in town, and still trapped.',
          'Use everything: his primary aim, a strategic objective, the three roles, the franchise prototype, systems, positions and marketing.',
          'Over one year, steer Tony through the setbacks. The goal: a business that runs without him on the tools.'
        ]
      },
      puzzles: [
        { type: 'choice', prompt: 'Where should Tony start?',
          options: ['Write his primary aim: the life the business should give him', 'Buy two more vans', 'Hire the first plumber who applies', 'Raise prices 20%'], answer: 0,
          hint: 'What is the business for?',
          why: 'Everything starts with the life he wants. Then the strategic objective, then the org chart, then systems.' },
        { type: 'sort', prompt: 'Tony’s week. Which of his three roles is doing each job?',
          buckets: ['Entrepreneur', 'Manager', 'Technician'],
          items: [['Unclog a drain', 2], ['Picture Tony’s Plumbing with 6 vans and no Tony on the tools', 0], ['Write the step-by-step for a water heater install', 1], ['Fix a leaky faucet', 2], ['Set up a weekly numbers review', 1]],
          hint: 'Future, order, or the work itself?',
          why: 'The vision is the Entrepreneur, the systems and reviews are the Manager, the pipes are the Technician. Tony needs more of the first two.' },
        { type: 'number', prompt: 'Tony’s objective: 6 vans, each bringing in $200,000 a year, at a 12% profit margin. What’s the yearly profit?',
          answer: 144000, tol: 0, unit: '$', hint: '6 × $200,000 × 0.12.',
          why: '6 × $200K = $1.2M revenue. 12% of that is $144,000 of profit, earned without Tony under a sink.' },
        { type: 'tap', prompt: 'Tony’s systems list. Tap the one that breaks the franchise prototype.',
          pnl: { cols: [], rows: [['Answer by the third ring and book the job in under 4 minutes', []], ['Every van is stocked from the same checklist', []], ['Tony handles all the tricky jobs himself', []], ['Techs wear clean uniforms and shoe covers', []]] },
          answer: 2, hint: 'Which one can’t be copied to van number six?',
          why: 'If the tricky jobs need Tony, the business still needs Tony. Those jobs need a written system and training too.' },
        { type: 'quest', prompt: 'The build year is on. At each check-in, coach Tony. Reach 80 on the turnkey meter.',
          meter: 'Turnkey score', target: 80, good: 15, open: 'Okay coach, month 1. Let’s build this thing.',
          winLine: 'Two weeks at the lake and the vans kept rolling. I’m free!', loseLine: 'Better than before, but the phone still rings for me.',
          steps: [
            { when: 'Month 1', event: 'Busy season. Tony wants to wait until things slow down to work on systems.',
              options: [{ t: 'Block 5 hours every week to work ON the business', pts: 20, reply: 'Tuesday mornings are now building time.' },
                        { t: 'Work on it at night after jobs', pts: 5, reply: 'I fell asleep writing step 2.' },
                        { t: 'Wait for the slow season', pts: -5, reply: 'Slow season never came.' }] },
            { when: 'Month 3', event: 'New hire Sam botched two installs.',
              options: [{ t: 'Find the gap in the install system, fix the manual and retrain Sam', pts: 20, reply: 'Step 7 was missing. Sam nailed the next three.' },
                        { t: 'Hand Sam more jobs and hope he figures it out', pts: 0, reply: 'Now there’s a third callback…' },
                        { t: 'Take all installs back himself', pts: -10, reply: 'And I’m back to 80 hours.' }] },
            { when: 'Month 5', event: 'Tony’s best tech wants to do drain jobs “his own way.”',
              options: [{ t: 'Test his way; if it measures better, make it the new standard', pts: 20, reply: '20% faster. It’s in the manual now.' },
                        { t: 'Ban any changes to the manual', pts: 5, reply: 'He’s frustrated, and we lost a good idea.' },
                        { t: 'Let every tech do it their own way', pts: -5, reply: 'Customers get a different job every time.' }] },
            { when: 'Month 8', event: 'New calls dropped by a third.',
              options: [{ t: 'Test two ads aimed at what homeowners fear, like a flooded basement, and measure', pts: 20, reply: 'The flooded-basement ad doubled calls.' },
                        { t: 'Put a bigger sign on the van', pts: 5, reply: 'Looks nice. Phone’s still quiet.' },
                        { t: 'Cut prices across the board', pts: 0, reply: 'More calls, but we’re working for nothing.' }] },
            { when: 'Month 11', event: 'Tony’s name is still in 6 of 8 boxes on the org chart.',
              options: [{ t: 'Write the Operations Manager position contract and promote a tech into it', pts: 20, reply: 'Maria runs the vans now. I run the business.' },
                        { t: 'Hire a manager and let them figure it out', pts: 0, reply: 'They quit after a month. No system.' },
                        { t: 'Keep all the boxes; nobody does it like Tony', pts: -10, reply: 'Right back where I started.' }] }
          ],
          hint: 'At each check-in, ask which lesson fits: work on it, fix the system, innovate-quantify-orchestrate, market to feelings, positions not people.',
          why: 'Each best move used a lesson: time to work ON the business, fix the system not the person, test and standardize, market to what customers feel, and hand off a position with a contract.' },
        { type: 'choice', prompt: 'Tony takes two weeks off and the business runs fine. What made the difference?',
          options: ['Systems, positions and a clear aim, not Tony’s hands', 'He hired better plumbers', 'He got lucky with a slow fortnight', 'He worked double the week before'], answer: 0,
          hint: 'Think about every client you’ve coached.',
          why: 'Tony stopped being the business and started building it: a picture of his life, a finished-business objective, written systems and positions others can fill.' }
      ]
    }
  ]
};
