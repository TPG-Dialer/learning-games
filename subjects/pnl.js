/* Subject content file: "Read a P&L like a buyer".
   The engine (engine.js) knows nothing about P&Ls. A new subject is a new file
   with the same shape: { id, title, story, levels: [ { concept, puzzles } ] }.

   Puzzle types:
     tap    – tap the right line of a statement   { pnl, answer: rowIndex }
     slider – drag inputs until a computed row hits a target { inputs, rows: [key,label,expr,style,fmt], target }
     order  – tap items into the right order    { items (in correct order) }
     haggle – negotiate a price over three offers { ask, reserve, fairHi, insult, min, max, step, start }
     choice – pick one option (compare / predict / explain) { options, answer }
     number – type a number                       { answer, tol, unit: '$K' | '%' | '$' }
     sort   – put each item in a bucket           { buckets, items: [[text, bucketIndex]] }
   Every puzzle has: prompt, hint, why.
   Statement rows: [label, [values], style]  style: '' | 'sub' (subtotal) | 'tot' (bottom line) | 'in' (indented)
   'plus' adds instead of subtracting in charts. pnl.chart: true draws a tappable waterfall picture.
   Use '?' as a value to show a blank. Amounts are in $ thousands.
*/
window.SUBJECT = {
  id: 'pnl',
  title: 'Deal Desk',
  subtitle: 'Learn to read a P&L by buying businesses',
  story: 'You run a small buyout fund. Each level, a business lands on your desk. Read its profit and loss statement right and it joins your portfolio.',
  unitNote: 'Amounts in $ thousands',
  levels: [
    {
      id: 'rev', seller: { name: 'Rosie', long: true, hair: '#7a3e1d', skin: '#f1c7a5' }, name: 'Revenue', biz: 'Rosie’s Bakery', sign: 'BAKERY', color: '#e0115f', price: 120,
      concept: {
        title: 'Revenue is the top line',
        body: [
          'Revenue (also called sales) is everything customers paid the business for what it sells. It sits on the first line of the P&L, so people call it the top line.',
          'Loans, owner cash and investments are not revenue. They are money coming in, but nobody bought anything.',
          'Growth is the change divided by where you started: from $400K to $460K is +$60K ÷ $400K = 15%.'
        ]
      },
      puzzles: [
        { type: 'tap', prompt: 'Rosie wants to sell you the bakery. Tap the line that shows how much customers paid this year.',
          pnl: { chart: true, cols: ['2025'], rows: [['Revenue', [460], 'sub'], ['Cost of ingredients', [184], 'in'], ['Gross profit', [276], 'sub'], ['Rent', [48], 'in'], ['Wages', [120], 'in'], ['Net profit', [108], 'tot']] },
          answer: 0, hint: 'It’s the line every other line is subtracted from.',
          why: 'Revenue is the top line: $460K is what customers paid. Every cost below it is taken out of that number.' },
        { type: 'number', prompt: 'Revenue went from $400K last year to $460K this year. What was the growth rate?',
          pnl: { cols: ['2024', '2025'], rows: [['Revenue', [400, 460], 'sub']] },
          answer: 15, tol: 0.5, unit: '%', hint: 'Change ÷ starting point. The change is $60K.',
          why: '$460K − $400K = $60K. $60K ÷ $400K = 15% growth.' },
        { type: 'choice', prompt: 'Two bakeries are for sale. Whose top line is healthier?',
          table: { cols: ['', 'Last year', 'This year'], rows: [['Bakery A', '$300K', '$330K'], ['Bakery B', '$500K', '$475K']] },
          options: ['Bakery A: smaller, but growing 10%', 'Bakery B: bigger, so it’s safer'], answer: 0,
          hint: 'Work out the direction of each, not the size.',
          why: 'Bakery A grew 10% while B shrank 5%. Size tells you scale; the trend tells you health. Ask B why customers are leaving.' },
        { type: 'sort', prompt: 'Rosie’s bank account shows money coming in. Which of it is revenue?',
          buckets: ['Revenue', 'Not revenue'],
          items: [['Bread and pastry sales', 0], ['Catering orders', 0], ['Bank loan for a new oven', 1], ['Rosie put in $20K of her savings', 1], ['Wedding cake orders', 0]],
          hint: 'Ask: did a customer buy something?',
          why: 'Only sales to customers are revenue. A loan must be paid back and owner cash is investment, so neither shows up on the top line.' },
        { type: 'slider', prompt: 'Rosie sells 92,000 loaves a year at $5, so revenue is $460K. Drag the price until revenue reaches $552K.',
          inputs: [{ k: 'p', label: 'Price per loaf', min: 4, max: 8, step: 0.25, start: 5, pre: '$' }],
          rows: [['n', 'Loaves sold (thousands)', '92', 'in', 'n'], ['rev', 'Revenue', 'p*92', 'sub', 'k']],
          target: { k: 'rev', min: 551, max: 553 }, hint: 'Revenue = price \u00d7 loaves. $552K \u00f7 92K loaves = ?',
          why: '$6 \u00d7 92,000 = $552K. A 20% price rise with the same loaves sold is 20% more revenue.' },
        { type: 'choice', prompt: 'Rosie raises prices 10% and sells exactly the same number of loaves. What happens to revenue?',
          options: ['It rises about 10%', 'It stays the same', 'It falls, customers hate price rises', 'You can’t tell without the costs'], answer: 0,
          hint: 'Revenue = price × number sold.',
          why: 'Revenue is price times units. Same units at a 10% higher price means about 10% more revenue. Price rises are the cheapest growth there is.' }
      ]
    },
    {
      id: 'gp', seller: { name: 'Marco', hair: '#1f1f1f', skin: '#c68b5e' }, name: 'Gross profit', biz: 'Bean There Coffee', sign: 'COFFEE', color: '#7a4b2a', price: 220,
      concept: {
        title: 'What it costs to make what you sell',
        body: [
          'Cost of goods sold (COGS) is the direct cost of each sale: beans, milk and cups for a coffee shop; parts and technician time for a repair shop.',
          'Gross profit = Revenue − COGS. It’s what’s left to pay rent, staff and you.',
          'Gross margin = Gross profit ÷ Revenue. A 65% margin means 65¢ of every dollar survives making the product.'
        ]
      },
      puzzles: [
        { type: 'number', prompt: 'Fill in the missing gross profit.',
          pnl: { cols: ['2025'], rows: [['Revenue', [600], 'sub'], ['Cost of goods sold', [210], 'in'], ['Gross profit', ['?'], 'sub']] },
          answer: 390, tol: 0, unit: '$K', hint: 'Revenue minus COGS.',
          why: '$600K − $210K = $390K of gross profit.' },
        { type: 'sort', prompt: 'Sort the coffee shop’s costs.',
          buckets: ['COGS', 'Operating expense'],
          items: [['Coffee beans', 0], ['Paper cups and lids', 0], ['Milk', 0], ['Rent', 1], ['Instagram ads', 1], ['Manager’s salary', 1]],
          hint: 'If they sold one more latte, would this cost go up?',
          why: 'COGS rises with every cup sold: beans, milk, cups. Rent, ads and the manager cost the same whether you sell 100 cups or 110.' },
        { type: 'number', prompt: 'Revenue is $600K and gross profit is $390K. What is the gross margin?',
          answer: 65, tol: 0.5, unit: '%', hint: 'Gross profit ÷ revenue.',
          why: '$390K ÷ $600K = 65%. Every $1 of coffee sold leaves 65¢ after the cost of making it.' },
        { type: 'choice', prompt: 'Two coffee shops, both with $500K revenue. Which keeps more of each dollar after making the coffee?',
          table: { cols: ['', 'Revenue', 'Gross margin'], rows: [['Shop A', '$500K', '70%'], ['Shop B', '$500K', '55%']] },
          options: ['Shop A', 'Shop B', 'They’re the same, revenue is equal'], answer: 0,
          hint: 'Same sales, different margin. Multiply.',
          why: 'Shop A keeps $350K of gross profit, Shop B only $275K. Same top line, $75K difference before a single bill is paid.' },
        { type: 'slider', prompt: 'Bean There sells 120,000 cups a year. Each cup costs $1.40 to make. Drag the price until gross margin reaches 70%.',
          inputs: [{ k: 'p', label: 'Price per cup', min: 3, max: 6, step: 0.1, start: 3.5, pre: '$' }],
          rows: [['rev', 'Revenue', 'p*120', 'sub', 'k'], ['cogs', 'Cost of goods sold', '1.4*120', 'in', 'k'], ['gp', 'Gross profit', 'rev-cogs', 'sub', 'k'], ['gm', 'Gross margin', 'gp/rev*100', 'tot', '%']],
          target: { k: 'gm', min: 70, max: 100 }, chart: true, hint: 'The cost per cup stays $1.40. Raise the price and watch the margin.',
          why: 'At about $4.70 a cup, $1.40 is 30% of the price, so 70% is gross margin. Price is the strongest lever on margin.' },
        { type: 'tap', prompt: 'Revenue grew, yet gross profit fell. Tap the line that caused it.',
          pnl: { chart: true, cols: ['2024', '2025'], rows: [['Revenue', [500, 540], 'sub'], ['Cost of goods sold', [175, 243], 'in'], ['Gross profit', [325, 297], 'sub']] },
          answer: 1, hint: 'Compare each cost to revenue, year to year.',
          why: 'COGS jumped from 35% to 45% of revenue. Maybe bean prices rose or staff are pouring free drinks. Ask before you buy.' }
      ]
    },
    {
      id: 'op', seller: { name: 'Dale', hair: '#c9a227', skin: '#f3d0b5' }, name: 'Operating profit', biz: 'GreenEdge Landscaping', sign: 'LAWN', color: '#2f7d32', price: 380,
      concept: {
        title: 'The cost of keeping the doors open',
        body: [
          'Operating expenses (opex) are the costs of running the business that don’t rise with each job: office rent, office staff, insurance, marketing, software.',
          'Operating profit = Gross profit − Operating expenses. It’s what the business itself earns before loans and taxes.',
          'Costs that move with sales (COGS) are variable. Opex is mostly fixed, which is why growth can make profit jump.'
        ]
      },
      puzzles: [
        { type: 'number', prompt: 'Work out GreenEdge’s operating profit.',
          pnl: { cols: ['2025'], rows: [['Revenue', [900], 'sub'], ['Crew, mulch and fuel (COGS)', [450], 'in'], ['Gross profit', [450], 'sub'], ['Office rent', [36], 'in'], ['Office staff', [90], 'in'], ['Insurance', [30], 'in'], ['Marketing', [24], 'in'], ['Truck leases', [50], 'in'], ['Total operating expenses', [230], 'sub'], ['Operating profit', ['?'], 'tot']] },
          answer: 220, tol: 0, unit: '$K', hint: 'Gross profit minus total operating expenses.',
          why: '$450K − $230K = $220K of operating profit.' },
        { type: 'tap', prompt: 'Revenue was flat but operating profit dropped by $44K. Tap the culprit.',
          pnl: { chart: true, cols: ['2024', '2025'], rows: [['Gross profit', [450, 452], 'sub'], ['Office rent', [36, 36], 'in'], ['Office staff', [90, 90], 'in'], ['Insurance', [30, 30], 'in'], ['Marketing', [24, 70], 'in'], ['Truck leases', [50, 50], 'in'], ['Operating profit', [220, 176], 'tot']] },
          answer: 4, hint: 'Scan across each row for the one that moved.',
          why: 'Marketing nearly tripled, from $24K to $70K, and brought no new revenue. Either it’s wasted, or it’s a one-time push the seller will call an add-back.' },
        { type: 'slider', prompt: 'Opex stays at $230K whatever happens. Grow GreenEdge\u2019s revenue until operating profit hits $300K.',
          inputs: [{ k: 'r', label: 'Revenue', min: 700, max: 1300, step: 20, start: 900, pre: '$', suf: 'K' }],
          rows: [['rev', 'Revenue', 'r', 'sub', 'k'], ['cogs', 'Crew, mulch and fuel (50%)', 'r*0.5', 'in', 'k'], ['gp', 'Gross profit', 'rev-cogs', 'sub', 'k'], ['opex', 'Operating expenses', '230', 'in', 'k'], ['op', 'Operating profit', 'gp-opex', 'tot', 'k']],
          target: { k: 'op', min: 299, max: 301 }, chart: true, hint: 'Each extra $1 of revenue adds 50\u00a2 of profit. You need $80K more profit.',
          why: '$1,060K of revenue (+18%) lifts operating profit from $220K to $300K (+36%). Fixed costs make profit grow faster than sales.' },
        { type: 'choice', prompt: 'You expect GreenEdge\u2019s revenue to grow 20% next year. Which costs will most likely grow with it?',
          options: ['Crew, mulch and fuel (COGS)', 'Office rent', 'Insurance', 'All costs grow 20%'], answer: 0,
          hint: 'Which costs come with every extra lawn mowed?',
          why: 'More lawns means more crew hours, mulch and fuel. Rent and insurance mostly stay put, so extra revenue falls to profit faster.' },
        { type: 'sort', prompt: 'Sort GreenEdge’s costs.',
          buckets: ['COGS', 'Operating expense'],
          items: [['Plants and mulch', 0], ['Crew wages', 0], ['Mower fuel', 0], ['Office rent', 1], ['Bookkeeper', 1], ['Website', 1]],
          hint: 'Does it go up when they take one more job?',
          why: 'Plants, crew and fuel are spent on each job. The bookkeeper, website and office cost the same with 50 clients or 60.' },
        { type: 'choice', prompt: 'Operating profit is $220K on $900K of revenue, a 24% operating margin. What does that tell you?',
          options: ['24¢ of every sales dollar is left after running the business, before loans and taxes', 'The owner takes home $220K in cash', 'The business is worth $220K', 'Revenue will grow 24%'], answer: 0,
          hint: 'A margin is always “out of each dollar of revenue”.',
          why: 'Operating margin measures how efficiently the business runs. It isn’t cash in the owner’s pocket and it isn’t the price.' }
      ]
    },
    {
      id: 'sde', seller: { name: 'Vince', hair: '#4a4a4a', skin: '#e8b896' }, name: 'Add-backs (SDE)', biz: 'Main Street Auto', sign: 'AUTO', color: '#1d4ed8', price: 600,
      concept: {
        title: 'What the business really earns for an owner',
        body: [
          'Small business P&Ls are written to lower taxes, so owners run their own pay and perks through them.',
          'Seller’s Discretionary Earnings (SDE) = profit + the owner’s salary + owner perks + true one-time costs. It’s what one full-time owner would earn in total.',
          'Only add back costs that disappear when you take over. If you’d have to replace someone, it isn’t an add-back.'
        ]
      },
      puzzles: [
        { type: 'sort', prompt: 'The seller of Main Street Auto lists these expenses. Which ones would you add back?',
          buckets: ['Add back', 'Keep as a cost'],
          items: [['Owner’s salary', 0], ['Owner’s truck and phone', 0], ['Family trip booked as a “conference”', 0], ['One-time lawsuit settlement', 0], ['Shop rent', 1], ['Office manager', 1]],
          hint: 'Will the cost vanish once the seller walks away?',
          why: 'Owner pay, personal perks and a one-off settlement won’t repeat for you. Rent and the office manager will.' },
        { type: 'number', prompt: 'Calculate the shop’s SDE.',
          pnl: { chart: true, cols: ['2025'], rows: [['Gross profit', [540], 'sub'], ['Owner’s salary', [120], 'in'], ['Owner’s truck and phone', [18], 'in'], ['Family “conference”', [12], 'in'], ['Rent', [72], 'in'], ['Office manager', [55], 'in'], ['Insurance', [25], 'in'], ['Lawsuit settlement (one-time)', [40], 'in'], ['Marketing', [20], 'in'], ['Profit', [178], 'tot']] },
          answer: 368, tol: 0, unit: '$K', hint: 'Profit + salary + truck + trip + lawsuit.',
          why: '$178K + $120K + $18K + $12K + $40K = $368K. The P&L said $178K; an owner would actually earn $368K.' },
        { type: 'choice', prompt: 'Why add the owner’s salary back at all? You’ll still have to work.',
          options: ['SDE shows the total an owner-operator earns. You decide how much to pay yourself out of it.', 'Owners don’t really need a salary', 'Salaries aren’t a real expense', 'It makes the business look bigger so it sells for more'], answer: 0,
          hint: 'Who is SDE measuring the earnings for?',
          why: 'SDE answers “what would this pay one full-time owner?”. Your salary comes out of SDE, so counting it as a cost too would count it twice.' },
        { type: 'tap', prompt: 'The seller marks these as add-backs. Tap the one a careful buyer should reject.',
          pnl: { cols: ['2025'], rows: [['Owner’s salary', [120], 'in'], ['One-time roof repair', [30], 'in'], ['Office manager — “won’t be needed”', [55], 'in'], ['Owner’s personal car', [14], 'in']] },
          answer: 2, hint: 'Who would do that job after the sale?',
          why: 'Someone still has to answer phones and book jobs. Unless you’ll do it yourself for free, that $55K is a real cost.' },
        { type: 'choice', prompt: 'Two shops are listed. Which really earns more for you?',
          table: { cols: ['', 'Profit', 'Add-backs', 'Claimed SDE'], rows: [['Shop A', '$150K', '$40K', '$190K'], ['Shop B', '$110K', '$120K', '$230K']] },
          note: 'Shop B’s add-backs include $60K for the owner’s wife, who works the front counter full time.',
          options: ['Shop A', 'Shop B'], answer: 0,
          hint: 'Would the wife’s job disappear after the sale?',
          why: 'You’d have to hire someone for the counter, so B’s real SDE is $230K − $60K = $170K, less than A’s $190K.' }
      ]
    },
    {
      id: 'ebitda', seller: { name: 'Tasha', long: true, hair: '#2b1a10', skin: '#8d5a3b' }, name: 'Below the line', biz: 'FitLab Gym', sign: 'GYM', color: '#ea580c', price: 900,
      concept: {
        title: 'Interest, taxes and depreciation',
        body: [
          'Depreciation spreads the cost of equipment over its life. It’s an expense on paper, but no cash leaves this year.',
          'Interest depends on the seller’s loans and taxes on the seller’s situation. Neither comes with the business.',
          'EBITDA = Earnings Before Interest, Taxes, Depreciation and Amortization. It strips those out so you compare how the business itself performs.'
        ]
      },
      puzzles: [
        { type: 'tap', prompt: 'Tap the expense where no cash actually left the gym this year.',
          pnl: { chart: true, cols: ['2025'], rows: [['Gross profit', [560], 'sub'], ['Operating expenses', [300], 'in'], ['Depreciation (equipment)', [60], 'in'], ['Operating profit', [200], 'sub'], ['Interest on loan', [30], 'in'], ['Taxes', [40], 'in'], ['Net income', [130], 'tot']] },
          answer: 2, hint: 'Which cost is about treadmills bought in earlier years?',
          why: 'Depreciation charges a slice of past equipment purchases each year. The cash went out when the treadmills were bought.' },
        { type: 'number', prompt: 'Using the same P&L, what is FitLab’s EBITDA?',
          pnl: { cols: ['2025'], rows: [['Operating profit', [200], 'sub'], ['Interest on loan', [30], 'in'], ['Taxes', [40], 'in'], ['Depreciation (equipment)', [60], 'in'], ['Net income', [130], 'tot']] },
          answer: 260, tol: 0, unit: '$K', hint: 'Start at net income and add back interest, taxes and depreciation.',
          why: '$130K + $30K interest + $40K taxes + $60K depreciation = $260K. Same as operating profit + depreciation.' },
        { type: 'order', prompt: 'Build FitLab\u2019s P&L. Tap the lines from top to bottom.',
          items: ['Revenue', 'Cost of services', 'Gross profit', 'Operating expenses', 'Depreciation', 'Operating profit', 'Interest', 'Taxes', 'Net income'],
          hint: 'Start with what customers paid. Finish with what\u2019s left after everything.',
          why: 'Revenue, minus direct costs, gives gross profit; minus running costs and depreciation, operating profit; minus interest and taxes, net income. Every P&L follows this staircase.' },
        { type: 'choice', prompt: 'Why do buyers ignore the seller\u2019s interest expense?',
          options: ['The seller’s loans get paid off at closing; your financing will be different', 'Interest isn’t a real cost', 'Banks forgive interest when a business sells', 'Interest is already counted in COGS'], answer: 0,
          hint: 'Whose loan is it?',
          why: 'Debt usually stays with the seller. You’ll bring your own loan and your own interest, so you judge the business before financing.' },
        { type: 'sort', prompt: 'Sort FitLab’s costs.',
          buckets: ['Running the gym', 'Financing or tax', 'Non-cash'],
          items: [['Trainer wages', 0], ['Rent', 0], ['Loan interest', 1], ['Income tax', 1], ['Depreciation on treadmills', 2]],
          hint: 'Which would exist for any owner, which depend on the seller, and which isn’t cash?',
          why: 'Wages and rent are the gym. Interest and tax depend on the owner’s finances. Depreciation is an accounting charge, not this year’s cash.' },
        { type: 'choice', prompt: 'You buy FitLab with a bigger loan; interest becomes $70K a year. What happens?',
          options: ['EBITDA stays $260K; net income falls', 'EBITDA falls to $220K', 'Both stay the same', 'Net income rises'], answer: 0,
          hint: 'EBITDA is before interest.',
          why: 'Financing doesn’t change how the gym performs, so EBITDA is unchanged. Your net income drops by the extra $40K of interest.' }
      ]
    },
    {
      id: 'flags', seller: { name: 'Hal', hair: '#d9d9d9', skin: '#f0c9a8' }, name: 'Red flags', biz: 'Harbor Marine Supply', sign: 'MARINE', color: '#0e7490', price: 1300,
      concept: {
        title: 'When the numbers are lying',
        body: [
          'One-time gains (selling a van, an insurance payout) make a year look better than the business really is.',
          'Watch margins, not just revenue. Growth bought with discounts or rising costs is fragile.',
          'Check the arithmetic, watch for equipment that’s never repaired, and ask how much comes from the biggest customer.'
        ]
      },
      puzzles: [
        { type: 'tap', prompt: 'Profit jumped in 2025. Tap the line that makes the jump not real.',
          pnl: { chart: true, cols: ['2023', '2024', '2025'], rows: [['Revenue', [700, 720, 730], 'sub'], ['Gross profit', [294, 302, 307], 'sub'], ['Operating expenses', [204, 210, 212], 'in'], ['Gain on sale of old van', [0, 0, 45], 'plus'], ['Net profit', [90, 92, 140], 'tot']] },
          answer: 3, hint: 'Which line will not repeat next year?',
          why: 'The $45K van sale happens once. Without it, profit was $95K, right on trend. Price the business on $95K, not $140K.' },
        { type: 'choice', prompt: 'Which business is the safer buy?',
          table: { cols: ['', 'Revenue growth', 'Gross margin'], rows: [['A', '+30%', '48% → 38%'], ['B', '+5%', '45% → 45%']] },
          options: ['B: slower, but margins held', 'A: growth is everything'], answer: 0,
          hint: 'What could make margins drop 10 points while sales jump?',
          why: 'A’s growth came with heavy discounts or rising costs. Each new sale earns less. B is growing on solid ground.' },
        { type: 'number', prompt: 'The seller’s statement doesn’t add up. What should gross profit be?',
          pnl: { cols: ['2025'], rows: [['Revenue', [850], 'sub'], ['Cost of goods sold', [340], 'in'], ['Gross profit (as shown)', [560], 'sub']] },
          answer: 510, tol: 0, unit: '$K', hint: 'Do the subtraction yourself.',
          why: '$850K − $340K = $510K, not $560K. A $50K “mistake” always in the seller’s favour means: ask for tax returns and bank statements.' },
        { type: 'sort', prompt: 'Red flag or normal?',
          buckets: ['Red flag', 'Normal'],
          items: [['Sales dip every January', 1], ['Repairs near $0 for 3 years on 15-year-old equipment', 0], ['One customer is 60% of sales', 0], ['Gross margin steady at 42% for 3 years', 1], ['Owner charges the business no rent for a building they own', 0]],
          hint: 'What will cost YOU money after you buy?',
          why: 'Seasonal dips and steady margins are fine. Skipped repairs mean a big bill is coming, one customer can walk away, and you’ll pay market rent.' },
        { type: 'choice', prompt: '“EBITDA is $300K. Ignore the $80K of truck depreciation, the trucks are old.” What’s wrong with that?',
          options: ['Old trucks need replacing, about $80K a year, so real cash is closer to $220K', 'Nothing, depreciation isn’t cash', 'EBITDA already includes depreciation', 'Trucks never need replacing'], answer: 0,
          hint: 'What happens when an old truck dies?',
          why: 'Depreciation is a rough guide to what you’ll spend replacing equipment. EBITDA ignores it, but your bank account won’t.' }
      ]
    },
    {
      id: 'value', seller: { name: 'Priya', long: true, hair: '#151515', skin: '#b57c55' }, name: 'Valuation', biz: 'Tidy Paws Grooming', sign: 'GROOM', color: '#7c3aed', price: 1900,
      concept: {
        title: 'Turning earnings into a price',
        body: [
          'Small businesses usually sell for a multiple of earnings: price = SDE × multiple.',
          'Many small owner-run businesses sell somewhere around 2–3.5× SDE; it varies by industry and size.',
          'Steady, growing, documented businesses earn a higher multiple. Risk (one big customer, an owner who does everything) pushes it down.'
        ]
      },
      puzzles: [
        { type: 'number', prompt: 'Tidy Paws has verified SDE of $250K. Similar groomers sell for 3× SDE. What’s a fair price?',
          answer: 750, tol: 0, unit: '$K', hint: 'SDE × multiple.',
          why: '$250K × 3 = $750K.' },
        { type: 'choice', prompt: 'Which deal is cheaper for the earnings you get?',
          table: { cols: ['', 'Price', 'SDE'], rows: [['Deal A', '$600K', '$200K'], ['Deal B', '$900K', '$360K']] },
          options: ['Deal B', 'Deal A'], answer: 0,
          hint: 'Divide price by SDE for each.',
          why: 'A is 3.0× SDE, B is 2.5×. B costs more in dollars but less per dollar of earnings.' },
        { type: 'number', prompt: 'During due diligence you find a $50K add-back is fake. At 3× SDE, how much should your offer drop?',
          answer: 150, tol: 0, unit: '$K', hint: 'Every $1 of SDE is worth $3 of price.',
          why: '$50K × 3 = $150K. A small fake add-back is a big number at closing, which is why sellers inflate them.' },
        { type: 'sort', prompt: 'Does each fact push the multiple up or down?',
          buckets: ['Pushes it up', 'Pushes it down'],
          items: [['Customers on recurring monthly plans', 0], ['Customers only know the owner', 1], ['Revenue grew 3 years in a row', 0], ['One customer is half of sales', 1], ['Trained manager runs daily operations', 0]],
          hint: 'Would you sleep better owning it?',
          why: 'Recurring, growing revenue that runs without the owner is less risky, so buyers pay more. Dependence on one person or customer is risk.' },
        { type: 'choice', prompt: 'A dog groomer with one location asks for 6× SDE. Your best response?',
          options: ['Ask what justifies double the usual range; otherwise offer around 2–3× verified SDE', 'Pay it, good businesses are rare', 'Walk away without replying', 'Offer 6× their revenue instead'], answer: 0,
          hint: 'Anchor on the evidence, not the ask.',
          why: 'An ask is an opening move. Price off verified SDE and the multiples similar businesses actually sell for.' }
      ]
    },
    {
      id: 'cap', seller: { name: 'Gus', hair: '#8a5a2b', skin: '#e9bd98' }, name: 'Capstone deal', biz: 'Coastal Plumbing Co.', sign: 'PLUMB', color: '#be123c', price: 3000, capstone: true,
      concept: {
        title: 'Your first real offer',
        body: [
          'Coastal Plumbing is the deal of the year. You’ll use everything: margins, add-backs, below-the-line items, red flags and valuation.',
          'Read the P&L once, carefully. Every puzzle in this level uses the same statement.'
        ]
      },
      puzzles: [
        { type: 'number', prompt: 'What was Coastal’s gross margin in 2025?',
          pnl: { cols: ['2024', '2025'], rows: [['Revenue', [1380, 1500], 'sub'], ['Techs and parts (COGS)', [745, 825], 'in'], ['Gross profit', [635, 675], 'sub']] },
          answer: 45, tol: 0.5, unit: '%', hint: 'Gross profit ÷ revenue for 2025.',
          why: '$675K ÷ $1,500K = 45%, steady with last year’s 46%. A healthy sign.' },
        { type: 'tap', prompt: 'Tap the personal expense the owner tucked into the operating costs.',
          pnl: { chart: true, cols: ['2025'], rows: [['Gross profit', [675], 'sub'], ['Owner’s salary', [150], 'in'], ['Boat and “client events”', [25], 'in'], ['Office staff', [110], 'in'], ['Rent', [60], 'in'], ['Insurance', [40], 'in'], ['Marketing', [30], 'in'], ['Software migration (one-time)', [20], 'in'], ['Depreciation', [40], 'in'], ['Interest', [25], 'in'], ['Profit before tax', [175], 'tot']] },
          answer: 2, hint: 'Plumbers rarely need a boat.',
          why: 'The boat is the owner’s toy dressed up as marketing. It’s a valid add-back, but note that the seller blends personal and business spending.' },
        { type: 'number', prompt: 'Same statement. Calculate Coastal’s SDE.',
          pnl: { cols: ['2025'], rows: [['Profit before tax', [175], 'tot'], ['Owner’s salary', [150], 'in'], ['Boat and “client events”', [25], 'in'], ['Software migration (one-time)', [20], 'in'], ['Depreciation', [40], 'in'], ['Interest', [25], 'in']] },
          answer: 435, tol: 0, unit: '$K', hint: 'Profit + salary + boat + one-time + depreciation + interest.',
          why: '$175K + $150K + $25K + $20K + $40K + $25K = $435K of SDE.' },
        { type: 'haggle', prompt: 'Plumbing companies like this sell for 2.5\u20133\u00d7 SDE. Gus asks $1.6M. Negotiate: you get three offers.',
          sde: 435, ask: 1600, reserve: 1150, fairHi: 1310, insult: 900, min: 600, max: 1800, step: 25, start: 1000,
          hint: 'Fair range is $435K \u00d7 2.5 to \u00d7 3. Lowball too hard and Gus walks.',
          why: 'Fair value is about $1.09M to $1.31M. Anchor with your math, move in steps, and never pay above the range because the seller asked.' },
        { type: 'number', prompt: 'After closing you hire a general manager at $90K to do the owner’s job. What’s left for you each year before loan payments?',
          answer: 345, tol: 0, unit: '$K', hint: 'SDE minus the manager’s pay.',
          why: '$435K − $90K = $345K. That pays your loan and your return. Deal closed, and you know exactly what you bought.' }
      ]
    }
  ]
};

