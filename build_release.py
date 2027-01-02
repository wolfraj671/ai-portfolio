"""Generate downloads and a self-contained Sites Worker from this source directory."""
from pathlib import Path
import base64, json, zipfile, shutil
import sys
root=Path(__file__).resolve().parent
destination=Path(sys.argv[1]).resolve()
destination.mkdir(parents=True,exist_ok=True)
types={'html':'text/html; charset=utf-8','css':'text/css','js':'text/javascript','svg':'image/svg+xml','pdf':'application/pdf','zip':'application/zip','webp':'image/webp','json':'application/json','txt':'text/plain','md':'text/plain','py':'text/plain'}
files=[p for p in root.glob('*') if p.is_file() and p.suffix[1:] in [*types,'mjs','sql'] and p.suffix!='.zip']
part=[p for p in (root/'relay').glob('*') if p.is_file() and (p.suffix[1:] in types or p.name=='Dockerfile')]
site='https://ali-hassan-ai.y2k8254.workers.dev/'
with zipfile.ZipFile(root/'relay-source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(part):
        if p.name=='index.html':
            html=p.read_text().replace('../',site)
            for name in ['shared.js','shared.css','identity.svg']:
                html=html.replace(site+name,name)
                z.write(root/name,name)
            z.writestr('index.html',html)
        else:z.write(p,p.name)
    for p in (root/'relay/.github/workflows').glob('*.yml'):z.write(p,p.relative_to(root/'relay'))
with zipfile.ZipFile(root/'lab-source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(files+part+[root/'relay-source.zip',root/'Dockerfile']):
        if p.suffix!='.pdf':z.write(p,p.relative_to(root))
# Share the exact read-only GitHub collector with the browser.
collector=(root/'radar.mjs').read_text().split('export function cosine(')[0]
assets={'/collector.js':['text/javascript',base64.b64encode(collector.encode()).decode()]}
for p in files+part+list(root.glob('*.zip')):
    if p.suffix[1:] in types:
        assets['/'+str(p.relative_to(root))]=[types[p.suffix[1:]],base64.b64encode(p.read_bytes()).decode()]
source='const assets='+json.dumps(assets,separators=(',',':'))+';\n'
source+='const issueRadar = (()=>{\n'+(root/'radar.mjs').read_text().replace('\nexport function ','\nfunction ').replace('\nexport async function ','\nasync function ').replace('\nexport const ','\nconst ')+'\nreturn radarRequest})()\n'
for name in ['data','router','engine']:
    source+=(root/'relay'/(name+'.js')).read_text().split("if(typeof module")[0]+'\n'
(destination/'index.js').write_text(source+(root/'endpoints.js').read_text().split('if(typeof module')[0]+(root/'service.mjs').read_text())