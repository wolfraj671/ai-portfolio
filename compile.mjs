import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const js=stripTypeScriptTypes(readFileSync('radar.ts','utf8'))
writeFileSync('radar.js',js)
