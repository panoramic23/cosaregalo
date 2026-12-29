import {test} from 'node:test';
import assert from 'node:assert/strict';
import {partnerBox,partnerSource,validPartnerFeed} from '../lib/partner.mjs';
const now=Date.parse('2026-12-29T15:00:00Z');
const row={id:'nike-1',brand:'Nike',category:'Scarpe',title:'Sneaker',price:50,previousPrice:100,discount:50,currency:'EUR',checked:'2026-12-28',expiresAt:'2027-01-03T00:00:00Z',url:'https://scontavista.it/brand/nike/'};
const envelope=items=>({version:1,source:'https://scontavista.it',generatedAt:new Date(now).toISOString(),items});
test('partner feed rejects expired, suspended, forged, duplicated and unverified offers',()=>{
 const good=validPartnerFeed(envelope([row,row,{...row,id:'2',url:'https://other.example/brand/nike/'},{...row,id:'3',url:'https://scontavista.it/brand/geox/'},{...row,id:'4',price:80},{...row,id:'5',expiresAt:'2026-12-28T00:00:00Z'},{...row,id:'6',checked:'2026-12-01'}]),now);
 assert.deepEqual(good,[row]);assert.deepEqual(validPartnerFeed({...envelope([row]),generatedAt:'2026-12-01T00:00:00Z'},now),[]);
 assert.deepEqual(validPartnerFeed(envelope([{...row,expiresAt:'2027-02-01T00:00:00Z'}]),now),[]);
});
test('proxy caches briefly, no visitor data, network failure gives safe empty fallback',async()=>{
 let count=0,time=now;
 const read=partnerSource(async(url,opts)=>{count++;assert.equal(url,'https://scontavista.it/partner-offers.json');assert.deepEqual(opts.headers,{Accept:'application/json'});if(count>1)throw Error('offline');return new Response(JSON.stringify(envelope([row])),{headers:{'Content-Type':'application/json'}});},()=>time);
 assert.deepEqual(await read(),[row]);assert.deepEqual(await read(),[row]);assert.equal(count,1);time+=121000;assert.deepEqual(await read(),[]);assert.equal(count,2);
});
test('contextual link only for relevant paths and topics, with fixed campaign',()=>{
 assert.match(partnerBox('/offerte/'),/data-partner-category="all"/);
 assert.match(partnerBox('/guide/dynamic/',{category:'Tech'}),/data-partner-category="Elettronica"/);
 assert.match(partnerBox('/guide/tech/'),/utm_content=guide-tech/);
 assert.equal(partnerBox('/guide/lettura/'),'');assert.equal(partnerBox('/admin/'),'');
});
