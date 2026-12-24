// Fixed providers only. No user supplied destinations or request headers.
const cities={Berlin:[52.52,13.41],Hamburg:[53.55,9.99],Cologne:[50.94,6.96],Munich:[48.14,11.58],Frankfurt:[50.11,8.68]}
function providers(){
  const date=d=>new Date(Date.now()+d*86400000).toISOString().slice(0,10)
  const base='https://api.energy-charts.info/'
  const urls={snapshot:'https://raw.githubusercontent.com/wolfraj671/ai-portfolio/grid-data/grid.json',price:base+'price?bzn=DE-LU&start='+date(-5)+'&end='+date(1),
    power:base+'public_power?country=de&start='+date(-2)+'&end='+date(0),
    today:base+'price?bzn=DE-LU',generation:base+'public_power?country=de',
    market:'https://api.awattar.de/v1/marketdata'}
  for(const [name,[lat,lon]] of Object.entries(cities))urls[name]='https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=temperature_2m,wind_speed_10m&timeformat=unixtime'
  return urls
}
if(typeof module!=='undefined')module.exports={providers}