/* ---------- More puzzles: each level draws from its puzzles plus these, so replays and reviews rotate.
   gen: R => puzzle builds fresh numbers every time. take: n shows n items from a bigger sort bank. ---------- */
(function () {
  const M = {
    rev: [
      { gen: R => { const a = R.rnd(10, 40) * 20, g = R.pick([5, 10, 15, 20, 25]), b = a + a * g / 100;
        return { type: 'number', prompt: `A bakery’s revenue went from $${a}K last year to $${b}K this year. What was the growth rate?`,
          pnl: { cols: ['Last year', 'This year'], rows: [['Revenue', [a, b], 'sub']] }, answer: g, tol: 0.5, unit: '%',
          hint: `Change ÷ starting point. The change is $${b - a}K.`, why: `$${b}K − $${a}K = $${b - a}K. $${b - a}K ÷ $${a}K = ${g}% growth.` }; } },
      { gen: R => { const n = R.rnd(4, 15) * 10, pr = R.pick([3, 4, 5, 6, 7]), item = R.pick(['cupcakes', 'baguettes', 'pies', 'cookie boxes']);
        return { type: 'number', prompt: `Rosie sells ${n},000 ${item} a year at $${pr} each. What is the revenue from ${item}, in $ thousands?`, answer: n * pr, tol: 0, unit: '$K',
          hint: 'Revenue = units sold × price.', why: `${n},000 × $${pr} = $${n * pr}K. Every revenue line is some number sold times some price.` }; } },
      { type: 'sort', take: 5, prompt: 'More money landed in Rosie’s account. Revenue or not?', buckets: ['Revenue', 'Not revenue'],
        items: [['Birthday cake orders', 0], ['Online cookie sales', 0], ['Farmers market stall sales', 0], ['Wholesale bread to a café', 0], ['Delivery fees customers paid', 0],
          ['Loan from her brother', 1], ['Tax refund', 1], ['Rosie’s own savings put in', 1], ['Money from selling the old delivery van', 1]],
        hint: 'Did a customer pay for something the bakery sells?', why: 'Revenue is only what customers paid for the bakery’s products and services. Loans, refunds, owner cash and selling old equipment bring cash in, but they aren’t sales.' },
      { type: 'choice', prompt: 'Rosie’s revenue is $460K this year and was $460K last year, but prices rose 10%. What does that tell you?',
        options: ['She sold fewer items than last year', 'The business is growing', 'Nothing, revenue is flat', 'Her costs went down'], answer: 0,
        hint: 'Revenue = price × number sold. Price went up…',
        why: 'Same revenue at 10% higher prices means about 9% fewer items sold. Flat revenue can hide shrinking customer demand.' }
    ],
    gp: [
      { gen: R => { const rev = R.rnd(4, 12) * 100, m = R.pick([40, 50, 60, 65, 70, 75]), cogs = rev * (100 - m) / 100;
        return { type: 'number', prompt: 'What is this coffee shop’s gross margin?', pnl: { cols: ['2025'], rows: [['Revenue', [rev], 'sub'], ['Cost of goods sold', [cogs], 'in'], ['Gross profit', [rev - cogs], 'sub']] },
          answer: m, tol: 0.5, unit: '%', hint: 'Gross profit ÷ revenue.', why: `$${rev - cogs}K ÷ $${rev}K = ${m}%. That’s ${m}¢ of every dollar left after making the product.` }; } },
      { gen: R => { const rev = R.rnd(5, 14) * 50, gp = R.rnd(4, 7) * rev / 10;
        return { type: 'number', prompt: 'Fill in the missing cost of goods sold.', pnl: { cols: ['2025'], rows: [['Revenue', [rev], 'sub'], ['Cost of goods sold', ['?'], 'in'], ['Gross profit', [gp], 'sub']] },
          answer: rev - gp, tol: 0, unit: '$K', hint: 'Revenue − gross profit = COGS.', why: `$${rev}K − $${gp}K = $${rev - gp}K of COGS.` }; } },
      { type: 'sort', take: 5, prompt: 'Is each cost part of making the coffee (COGS), or a cost of running the shop?', buckets: ['COGS', 'Running cost'],
        items: [['Coffee beans', 0], ['Milk', 0], ['Paper cups and lids', 0], ['Pastries bought to resell', 0], ['Syrups', 0],
          ['Rent', 1], ['Manager’s salary', 1], ['Insurance', 1], ['Website', 1], ['Accountant’s fees', 1]],
        hint: 'Does the cost go up with every cup sold?', why: 'COGS rises with each cup: beans, milk, cups. Rent, salaries and insurance stay about the same whether you sell 100 cups or 1,000.' },
      { type: 'choice', prompt: 'Marco’s bean supplier raises prices 20%. Marco keeps his menu prices the same. What happens first?',
        options: ['Gross margin shrinks', 'Revenue goes up', 'Rent goes up', 'Nothing changes until year end'], answer: 0,
        hint: 'Beans are part of COGS.', why: 'Higher bean costs raise COGS on every cup, so gross profit and gross margin fall right away. Revenue only changes if prices or cups sold change.' }
    ],
    op: [
      { gen: R => { const rev = R.rnd(6, 15) * 100, gp = rev / 2, opex = R.rnd(15, Math.floor(gp / 10) - 3) * 10;
        return { type: 'number', prompt: 'Work out this landscaper’s operating profit.', pnl: { cols: ['2025'], rows: [['Revenue', [rev], 'sub'], ['Cost of jobs', [rev - gp], 'in'], ['Gross profit', [gp], 'sub'], ['Operating expenses', [opex], 'in'], ['Operating profit', ['?'], 'tot']] },
          answer: gp - opex, tol: 0, unit: '$K', hint: 'Gross profit − operating expenses.', why: `$${gp}K − $${opex}K = $${gp - opex}K of operating profit.` }; } },
      { gen: R => { const rev = R.rnd(5, 12) * 100, m = R.pick([10, 15, 20, 25, 30]), op = rev * m / 100;
        return { type: 'number', prompt: `Operating profit is $${op}K on $${rev}K of revenue. What is the operating margin?`, answer: m, tol: 0.5, unit: '%',
          hint: 'Operating profit ÷ revenue.', why: `$${op}K ÷ $${rev}K = ${m}%. ${m}¢ of each dollar is left after every running cost.` }; } },
      { type: 'sort', take: 5, prompt: 'Does each GreenEdge cost move with the number of jobs, or stay about the same?', buckets: ['Moves with jobs', 'Stays the same'],
        items: [['Mulch and plants', 0], ['Fuel driven to each job', 0], ['Crew hours on each job', 0], ['Dump fees per load', 0],
          ['Office rent', 1], ['Insurance', 1], ['Office manager’s salary', 1], ['Scheduling software', 1], ['Website', 1]],
        hint: 'Would the cost double if jobs doubled?', why: 'Materials, fuel and crew time rise with each job. Rent, insurance and office salaries are fixed, which is why more jobs can make profit jump.' },
      { type: 'choice', prompt: 'GreenEdge keeps a 50% gross margin and opex stays fixed. Revenue grows 10%. Operating profit grows…',
        options: ['More than 10%', 'Exactly 10%', 'Less than 10%', 'Not at all'], answer: 0,
        hint: 'Gross profit grows 10%, but opex doesn’t grow.',
        why: 'All the extra gross profit drops to operating profit because opex doesn’t rise. A small revenue gain makes a bigger profit gain. That’s operating leverage.' }
    ],
    sde: [
      { gen: R => { const p = R.rnd(4, 12) * 10, s = R.rnd(7, 12) * 10, perk = R.rnd(1, 3) * 5, one = R.rnd(1, 4) * 5;
        return { type: 'number', prompt: 'Calculate this shop’s SDE.', pnl: { cols: ['2025'], rows: [['Profit', [p], 'tot'], ['Owner’s salary', [s], 'in'], ['Owner’s car and phone', [perk], 'in'], ['One-time lawsuit settlement', [one], 'in']] },
          answer: p + s + perk + one, tol: 0, unit: '$K', hint: 'Profit + owner’s salary + perks + one-time costs.', why: `$${p}K + $${s}K + $${perk}K + $${one}K = $${p + s + perk + one}K of SDE.` }; } },
      { type: 'sort', take: 5, prompt: 'Add back, or a real cost you’d keep paying?', buckets: ['Add back', 'Real cost'],
        items: [['Owner’s salary', 0], ['Owner’s car lease', 0], ['Owner’s family phone plan', 0], ['One-time lawsuit settlement', 0], ['Owner’s personal health insurance', 0],
          ['Mechanics’ wages', 1], ['Shop rent', 1], ['Parts', 1], ['Bookkeeper you’d still need', 1]],
        hint: 'Does the cost disappear when you take over?', why: 'Owner pay, owner perks and true one-time costs go away with the seller. Wages, rent, parts and a bookkeeper you’d still need stay.' },
      { type: 'choice', prompt: 'Vince is the head mechanic, 60 hours a week. You won’t work in the shop. How should you treat his salary?',
        options: ['Add it back, then subtract what a hired mechanic costs', 'Add it all back', 'Ignore it', 'Double it'], answer: 0,
        hint: 'Someone still has to fix the cars.',
        why: 'SDE assumes an owner who works. If you won’t, a hired mechanic replaces Vince, so his pay isn’t fully free money for you.' },
      { type: 'choice', prompt: 'The seller’s nephew is paid $50K but rarely shows up. You won’t replace him. Should you add it back?',
        options: ['Yes: that cost goes away when you take over', 'No: wages are never add-backs', 'Only half', 'Only if he quits first'], answer: 0,
        hint: 'Ask whether the cost disappears.', why: 'If nobody needs to replace him, the $50K disappears with the seller, so it’s an add-back. Check that he really does no work first.' }
    ],
    ebitda: [
      { gen: R => { const np = R.rnd(4, 15) * 10, i = R.rnd(2, 6) * 5, t = R.rnd(2, 8) * 5, d = R.rnd(3, 8) * 10;
        return { type: 'number', prompt: 'What is this gym’s EBITDA?', pnl: { cols: ['2025'], rows: [['Net profit', [np], 'tot'], ['Interest', [i], 'in'], ['Taxes', [t], 'in'], ['Depreciation', [d], 'in']] },
          answer: np + i + t + d, tol: 0, unit: '$K', hint: 'Start at net profit and add back interest, taxes and depreciation.', why: `$${np}K + $${i}K + $${t}K + $${d}K = $${np + i + t + d}K of EBITDA.` }; } },
      { gen: R => { const life = R.pick([5, 8, 10]), per = R.rnd(2, 9) * 5, cost = per * life;
        return { type: 'number', prompt: `Tasha buys $${cost}K of rowing machines that last ${life} years. How much depreciation hits each year’s P&L?`, answer: per, tol: 0, unit: '$K',
          hint: 'Cost ÷ years of life.', why: `$${cost}K ÷ ${life} years = $${per}K a year. The cash left on day one; the P&L feels it a slice at a time.` }; } },
      { type: 'sort', take: 5, prompt: 'To get EBITDA, which costs do you strip out?', buckets: ['Strip out', 'Keep'],
        items: [['Interest on the seller’s loan', 0], ['Income taxes', 0], ['Depreciation on treadmills', 0], ['Amortization of a software license', 0],
          ['Trainer wages', 1], ['Rent', 1], ['Electricity', 1], ['Marketing', 1], ['Cleaning', 1]],
        hint: 'E-B-I-T-D-A: interest, taxes, depreciation, amortization.', why: 'EBITDA strips interest, taxes, depreciation and amortization. Every cost of running the gym day to day stays in.' },
      { type: 'choice', prompt: 'Gym A and Gym B both have $200K EBITDA. A’s machines are 10 years old and worn out; B’s are new. Which is the better buy at the same price?',
        options: ['Gym B: A will soon need a lot of cash for new machines', 'Gym A: older machines mean less depreciation', 'They’re the same, EBITDA is equal', 'Gym A: it’s been around longer'], answer: 0,
        hint: 'EBITDA ignores the cost of replacing equipment.', why: 'EBITDA leaves out depreciation, so it hides that A’s machines must be replaced soon. That cash comes out of your pocket.' }
    ],
    flags: [
      { gen: R => { const rev = R.rnd(4, 10) * 100, pct = R.pick([20, 30, 40, 50, 60]), big = rev * pct / 100;
        return { type: 'number', prompt: `Harbor Marine’s revenue is $${rev.toLocaleString('en-US')}K. Its biggest customer, a marina, pays $${big}K. What percent of revenue is that one customer?`, answer: pct, tol: 0.5, unit: '%',
          hint: 'Biggest customer ÷ revenue.', why: `$${big}K ÷ $${rev}K = ${pct}%. ${pct >= 30 ? 'That’s a lot riding on one customer: lose them and the business shrinks overnight.' : 'Lower is safer: no single customer can sink the business.'}` }; } },
      { gen: R => { const p = R.rnd(8, 20) * 10, g = R.rnd(3, 8) * 10;
        return { type: 'number', prompt: `Profit was $${p + g}K this year, including a $${g}K gain from selling a delivery van. What did the business really earn?`, answer: p, tol: 0, unit: '$K',
          hint: 'Take out the one-time gain.', why: `$${p + g}K − $${g}K = $${p}K. You can only sell the van once, so the gain won’t come back next year.` }; } },
      { type: 'sort', take: 5, prompt: 'More from Hal’s books. Red flag or normal?', buckets: ['Red flag', 'Normal'],
        items: [['One customer is 60% of sales', 0], ['Gross margin shrank three years in a row', 0], ['Repairs were $0 for five years', 0], ['The totals don’t add up', 0], ['Profit jumped from an insurance payout', 0],
          ['Sales dip every winter', 1], ['Rent rises 3% a year', 1], ['Steady margins for five years', 1], ['Biggest customer is 8% of sales', 1]],
        hint: 'Would it make next year worse than this year looks?', why: 'Concentration, shrinking margins, skipped repairs, bad math and one-time gains all make the business look better than it is. Seasonal dips and normal rent rises are just business.' },
      { type: 'choice', prompt: 'Revenue grew 30%, but gross margin fell from 40% to 28%. What most likely happened?',
        options: ['Growth was bought with discounts, or costs ran away', 'The business is healthier than ever', 'The accountant made a typo', 'Nothing, margins always fall with growth'], answer: 0,
        hint: 'Each dollar of sales now keeps less.', why: 'More sales that keep less of each dollar is fragile growth. Ask whether prices were cut or costs jumped before you pay for it.' }
    ],
    value: [
      { gen: R => { const sde = R.rnd(10, 40) * 10, m = R.pick([2, 2.5, 3, 3.5]);
        return { type: 'number', prompt: `A groomer has verified SDE of $${sde}K. Similar businesses sell for ${m}× SDE. What’s a fair price, in $ thousands?`, answer: sde * m, tol: 0, unit: '$K',
          hint: 'Price = SDE × multiple.', why: `$${sde}K × ${m} = $${sde * m}K.` }; } },
      { gen: R => { const sde = R.rnd(10, 30) * 20, m = R.pick([2, 2.5, 3, 3.5, 4]);
        return { type: 'number', prompt: `A seller asks $${sde * m}K for a business with $${sde}K of SDE. What multiple of SDE are they asking?`, answer: m, tol: 0.05, unit: '',
          hint: 'Price ÷ SDE.', why: `$${sde * m}K ÷ $${sde}K = ${m}× SDE. ${m >= 4 ? 'That’s high for a small owner-run business.' : 'That’s in the usual range.'}` }; } },
      { gen: R => { const fake = R.rnd(2, 8) * 10, m = R.pick([2, 2.5, 3]);
        return { type: 'number', prompt: `You find a $${fake}K add-back that isn’t real. The business sells at ${m}× SDE. How much should your offer drop?`, answer: fake * m, tol: 0, unit: '$K',
          hint: 'Every $1 of SDE is worth the multiple.', why: `$${fake}K × ${m} = $${fake * m}K off the price. Fake add-backs cost you the multiple, not just the dollar.` }; } },
      { type: 'choice', prompt: 'Two groomers both have $200K SDE. A gets 40% of sales from one kennel contract. B has 900 regular clients. Which deserves the higher multiple?',
        options: ['B: earnings spread over many clients are safer', 'A: a big contract is reliable', 'Same SDE, same multiple', 'A: fewer clients to manage'], answer: 0,
        hint: 'What happens if the kennel leaves?', why: 'Risk lowers the multiple. Lose A’s kennel and 40% of sales vanish. B can lose any client and barely notice.' }
    ],
    cap: [
      { gen: R => { const sde = R.rnd(35, 50) * 10, m = R.pick([2.5, 2.75, 3]);
        return { type: 'number', prompt: `A second plumbing company has $${sde}K of SDE. Plumbing companies sell for ${m}× SDE. What price would you offer, in $ thousands?`, answer: Math.round(sde * m), tol: 1, unit: '$K',
          hint: 'SDE × multiple.', why: `$${sde}K × ${m} = $${Math.round(sde * m)}K.` }; } },
      { gen: R => { const sde = R.rnd(35, 50) * 10, gm = R.rnd(7, 10) * 10;
        return { type: 'number', prompt: `A plumbing company has $${sde}K of SDE. You’d hire a general manager for $${gm}K to do the owner’s job. What’s left for you each year before loan payments?`, answer: sde - gm, tol: 0, unit: '$K',
          hint: 'SDE − the manager’s pay.', why: `$${sde}K − $${gm}K = $${sde - gm}K. SDE assumes the owner works; if you don’t, someone has to be paid to.` }; } },
      { type: 'choice', prompt: 'The seller of a plumbing company says “SDE is $500K” but won’t show tax returns. What should you do?',
        options: ['Make any offer depend on verifying the numbers', 'Pay 3× $500K before someone else does', 'Offer a bit less and trust him', 'Walk away from every plumbing company'], answer: 0,
        hint: 'Every number in the price comes from SDE.', why: 'The price is a multiple of SDE, so unverified SDE means an unverified price. Due diligence comes before the check.' }
    ]
  };
  window.SUBJECT.levels.forEach(l => { if (M[l.id]) l.more = M[l.id]; });
})();

