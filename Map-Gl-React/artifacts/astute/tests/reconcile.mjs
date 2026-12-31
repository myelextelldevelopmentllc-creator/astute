// node tests/reconcile.mjs (Node 22.18+), or bundle with esbuild.
import assert from 'node:assert/strict'
import {template,reconcile,csvLimit} from '../src/research/reconciliation.ts'
const id='monthly_test'
const now=new Date(2026,11,28)
const csv=rows=>rows.map(row=>row.map(v=>'"'+v+'"').join(',')).join('\r\n')
const parse=rows=>reconcile(csv(rows),id,now)
const source=template(id,now)
assert.equal(source.length,13)
assert.deepEqual(source[1].slice(0,3),['astute-monthly_test','2025','12'])
assert.deepEqual(source[12].slice(0,3),['astute-monthly_test','2026','11'])
assert.throws(()=>parse(source),/missing lease_due/)
assert.throws(()=>template('=FORMULA',now),/listing ID/)
function sample(date=now){
  return template(id,date).map((row,i)=>i===0?row:[...row.slice(0,3),
    '1,000.20','1000.20','0.10','1000.10','10.20','1010.30','200','200.00','200.0',
    'YES','yes','Y','y','1','True','yes'])
}
const base=sample()
const r=parse(base)
assert.equal(r.first,'2025-12')
assert.equal(r.last,r.expected)
assert.equal(r.missing,0)
assert.equal(r.differences,0)
assert.equal(r.noi,81030*12)
assert.equal(r.bankLessBills,r.noi)
assert.equal(r.netDue,100010*12)
assert.equal(r.expenses,20000*12)
assert.deepEqual(r.totals,[0,0,0,0,0])
assert.deepEqual(reconcile('\uFEFF'+csv(base)+'\r\n',id,now),r)
assert.deepEqual(parse([base[0],...base.slice(1).reverse()]),r)
assert.equal(parse(sample(new Date(2025,0,9))).last,'2024-12')
const exceptions=sample()
exceptions[1].splice(3,9,'1000','990','2','995','5','998','200','220','219.99')
exceptions[1][12]=''
exceptions[1][18]='no'
const check=parse(exceptions)
assert.equal(check.differences,1)
assert.equal(check.missing,1)
assert.deepEqual(check.rows[0].missing,['signed leases','paid bills'])
assert.deepEqual(check.totals,[-1000,-300,-200,2000,-1])
assert.equal(check.rows[0].noi,78000)
const offset=sample()
offset[1][4]='999.20'
offset[2][4]='1001.20'
assert.equal(parse(offset).differences,2)
assert.equal(parse(offset).totals[0],0)
const altered=(i,j,v)=>{const x=sample();x[i][j]=v;return x}
assert.equal(parse(altered(1,5,1100)).rows[0].creditReview,true)
assert.throws(()=>parse(base.slice(0,-1)),/12 monthly/)
assert.throws(()=>parse(altered(0,2,'months')),/headers/)
assert.throws(()=>parse(altered(8,0,'astute-another')),/mismatch/)
assert.throws(()=>parse(altered(1,1,2024)),/gap/)
assert.throws(()=>parse(altered(6,2,4)),/Duplicate/)
assert.throws(()=>parse(altered(12,2,12)),/completed/)
assert.throws(()=>parse(altered(1,2,13)),/month 1/)
assert.throws(()=>parse(altered(8,14,'pending')),/yes, no/)
for(const invalid of ['0.123','1e7','+1','-1','1,23','NaN','Infinity','1+2','=A1','"100"','1"00','10000000000','999,999,999,999']){
  assert.throws(()=>parse(altered(4,5,invalid)),/credits|quotes/)
}
assert.throws(()=>reconcile(' '.repeat(csvLimit+1),id,now),/64 KB/)
console.log('Monthly reconciliation checks passed for rent, credits, deposits, expenses, evidence flags, dates and file validation.')
