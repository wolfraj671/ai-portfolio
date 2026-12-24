function compareUnits(passages){
 const seen=new Map()
 for(const {text,id} of passages){
 for(const match of text.matchAll(/((?<![\w.,])\d{1,3}(?:,\d{3})+|(?<![\w.,])\d+(?:\.\d+)?)\s*(days?|hours?|months?|seats?|gb|minutes?|weeks?|users?|years?|%)(?![a-z])/gi)){
 const key=match[2].toLowerCase().replace(/s$/,'')
 if(!seen.has(key))seen.set(key,[])
 seen.get(key).push([Number(match[1].replaceAll(',','')),id])
 }}
 return [...seen].filter(([,v])=>new Set(v.map(x=>x[0])).size>1&&new Set(v.map(x=>x[1])).size>1)
}

if (typeof module !== "undefined") module.exports = compareUnits
