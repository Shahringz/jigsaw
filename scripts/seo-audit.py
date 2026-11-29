"""Audit every generated canonical page, reciprocal hreflang and crawlable links."""
import json, pathlib, sys, re
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote, urljoin
from xml.etree import ElementTree as ET
root=pathlib.Path("dist")
origin="https://jigsawstudio.ir"
ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9","x":"http://www.w3.org/1999/xhtml"}
errors=[]
def check(ok,msg):
    if not ok: errors.append(msg)
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.links=[]; self.meta={}; self.hrefs=[]; self.images=[]; self.lang=""; self.title=""; self.in_title=False; self.h1=0; self.jsonld=[]; self.in_json=False; self.buf=""
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="html":self.lang=a.get("lang","")
        if tag=="title":self.in_title=True
        if tag=="h1":self.h1+=1
        if tag=="link":self.links.append(a)
        if tag=="meta":self.meta[a.get("name") or a.get("property")]=a.get("content","")
        if tag=="a" and "href" in a:self.hrefs.append(a["href"])
        if tag=="img":self.images.append(a)
        if tag=="script" and a.get("type")=="application/ld+json":self.in_json=True;self.buf=""
    def handle_data(self,data):
        if self.in_title:self.title+=data
        if self.in_json:self.buf+=data
    def handle_endtag(self,tag):
        if tag=="title":self.in_title=False
        if tag=="script" and self.in_json:self.jsonld.append(json.loads(self.buf));self.in_json=False
def local(url):
    path=unquote(urlsplit(url).path)
    return root/path.lstrip("/")/ "index.html" if path.endswith("/") else root/path.lstrip("/")
def exists(url):
    p=local(url)
    return p.is_file() or (p/"index.html").is_file()
def read(url):
    p=Page();p.feed(local(url).read_text());return p
xml=ET.parse(root/"sitemap.xml")
entries={}
for el in xml.findall("s:url",ns):
    url=el.findtext("s:loc",namespaces=ns)
    check(url not in entries,"duplicate sitemap "+url)
    entries[url]={a.attrib["hreflang"]:a.attrib["href"] for a in el.findall("x:link",ns)}
check(len(entries)>=42,"missing pages in sitemap")
check("Sitemap: "+origin+"/sitemap.xml" in (root/"robots.txt").read_text(),"robots sitemap declaration")
titles={}
for url,alts in entries.items():
    check(url.startswith(origin+"/"),"wrong origin "+url)
    check(exists(url),"missing page "+url)
    if not exists(url):continue
    p=read(url)
    lang=p.lang
    prefix=url+": "
    check(lang in ("fa","ar","en"),prefix+"lang")
    check(p.h1==1,prefix+"expected one h1, got "+str(p.h1))
    check(len(p.title.strip())>5,prefix+"missing title")
    check(p.title not in titles,prefix+"duplicate title with "+titles.get(p.title,""))
    titles[p.title]=url
    check(len(p.meta.get("description","").strip())>=30,prefix+"description too short")
    check("noindex" not in p.meta.get("robots",""),prefix+"blocked from indexing")
    check([a.get("href") for a in p.links if a.get("rel")=="canonical"]==[url],prefix+"canonical")
    check({a["hreflang"]:a["href"] for a in p.links if a.get("rel")=="alternate" and "hreflang" in a}==alts,prefix+"hreflang mismatch")
    for l,v in alts.items():
        check(v in entries,prefix+"alternate missing "+v)
        if v in entries:check(entries[v].get(lang)==url,prefix+"nonreciprocal "+v)
    for key in ("og:title","og:description","og:image","og:url","twitter:card"):
        check(bool(p.meta.get(key)),prefix+"missing "+key)
    check(p.meta.get("og:url")==url,prefix+"og:url")
    check(exists(p.meta.get("og:image","")),prefix+"missing social image")
    graph=[n for doc in p.jsonld for n in doc.get("@graph",[])]
    check(any(n.get("@type")=="Organization" for n in graph),prefix+"organization")
    if "/blog/" in url and not url.endswith("/blog/"):
        check(not any("joorchin.co" in link.lower() for link in p.hrefs),prefix+"legacy topic discovery link")
        check(any(n.get("@type")=="BlogPosting" and n.get("inLanguage")==lang and n.get("headline") and n.get("datePublished") for n in graph),prefix+"article structured data")
    for im in p.images:
        check("alt" in im,prefix+"image missing alt")
        if im.get("src","").startswith("/"):check(exists(urljoin(url,im["src"])),prefix+"missing image "+im["src"])
    for link in p.hrefs:
        if not link or link.startswith("#"):continue
        target=urljoin(url,link)
        if urlsplit(target).netloc==urlsplit(origin).netloc and urlsplit(target).scheme in ("http","https"):
            check(exists(target),prefix+"broken internal link "+link)
    print("PASS crawl audit",url)
actual={origin+"/"+str(p.relative_to(root)).removesuffix("index.html") for p in root.rglob("index.html")}
check(actual-set(entries)<= {origin+"/fa/"}, "unlisted generated pages: "+str(actual-set(entries)))
check("noindex" in (root/"404.html").read_text(),"404 must be noindex")
if errors:
    print("\n".join(errors),file=sys.stderr);sys.exit(1)
print("PASS all",len(entries),"canonical pages; sitemap, localization, metadata, structured data and internal links.")