/* ---------- Deeper explanations ("Explain it more" button, deep.js). One entry per level id.
   Keep numbers whole, show the formula with the numbers filled in, and name the usual mistakes. */
(function () {
  const D = {
    rev: [
      { h: 'In plain English', p: [
        'Picture a jar by the bakery till. Every time a customer pays for bread, a cake or a catering order, that money goes in the jar. At the end of the year, the total in the jar is **revenue**.',
        'It’s called the **top line** because it’s the first line of the P&L. Every other line below it is money taken back out of that jar.'] },
      { h: 'A full P&L, top to bottom', p: ['Here is Rosie’s year. Read it like a staircase going down: you start with revenue and subtract costs step by step.'],
        ex: { cols: ['Rosie’s Bakery', '2025'], rows: [['Revenue (what customers paid)', '$460K', 'sub'], ['− Ingredients', '$184K', 'in'], ['= Gross profit', '$276K', 'sub'], ['− Rent', '$48K', 'in'], ['− Wages', '$120K', 'in'], ['= Net profit (the bottom line)', '$108K', 'tot']] },
        after: ['“$460K” means $460 thousand, or $460,000. The game always works in thousands to keep the numbers short.'] },
      { h: 'Money in that is NOT revenue', p: ['Ask one question: **did a customer buy something?** If not, it isn’t revenue, even if cash landed in the bank.'],
        li: ['A bank loan: it must be paid back, so it’s debt.', 'The owner putting in savings: that’s investment.', 'Selling an old oven: a one-time gain, not selling bread.', 'A customer’s deposit for a cake not yet made: it becomes revenue when the cake is delivered.'] },
      { h: 'Growth, step by step', p: ['Last year $400K, this year $460K.', '**Step 1, the change:** $460K − $400K = $60K.', '**Step 2, divide by where you started:** $60K ÷ $400K = 0.15.', '**Step 3, turn it into a percent:** 0.15 × 100 = **15% growth**.'],
        note: 'Always divide by the OLD number. Dividing by $460K gives 13%, which is the most common mistake.' },
      { h: 'Price × quantity', p: ['Revenue is always **price × how many you sold**. 92,000 loaves × $5 = $460K.', 'So revenue can grow two ways: charge more, or sell more. A 10% price rise with the same loaves sold is 10% more revenue. If the price rise scares customers away, the two effects fight each other.'] },
      { h: 'Why a buyer cares', p: ['Size tells you how big the business is. The **trend** tells you if it’s healthy. A small business growing 10% a year is often a better buy than a big one shrinking 5%, because shrinking revenue means customers are leaving and you need to find out why.'] }
    ],
    gp: [
      { h: 'In plain English', p: [
        'Every cup of coffee costs something to make: the beans, the milk, the cup and lid. Those are the **cost of goods sold (COGS)**: costs that only happen because you made a sale.',
        'Sell a $5 latte that took $1.75 of beans, milk and cup, and you keep $3.25 from that sale. That $3.25 is **gross profit**. Add it up for every sale in the year and you get the gross profit line.'] },
      { h: 'Worked example', ex: { cols: ['Example coffee shop', 'Year'], rows: [['Revenue', '$400K', 'sub'], ['− COGS (beans, milk, cups)', '$140K', 'in'], ['= Gross profit', '$260K', 'tot']] },
        p: ['**Gross profit** = $400K − $140K = $260K.', '**Gross margin** = $260K ÷ $400K = 0.65 = **65%**.', 'Read it as: out of every $1 a customer pays, 65¢ is left after making the drink. The other 35¢ went into the cup.'] },
      { h: 'How to tell if a cost is COGS', p: ['Ask: **if we sold one more, would this cost go up?**'],
        li: ['Beans, milk, cups: yes, every drink uses them. COGS.', 'Rent: no, it’s the same whether you sell 10 drinks or 1,000. Not COGS (it’s an operating expense, next level).', 'Card processing fees: yes, each sale has a fee. Usually COGS.', 'A technician paid per job in a repair shop: yes. COGS.'] },
      { h: 'Why margin beats dollars', p: ['Compare two shops. Shop A: $400K revenue, $260K gross profit (65%). Shop B: $600K revenue, $300K gross profit (50%).', 'B makes more dollars, but A keeps more of each sale. If B’s costs rise a bit more, its profit can vanish fast. Margin shows you how much room the business has for mistakes.'],
        note: 'Margin is always a percent of REVENUE. Gross profit ÷ COGS is a different number (markup) and people mix them up all the time.' },
      { h: 'Why a buyer cares', p: ['Gross profit is the money that pays for everything else: rent, staff and you. If the margin is falling year after year, costs are rising faster than prices, and that problem comes with the business when you buy it.'] }
    ],
    op: [
      { h: 'In plain English', p: [
        'Gross profit is what’s left after making the product. But the business also has bills that come every month no matter how much it sells: rent, the office manager, insurance, software, ads. Those are **operating expenses (opex)**.',
        '**Operating profit** is what’s left after paying them. It’s the answer to “does the business itself make money?” before anything to do with loans or taxes.'] },
      { h: 'Worked example', ex: { cols: ['Example landscaper', 'Year'], rows: [['Revenue', '$900K', 'sub'], ['− COGS (crews, fuel, mulch)', '$540K', 'in'], ['= Gross profit', '$360K', 'sub'], ['− Office rent', '$36K', 'in'], ['− Office staff', '$110K', 'in'], ['− Insurance', '$24K', 'in'], ['− Marketing', '$40K', 'in'], ['= Operating profit', '$150K', 'tot']] },
        p: ['Opex total: $36K + $110K + $24K + $40K = $210K.', '**Operating profit** = $360K − $210K = $150K.', '**Operating margin** = $150K ÷ $900K = about 17%.'] },
      { h: 'Why growth makes profit jump', p: ['COGS moves with sales (more lawns, more fuel). Opex mostly doesn’t (the rent is the same). Watch what a 20% sales increase does:'],
        ex: { cols: ['', 'Now → with 20% more sales'], rows: [['Revenue', '$900K → $1,080K', 'sub'], ['Gross profit (40%)', '$360K → $432K', ''], ['Opex (fixed)', '$210K → $210K', 'in'], ['Operating profit', '$150K → $222K', 'tot']] },
        after: ['Sales rose 20%, but operating profit rose 48% ($72K more on $150K). That’s called **operating leverage**. It works in reverse too: a 20% drop in sales cuts profit by almost half.'] },
      { h: 'Common mistakes', li: ['Subtracting opex from revenue instead of gross profit. COGS has to come out first.', 'Putting the crew’s wages in opex. If they do the jobs, they move with sales, so they’re COGS.', 'Thinking a bigger business is automatically more profitable. Opex can grow faster than sales.'] }
    ],
    sde: [
      { h: 'In plain English', p: [
        'Small business owners usually run some of their own life through the business, because it lowers their taxes: their salary, their car, their phone, maybe a family trip. All of that shows up as costs, so the profit line looks smaller than what the owner really gets.',
        '**SDE (Seller’s Discretionary Earnings)** answers: “If I owned this and ran it myself, how much would I take home in total?” You start with profit and add back the things that are really the owner’s money.'] },
      { h: 'Worked example', ex: { cols: ['Example auto shop', 'Year'], rows: [['Net profit on the P&L', '$80K', 'sub'], ['+ Owner’s salary', '$70K', 'in'], ['+ Owner’s truck and phone', '$12K', 'in'], ['+ One-time lawsuit settlement', '$18K', 'in'], ['= SDE', '$180K', 'tot']] },
        p: ['$80K + $70K + $12K + $18K = **$180K**. That’s what one owner-operator would really earn from this shop in a normal year.'] },
      { h: 'The one test for an add-back', p: ['Ask: **when I take over, does this cost disappear?**'],
        li: ['The owner’s salary: yes, it becomes your pay, so add it back.', 'The owner’s personal car on the books: yes, add it back.', 'A one-time lawsuit or a flood repair: yes, it won’t happen again (if it truly is one-time).', 'The owner’s spouse who does the books for $40K: only if you won’t need a bookkeeper. If you’ll hire one, it is NOT an add-back.', 'The shop manager’s salary: no. You still need a manager.'] },
      { h: 'Watch out', p: ['Sellers like big add-backs because they raise SDE, and the price is based on SDE. Every add-back you accept is money you’re paying for. Ask for proof (receipts, tax returns) for each one.'],
        note: '“One-time” costs that show up every year (a “one-time” repair in 2023, 2024 and 2025) are not one-time. They’re a normal cost of running the business.' }
    ],
    ebitda: [
      { h: 'In plain English', p: [
        'Below operating profit there are three lines that have more to do with the owner than with the business: **interest** (the seller’s loans), **taxes** (the seller’s tax situation) and **depreciation** (an accounting spread of past purchases).',
        '**EBITDA** puts those back so you can see what the business earns from its actual work. It’s the number buyers use to compare businesses fairly.'] },
      { h: 'Depreciation, slowly', p: ['Say a gym bought $100K of gym equipment that will last 5 years. Instead of showing a $100K cost in year one and $0 after, accountants spread it out: $100K ÷ 5 = **$20K a year** of depreciation.', 'The key idea: the cash left the bank back when they bought the machines. This year, the $20K is just a line on paper. **No cash leaves this year for it.**'] },
      { h: 'Worked example', ex: { cols: ['Example gym', 'Year'], rows: [['Operating profit', '$150K', 'sub'], ['− Interest on seller’s loan', '$20K', 'in'], ['− Taxes', '$30K', 'in'], ['= Net profit', '$100K', 'sub'], ['Depreciation (already inside opex)', '$20K', 'in']] },
        p: ['Work backwards from the bottom: **EBITDA = Net profit + Interest + Taxes + Depreciation**.', '$100K + $20K + $30K + $20K = **$170K**.', 'Or from operating profit: $150K + $20K depreciation = $170K. Same answer.'] },
      { h: 'Why strip them out?', li: ['**Interest:** you’ll pay with your own money or your own loan. The seller’s loan gets paid off at closing.', '**Taxes:** depend on how you set up the company and on your other income.', '**Depreciation:** isn’t a cash cost this year. But careful: equipment does wear out, so you’ll need to replace it eventually.'] },
      { h: 'The trap', p: ['EBITDA ignores the fact that machines break. If the gym’s treadmills are 9 years old, you’ll be buying new ones soon. Always ask: **how much do I need to spend each year just to keep the equipment working?** Subtract that from EBITDA in your head.'] }
    ],
    flags: [
      { h: 'In plain English', p: [
        'A P&L can be perfectly true and still give the wrong picture. Your job is to ask: **is this year a normal year?** Red flags are the things that make a year look better (or worse) than the business really is.'] },
      { h: 'One-time gains', p: ['Say a marine supply store shows net profit of $140K. But in the “other income” line there’s $45K from selling an old delivery van.'],
        ex: { rows: [['Net profit as shown', '$140K', 'sub'], ['− Gain from selling the van', '$45K', 'in'], ['= Normal-year profit', '$95K', 'tot']] },
        after: ['They only had one van to sell. Next year that $45K isn’t coming back, so the real earning power is $95K.'] },
      { h: 'Margins, not just revenue', p: ['Revenue up 20% sounds great. But if gross margin dropped from 40% to 30%, they may be buying sales with big discounts.', 'Year 1: $500K revenue × 40% = $200K gross profit. Year 2: $600K × 30% = $180K. **More sales, less money.**'] },
      { h: 'Quick checklist', li: ['**Do the numbers add up?** Revenue − costs should equal the profit shown. Mistakes happen, and sometimes they aren’t mistakes.', '**Big customer:** if one customer is 40% of sales and leaves after you buy, 40% of revenue walks out the door.', '**Repairs suspiciously low:** the seller may have stopped fixing things to make profit look better before the sale.', '**Owner works 70 hours:** you’ll either work them too or pay someone to.', '**Profit jumps right before the sale:** ask what changed.'] },
      { h: 'What to do with a red flag', p: ['A red flag isn’t automatically a deal killer. It’s a question to ask the seller, and often a reason to pay less. Adjust the earnings to a normal year, then value the business on that.'] }
    ],
    value: [
      { h: 'In plain English', p: [
        'When you buy a small business you’re really buying its future earnings. The usual shortcut: **price = SDE × a multiple**. The multiple is roughly “how many years of earnings am I paying for up front?”',
        'Pay 3× SDE and, ignoring loans and taxes, the business pays you back in about 3 years. After that, the earnings are profit on your investment.'] },
      { h: 'Worked example', ex: { rows: [['Grooming shop SDE', '$150K', 'sub'], ['× multiple', '2.5', 'in'], ['= Price', '$375K', 'tot']] },
        p: ['$150K × 2.5 = $375K. Payback: $375K ÷ $150K = 2.5 years.'] },
      { h: 'What moves the multiple', p: ['Think of the multiple as a risk score turned upside down. Less risk, higher multiple.'],
        ex: { cols: ['Pushes it UP', 'Pushes it DOWN'], rows: [['Growing revenue', 'Shrinking revenue'], ['Many small customers', 'One giant customer'], ['Written systems, trained staff', 'Owner does everything'], ['Steady profit for years', 'Profit jumped this year'], ['Long lease, good location', 'Lease ends soon']] } },
      { h: 'Why a small change matters a lot', p: ['On $150K of SDE, each 0.5 change in the multiple is $75K of price. Arguing the multiple from 3.0 down to 2.5 is the same as getting $75K off.', 'And SDE matters just as much: if you knock $20K of fake add-backs out of SDE, at 2.5× that’s $50K off the price.'],
        note: 'Ranges like 2–3.5× are rough guides for small owner-run businesses. Real multiples depend on industry, size and the deal. A business broker or the BizBuySell market reports show current numbers for an industry.' }
    ],
    cap: [
      { h: 'How to read a P&L in 5 passes', p: ['When a new P&L lands on your desk, go through it in this order. Each pass uses one level of this game.'],
        li: ['**1. Revenue:** how big, and growing or shrinking?', '**2. Gross margin:** gross profit ÷ revenue. Steady or slipping?', '**3. Operating profit:** gross profit − opex. Does the business itself make money?', '**4. Real earnings:** add back owner pay and true one-time costs (SDE), or interest, taxes and depreciation (EBITDA). Remove one-time gains.', '**5. Price:** SDE × a multiple that fits the risk you found.'] },
      { h: 'A full run-through', ex: { rows: [['Revenue', '$1,000K', 'sub'], ['Gross profit (45%)', '$450K', 'sub'], ['− Opex', '$300K', 'in'], ['= Operating profit', '$150K', 'sub'], ['+ Owner salary', '$80K', 'in'], ['− One-time gain (sold equipment)', '$30K', 'in'], ['= SDE', '$200K', 'sub'], ['× 2.75 multiple', '', 'in'], ['= Offer', '$550K', 'tot']] },
        p: ['$150K + $80K − $30K = $200K SDE. $200K × 2.75 = $550K.'] },
      { h: 'Making the offer', p: ['Start a bit below your fair number so there’s room to meet in the middle, but not so low that the seller stops talking. Explain your number with what you found: “Your SDE includes a $30K equipment sale that won’t repeat.” Sellers accept a lower price more easily when they can see the reason.'] }
    ]
  };
  window.SUBJECT.levels.forEach(l => { if (D[l.id]) l.deep = D[l.id]; });
})();
