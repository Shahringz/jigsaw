// Retry only explicitly transient HTTP statuses from the production origin.
// Do not retry failed assertions, JavaScript errors, 404s or local build defects.
const transient=new Set([429,502,503,504]);
export async function navigate(page,url,options={},wait=ms=>new Promise(r=>setTimeout(r,ms))){
  const production=new URL(url).origin==='https://jigsawstudio.ir';
  for(let attempt=1;attempt<=3;attempt++){
    const response=await page.goto(url,options);
    const status=response?.status();
    if(!production||!transient.has(status))return response;
    console.warn('LIVE HTTP transient',status,'attempt',attempt,url);
    if(attempt===3)return response;
    const header=response.headers()['retry-after'];
    const retry=header?( /^\d+$/.test(header)?Number(header)*1000:Math.max(0,Date.parse(header)-Date.now())):0;
    if(Number.isFinite(retry)&&retry>15000)return response;
    await wait(Math.max(attempt===1?1000:3000,Number.isFinite(retry)?retry:0));
  }
}
