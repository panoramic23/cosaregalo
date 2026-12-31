import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {verifyAutomationToken,automationConfigured} from '../lib/editorial-automation-auth.mjs';
import {saveArticle,checkArticle,renderArticle} from '../lib/article-cms.mjs';
import {checkAutomationInput,checkAutomationArticle} from '../lib/editorial-automation-policy.mjs';
import {shoppingGuide,manualLayout} from '../lib/shopping.mjs';
import handler from '../api/editorial-automation.mjs';
import admin from '../api/admin.mjs';

const env={CMS_AUTOMATION_ENABLED:'true',CMS_AUTOMATION_REPOSITORY_ID:'123456789'};
const now=1800000000;
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const key={...publicKey.export({format:'jwk'}),kid:'test-key',use:'sig',alg:'RS256'};
const base={iss:'https://token.actions.githubusercontent.com',aud:'https://cosa-regalo.it/api/editorial-automation',
 repository:'panoramic23/cosaregalo-editorial-queue',repository_id:'123456789',repository_owner_id:'78815748',
 repository_visibility:'private',actor_id:'78815748',ref:'refs/heads/main',
 workflow_ref:'panoramic23/cosaregalo-editorial-queue/.github/workflows/editorial.yml@refs/heads/main',
 event_name:'issues',runner_environment:'github-hosted',iat:now,nbf:now,exp:now+300,jti:'fixture'};
const txt=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt(changes={},head={}){
 const msg=txt({alg:'RS256',kid:key.kid,...head})+'.'+txt({...base,...changes});
 return msg+'.'+sign('RSA-SHA256',Buffer.from(msg),privateKey).toString('base64url');
}
const opts={env,now,keys:async()=>key};
test('OIDC verifies a short-lived signed identity and fails closed on wrong scope',async()=>{
 assert.ok(automationConfigured(env)); assert.equal(automationConfigured({}),true); assert.equal(automationConfigured({CMS_AUTOMATION_ENABLED:'false'}),false);
 assert.equal(await verifyAutomationToken(jwt(),opts),true);
 for(const wrong of [
  {repository_id:'2'},{repository_visibility:'public'},{actor_id:'1'},{repository_owner_id:'1'},
  {workflow_ref:'panoramic23/cosaregalo-editorial-queue/.github/workflows/other.yml@refs/heads/main'},
  {ref:'refs/heads/another'},{event_name:'pull_request'},{aud:'other'},{iss:'https://other.invalid'},
  {runner_environment:'self-hosted'},{exp:now-1},{nbf:now+100},{exp:now+3600},{jti:''},{iat:now+100}
 ])assert.equal(await verifyAutomationToken(jwt(wrong),opts),false,JSON.stringify(wrong));
 assert.equal(await verifyAutomationToken(jwt({}, {alg:'none'}),opts),false);
 assert.equal(await verifyAutomationToken(jwt({}, {jku:'https://other.invalid/keys'}),opts),false);
 const parts=jwt().split('.');parts[1]=txt({...base,actor_id:'78815748',nonce:'modified'});
 assert.equal(await verifyAutomationToken(parts.join('.'),opts),false);
 assert.equal(await verifyAutomationToken(jwt(),{...opts,keys:async()=>{throw Error('offline')}}),false);
 assert.equal(await verifyAutomationToken(jwt(),{...opts,env:{}}),false);
 assert.equal(await verifyAutomationToken(jwt({repository_id:'1519468406'}),{...opts,env:{}}),true);
 assert.equal(await verifyAutomationToken(jwt({repository_id:'1519468406'}),{...opts,env:{CMS_AUTOMATION_ENABLED:'false'}}),false);
});

const ids=['B012345671','B012345672','B012345673','B012345674','B012345675'];
const sample={slug:'verifica-automazione-fixture',title:'Guida fixture non destinata alla pubblicazione',
 summary:'Un esempio sintetico per verificare la validazione automatica delle schede.',
 body:'Questo testo di prova non è destinato alla pubblicazione sul sito di produzione.',
 category:'Test',status:'draft',cover:'',revision:0,asins:ids.join(','),
 productNotes:ids.map((x,i)=>x+' | Modello fixture '+i+' | Una descrizione di test sufficientemente lunga per la validazione.').join('\n'),
 productSources:ids.map((x,i)=>x+' | https://www.amazon.it/dp/'+x+'?tag=230b7-21 | https://media.example.org/'+i+'.jpg | https://brand.example.org/press | Fixture | Prova privata autorizzazione non reale (solo test)').join('\n')};
