"""Public data only. Preserve previous observations on provider failure."""
import json, datetime, urllib.request, pathlib
from concurrent.futures import ThreadPoolExecutor

now = datetime.datetime.now(datetime.timezone.utc)
def day(n):
    return (now + datetime.timedelta(days=n)).date().isoformat()

base = 'https://api.energy-charts.info/'
urls = {'price': base+f'price?bzn=DE-LU&start={day(-5)}&end={day(1)}',
        'power': base+f'public_power?country=de&start={day(-2)}&end={day(0)}',
        'weather':'https://api.open-meteo.com/v1/forecast?latitude=52.52,53.55,50.94,48.14,50.11&longitude=13.41,9.99,6.96,11.58,8.68&current=temperature_2m,wind_speed_10m&timeformat=unixtime',
        'smard':'https://www.smard.de/app/chart_data/'}
urls['midnight']='https://api.awattar.de/v1/marketdata?start='+str(int(now.timestamp()//86400)*86400000)
for d in range(6):
    urls['m'+str(d)]='https://api.awattar.de/v1/marketdata'+('?start='+str(int(now.timestamp()//86400-d)*86400000) if d else '')

def read(url):
    with urllib.request.urlopen(url,timeout=18) as f:
        return json.loads(f.read(2500000))

def renewables(url):
    sources=[]
    for key in ('4067','4068','1225'):
        path=url+key+'/DE/'
        stamp=read(path+'index_hour.json')['timestamps'][-1]
        rows=read(path+key+'_DE_hour_'+str(stamp)+'.json')['series']
        sources.append({t:v for t,v in rows if isinstance(v,(int,float)) and t+3600000<=now.timestamp()*1000})
    common=set.intersection(*(set(d) for d in sources))
    return [[t,sum(d[t] for d in sources)] for t in sorted(common)]

def pull(item):
    key,url=item
    try:
        data=renewables(url) if key=='smard' else read(url)
        if key=='weather':
            assert len(data)==5 and all('current' in city for city in data)
        elif key=='smard':
            assert data
        elif key.startswith('m'):
            assert data['data']
        else:
            assert data['price' if key=='price' else 'production_types']
        print(key, 'OK')
        return key,dict(data=data,at=now.isoformat(),url=url)
    except Exception as e:
        print(key,'failed',str(e)[:100])
        return key,None

path=pathlib.Path('grid.json')
out=json.loads(path.read_text()) if path.exists() else {}
with ThreadPoolExecutor(6) as pool:
    updates={k:v for k,v in pool.map(pull,urls.items()) if v}
if not updates:
    raise RuntimeError('No fresh sources')
prices={row['start_timestamp']:row for row in out.get('market',{}).get('data',{}).get('data',[])}
for k in list(updates):
    if k.startswith('m'):
        record=updates.pop(k)
        prices.update({r['start_timestamp']:r for r in record['data']['data'] if isinstance(r['marketprice'],(int,float))})
        out['market']=dict(data={'data':[prices[t] for t in sorted(prices)[-192:]]},at=now.isoformat(),url=urls['m0'])
out.update(updates)
path.write_text(json.dumps(out,separators=(',',':'),allow_nan=False))
