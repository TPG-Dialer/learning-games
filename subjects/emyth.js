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

/* ---------- More puzzles: each level draws from its puzzles plus these, so replays and reviews rotate.
   gen: R => puzzle builds fresh numbers every time. take: n shows n items from a bigger sort bank. ---------- */
(function () {
  const M = {
    fatal: [
      { gen: R => { const pay = R.rnd(40, 70) * 1000, h = R.pick([40, 45, 50]), pay2 = pay + R.rnd(0, 10) * 1000, h2 = R.pick([65, 70, 75, 80]), a = pay / (h * 50), b = pay2 / (h2 * 50), drop = Math.round((a - b) * 100) / 100;
        return { type: 'number', prompt: `As an employee a baker made $${pay.toLocaleString('en-US')} working ${h} hours a week. Owning her shop, she takes home $${pay2.toLocaleString('en-US')} working ${h2} hours. Both 50 weeks a year. How much less does she earn per hour now? Round to cents.`, answer: drop, tol: 0.06, unit: '$',
          hint: 'Pay ÷ (hours × 50) for each job, then subtract.', why: `Before: $${pay.toLocaleString('en-US')} ÷ ${h * 50} hours = $${a.toFixed(2)}. Now: $${pay2.toLocaleString('en-US')} ÷ ${h2 * 50} = $${b.toFixed(2)}. She earns $${drop.toFixed(2)} less an hour. The business became her toughest boss.` }; } },
      { type: 'sort', take: 5, prompt: 'Another week for Tony. Is each job plumbing work or business work?', buckets: ['Plumbing work', 'Business work'],
        items: [['Fixing a burst pipe', 0], ['Installing a water heater', 0], ['Clearing a blocked drain', 0], ['Replacing a toilet', 0],
          ['Pricing next year’s services', 1], ['Hiring an apprentice', 1], ['Chasing unpaid invoices', 1], ['Planning marketing', 1], ['Writing a quote template', 1]],
        hint: 'Is he using a wrench or running the company?', why: 'The craft is only part of the job. Owning the shop adds a second job: pricing, hiring, cash and marketing. That’s the fatal assumption’s blind spot.' },
      { type: 'choice', prompt: 'A great hairdresser says, “I know hair, so I can run a salon.” What does Gerber call that?',
        options: ['The fatal assumption', 'The entrepreneurial seizure', 'The franchise prototype', 'Good business sense'], answer: 0,
        hint: 'Knowing the work vs knowing the business.', why: 'The fatal assumption is believing that knowing the technical work means knowing how to run a business that does that work.' },
      { type: 'tap', prompt: 'Tap the moment of Tony’s entrepreneurial seizure.',
        pnl: { cols: [], rows: [['Tony learns plumbing from his uncle', []], ['“Why am I making my boss rich? I’ll do this myself!”', []], ['Tony buys a second van', []], ['Tony works until 10 pm on invoices', []]] },
        answer: 1, hint: 'The sudden urge to go out on his own.', why: 'The entrepreneurial seizure is the moment the technician, fed up with the boss, decides to start their own business.' }
    ],
    roles: [
      { gen: R => { const tech = R.rnd(30, 50), mgr = R.rnd(6, 15), ent = R.rnd(2, 8), tot = tech + mgr + ent, pct = Math.round(tech / tot * 100);
        return { type: 'number', prompt: `A caterer works ${tot} hours a week: ${tech} cooking, ${mgr} on admin and ${ent} planning. What percent of her week is Technician work? Round to a whole number.`, answer: pct, tol: 0.6, unit: '%',
          hint: 'Cooking hours ÷ total hours × 100.', why: `${tech} ÷ ${tot} = ${pct}%. Most owners live in the Technician; the future gets what’s left.` }; } },
      { type: 'sort', take: 5, prompt: 'Who’s talking: Entrepreneur, Manager or Technician?', buckets: ['Entrepreneur', 'Manager', 'Technician'],
        items: [['“What if we opened a second location?”', 0], ['“Where will we be in five years?”', 0], ['“Let’s try a mobile grooming van.”', 0],
          ['“Who left the supplies unordered again?”', 1], ['“We need a checklist for closing up.”', 1], ['“Let’s balance the books every Friday.”', 1],
          ['“Just let me groom the dog.”', 2], ['“I’ll do it myself, it’s faster.”', 2], ['“Stop planning, there’s work to do.”', 2]],
        hint: 'Future, order, or the work right now?', why: 'The Entrepreneur lives in the future, the Manager wants order, and the Technician wants to do the work right now.' },
      { type: 'choice', prompt: 'Jess decides to grow. Which role should get more of her time first?',
        options: ['Entrepreneur and Manager: plan it and build the systems', 'Technician: groom even more dogs', 'None, growth happens by itself', 'Only the Technician, she’s best at it'], answer: 0,
        hint: 'Who designs the future and keeps it orderly?', why: 'Growth needs a vision (Entrepreneur) and order (Manager). More grooming alone just makes Jess more tired.' },
      { type: 'tap', prompt: 'Tap the line only the Manager would say.',
        pnl: { cols: [], rows: [['“Imagine ten shops across the state.”', []], ['“Every booking goes in the calendar the same way.”', []], ['“I just want to groom.”', []], ['“Let’s try something totally new.”', []]] },
        answer: 1, hint: 'The Manager wants order and routine.', why: 'The Manager wants order: the same process every time. Dreams of ten shops are the Entrepreneur; “just let me groom” is the Technician.' }
    ],
    stages: [
      { gen: R => { const w = R.rnd(20, 50) * 100, a = R.rnd(2, 10) * 100, wk = R.pick([2, 4, 6]);
        return { type: 'number', prompt: `With the owner there, a café makes $${w.toLocaleString('en-US')} profit a week. Without her, $${a.toLocaleString('en-US')}. She takes ${wk} weeks off. How much profit does that cost?`, answer: (w - a) * wk, tol: 0, unit: '$',
          hint: '(With − without) × weeks.', why: `$${(w - a).toLocaleString('en-US')} a week × ${wk} = $${((w - a) * wk).toLocaleString('en-US')}. In infancy the owner is the business, so the owner can never leave.` }; } },
      { type: 'sort', take: 5, prompt: 'Which stage is each business in?', buckets: ['Infancy', 'Adolescence', 'Maturity'],
        items: [['Owner does every job, alone', 0], ['Closes when the owner is sick', 0], ['Customers only ask for the owner', 0],
          ['First hires, but the owner redoes their work', 1], ['Grew fast, now chaos every day', 1], ['Owner handed off the books and never checked', 1],
          ['Runs the same with or without the owner', 2], ['Built from a picture of the finished business', 2], ['Every job has a written system', 2]],
        hint: 'Owner is the business? Owner overwhelmed? Business runs itself?', why: 'Infancy: the owner is the business. Adolescence: help arrives without systems. Maturity: it was designed to run without the owner.' },
      { type: 'choice', prompt: 'Marco’s café grew too fast and he’s overwhelmed. What do many owners do, and Gerber warns against?',
        options: ['Shrink back to a size they can do alone', 'Write systems for every job', 'Hire a manager and train them', 'Picture the finished business'], answer: 0,
        hint: 'The comfort zone.', why: 'Many owners retreat to a size they can handle alone. It feels safe, but it’s back to infancy: the owner still can’t leave.' },
      { type: 'tap', prompt: 'Tap the café that is already in maturity.',
        pnl: { cols: [], rows: [['Café A: the owner bakes, serves and closes every day', []], ['Café B: three staff, but the owner redoes their orders', []], ['Café C: runs the same with the owner away, every task written down', []], ['Café D: grew fast and changes its menu daily', []]] },
        answer: 2, hint: 'Which runs without the owner?', why: 'Maturity means the business was designed to work without the owner doing everything. Café C is the only one that does.' }
    ],
    proto: [
      { gen: R => { const now = R.pick([60, 65, 70]), target = R.pick([35, 40, 45]), per = R.pick([2, 3, 4, 5]), n = Math.ceil((now - target) / per);
        return { type: 'number', prompt: `Lena works ${now} hours a week. Each written system frees ${per} hours. How many systems to get down to ${target} hours or fewer?`, answer: n, tol: 0, unit: '',
          hint: `Hours to free: ${now} − ${target}. ÷ ${per}, rounded up.`, why: `${now - target} hours ÷ ${per} = ${((now - target) / per).toFixed(1).replace('.0', '')}, so ${n} systems. Each system is a piece of the prototype.` }; } },
      { type: 'sort', take: 5, prompt: 'Does it fit the franchise prototype?', buckets: ['Fits', 'Breaks it'],
        items: [['Same welcome script for every client', 0], ['Written steps for every service', 0], ['Uniform look: colors, aprons, décor', 0], ['A new stylist can follow the manual on day one', 0], ['Every client gets a follow-up text', 0],
          ['Only Lena knows how to do color', 1], ['Each stylist greets clients their own way', 1], ['Prices depend on Lena’s mood', 1], ['Supplies ordered when someone remembers', 1]],
        hint: 'Could it be copied 5,000 times?', why: 'A prototype is written down, predictable and run by people with the lowest skill needed. Anything that lives only in Lena’s head breaks it.' },
      { type: 'choice', prompt: 'What does “work ON the business, not IN it” mean for Lena?',
        options: ['Spend time designing how the salon works, not just cutting hair', 'Work from home more', 'Cut more hair to earn more', 'Let staff do whatever they like'], answer: 0,
        hint: 'The salon is her product.', why: 'Working ON it means designing the systems, look and experience. Working IN it is doing the haircuts.' },
      { type: 'tap', prompt: 'Lena’s salon. Tap the one thing a franchise buyer would worry about most.',
        pnl: { cols: [], rows: [['Every room looks the same', []], ['Clients come for Lena’s secret color technique', []], ['A checklist opens and closes the salon', []], ['Prices are printed on a board', []]] },
        answer: 1, hint: 'What couldn’t be copied?', why: 'A secret only Lena knows can’t be copied or run by others. The prototype needs every result to come from a written system.' }
    ],
    systems: [
      { gen: R => { const a = R.rnd(15, 40), up = R.pick([10, 20, 25, 50]), b = Math.round(a * (1 + up / 100));
        if ((b - a) / a * 100 !== up) return { type: 'number', prompt: `Old script: 20 of 100 callers book. New script: 30 of 100. By what percent did bookings rise?`, answer: 50, tol: 0.5, unit: '%', hint: '(New − old) ÷ old.', why: '(30 − 20) ÷ 20 = 50% more bookings.' };
        return { type: 'number', prompt: `Ray tests a new quote email. Old version: ${a} of 100 customers say yes. New version: ${b} of 100. By what percent did yeses rise?`, answer: up, tol: 0.5, unit: '%',
          hint: '(New − old) ÷ old × 100.', why: `(${b} − ${a}) ÷ ${a} = ${up}% more yeses. That’s quantifying: now Ray knows the new way is better.` }; } },
      { type: 'order', take: 4, prompt: 'Ray builds a system for greeting customers. Put the steps in order.',
        items: ['Try a new greeting at the counter', 'Count how many customers book a repair', 'Compare with the old greeting', 'Make the winner the standard script', 'Write it into the operations manual', 'Train every new hire on it'],
        hint: 'Innovate, quantify, orchestrate.', why: 'Innovate (try it), quantify (measure it), orchestrate (make it the standard and write it down so everyone does it the same way).' },
      { type: 'sort', take: 5, prompt: 'Innovate, quantify or orchestrate?', buckets: ['Innovate', 'Quantify', 'Orchestrate'],
        items: [['Try texting customers when the car is ready', 0], ['Test a new waiting-room layout', 0], ['Count comebacks per 100 brake jobs', 1], ['Track how many quotes turn into jobs', 1], ['Time each oil change', 1],
          ['Add the winning checklist to the manual', 2], ['Train every mechanic on the new steps', 2], ['Make the text message standard for every job', 2]],
        hint: 'Try it, measure it, make it the standard.', why: 'Innovate means trying a better way, quantify means measuring it, and orchestrate means making the winner how it’s always done.' },
      { type: 'choice', prompt: 'A customer complains their car wasn’t washed after service, as promised. What’s the systems response?',
        options: ['Add “wash car” to the service checklist and check it', 'Fire whoever forgot', 'Ray washes every car himself', 'Stop promising washes'], answer: 0,
        hint: 'Fix the system, not the person.', why: 'A mistake is a sign the system is missing a step. Put it in the checklist so it happens every time, whoever does the job.' }
    ],
    aim: [
      { gen: R => { const m = R.pick([10, 15, 20, 25]), rev = R.rnd(6, 20) * 100000, profit = rev * m / 100;
        return { type: 'number', prompt: `Nina wants $${profit.toLocaleString('en-US')} a year in profit. Her business keeps ${m}% of revenue as profit. How much revenue does she need?`, answer: rev, tol: 1, unit: '$',
          hint: 'Profit ÷ margin.', why: `$${profit.toLocaleString('en-US')} ÷ ${m}% = $${rev.toLocaleString('en-US')}. The strategic objective turns the life she wants into numbers.` }; } },
      { type: 'sort', take: 5, prompt: 'Primary aim (your life) or strategic objective (the business)?', buckets: ['Primary aim', 'Strategic objective'],
        items: [['Be home for dinner every night', 0], ['Coach my kid’s soccer team', 0], ['Travel 6 weeks a year', 0], ['Be known for treating people fairly', 0],
          ['$2M revenue, 15% profit by 2030', 1], ['Serve homeowners within 20 miles', 1], ['Every job finished on the quoted day', 1], ['8 crews, each with a lead', 1], ['90% of clients rebook each year', 1]],
        hint: 'About Nina’s life, or about the business?', why: 'The primary aim is the life you want. The strategic objective is the measurable business that delivers it.' },
      { type: 'choice', prompt: 'A franchise offer would double Nina’s revenue but means she travels 3 weeks a month. Her primary aim is to be home with her kids. What should she do?',
        options: ['Say no: it moves the business away from her life', 'Say yes: more revenue is always better', 'Say yes and decide later', 'Change her primary aim'], answer: 0,
        hint: 'The business serves the life.', why: 'Every opportunity gets one test: does it move toward the aim? Traveling 3 weeks a month breaks the life the business is meant to serve.' },
      { type: 'tap', prompt: 'Tap the best strategic objective.',
        pnl: { cols: [], rows: [['Be the best landscaper around', []], ['Grow a lot and be happy', []], ['$1.5M revenue, 15% profit, 6 crews, homeowners within 20 miles, by 2029', []], ['Have more clients than last year', []]] },
        answer: 2, hint: 'Measurable and dated.', why: 'A strategic objective is measurable: how big, by when, which customers. Only the third gives her something to build toward.' }
    ],
    org: [
      { gen: R => { const boxes = R.rnd(6, 10), now = R.rnd(4, boxes - 1), every = R.pick([2, 3, 4, 6]), months = (now - 1) * every;
        return { type: 'number', prompt: `Omar’s name is in ${now} of the ${boxes} boxes on his org chart. He’ll replace himself in one box every ${every} months. How many months until only the CEO box has his name?`, answer: months, tol: 0, unit: '',
          hint: `Boxes to hand off: ${now} − 1 (he keeps CEO). Then × ${every}.`, why: `${now - 1} boxes × ${every} months = ${months} months. One box at a time, each with a position contract.` }; } },
      { type: 'sort', take: 5, prompt: 'Which box on the org chart owns each task?', buckets: ['Sales', 'Operations', 'Finance'],
        items: [['Following up on quotes', 0], ['Calling past clients for new jobs', 0], ['Running the website ads', 0],
          ['Scheduling the crews', 1], ['Inspecting finished jobs', 1], ['Ordering cleaning supplies', 1],
          ['Sending invoices', 2], ['Paying suppliers', 2], ['Tracking monthly profit', 2]],
        hint: 'Winning customers, doing the work, or the money?', why: 'Every task belongs to a position, not a person. Sales wins customers, Operations does the work, and Finance handles the money.' },
      { type: 'choice', prompt: 'What goes in a position contract?',
        options: ['The results the position owns and the standards it’s judged by', 'The person’s life story', 'A list of everything they did last week', 'Their salary only'], answer: 0,
        hint: 'What does the box have to deliver?', why: 'A position contract says what the box is accountable for and how its work is judged, so anyone who fills it knows the job.' },
      { type: 'tap', prompt: 'Omar’s chart. Tap the box that’s set up around a person, not a position.',
        pnl: { cols: [], rows: [['Operations Manager: crews on time, jobs pass inspection', []], ['Sales: 20 new clients a month', []], ['“Whatever Kim is good at”', []], ['Finance: books closed by the 5th', []]] },
        answer: 2, hint: 'Which box has no results attached?', why: '“Whatever Kim is good at” is a personality. When Kim leaves, nobody knows what the box did. The others name results.' }
    ],
    market: [
      { gen: R => { const seen = R.pick([1000, 2000, 4000]), a = R.rnd(10, 30), b = a + R.rnd(5, 25), run = seen * R.pick([3, 5, 10]), more = (b - a) * run / seen;
        return { type: 'number', prompt: `Ad A: ${seen.toLocaleString('en-US')} people see it and ${a} come in. Ad B costs the same: ${seen.toLocaleString('en-US')} see it and ${b} come in. If Pia runs Ad B to ${run.toLocaleString('en-US')} people, how many more come in than with Ad A?`, answer: more, tol: 0, unit: '',
          hint: `Difference per ${seen.toLocaleString('en-US')}: ${b - a}. Then scale up.`, why: `${b - a} more per ${seen.toLocaleString('en-US')} people × ${run / seen} = ${more} more customers. Testing turns a hunch into a number.` }; } },
      { type: 'sort', take: 5, prompt: 'Demographic (who they are) or psychographic (why they buy)?', buckets: ['Demographic', 'Psychographic'],
        items: [['Age 35–50', 0], ['Lives within 10 miles', 0], ['Household income $90K+', 0], ['Has two kids', 0],
          ['Wants to feel young and free again', 1], ['Afraid of traffic on busy roads', 1], ['Wants weekend adventures with family', 1], ['Proud of a healthy lifestyle', 1]],
        hint: 'Facts about them, or feelings driving them?', why: 'Demographics describe who the customer is. Psychographics describe why they buy: their hopes, fears and feelings.' },
      { type: 'choice', prompt: 'Pia’s central customer is a parent who wants family adventures. Which shop sign speaks to them?',
        options: ['“Weekend rides your kids will remember”', '“Lowest prices on gears”', '“Bikes since 1998”', '“New aluminum frames in stock”'], answer: 0,
        hint: 'Feelings first.', why: 'People buy on feeling and then find reasons. Memories with their kids is the feeling this customer wants.' },
      { type: 'tap', prompt: 'Pia tested four window signs. Tap the one she should make standard.',
        pnl: { chart: true, unit: '', cols: ['Customers'], rows: [['Sign A', [12], 'sub'], ['Sign B', [31], 'sub'], ['Sign C', [9], 'sub'], ['Sign D', [18], 'sub']], note: 'Customers who came in per 1,000 who walked by' },
        answer: 1, hint: 'Pick by the numbers, not by taste.', why: 'Sign B brought in the most people, 31 per 1,000. Quantify, then orchestrate the winner.' }
    ],
    turnkey: [
      { gen: R => { const vans = R.rnd(3, 8), per = R.rnd(15, 25) * 10000, m = R.pick([10, 12, 15]), p = vans * per * m / 100;
        return { type: 'number', prompt: `Tony’s objective: ${vans} vans, each bringing in $${per.toLocaleString('en-US')} a year, at a ${m}% profit margin. What’s the yearly profit?`, answer: p, tol: 1, unit: '$',
          hint: 'Vans × revenue per van × margin.', why: `${vans} × $${per.toLocaleString('en-US')} = $${(vans * per).toLocaleString('en-US')} revenue. × ${m}% = $${p.toLocaleString('en-US')} profit.` }; } },
      { type: 'order', prompt: 'Put Tony’s turnaround in order.',
        items: ['Write his primary aim', 'Set a measurable strategic objective', 'Draw the org chart of the finished business', 'Write systems into an operations manual', 'Replace himself one box at a time'],
        hint: 'Life first, then the business picture, then the build.', why: 'Start with the life (aim), picture the business (objective), design positions, write systems, then hand off one box at a time.' },
      { type: 'choice', prompt: 'A new plumber joins Tony and does great work on day one without Tony watching. What made that possible?',
        options: ['Written systems and a clear position contract', 'Luck in hiring', 'Tony working longer hours', 'A higher salary'], answer: 0,
        hint: 'What lets anyone do the job the same way?', why: 'Systems and position contracts let ordinary people get great results. That’s the franchise prototype working.' }
    ]
  };
  window.SUBJECT.levels.forEach(l => { if (M[l.id]) l.more = M[l.id]; });
})();

