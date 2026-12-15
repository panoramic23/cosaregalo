import {manualProducts,checkDestination} from './manual-products.mjs';
import {guideCatalog} from './guide-catalog.mjs';
import {readFile} from 'node:fs/promises';
import {categoryEditorial} from './category-editorial.mjs';
import {editorialExamples} from './editorial-examples.mjs';
import {matchesEditorialProduct} from './product-identity.mjs';
import {escapeHtml as esc} from './article-cms.mjs';

export const feed = JSON.parse(await readFile(new URL('../assets/latest-news.json',import.meta.url),'utf8')).items;
const direct = new Map();
for(const [category,models] of Object.entries(categoryEditorial)){
 const html=await readFile(new URL('../tipologie/'+category+'/index.html',import.meta.url),'utf8');
 for(const [,raw] of html.matchAll(/data-affiliate-source="sitestripe" href="([^"]+)"/g)){
  const href=raw.replaceAll('&amp;','&');
  let u;
  try{u=new URL(href)}catch{continue}
  const asin=u.pathname.match(/\/dp\/([A-Z0-9]{10})(?:\/|$)/)?.[1];
  if(!models[asin]||u.origin!=='https://www.amazon.it'||u.username||u.password||u.hash||
     u.searchParams.getAll('tag').join(',')!=='230b7-21')continue;
  if(!direct.has(asin))direct.set(asin,{href,title:models[asin].title});
 }
}
// Reuse existing local covers only for the matching book and canonical title.
const books=new Map();
const collection='libri-attivita-bambini-gioca-impara';
const original=await readFile(new URL('../guide/'+collection+'/index.html',import.meta.url),'utf8');
for(const [,asin,block] of original.matchAll(/data-asin="([A-Z0-9]{10})"[^>]*>([\s\S]*?)<\/section>/g)){
 const title=guideCatalog[collection].find(x=>x.asin===asin)?.title;
 const image=block.match(/<img src="(\/assets\/gioca-impara-\d+\.webp)"/)?.[1];
 const url=block.match(/href="(https:\/\/www\.amazon\.it\/dp\/[^"]+)"/)?.[1];
 if(!title||!url||!image)continue;
 try{books.set(asin,{title,image,href:checkDestination(asin,url)})}catch{continue}
}

export function manualLayout(html,section){
 html=html.replace(/<html\b/i,'<html data-manual-catalog');
 if(section==='guide'){
  if(html.includes('data-guide-slug="sotto-30"')){
   html=html.replace(/<a href="#idea-\d+">[^<]*<\/a>/g,'')
    .replace('<h2>5 idee da cui partire</h2>','<h2>Come restare nel budget</h2>');
  }
  return html.replace(/<p class="cr-guide-media-note"[^>]*>[^<]*<\/p>/g,'')
    .replace(/<strong class="cr-asin-price">[^<]*<\/strong>/g,'')
    .replace(/<p class="cr-budget-status"[^>]*>[^<]*/, '<p class="cr-budget-status">Scegli una delle idee qui sotto e controlla su Amazon il totale con la spedizione. ')
    .replaceAll('Nella selezione con prezzo verificato compaiono solo i prodotti che rispettano il budget.','Verifica il totale con spedizione prima di scegliere.');
 }
 if(section!=='tipologie')return html;
 return html.replaceAll('Confronta le fasce di prezzo','Confronta i modelli')
  .replaceAll('PRODOTTI E PREZZI','GUIDA ALLA SCELTA')
  .replaceAll(' sotto i 50 €<',' da confrontare<')
  .replace(/<span class="price-cap">FINO A 50 €<\/span>/g,'')
  .replace(/<span>Budget orientativo [^<]+<\/span>/g,'')
  .replaceAll('Ogni modello ha una motivazione editoriale, consigli sul destinatario e aspetti da controllare. Le immagini e i prezzi ufficiali compaiono quando Amazon li rende disponibili.','Scopri a chi regalare ogni modello e cosa controllare prima di sceglierlo.')
  .replace(/<strong class="amazon-price not-live">Prezzo non rilevato<\/strong>/g,'')
  .replace(/<span class="amazon-timestamp">Prezzo e disponibilità non rilevati<\/span>/g,'')
  .replace(/<p class="amazon-api-note"[^>]*>Link SiteStripe forniti[^<]*<\/p>/g,'');
}
export function exactLink(asin,title){
 const candidate=direct.get(asin);
 if(!candidate)return null;
 const name=t=>t.split(/\s+-\s+/)[0].normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 return name(candidate.title)===name(title)||matchesEditorialProduct(candidate.title,title)?candidate.href:null;
}

