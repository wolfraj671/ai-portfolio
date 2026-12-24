const {test} = require('node:test')
const assert = require('node:assert/strict')
const intake = require('./castle')
const valid={transcript:'Friday afternoon',date:'2027-01-08',time:'14:30',zone:'+01:00',confirmed:true}
for(const [field,value] of Object.entries({transcript:' ',date:'2027-02-29',time:'24:01',zone:'+15:00',confirmed:false,unsure:true})){
  test('withhold callback for '+field,()=>assert.equal(intake({...valid,[field]:value}).callback,null))
}
test('retain original words with explicit confirmation',()=>{
  const result=intake(valid)
  assert.equal(result.raw,valid.transcript)
  assert.equal(result.callback,'2027-01-08T14:30+01:00')
})
