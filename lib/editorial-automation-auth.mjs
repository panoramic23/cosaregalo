import {createPublicKey,verify} from 'node:crypto';

// A short-lived GitHub Actions identity replaces a browser session or stored admin secret.
// No request-supplied issuer, key URL, repo, workflow or actor is trusted.
const ISSUER='https://token.actions.githubusercontent.com';
const JWKS=ISSUER+'/.well-known/jwks';
const AUDIENCE='https://cosa-regalo.it/api/editorial-automation';
const REPOSITORY='panoramic23/cosaregalo-editorial-queue';
const OWNER_ID='78815748';
// The dedicated private repository ID was verified after creation. This is public metadata, not a credential.
const REPOSITORY_ID='1519468406';
const REF='refs/heads/main';
const WORKFLOW=REPOSITORY+'/.github/workflows/editorial.yml@'+REF;

export function automationConfigured(env=process.env){
 return env.CMS_AUTOMATION_ENABLED!=='false' && /^[1-9]\d{0,19}$/.test(env.CMS_AUTOMATION_REPOSITORY_ID||REPOSITORY_ID);
}
function decode(s){
 if(!/^[a-zA-Z0-9_-]+$/.test(s))throw Error('INVALID_TOKEN');
 return JSON.parse(Buffer.from(s,'base64url').toString('utf8'));
}
let cached=null,expires=0;
async function getKeys(kid){
 if(!cached||Date.now()>expires){
  const res=await fetch(JWKS,{redirect:'error',signal:AbortSignal.timeout(5000)});
  if(!res.ok)throw Error('KEYS_UNAVAILABLE');
  const data=await res.json();
  if(!Array.isArray(data.keys)||data.keys.length>30)throw Error('KEYS_INVALID');
  cached=data.keys;expires=Date.now()+300000;
 }
 // Unknown keys fail closed; cache expiry permits key rotation without request-triggered fetch floods.
 return cached.find(k=>k.kid===kid);
}
export async function verifyAutomationToken(jwt,{env=process.env,now=Math.floor(Date.now()/1000),keys=getKeys}={}){
 if(!automationConfigured(env)||typeof jwt!=='string'||jwt.length>12000)return false;
 try{
  const [h,p,s,...extra]=jwt.split('.');
  if(extra.length||!h||!p||!s||!/^[a-zA-Z0-9_-]+$/.test(s))return false;
  const header=decode(h),c=decode(p);
  if(header.alg!=='RS256'||typeof header.kid!=='string'||header.kid.length>128||header.crit||header.jku||header.jwk||header.x5u)return false;
  if(c.iss!==ISSUER||c.aud!==AUDIENCE||
    c.repository!==REPOSITORY||String(c.repository_id)!==(env.CMS_AUTOMATION_REPOSITORY_ID||REPOSITORY_ID)||
    String(c.repository_owner_id)!==OWNER_ID||c.repository_visibility!=='private'||
    String(c.actor_id)!==OWNER_ID||c.ref!==REF||c.workflow_ref!==WORKFLOW||c.event_name!=='issues'||
    c.runner_environment!=='github-hosted'||typeof c.jti!=='string'||!c.jti||
    !Number.isSafeInteger(c.iat)||!Number.isSafeInteger(c.exp)||!Number.isSafeInteger(c.nbf)||
    c.exp<=now||c.nbf>now+5||c.iat>now+5||c.exp<=c.iat||c.exp-c.iat>600||c.iat<now-600)return false;
  const jwk=await keys(header.kid);
  if(!jwk||jwk.kid!==header.kid||jwk.kty!=='RSA'||(jwk.alg&&jwk.alg!=='RS256')||(jwk.use&&jwk.use!=='sig'))return false;
  const key=createPublicKey({key:jwk,format:'jwk'});
  if(key.asymmetricKeyDetails?.modulusLength<2048)return false;
  return verify('RSA-SHA256',Buffer.from(h+'.'+p),key,Buffer.from(s,'base64url'));
 }catch{return false;}
}
export async function automationAuthenticated(req){
 const header=req.headers?.authorization;
 return typeof header==='string'&&header.startsWith('Bearer ')&&await verifyAutomationToken(header.slice(7));
}
