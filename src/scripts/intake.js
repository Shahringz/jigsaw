// Build-time opt-in: no public endpoint is enabled without explicit configuration.
export function intakeEndpoint(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !['jigsawstudio.ir','api.jigsawstudio.ir'].includes(url.hostname) ||
      url.username || url.password || url.port || url.search || url.hash || url.pathname !== '/intake/v1') return '';
    return url.href;
  } catch { return ''; }
}
export async function sendIntake(endpoint, payload, signal) {
  const url=intakeEndpoint(endpoint);
  if(!url) throw new Error('intake unavailable');
  const timeout=AbortSignal.timeout(12000);
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',redirect:'error',cache:'no-store',signal:signal?AbortSignal.any([signal,timeout]):timeout});
  if(!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('receipt unavailable');
  const receipt=await response.json();
  if(receipt.accepted!==true || receipt.requestId!==payload.requestId) throw new Error('receipt invalid');
  return receipt;
}
export function makeRequestId(){return crypto.randomUUID();}
