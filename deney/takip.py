"""Saturn araştırma takibi. Kişisel sorgu almaz. Yerel komut satırı veya görev zamanlayıcısı ile çalışır."""
import argparse, datetime as dt, hashlib, json, os, re, sqlite3, time
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import build_opener, HTTPRedirectHandler, Request
from html import unescape

TOPICS = {'yuruyus': 'gait rehabilitation', 'egzersiz': 'exercise physiotherapy',
          'ses': 'speech recognition', 'astronomi': 'stellar spectroscopy'}
SOURCES = ('Europe PMC', 'Crossref')
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

def read(source, keyword, day):
    start = day - dt.timedelta(days=365)
    if source == SOURCES[0]:
        url='https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+urlencode({
            'query':f'TITLE_ABS:"{keyword}" AND FIRST_PDATE:[{start} TO {day}] AND HAS_DOI:Y',
            'format':'json','pageSize':'12','resultType':'core','sort':'FIRST_PDATE_D desc'})
    elif source == SOURCES[1]:
        url='https://api.crossref.org/works?'+urlencode({'query.bibliographic':keyword,'rows':12,
            'filter':f'from-pub-date:{start},until-pub-date:{day},type:journal-article',
            'select':'DOI,title,published,abstract'})
    else:
        raise ValueError('Kaynak tanımsız')
    req = Request(url, headers={'User-Agent':'SaturnResearch/1.0 (literature metadata)', 'Accept':'application/json'})
    with build_opener(NoRedirect).open(req, timeout=14) as response:
        data=response.read(2500001)
        if response.status!=200 or len(data)>2500000: raise ValueError('Yanıt kabul edilmedi')
        j=json.loads(data)
    if source==SOURCES[0]:
        return [(r.get('doi'),r.get('title'),r.get('firstPublicationDate'),r.get('abstractText')) for r in j['resultList']['result']]
    out=[]
    for r in j['message']['items']:
        parts=(r.get('published',{}).get('date-parts') or [[]])[0]
        if len(parts)!=3:continue
        out.append((r.get('DOI'),(r.get('title') or [''])[0],'%04d-%02d-%02d'%tuple(parts),r.get('abstract')))
    return out

def clean(t):
    return ' '.join(re.sub(r'<[^>]*>', ' ', unescape(str(t or ''))).split())

def filter_records(records, day, keyword):
    out={}
    tokens={s.lower()[:5] for s in keyword.split()}
    for doi,title,when,abstract in records:
        doi=str(doi or '').strip().lower()
        if not re.fullmatch(r'10\.\d{4,9}/[-a-z0-9._;()/+:]{1,190}',doi):continue
        try: date=dt.date.fromisoformat(when)
        except (TypeError,ValueError):continue
        if not 0<=(day-date).days<=365:continue
        title=clean(title)[:320]
        abstract=clean(abstract)
        if len(title)<9 or re.search(r'\bretract(ed|ion)\b',title,re.I):continue
        def words(v):return {w[:5] for w in re.findall('[a-z]{4,}',v.lower())}
        if not (words(title)|words(abstract))&tokens:continue
        out[doi]={'title':title,'date':str(date),'doi':doi,'sourceText':bool(abstract),
                  'overlap':len(words(title)&words(abstract)) if abstract else None}
    return list(out.values())

def connect(filename):
    con=sqlite3.connect(filename,timeout=10)
    con.execute('CREATE TABLE IF NOT EXISTS batch(topic,source,t INTEGER,payload TEXT,PRIMARY KEY(topic,source))')
    con.execute('CREATE TABLE IF NOT EXISTS emitted(topic PRIMARY KEY,digest TEXT)')
    return con

def scan(con, topic, loader=read, clock=time.time):
    now=int(clock())
    day=dt.datetime.fromtimestamp(now,dt.timezone.utc).date()
    keyword=TOPICS[topic]
    items={}
    errors=[]
    sources={}
    for source in SOURCES:
        prev=con.execute('SELECT t,payload FROM batch WHERE topic=? AND source=?',(topic,source)).fetchone()
        if prev and 0<=now-prev[0]<3600:
            rows=json.loads(prev[1])
            at=prev[0]
        else:
            try:
                records=loader(source,keyword,day)
                rows=filter_records(records,day,keyword)
                if not rows: raise ValueError('Kabul edilen kayıt yok')
                with con:
                    con.execute('INSERT OR REPLACE INTO batch VALUES(?,?,?,?)',(topic,source,now,json.dumps(rows)))
                at=now
            except (OSError,ValueError,KeyError,TypeError,IndexError) as e:
                errors.append([source,type(e).__name__])
                continue
        sources[source]=at
        for row in rows:
            row=row.copy()
            key=row['doi']
            if key not in items:
                items[key]=dict(row,sources=[source],conflicts=[])
            else:
                old=items[key];old['sources'].append(source)
                for k in ['title','date']:
                    if old[k].lower()!=row[k].lower():old['conflicts'].append(k)
    entries=sorted(items.values(),key=lambda r:(r['date'],r['doi']),reverse=True)
    digest=hashlib.sha256(json.dumps(entries,sort_keys=True).encode()).hexdigest()
    status='eksik' if errors else 'ilk'
    if not errors:
        with con:
            con.execute('BEGIN IMMEDIATE')
            prev=con.execute('SELECT digest FROM emitted WHERE topic=?',(topic,)).fetchone()
            if prev:status='aynı' if prev[0]==digest else 'değişti'
            con.execute('INSERT OR REPLACE INTO emitted VALUES(?,?)',(topic,digest))
    return dict(schema='saturn.literature.1',topic=topic,t=now,sources=sources,errors=errors,rows=entries,status=status)

def report(path,data):
    stage=path.with_suffix('.'+str(os.getpid())+'.tmp')
    stage.write_text(json.dumps(data,ensure_ascii=False,indent=2), encoding='utf8')
    os.replace(stage,path)

if __name__=='__main__':
    import sys
    if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf-8',errors='replace')
    p=argparse.ArgumentParser(description='İki kaynaklı yayın takibi. Sadece yayın künyesi ve başlık-özet sözcük örtüşmesi.')
    p.add_argument('konu',choices=TOPICS)
    p.add_argument('--izle',action='store_true',help='Kapatılana dek yerel izleme')
    args=p.parse_args()
    home=Path.home()/'.saturn-literatur'
    home.mkdir(exist_ok=True,mode=0o700)
    con=connect(home/'is.sqlite')
    while True:
        result=scan(con,args.konu)
        path=home/(args.konu+'.json')
        report(path,result)
        print(result['status'],len(result['rows']),result['sources'],result['errors'],path,flush=True)
        if result['status']=='değişti':print('\aYayın listesi değişti.',flush=True)
        if not args.izle:raise SystemExit(1 if result['errors'] else 0)
        time.sleep(300 if result['errors'] else 3600)
