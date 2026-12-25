import test from 'node:test'
import assert from 'node:assert/strict'
import {generateCases} from '../adventure/ai/index.js'

// Synthetic retrieval holdout. Prefer an explicit price/balance question to
// a terse worked fragment. Both alternatives may be valid for the game.
const cases=[
  ['receipts',2,['A $90 item rises 10% then gets 20% off.',
    'Lunch costs $150 and goes up by 12%, then gets 15% off. What does the customer pay?']],
  ['sale',1,['A basket priced at $72 has a 25% discount. What is the amount to pay?',
    'A $35 scarf is 10% off.']],
  ['ledger',2,['A $350 investment earns 8% compound interest for two years.',
    'Deposit $625 at 4% annual compound interest for two years. What is the balance?']],
  ['reverse',1,['A shopper paid $72 after 20% off. Find the original tag.',
    'Paid $90 after a 10% discount.']],
  ['sale',3,['Discounts','A coupon bond pays 6% interest.', 'A $45 lunch set is 20% off.']],
  ['ledger',2,['Deposit $800 at 7% compounded monthly for two years.',
    '存入本金600元，年複利為百分之五，兩年後。']],
  ['receipts',3,['Successive percentage changes','Photosynthesis and sunlight.',
    'A $250 dinner goes up by 8%\nthen gets a 12% discount.']],
  ['sale',2,['A $100 bag has a $15 discount.', '這件外套定價450元，打八折。']]
]

// A reproducible synthetic score fixture, not an embedding implementation.
const mock=async(q,p)=>q.map(()=>p.map(text=> /lunch|basket|deposit|shopper/i.test(text)?.82:.29))

test('same held-out pages, lexical vs injected scores',async t=>{
  const runs=[['lexical',undefined],['stub',mock]]
  if (process.env.QM_NATIVE_RANK==='1') runs.push(['native',(await import('../adventure/ai/rank.mjs')).rank])
  for (const [name,rank] of runs) {
    const start=performance.now(),misses=[],changed=[],selected=[]
    for (const [mode,page,pages] of cases) {
      const {missions:[m],warnings}=await generateCases(pages,{rank})
      if (name==='native'&&warnings.some(w=>w.includes('ranking unavailable'))) {
        assert.fail('Native ranking unavailable; no native comparison can be claimed.')
      }
      assert.equal(m?.mode,mode);assert.ok(pages[m.page-1].includes(m.quote));assert.equal(m.practiceNumbers,false)
      selected.push(m.page)
      if (m.page!==page) misses.push(selected.length)
      if (m.retrieval==='hybrid') changed.push(selected.length)
      if (!rank||selected.length>4) assert.equal(m.retrieval,'lexical')
    }
    t.diagnostic(`${name} ${(performance.now()-start).toFixed(2)}ms: ${JSON.stringify({selected,misses,changed})}`)
    if (name==='stub') assert.ok(changed.length>0)
  }
})

test('hybrid cannot mix topics, replace evidence, or change numbers',async()=>{
  const pages=['A $51 book is 20% off.','A $99 basket is 30% off.', 'A $240 deposit earns 10% compound interest for two years.']
  const {missions:[sale,bank]}=await generateCases(pages,{rank:mock})
  assert.deepEqual([sale.page,sale.quote,sale.retrieval,sale.verifiedAnswer],[2,pages[1],'hybrid',69.3])
  assert.deepEqual([bank.page,bank.retrieval,bank.verifiedAnswer],[3,'lexical',290.4])
  assert.equal(sale.practice[0].page,1)
})