const connections=[
 ['cuffie','tech','idee-regalo-papa-dice-di-avere-tutto','karaoke-in-casa-idee-regalo'],
 ['scrivania-pratica','regali-smart-working-poco-spazio','lettura','cucina-poco-spazio'],
 ['libri-attivita-bambini-gioca-impara','attivita-bambini-viaggio-senza-schermi','giochi-creativi-bambini','organizer-valigia-regalo'],
 ['sotto-30','piccoli-regali-utili-da-mettere-nella-calza','natale','benessere']
];
export function shoppingGuide(html,slug,state={}){
 if(!html.includes('class="bf-affiliate-note"'))html=html.replace('<article class="bf-story-body">','$&<p class="bf-affiliate-note">In qualità di Affiliato Amazon, possiamo ricevere una commissione sugli acquisti idonei.</p>');
 // Include editorial relationships for future CMS articles without hardcoding new slugs.
 const bookGuide=Object.keys(state).filter(key=>state[key].status==='published'&&
  state[key].asins?.some(asin=>books.has(asin))&&/^[a-z0-9-]+$/.test(key));
 const usesBooks=slug===collection||bookGuide.includes(slug);
 if(usesBooks&&!html.includes('autore legato al progetto CosaRegalo')){
  html=html.replace('<p class="bf-affiliate-note">','$&I libri della collana Gioca &amp; Impara sono di Michele Gallucci, autore legato al progetto CosaRegalo. ');
 }
 const group=[...new Set([...(connections.find(list=>list.includes(slug))||[]),
  ...(usesBooks?[collection,...bookGuide]:[])])];
 const related=group.filter(key=>key!==slug).flatMap(key=>{
  const entry=state[key]||feed.find(x=>x.slug===key);
  return entry?.status==='published'?['<li><a href="/guide/'+key+'/">'+esc(entry.title)+'</a></li>']:[];
 });
 if(related.length)html=html.replace('</article>',()=>'<section class="shop-related"><h2>Altre idee per te</h2><ul>'+related.join('')+'</ul></section></article>');
 if(slug==='sotto-30')html=html.replace(/(<p class="cr-budget-status"[^>]*>.*?)(<\/p>)/,'$1 <a href="/?budget=30#ideas">Imposta il limite di 30 € nella ricerca</a>$2');

 // Only reuse an owner-supplied link to the same ASIN. Price-capped cards stay gated.
 const article=state[slug];
 const sources=article?.status==='published'&&article.productSources
  ?manualProducts(article.productSources,article.asins,article.productNotes):new Map();
 const rows=[];
 html=html.replace(/<section\b[^>]*data-asin="([A-Z0-9]{10})"[^>]*>[\s\S]*?<\/section>/g,(block,asin)=>{
  if(slug==='sotto-30'||/\shidden\b/.test(block.split('>')[0]))return block;
  const title=block.match(/<h[23]\b[^>]*>([^<]+)<\/h[23]>/)?.[1];
  if(!title)return block;
  const manual=sources.get(asin);
  const book=books.get(asin);
  const product=manual||(book?.title===title.split(' - ')[0]?book:null);
  const href=exactLink(asin,title)||product?.href;
  if(product){
   const credit=manual?'<a class="photo-credit" href="'+esc(manual.source)+'" target="_blank" rel="noopener noreferrer">Foto di '+esc(manual.credit)+'</a>':'';
   const alt=manual?title:'Copertina di '+title;
   const photo='<img class="editorial-product-photo" loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+esc(product.image)+'" alt="'+alt+'">';
   block=block.replace(/(<div class="bf-pick-media cr-asin-media"[^>]*>)<\/div>/,(_,open)=>open+photo+credit+'</div>');
  }
  if(href){
   block=block.replace(/<a\b[^>]*class="[^"]*\bcr-asin-buy\b[^"]*"[^>]*>.*?<\/a>/,
    ()=>'<a class="bf-shop-cta cr-asin-buy" data-affiliate-source="sitestripe" href="'+esc(href)+'" target="_blank" rel="sponsored nofollow noopener noreferrer">Vedi su Amazon</a>');
  }
  const id=block.match(/\bid="([\w-]+)"/)?.[1];
  const note=block.match(/class="bf-pick-check">(?:<strong>.*?<\/strong>)?\s*([^<]+)/)?.[1];
  if(id)rows.push('<li><a href="#'+id+'">'+title+'</a>'+(note?'<small>'+note+'</small>':'')+'</li>');
  return block;
 });
 if(rows.length>1){
  const summary='<details class="cr-summary" open><summary>Confronta le '+rows.length+' idee in breve</summary><ol>'+rows.join('')+'</ol></details>';
  html=html.replace(/(<(?:div|section) class="(?:bf-picks cr-exact-products|cr-exact-products bf-picks)")/,match=>summary+match);
 }
 return html.replace(/<strong class="cr-asin-price">Prezzo su Amazon<\/strong>/g,'<strong class="cr-asin-price"></strong>');
}
export function landing(html,items){
 const stories=items.filter(a=>a.status==='published'&&/^[a-z0-9-]+$/.test(a.slug)).map(a=>{
  const picture=/^assets\/[a-z0-9-]+\.(webp|jpg|png)$/.test(a.image)?'<img alt="" loading="lazy" src="/'+a.image+'">':'';
  return '<a href="/guide/'+a.slug+'/" data-topic-text="'+esc(a.category+' '+a.summary)+'">'+picture+'<h3>'+esc(a.title)+'</h3></a>';
 });
 const links={};
 for(const [asin,item] of direct)if(['B0C3HCD34R','B00NVDP3ZU','B0C6KKQ7ND','B0CGY3LJK4'].includes(asin))links[asin]=item.href;
 const payload={links,kitchen:editorialExamples['cucina-poco-spazio'].map(x=>x.image)};
 return html.replace('<!--shopping-config-->',()=>'<script type="application/json" id="shop-config">'+JSON.stringify(payload).replaceAll('<','\\u003c')+'</script>')
 .replace('<!--stories-->',()=>stories.join(''));
}