test('automatic validation enforces five complete distinct linked products, while legacy unchanged',async()=>{
 checkAutomationInput(sample);checkAutomationArticle(checkArticle(sample));
 const smaller={...sample,asins:ids.slice(0,3).join(','),productNotes:sample.productNotes.split('\n').slice(0,3).join('\n'),productSources:''};
 assert.throws(()=>checkAutomationInput(smaller),/FIVE_DISTINCT/);
 assert.doesNotThrow(()=>checkArticle({...smaller,status:'published'}));
 assert.throws(()=>checkAutomationInput({...sample,asins:[...ids.slice(0,4),ids[0]].join(',')}),/FIVE_DISTINCT/);
 assert.throws(()=>checkAutomationInput({...sample,status:'archived'}),/INVALID_AUTOMATION/);
 assert.throws(()=>checkAutomationArticle(checkArticle({...sample,productSources:sample.productSources.split('\n').slice(0,4).join('\n')})),/FIVE_COMPLETE/);
 assert.throws(()=>checkAutomationArticle(checkArticle({...sample,productSources:sample.productSources.replace('230b7-21','other-21')})),/INVALID_SITESTRIPE_LINK/);
 const html=manualLayout(shoppingGuide(await renderArticle(checkArticle({...sample,status:'published'})),sample.slug,{[sample.slug]:checkArticle({...sample,status:'published'})}),'guide');
 for(const id of ids)assert.ok(html.includes('/dp/'+id+'?tag=230b7-21'));
 assert.equal((html.match(/class="editorial-product-photo"/g)||[]).length,5);
 assert.ok(!html.includes('Prova privata autorizzazione'));
});
test('shared save path prevents duplicate writes, existing published changes and static collisions',async()=>{
 const originalFetch=globalThis.fetch;
 const originalEnv={...process.env};
 let items=null,lock=false,writes=0;
 Object.assign(process.env,{STORAGE_BACKEND:'redis',KV_REST_API_URL:'https://fixture.invalid',KV_REST_API_TOKEN:'fixture'});
 globalThis.fetch=async (url,options)=>{
  if(String(url).includes('token.actions.githubusercontent.com'))return {ok:true,json:async()=>({keys:[key]})};
  const [cmd,name,value]=JSON.parse(options.body);
  let result;
  if(cmd==='SET'&&name==='cr:editorial:lock'){result=lock?null:'OK';lock=true;}
  else if(cmd==='DEL'&&name==='cr:editorial:lock'){lock=false;result=1;}
  else if(cmd==='GET'&&name==='cr:editorial:articles:v1')result=items;
  else if(cmd==='SET'&&name==='cr:editorial:articles:v1'){items=value;writes++;result='OK';}
  else throw Error('unexpected fixture command '+cmd);
  return {ok:true,json:async()=>({result})};
 };
 const resp=()=>({statusCode:0,result:null,setHeader(){},status(n){this.statusCode=n;return this;},json(x){this.result=x;return this;}});
 try{
  Object.assign(process.env,env);
  const noAuth=resp();await handler({method:'GET',headers:{},query:{}},noAuth);assert.equal(noAuth.statusCode,401);
  const t=Math.floor(Date.now()/1000),liveJwt=jwt({iat:t,nbf:t,exp:t+300});
  const auth={authorization:'Bearer '+liveJwt};
  // Separate service identity must never be accepted by the existing unrestricted admin endpoint.
  const denial=resp();await admin({method:'GET',headers:auth,query:{mode:'articles'}},denial);assert.equal(denial.statusCode,401);
  const wrongMode=resp();await handler({method:'GET',headers:auth,query:{mode:'dashboard'}},wrongMode);assert.equal(wrongMode.statusCode,400);
  const first=resp();await handler({method:'POST',headers:auth,query:{},body:sample},first);
  assert.equal(first.statusCode,200);assert.equal(first.result.status,'draft');assert.equal(writes,1);
  assert.ok(!JSON.stringify(first.result).includes('Prova privata'));
  const retry=await saveArticle(sample,{automation:true});assert.equal(retry.revision,1);assert.equal(writes,1);
  await assert.rejects(saveArticle({...sample,title:'Modifica concorrente senza revisione'},{automation:true}),/EDITORIAL_CONFLICT_REFRESH/);
  const published=await saveArticle({...sample,revision:1,status:'published'},{automation:true});
  assert.equal(published.revision,2);assert.equal(writes,2);
  assert.equal((await saveArticle({...sample,revision:1,status:'published'},{automation:true})).revision,2);assert.equal(writes,2);
  await assert.rejects(saveArticle({...sample,revision:2,status:'published',title:'Modifica di una guida già online'},{automation:true}),/EXISTING_ARTICLE_PROTECTED/);
  await assert.rejects(saveArticle({...sample,slug:'scrivania-pratica'},{automation:true}),/STATIC_GUIDE_EXISTS/);
  const list=resp();await handler({method:'GET',headers:auth,query:{}},list);assert.equal(list.statusCode,200);assert.equal(list.result.articles[0].revision,2);assert.ok(!JSON.stringify(list.result).includes('Prova privata'));
  process.env.CMS_AUTOMATION_ENABLED='false';
  const disabled=resp();await handler({method:'GET',headers:auth,query:{}},disabled);assert.equal(disabled.statusCode,503);
 }finally{
  globalThis.fetch=originalFetch;
  for(const k of Object.keys(process.env))if(!(k in originalEnv))delete process.env[k];
  Object.assign(process.env,originalEnv);
 }
});
