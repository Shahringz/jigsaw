import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { locales, pages, pageHref, type Locale } from '../i18n';
const root='https://jigsawstudio.ir';
const abs=(p:string)=>new URL(p,root).href;
const escape=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
export const GET: APIRoute=async()=>{
  const articles=await getCollection('blog');
  const entries: {url:string;variants:Partial<Record<Locale,string>>;lastmod?:string}[]=[];
  for(const page of pages){
    const variants=Object.fromEntries(locales.map(l=>[l,abs(pageHref(l,page))]));
    for(const l of locales)entries.push({url:variants[l],variants});
  }
  for(const p of articles){
    const [l,slug]=p.id.split('/') as [Locale,string];
    const variants=Object.fromEntries(articles.filter(a=>a.id.split('/')[1]===slug).map(a=>{const lang=a.id.split('/')[0] as Locale;return [lang,abs(pageHref(lang,'blog')+slug+'/')]}));
    entries.push({url:variants[l],variants,lastmod:(p.data.modified??p.data.date).toISOString().slice(0,10)});
  }
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+entries.map(e=>'<url><loc>'+escape(e.url)+'</loc>'+ (e.lastmod?'<lastmod>'+e.lastmod+'</lastmod>':'')+Object.entries(e.variants).map(([l,u])=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+escape(u)+'"/>').join('')+'<xhtml:link rel="alternate" hreflang="x-default" href="'+escape(e.variants.fa??e.url)+'"/></url>').join('\n')+'\n</urlset>';
  return new Response(xml,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
};
