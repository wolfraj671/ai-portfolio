"""Regression cases for URL, cosine threshold and citation gates. No model accuracy claim."""
from pathlib import Path
import json,subprocess
cases=json.loads(Path('eval.json').read_text())
js="""
import {repository,grounded,rank} from './radar.mjs'
import {readFileSync} from 'node:fs'
const issue={number:7,title:'CSV upload fails',labels:[],comments:0}
const evalOne=([type,x])=>{
 if(type==='claim')return !!grounded({issue},x)
 if(type==='pair')return !!rank({open:[issue],closed:[{...issue,number:8,state:'closed'}],docs:[]},x)[0].pair
 return repository(x)||false
}
console.log(JSON.stringify(JSON.parse(readFileSync('eval.json')).map(evalOne)))
"""
actual=json.loads(subprocess.check_output(['node','--input-type=module','-e',js]))
bad=[i for i,row in enumerate(cases) if row[-1]!=actual[i]]
print(f'{len(cases)-len(bad)}/{len(cases)} deterministic cases passed. Failed indices: {bad}')
if bad: raise SystemExit(1)
