"""Run python check.py from the portfolio source directory."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import subprocess as sp
import sys
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=set()
        self.urls=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, attrs['id']
            self.ids.add(attrs['id'])
        for key in ['src','href']:
            if key in attrs:self.urls.append(attrs[key])
pages={}
for p in Path('.').rglob('*.html'):
    if '.venv' in p.parts:continue
    page=Page()
    page.feed(p.read_text())
    pages[p.resolve()]=page
for p,page in pages.items():
    for url in page.urls:
        loc=urlsplit(url)
        if loc.scheme or loc.path in ('/api/health','api/radar/evaluation'):continue
        target=(p.parent/loc.path).resolve() if loc.path else p
        if target.is_dir():target=target/'index.html'
        if target.suffix=='.zip' and target.name=='lab-source.zip' and not target.exists():continue
        assert target.exists(),(p,url)
        if loc.fragment and loc.fragment not in ['miss','offline','groundtruth','atlas','factorymind']:
            assert loc.fragment in pages[target].ids,(p,url)
print('HTML pages checked',len(pages))
for p in Path('.').rglob('*.js'):
    if '.venv' not in p.parts:sp.run(['node','--check',str(p)],check=True)
sp.run(['node','verify.js'],check=True)
for command,report in [('eval','report'),('challenge','challenge-report')]:
    path=Path('relay',report+'.js')
    expected=path.read_bytes()
    sp.run(['node',command+'.js'],cwd='relay',check=True)
    assert expected==path.read_bytes()
sp.run([sys.executable,'-B','-m','unittest','-q'],cwd='relay',check=True)
sp.run(['node','--test','test_atlas.js','test_castle.js'],check=True)
sp.run([sys.executable,'parity.py'],check=True)
sp.run(['node','--test','relay/search.test.js'],check=True)