/* ---------- Deeper explanations ("Explain it more" button, deep.js). One entry per level id. */
(function () {
  const D = {
    fatal: [
      { h: 'In plain English', p: ['Being a great plumber and running a plumbing business are two different jobs. One is fixing pipes. The other is finding customers, pricing jobs, hiring, paying bills and making sure the work gets done well when you aren’t there.', 'Michael Gerber’s point in The E-Myth Revisited: most owners only ever trained for the first job.'] },
      { h: 'How it usually goes', li: ['**The seizure:** a skilled worker gets fed up with their boss and thinks, “I could do this myself.”', '**The fatal assumption:** “I know the work, so I know how to run a business that does the work.”', '**The trap:** the new business needs them for everything. They fix pipes all day and do paperwork all night.', '**The result:** more hours, less money, and no way to take a week off. They didn’t build a business; they built a job with a harder boss.'] },
      { h: 'A quick test', p: ['Ask any owner: **“If you took a month off, what would happen?”** If the answer is “it would fall apart,” they own a job, not a business.'] },
      { h: 'What to take from it', p: ['Skill at the craft is valuable, but it’s only one third of what the business needs. The rest of the game shows the other two thirds and how to build a business that works without you doing everything.'] }
    ],
    roles: [
      { h: 'In plain English', p: ['Inside every owner are three people who want different things.'],
        ex: { cols: ['Role', 'Lives in… / asks…'], rows: [['Entrepreneur', 'the future: “What could this become?”'], ['Manager', 'the past: “How do we keep this orderly?”'], ['Technician', 'the present: “Just let me do the work.”']] } },
      { h: 'Why they fight', p: ['The Entrepreneur dreams up a new service. The Manager groans, because it breaks the routine. The Technician resents both, because every meeting is time away from the actual work.'] },
      { h: 'The usual mix', p: ['Gerber says a typical small business owner is about **10% Entrepreneur, 20% Manager, 70% Technician**. So the business gets lots of work done and very little planning or order.', 'Example: Jess grooms dogs 50 hours a week (Technician), never sets prices or schedules properly (weak Manager) and has no idea where the shop will be in 3 years (weak Entrepreneur).'] },
      { h: 'What balance looks like', li: ['Set aside time each week for the Entrepreneur: where are we going?', 'Give the Manager systems and schedules to run.', 'Let the Technician do great work, inside those systems.'] }
    ],
    stages: [
      { h: 'In plain English', p: ['Businesses grow up like people, and many get stuck in their teens.'] },
      { h: 'The three stages', li: ['**Infancy:** the owner IS the business. Owner goes on vacation, the business stops. It ends when the owner realizes they can’t keep this up.', '**Adolescence:** the owner hires help. Good start, but it usually goes wrong (see below).', '**Maturity:** the business was designed from the beginning to run as a system, with the owner working ON it instead of IN it.'] },
      { h: 'Management by abdication', p: ['Marco hires a barista and says “you handle the mornings,” with no training, no checklist, no standards. Drinks come out wrong, customers complain, Marco takes the mornings back, and decides “nobody does it like me.”', 'That’s **abdication**: handing off a job without a system. **Delegation** is handing off a job together with the way it should be done and how to tell if it’s done right.'] },
      { h: 'The trap of shrinking back', p: ['After a few bad hand-offs, many owners shrink the business back to what they can do alone. It feels safe, but it puts them right back in infancy. Gerber’s answer is to build the systems first, then hire.'] }
    ],
    proto: [
      { h: 'In plain English', p: ['Imagine you had to open 5,000 copies of your business, all run by ordinary people, all just as good as the first. What would you need to write down, standardize and simplify?', 'That thought experiment is the **franchise prototype**. You do it even if you’ll only ever own one shop, because it forces you to build a business that doesn’t depend on you.'] },
      { h: 'The six rules of a good prototype', li: ['Gives customers **consistent value**, a bit more than they expect.', 'Can be run by people with the **lowest possible skill level** (systems carry the skill, not stars).', 'Is a place of **order**: clean, calm, predictable.', 'Has **all its work written down** in an operations manual.', 'Serves every customer in a **predictable** way.', 'Has a **uniform look**: colors, dress code, the space.'] },
      { h: 'Example: Lena’s salon', p: ['Today: every stylist books, greets and charges their own way, and the best clients only want Lena.', 'Prototype: one booking system, one greeting script, a written consultation checklist, a price list on the wall, matching aprons. Now a new stylist can deliver “the Lena experience” in week one.'] },
      { h: 'Working ON vs IN', p: ['Working IN the business is cutting hair. Working ON it is designing how every haircut, booking and greeting should go. Block out time each week for ON work, or IN work will eat all of it.'] }
    ],
    systems: [
      { h: 'In plain English', p: ['A system is a recipe: fixed steps that give the same result every time, no matter who follows them. Good businesses run on recipes, not on heroes.', 'Gerber’s line: **systems run the business, people run the systems.**'] },
      { h: 'Innovate, quantify, orchestrate', ex: { cols: ['Step', 'Example: Ray’s oil change'], rows: [['Innovate: try a better way', 'Greet every car within 2 minutes with a printed checklist'], ['Quantify: measure it', 'Track wait time and repeat visits for a month'], ['Orchestrate: make it standard', 'Repeat visits rose, so every tech does it, every time']] } },
      { h: 'The operations manual', p: ['Write every system down: opening up, quoting a job, handling a complaint, closing out the till. New hires learn from the manual, not from whoever happens to be around.'] },
      { h: 'Blame the system, not the person', p: ['When a mistake happens, ask “which step in the system failed or was missing?” instead of “who messed up?” Fixing the step stops the mistake for everyone, forever. Blaming the person just makes people hide mistakes.'] }
    ],
    aim: [
      { h: 'In plain English', p: ['Most people start a business and let it decide what their life looks like. Gerber says flip it: decide the life first, then design the business to deliver it.'] },
      { h: 'Primary aim vs strategic objective', ex: { cols: ['', 'Example: Nina'], rows: [['Primary aim (your life)', 'Home by 4 pm, summers off, known for beautiful gardens'], ['Strategic objective (the business)', '$1.2M revenue, 15% profit, 3 crews, by 2029'], ['Who it serves', 'Homeowners who want a premium yard'], ['Standards', 'Every job photographed and checked against a list']] } },
      { h: 'The opportunity test', p: ['A big commercial contract shows up. It’s good money, but it means weekend work. Ask: **does it move the business toward the objective, and the objective toward my aim?** If it costs her summers, it fails the test, even though it pays.'] },
      { h: 'Make it measurable', p: ['“Grow the business” can’t guide decisions. “$1.2M by 2029” can: every quarter you can see whether you’re on track.'], note: 'Try it now: write one sentence about the life you want in five years, then one number for the business that would pay for it.' }
    ],
    org: [
      { h: 'In plain English', p: ['Most small businesses are organized around people: “Kim handles whatever comes up.” When Kim quits, nobody knows what she actually did. Gerber says organize around **positions**: boxes with clear jobs, filled by whoever is best for them.'] },
      { h: 'Draw the finished business', p: ['Sketch the org chart for the business when it’s done, even if it’s tiny today.'],
        ex: { cols: ['Position', 'Who today'], rows: [['CEO', 'Omar'], ['Sales manager', 'Omar'], ['Operations manager', 'Omar'], ['Crew leader', 'Omar'], ['Finance', 'Omar'], ['Cleaner', 'Two part-timers']] },
        after: ['Omar’s name in nearly every box shows exactly why he’s exhausted.'] },
      { h: 'Position contracts', p: ['For each box, write a one-page contract: **the results the position is responsible for** and **the standards it’s judged by**. Example for Crew leader: “Every job finished on schedule and passes the 20-point checklist; crew trained on the manual.”'] },
      { h: 'Replace yourself one box at a time', p: ['Hire or promote into the lowest box first, hand over the contract and the manual, then move up. Each box you leave is time you get back for working ON the business.'] }
    ],
    market: [
      { h: 'In plain English', p: ['You might think you sell bikes. Your customer might be buying freedom, fitness, or the feeling of being a “real cyclist.” What matters is what **they** perceive and feel, because most people decide with emotion and then find reasons.'] },
      { h: 'Know your central customer two ways', ex: { cols: ['Demographics (who)', 'Psychographics (why)'], rows: [['Age 35–55', 'Want to feel young and capable'], ['Income $90K+', 'Fear looking like a beginner'], ['Lives within 10 miles', 'Love gear and expert advice'], ['Works an office job', 'Hope weekend rides recharge them']] } },
      { h: 'Shape everything around them', p: ['Pia’s customer wants to feel like a capable rider, not a beginner. So: staff who talk like riding buddies, not salespeople; group rides on Saturday; photos of real local riders, not pros. Name, colors, words and layout all speak to that feeling.'] },
      { h: 'Marketing is a system too', p: ['Test one change at a time and measure it: **innovate** (a new headline on the flyer), **quantify** (how many people came in with it), **orchestrate** (keep the winner, everywhere).'] }
    ],
    turnkey: [
      { h: 'The E-Myth in one page', li: ['**Fatal assumption:** knowing the work ≠ knowing the business.', '**Three roles:** balance Entrepreneur, Manager and Technician.', '**Stages:** get past adolescence without abdicating.', '**Franchise prototype:** design it as if you’d copy it 5,000 times.', '**Systems:** innovate, quantify, orchestrate; write the manual.', '**Primary aim → strategic objective:** life first, business second.', '**Positions:** org chart and contracts; replace yourself box by box.', '**Marketing:** the customer’s feelings decide; test and measure.'] },
      { h: 'A one-year path for Tony', ex: { rows: [['Month 1', 'Write his primary aim and a measurable objective', ''], ['Months 2–3', 'Write the top 5 systems: quote, job, invoice, follow-up, hiring', ''], ['Months 4–6', 'Org chart, position contracts, hire a technician', ''], ['Months 7–9', 'Hand over field work; Tony works ON the business', ''], ['Months 10–12', 'Test marketing; take a two-week vacation', 'tot']] } },
      { h: 'When setbacks hit', p: ['A new hire messes up? Fix the system, not the person. A tempting job pulls Tony back onto the tools? Check it against his primary aim. The goal is a business that works without him on the tools.'] }
    ]
  };
  window.SUBJECT.levels.forEach(l => { if (D[l.id]) l.deep = D[l.id]; });
})();
