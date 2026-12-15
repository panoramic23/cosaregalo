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
 const group=connections.find(list=>list.includes(slug))||[];
 const related=group.filter(key=>key!==slug).flatMap(key=>{
  const entry=state[key]||feed.find(x=>x.slug===key);
  return entry?.status==='published'?['<li><a href="/guide/'+key+'/">'+esc(entry.title)+'</a></li>']:[];
 });
 if(related.length)html=html.replace('</article>',()=>'<section class="shop-related"><h2>Altre idee per te</h2><ul>'+related.join('')+'</ul></section></article>');
 if(slug==='sotto-30')html=html.replace(/(<p class="cr-budget-status"[^>]*>.*?)(<\/p>)/,'$1 <a href="/?budget=30#ideas">Imposta il limite di 30 € nella ricerca</a>$2');

 // Only reuse an owner-supplied link to the same ASIN. Price-capped cards stay gated.
 const rows=[];
 html=html.replace(/<section\b[^>]*data-asin="([A-Z0-9]{10})"[^>]*>[\s\S]*?<\/section>/g,(block,asin)=>{
  if(slug==='sotto-30'||/\shidden\b/.test(block.split('>')[0]))return block;
  const title=block.match(/<h[23]\b[^>]*>([^<]+)<\/h[23]>/)?.[1];
  if(!title)return block;
  const href=exactLink(asin,title);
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
