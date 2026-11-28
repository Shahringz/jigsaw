import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const origin='https://jigsawstudio.ir';
const lang=process.env.AUDIT_LOCALE||'fa';
const sitemap=await fetch(origin+'/sitemap.xml');
if(!sitemap.ok)throw Error('Sitemap HTTP '+sitemap.status);
const xml=await sitemap.text();
const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(u=>lang==='fa'?u===origin+'/'||u.startsWith(origin+'/fa/'):u.startsWith(origin+'/'+lang+'/'));
if(urls.length<14)throw Error('Incomplete sitemap for '+lang);
await mkdir('seo-reports',{recursive:true});
const chrome=await chromeLauncher.launch({chromePath:chromium.executablePath(),chromeFlags:['--headless','--no-sandbox','--disable-dev-shm-usage']});
const rows=[];let failed=false;
try{
 for(const url of urls){
  const result=await lighthouse(url,{port:chrome.port,output:'json',logLevel:'error',onlyCategories:['seo'],maxWaitForLoad:45000});
  if(!result?.lhr)throw Error('No Lighthouse result '+url);
  const score=Math.round((result.lhr.categories.seo.score??0)*100);
  const issues=result.lhr.categories.seo.auditRefs.filter(a=>a.weight>0&&result.lhr.audits[a.id]?.score!==1).map(a=>a.id);
  rows.push({url,score,issues});console.log('SEO',score,url,issues.join(','));
  if(score<95)failed=true;
  await writeFile('seo-reports/'+(new URL(url).pathname.replace(/[^a-z0-9-]/gi,'_')||'home')+'.json',JSON.stringify(result.lhr,null,2));
 }
}finally{await chrome.kill();await writeFile('seo-reports/summary-'+lang+'.json',JSON.stringify(rows,null,2))}
if(failed)process.exitCode=1;
