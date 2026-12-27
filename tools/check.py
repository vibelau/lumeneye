"""Validate local or deployed public pages and generated metadata."""
import json, sys, time
from pathlib import Path
from urllib.parse import urljoin, urlparse
import urllib.request
import xml.etree.ElementTree as ET
from bs4 import BeautifulSoup
docs=Path(__file__).resolve().parents[1]/'docs'
base="https://vibelau.github.io/lumeneye/"
def read(path):
    local=(docs/(path+'index.html' if not path or path.endswith('/') else path)).read_bytes()
    if '--deployed' in sys.argv:
        time.sleep(1)
        with urllib.request.urlopen(base+path,timeout=30) as response:
            assert response.status==200 and response.read()==local, f"Deployment differs for {path}"
    return local
links=[el.text for el in ET.fromstring(read('sitemap.xml')).findall('.//{*}loc')]
assert len(set(links))==6
for link in links:
    path=link.removeprefix(base)
    html=BeautifulSoup(read(path),'html.parser')
    lang=html.html['lang']
    assert lang==('en' if path.startswith('en/') else 'zh-CN')
    assert len(html.select('h1'))==1
    assert html.select_one('[rel=canonical]')['href']==link
    assert {a.get('hreflang') for a in html.select('[hreflang][rel=alternate]')}=={'zh-CN','en','x-default'}
    assert not html.select('img:not([alt])')
    ids=[e['id'] for e in html.select('[id]')]
    assert len(ids)==len(set(ids))
    for a in html.select('a[href],link[href],script[src],img[src],use[href]'):
        dest=urlparse(urljoin(link,a.get('href') or a['src']))
        if dest.netloc!='vibelau.github.io':continue
        assert dest.path.startswith('/lumeneye/'), dest
        target=docs/dest.path.removeprefix('/lumeneye/')
        assert target.exists(),target
        if dest.fragment and dest.path==urlparse(link).path:
            assert dest.fragment in ids,dest.fragment
    graph=json.loads(html.select_one('script[type="application/ld+json"]').string)['@graph']
    assert {'SoftwareApplication','WebPage','WebSite'}<={e['@type'] for e in graph}
    assert graph[1]['publisher']['name']=='LOLITA LTD'
    assert 'offers' not in graph[1]
    if path in ('','en/'):
        assert html.select_one('#pricing [data-practice=quick]')
        assert ('已提交审核' if lang=='zh-CN' else 'Submitted for review') in html.get_text()
        faqs=graph[-1]['mainEntity']
        assert len(faqs)==len(html.select('#faq details'))==8
        for faq,d in zip(faqs,html.select('#faq details')):
            assert faq['name']==d.summary.get_text(strip=True)
            assert faq['acceptedAnswer']['text']==d.p.get_text(strip=True)
        assert '14-day trial' not in html.get_text()
    print(lang, link,len(html.select('a')),len(html.select('img')), [e['@type'] for e in graph])
for f in ['main.js','style.css','llms.txt']:
    assert read(f)
