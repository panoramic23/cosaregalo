import test from 'node:test';
import assert from 'node:assert/strict';
import {exactLink,shoppingGuide,landing,feed} from '../lib/shopping.mjs';
import {periods} from '../api/admin.mjs';
import {getItems} from '../api/products.mjs';
import {readFile} from 'node:fs/promises';

test('approved fallback requires an existing ASIN and matching model, never a generic search',()=>{
 assert.match(exactLink('B0C3HCD34R','soundcore Q20i - cuffie con ANC'),/\/dp\/B0C3HCD34R/);
 assert.equal(exactLink('B0C3HCD34R','soundcore Space One'),null);
 assert.equal(exactLink('B000000000','soundcore Q20i'),null);
});
test('disclosures, anchors, budget and affiliate tags are preserved across the archive',async()=>{
 for(const a of feed){
  const html=shoppingGuide(await readFile(new URL('../'+a.path,import.meta.url),'utf8'),a.slug);
  assert.ok(html.includes('class="bf-affiliate-note"'),a.slug);
  for(const [,url] of html.matchAll(/data-affiliate-source="sitestripe" href="([^"]+)"/g)){
   const link=new URL(url.replaceAll('&amp;','&'));
   assert.deepEqual(link.searchParams.getAll('tag'),['230b7-21']);
   assert.equal(link.origin,'https://www.amazon.it');
   assert.notEqual(a.slug,'sotto-30');
  }
  for(const [,anchor] of html.matchAll(/<li><a href="#([\w-]+)">/g))assert.ok(html.includes('id="'+anchor+'"'));
 }
});
test('home only links published stories and keeps editorial text escaped',()=>{
 const html=landing('<!--stories-->',[{slug:'a',title:'<test>',status:'published'},{slug:'b',status:'draft'}]);
 assert.match(html,/&lt;test&gt;/);
 assert.doesNotMatch(html,/guide\/b/);
});
test('two full Rome windows across year boundary exclude today and distinguish missing observations',async()=>{
 const data=await periods(new Date('2027-01-02T23:10:00Z'),async ([,key])=>key.endsWith('2027-01')?
 ['2027-01-03:page_view','81','2027-01-02:page_view','12','2027-01-02:source:google','7','2027-01-01:amazon_click','1','2027-01-01:clicked_page','1']:[]);
 assert.deepEqual([data[0].from,data[0].to,data[1].to],['2026-12-20','2027-01-02','2026-12-19']);
 assert.equal(data[0].clicked_page,1);
 assert.deepEqual([data[0].days,data[0].page_view,data[0].sources.google,data[0].amazon_click,data[1].days],[2,12,7,1,0]);
});
test('concurrent GetItems calls share the result, without leaking a rejected response',async()=>{
 const original=globalThis.fetch;
 let calls=0;
 try{
  globalThis.fetch=async()=>{calls++;return {ok:true,json:async()=>({itemsResult:{items:[]}})}};
  const get=()=>getItems('https://creatorsapi.amazon/catalog/v1/getItems',{body:'fixture'});
  const [a,b]=await Promise.all([get(),get()]);
  assert.equal(calls,1);assert.deepEqual(await a.json(),await b.json());
  globalThis.fetch=async()=>({ok:false,status:403,json:async()=>({message:'private'})});
  assert.deepEqual(await get(),{ok:false,status:403});
 }finally{globalThis.fetch=original}
});
