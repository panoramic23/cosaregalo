import {escapeHtml as esc} from './article-cms.mjs';
const origin='https://scontavista.it';
const feedUrl=origin+'/partner-offers.json';
const categories=new Set(['Scarpe','Sport','Moda','Elettronica','Occhiali','Beauty','Regali','Accessori','Casa']);
const blocked=new Set(['disney-store','mango','geox','skechers']);
const stamp=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)?Date.parse(s):NaN;
const day=86400000;
export function validPartnerFeed(data,now=Date.now()){
 if(data?.version!==1||data.source!==origin||!Array.isArray(data.items)||data.items.length>24||!Number.isFinite(Date.parse(data.generatedAt))||Date.parse(data.generatedAt)>now+60000||Date.parse(data.generatedAt)<now-15*60000)return [];
 const seen=new Set(),out=[];
 for(const row of data.items){
  if(!row||typeof row.id!=='string'||row.id.length>120||seen.has(row.id)||typeof row.title!=='string'||!row.title.trim()||row.title.length>180||typeof row.brand!=='string'||!row.brand.trim()||row.brand.length>80||!categories.has(row.category)||row.currency!=='EUR')continue;
  const match=typeof row.url==='string'&&/^https:\/\/scontavista\.it\/brand\/([a-z0-9-]+)\/$/.exec(row.url);
  if(!match||blocked.has(match[1]))continue;
  const at=stamp(row.checked),expiry=Date.parse(row.expiresAt),price=row.price,old=row.previousPrice;
  if(!(at<=now&&at+7*day>now&&expiry>now&&expiry<=at+7*day)||!Number.isFinite(price)||!Number.isFinite(old)||!(price>0&&old>price&&old<=100000)||row.discount!==Math.floor(100*(Math.round(old*100)-Math.round(price*100))/Math.round(old*100))||row.discount<30||row.discount>=100)continue;
  seen.add(row.id);out.push({id:row.id,title:row.title,brand:row.brand,category:row.category,price,previousPrice:old,discount:row.discount,currency:'EUR',checked:row.checked,expiresAt:row.expiresAt,url:row.url});
 }
 return out;
}
// Proxy through CosaRegalo, no third-party fetch in visitors' browsers; no
// user headers, credentials, query strings or cookies are sent upstream.
export function partnerSource(get=fetch,now=Date.now){
 let items=[],next=0,pending=null;
 return async function read(){
  const time=now();
  if(time<next)return items.filter(x=>Date.parse(x.expiresAt)>time);
  if(!pending)pending=(async()=>{
   try{
    const response=await get(feedUrl,{headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(2500)});
    if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw Error('feed indisponibile');
    const reader=response.body.getReader(),pieces=[];let total=0;
    for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>100000){await reader.cancel();throw Error('feed troppo grande');}pieces.push(Buffer.from(value));}
    items=validPartnerFeed(JSON.parse(Buffer.concat(pieces).toString('utf8')),now());next=now()+120000;
   }catch{items=[];next=now()+30000;}
   finally{pending=null;}
  })();
  await pending;return items.filter(x=>Date.parse(x.expiresAt)>now());
 };
}
export const readPartnerOffers=partnerSource();
const topics={
 '/':['/categoria/regali/','Hai già scelto un regalo?','Scopri le selezioni dei negozi e dei marchi su Scontavista, il nostro sito dedicato alle offerte.','Scopri gli sconti per i regali',''],
 '/offerte/':['/offerte/','Offerte dei grandi marchi','Per confrontare i ribassi nei negozi dei marchi, visita Scontavista. Queste offerte provengono dal suo catalogo e non sono offerte Amazon.','Vedi tutte le offerte su Scontavista','all'],
 '/guide/tech/':['/categoria/elettronica/','Tecnologia in offerta','Hai trovato l’idea giusta? Su Scontavista puoi confrontare le offerte di elettronica degli store ufficiali.','Esplora le offerte tech','Elettronica'],
 '/guide/cuffie/':['/brand/sony/','Cuffie e audio nei negozi ufficiali','Consulta la selezione Sony su Scontavista; confronta il codice modello e le condizioni del negozio.','Vedi le offerte Sony',''],
 '/guide/benessere/':['/categoria/beauty/','Beauty e cura di sé in offerta','Confronta le promozioni dei marchi beauty e le condizioni di acquisto.','Esplora le offerte beauty','Beauty'],
 '/guide/cucina-poco-spazio/':['/categoria/casa/','Offerte per la casa','Se cerchi altre idee per la casa, puoi confrontare gli sconti dei marchi su Scontavista.','Scopri le offerte casa','Casa'],
 '/guide/sotto-30/':['/offerte/','Confronta i ribassi prima di scegliere','Verifica anche le promozioni dei negozi ufficiali; non dare per scontato che un prodotto rientri nel budget.','Consulta le offerte',''],
 '/guide/natale/':['/categoria/regali/','Regali in promozione','Per completare la ricerca dei regali consulta le offerte e le condizioni dei negozi su Scontavista.','Esplora gli sconti regalo',''],
 '/tipologie/cuffie-wireless/':['/categoria/elettronica/','Altre offerte di elettronica','Confronta modelli e promozioni nei negozi ufficiali dei marchi.','Scopri le offerte di elettronica',''],
 '/tipologie/cofanetti-benessere/':['/categoria/beauty/','Promozioni beauty','Consulta le offerte dedicate alla cura di sé, con le condizioni dei singoli marchi.','Esplora le offerte beauty','Beauty'],
 '/esplora/sport/':['/categoria/sport/','Regali per chi ama lo sport','Scopri anche i ribassi sugli articoli sportivi e sulle scarpe dei grandi marchi.','Vedi le offerte sport','Sport']
};
function contextTopic(route,article){
 if(topics[route])return topics[route];
 if(!article||!/^\/guide\/[a-z0-9-]+\/$/.test(route))return null;
 const c=String(article.category||'').trim().toLowerCase();
 // Category-based opt-in only, never automatic keyword stuffing across guides.
 if(/^(tecnologia|tech|elettronica|audio)$/.test(c))return topics['/guide/tech/'];
 if(/^(beauty|benessere|bellezza|cura di sé)$/.test(c))return topics['/guide/benessere/'];
 if(/^(sport|fitness)$/.test(c))return topics['/esplora/sport/'];
 return null;
}
export function partnerBox(route,article){
 const entry=contextTopic(route,article);if(!entry)return '';
 const [target,title,copy,cta,category]=entry,placement=route==='/'?'home':route.split('/').filter(Boolean).join('-');
 const u=new URL(target,origin);u.searchParams.set('utm_source','cosaregalo');u.searchParams.set('utm_medium','referral');u.searchParams.set('utm_campaign','shopping_network');u.searchParams.set('utm_content',placement);
 return '<aside class="container cr-partner-editorial" aria-label="Selezioni di Scontavista"><div class="cr-partner-head"><div><span class="cr-partner-name">Da Scontavista</span><h2>'+esc(title)+'</h2><p>'+esc(copy)+'</p></div><a class="cr-partner-cta" data-partner="scontavista" href="'+esc(u.href)+'">'+esc(cta)+' <span aria-hidden="true">›</span></a></div>'+(category?'<div class="cr-partner-offers" data-partner-category="'+esc(category)+'" data-partner-placement="'+esc(placement)+'" hidden></div>':'')+'</aside>';
}
