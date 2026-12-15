(()=>{

'use strict';
const $=id=>document.getElementById(id);
const {links,kitchen}=JSON.parse($('shop-config').textContent);
const fallback=[null,null,kitchen[2],null,null,null,kitchen[1],kitchen[0]];
const imgs=[...fallback];
const identifiers=['B0C3HCD34R','B00NVDP3ZU',null,'B09NL9BWK2','B0C6KKQ7ND','B0CGY3LJK4',null,null];
const real=new Map();
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const productAttr=i=>' data-shopping-item="'+i+'" data-product-name="'+esc(data[i][0])+'"'+(identifiers[i]?' data-asin="'+identifiers[i]+'"':'');
function illustration(i){
 const drawing=[
 '<path fill="none" stroke="#102547" stroke-width="12" d="M33 59v-8a47 47 0 0 1 94 0v8"/><path fill="none" stroke="#6484ab" stroke-width="5" d="M39 44a42 42 0 0 1 82 0"/><g transform="rotate(-13 39 70)"><rect x="22" y="46" width="31" height="47" rx="14" fill="#355b8a"/><rect x="40" y="46" width="16" height="47" rx="8" fill="#102547"/></g><g transform="rotate(13 121 70)"><rect x="107" y="46" width="31" height="47" rx="14" fill="#355b8a"/><rect x="104" y="46" width="16" height="47" rx="8" fill="#102547"/></g>',
 '<g transform="translate(7 5)"><path fill="#e05235" d="M25 51h102v34H25zM35 42h17v10H35zm34 0h17v10H69zm34 0h17v10h-17z"/><path fill="#ffca26" d="M10 17h69v34H10zM19 8h17v10H19zm34 0h17v10H53z"/><path fill="#277cb6" d="M81 17h65v34H81zM89 8h17v10H89zm31 0h17v10h-17z"/><path fill="#102547" opacity=".14" d="M25 78h102v7H25zM10 44h136v7H10z"/></g>',
 '<rect x="29" y="20" width="93" height="67" rx="12" fill="#2c5786"/><path fill="none" stroke="#102547" stroke-width="6" d="M61 20v-9h29v9"/><rect x="40" y="30" width="69" height="45" rx="8" fill="#678fbc"/><rect x="83" y="47" width="62" height="46" rx="9" fill="#ffcb34"/><path fill="none" stroke="#fff" stroke-width="3" d="M83 56h62M117 56v9"/>',
 '<path fill="#ffca26" d="M27 29h106v15c0 64-106 64-106 0z"/><ellipse cx="80" cy="29" rx="53" ry="14" fill="#31567f"/><ellipse cx="80" cy="29" rx="34" ry="8" fill="#eaf3ff"/>'
 ];
 return '<span class="illustration"><svg viewBox="0 0 160 104" aria-hidden="true">'+drawing[[0,1,3,2,0,1,3,3][i]]+'</svg></span><small>Illustrazione</small>';
}
function picture(i){
 if(!imgs[i])return illustration(i);
 return '<img src="'+esc(imgs[i])+'" alt="'+esc(data[i][0])+'" decoding="async" referrerpolicy="no-referrer">';
}
const paths={search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',heart:'M12 21S2 14 2 8a5.4 5.4 0 0 1 10-2.5A5.4 5.4 0 0 1 22 8c0 6-10 13-10 13Z',scale:'M12 3v17M6 21h12M3 6l18-2M6 6 2 15h8L6 6ZM18 5l-4 9h8l-4-9Z',user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21c0-9 16-9 16 0',wallet:'M21 7H4a2 2 0 0 1 0-4h14v4M2 5v13a2 2 0 0 0 2 2h17V7M21 11h-5v5h5',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.4',gift:'M3 11h18V7H3zM5 11v10h14V11M12 7v14M12 7C1 7 6-4 12 7c7-11 11 0 0 0',next:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',close:'M5 5l14 14m0-14L5 19',check:'M4 12l5 5L20 6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',out:'M13 4h7v7m0-7L10 14M9 5H4v15h15v-5',book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',kids:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M8 14q4 5 8 0m-8-5h.2m7.6 0h.2M12 2q-4 4 1 4',tree:'M12 2l-6 8h3l-5 7h16l-5-7h3zM12 17v5',tag:'M3 3h9l10 10-9 9L3 12zM8 8h.1'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
const data=[
['soundcore Q20i','Tecnologia','In viaggio','Cuffie Bluetooth con cancellazione del rumore per chi si sposta spesso.','Coprono l’orecchio. Valuta lo spazio che occupano nello zaino.','Papà Mamma Amici Colleghi','B0C3HCD34R','cuffie'],
['LEGO Classic 10696','Giochi','Per i creativi','Una scatola di mattoncini per inventare ogni giorno qualcosa di diverso.','Contiene pezzi piccoli. Controlla l’età indicata sulla scatola.','Bambini Papà Mamma','B00NVDP3ZU','giochi-creativi-bambini'],
['Joseph Joseph Nest 9 Plus','Cucina','Salvaspazio','Ciotole, colino, setaccio e misurini da riporre in un unico set.','Misura il ripiano e verifica che la ciotola esterna entri nel mobile.','Papà Mamma Amici','Joseph Joseph Nest 9 Plus 40031','cucina-poco-spazio'],
['Thule Compression Cube Set','Viaggi','Per chi viaggia','Due organizer per dividere i vestiti e ridurre il volume in valigia.','La compressione riduce l’ingombro, ma il peso resta lo stesso.','Papà Mamma Amici Colleghi','Thule Compression Cube Set 3204860','organizer-valigia-regalo'],
['soundcore Space One','Tecnologia','Per la musica','Cuffie over-ear con riduzione del rumore per ascoltare musica o podcast.','Se porti gli occhiali, considera la pressione dei cuscinetti sulle aste.','Papà Mamma Amici Colleghi','B0C6KKQ7ND','cuffie'],
['LEGO Classic 11035','Giochi','Per costruire','Case colorate, porte e finestre per progettare un quartiere in miniatura.','Sceglilo se piace costruire edifici. Per soggetti diversi valuta il set 10696.','Bambini Amici','B0CGY3LJK4','giochi-creativi-bambini'],
['Joseph Joseph Nest Measure','Cucina','Per i dolci','Otto misurini impilabili per chi prepara biscotti e segue ricette in cup.','Le misure di volume non sostituiscono la bilancia per le ricette in grammi.','Amici Colleghi Papà Mamma','Joseph Joseph Nest Measure 40019','cucina-poco-spazio'],
['Joseph Joseph Chop2Pot Plus','Cucina','Per ogni giorno','Un tagliere pieghevole per trasferire le verdure direttamente in pentola.','Esiste in più formati. Scegli la misura in base al piano di lavoro.','Amici Papà Mamma','Joseph Joseph Chop2Pot Plus nero','cucina-poco-spazio']];
const topics=['Tutti','Tecnologia','Cucina','Giochi','Viaggi'],style=[['#e1efff','#0e55af'],['#ffead9','#a5450d'],['#dff6eb','#0a6b53'],['#eee8ff','#6344a8']];
let fav=[],cmp=[],cat='Tutti',person='',limit='',term='',saved=false;
try{[fav,cmp]=JSON.parse(localStorage.getItem('cr-aff-v1'))||[[],[]]}catch{}
if(!Array.isArray(fav)||!Array.isArray(cmp)){fav=[];cmp=[]}
const known=i=>Number.isInteger(i)&&i>=0&&i<data.length;
fav=fav.filter(known);cmp=cmp.filter(known).slice(0,3);
$('logo').innerHTML=icon('gift')+'Cosa<span>Regalo</span>';

document.querySelectorAll('[data-icon]').forEach(n=>{n.insertAdjacentHTML('afterbegin',icon(n.dataset.icon));if(n.tagName==='LABEL')n.insertAdjacentHTML('beforeend',icon('down'))});
$('nav').innerHTML=[['grid','Tutte le idee'],['tree','Regali di Natale'],['user','Per lui'],['user','Per lei'],['kids','Bambini'],['tag','Sotto i 30 €'],['book','Guide all’acquisto']].map(([k,v],i)=>'<button data-nav="'+i+'" class="'+(i===1?'blue':'')+'">'+icon(k)+v+'</button>').join('');
const guide=s=>'/guide/'+s+'/';
const stories=Array.from($('stories').querySelectorAll('a'));
const amazon=i=>{
 const a=data[i],api=real.get(identifiers[i]);
 const direct=!limit&&(api?.url||links[a[6]]);
 const url=direct||'https://www.amazon.it/s?k='+encodeURIComponent(links[a[6]]?a[0]:a[6])+(limit?'&rh=p_36%3A-'+(Number(limit)*100):'')+'&tag=230b7-21';
 const source=direct?(api?'creators':'sitestripe'):'model_search';
 return '<a class="button amazon" href="'+esc(url)+'" data-affiliate-source="'+source+'" rel="sponsored nofollow noopener noreferrer" target="_blank">'+(direct?'Vedi su Amazon':'Cerca su Amazon')+icon('out')+'</a>';
};
const compare=i=>'<button class="comparison '+(cmp.includes(i)?'selected':'')+'" data-add="'+i+'" aria-pressed="'+cmp.includes(i)+'"><i>'+icon('check')+'</i>'+(cmp.includes(i)?'Nel confronto':'Confronta')+'</button>';
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function draw(){
$('nf').textContent=fav.length||'';$('nc').textContent=cmp.length||'';
let matches=0;
 for(const link of stories){
  const found=norm(term).split(/\s+/).every(word=>norm(link.textContent+' '+link.dataset.topicText).includes(word));
  link.hidden=!found||(!term&&matches>=4);
  if(found)matches++;
 }
 $('guide').hidden=!!term&&!matches;
 $('heading').textContent=saved?'I tuoi preferiti':term?'Risultati di ricerca':person?'Idee per '+person.toLowerCase():limit?'Idee da verificare su Amazon':'Le scelte della redazione';
$('filters').innerHTML=topics.map(t=>'<button class="'+(t===cat?'active':'')+'" data-cat="'+t+'">'+t+'</button>').join('');
const ids=data.map((a,i)=>i).filter(i=>(!saved||fav.includes(i))&&(!person||data[i][5].includes(person))&&(cat==='Tutti'||data[i][1]===cat)&&norm(term).split(/\s+/).every(w=>norm(data[i].join(' ')).includes(w)));
$('hint').innerHTML=(limit?'Il limite di '+limit+' € viene inviato alla ricerca Amazon. Le idee qui sotto non hanno un prezzo verificato. Controlla il totale prima di acquistare. ':'')+((person||term||limit||saved)?'<button class="reset" data-nav="0">Mostra tutte le idee</button>':'');
$('grid').innerHTML=ids.map(i=>{let a=data[i],[bg,fg]=style[i%4];return '<article class="card"'+productAttr(i)+'><div class="line"><span class="label" style="--bg:'+bg+';--fg:'+fg+'">'+a[2]+'</span><button aria-label="Preferiti - '+a[0]+'" aria-pressed="'+fav.includes(i)+'" data-fav="'+i+'" class="heart '+(fav.includes(i)?'selected':'')+'">'+icon('heart')+'</button></div><button class="thumb" aria-label="Dettagli '+a[0]+'" data-item="'+i+'">'+picture(i)+'</button><div class="category">'+a[1]+'</div><h3><button data-item="'+i+'" class="name">'+a[0]+'</button></h3><p>'+a[3]+'</p>'+amazon(i)+compare(i)+'</article>'}).join('')||'<div class="empty">'+(saved&&!fav.length?'Tocca il cuore accanto a un regalo per salvarlo qui.':'Non ci sono idee con questi filtri.')+'<button data-nav="0">Vedi tutte le idee</button></div>';
$('tray').hidden=!cmp.length;$('tray').innerHTML=icon('scale')+(cmp.length===1?'Scegli un altro prodotto (1/3)':'Confronta i prodotti ('+cmp.length+'/3)');
try{localStorage.setItem('cr-aff-v1',JSON.stringify([fav,cmp]))}catch{}}
function modal(title,body){$('modal').innerHTML='<div class="tools"><h2 id="modal-heading">'+title+'</h2><button data-do="close" aria-label="Chiudi">'+icon('close')+'</button></div>'+body;if(!$('modal').open)$('modal').showModal()}
function info(i){let a=data[i];return '<strong>Per chi</strong><p>'+a[3]+'</p><strong>Cosa controllare</strong><p>'+a[4]+'</p>'+amazon(i)+'<a href="'+guide(a[7])+'" class="more" target="_blank" rel="noopener">Leggi la guida '+icon('next')+'</a>'}
function showCompare(){modal('Confronta i regali',cmp.length<2?'<div class="empty">Seleziona “Confronta” sotto due o tre prodotti per leggere le differenze.<button data-do="return">Scegli i prodotti</button></div>':'<div class="compareGrid" style="--count:'+cmp.length+'">'+cmp.map(i=>'<div class="col"'+productAttr(i)+'><div class="picture">'+picture(i)+'</div><h3>'+data[i][0]+'</h3>'+info(i)+'<button class="more" data-del="'+i+'">Rimuovi</button></div>').join('')+'</div>')}
function reset(){term=person=limit='';saved=false;cat='Tutti';$('finder').reset();$('search').reset()}
function view(){draw();$('ideas').scrollIntoView()}
$('finder').onsubmit=e=>{e.preventDefault();person=$('who').value;limit=$('limit').value;cat='Tutti';term='';$('query').value='';saved=false;view()};
$('search').onsubmit=e=>{e.preventDefault();let v=$('query').value.trim();reset();term=v;$('query').value=v;view()};
$('logo').onclick=()=>{reset();draw()};
$('cr-shop').addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;
if(d.nav!==undefined){let n=+d.nav;if(n===6){reset();draw();$('guide').scrollIntoView();return}if(n===1){modal('Regali di Natale','<div class="details"><img src="/assets/cover.webp" alt=""><div><p>Parti dalle abitudini di chi riceverà il regalo. Abbiamo raccolto sei idee, dalla musica alle costruzioni.</p><a class="button" href="'+guide('natale')+'" target="_blank" rel="noopener">Vai alla guida di Natale '+icon('next')+'</a></div></div>');return}reset();if(n===5)limit=$('limit').value='30';if(n===4)person=$('who').value='Bambini';if(n===2||n===3){modal(n===2?'Per lui':'Per lei','<p>Che cosa ama fare nel tempo libero?</p><div class="filters" style="margin-top:20px;flex-wrap:wrap">'+topics.slice(1).map(t=>'<button data-topic="'+t+'">'+t+'</button>').join('')+'</div>');return}view()}
if(d.topic){$('modal').close();cat=d.topic;view()}
if(d.cat){cat=d.cat;draw()}
if(d.fav!==undefined){let i=+d.fav;fav=fav.includes(i)?fav.filter(x=>x!==i):fav.concat(i);draw()}
if(d.do==='saved'){reset();saved=true;view()}
if(d.do==='close'||d.do==='return'){$('modal').close();if(d.do==='return'){reset();view()}}
if(d.do==='compare')showCompare();
if(d.item!==undefined){let i=+d.item;modal(data[i][0],'<div class="details"'+productAttr(i)+'><div class="picture">'+picture(i)+'</div><div>'+info(i)+compare(i)+'</div></div>')}
if(d.add!==undefined||d.del!==undefined){let i=+(d.add??d.del);if(!cmp.includes(i)&&cmp.length===3){showCompare();return}cmp=cmp.includes(i)?cmp.filter(x=>x!==i):cmp.concat(i);draw();if(d.del!==undefined)showCompare();else if($('modal').open)$('modal').close()}
});
const param=new URLSearchParams(location.search);
if(['20','30','50','100'].includes(param.get('budget')))limit=$('limit').value=param.get('budget');
if(param.has('q')){term=param.get('q').trim();$('query').value=term}
if(location.hash==='#preferiti')saved=true;
draw();
if(term||saved)$('ideas').scrollIntoView();
function refreshPhotos(){
 for(const el of document.querySelectorAll('[data-shopping-item]')){
  const i=Number(el.dataset.shoppingItem);
  const frame=el.querySelector('.thumb,.picture');
  if(frame)frame.innerHTML=picture(i);
  el.querySelector('a.amazon')?.replaceWith(document.createRange().createContextualFragment(amazon(i)));
 }
}
async function loadPhotos(){
 const response=await fetch('/api/guide-products?slug=home-shopping',{cache:'no-store',signal:AbortSignal.timeout(18000)});
 if(!response.ok)return;
 const payload=await response.json(),expiry=Date.parse(payload.expiresAt);
 if(payload.source!=='amazon-creators-api'||!(expiry>Date.now())||expiry-Date.now()>1800000)return;
 for(const item of payload.items){
  if(!item?.asin)continue;const i=identifiers.indexOf(item.asin);
  if(i<0||!item.image)continue;
  let url,img;try{url=new URL(item.url);img=new URL(item.image)}catch{continue}
  if(url.origin!=='https://www.amazon.it'||url.searchParams.get('tag')!=='230b7-21'||!url.pathname.includes('/dp/'+item.asin)||img.protocol!=='https:'||!/(^|\.)(media-amazon\.com|images-amazon\.com|ssl-images-amazon\.com)$/.test(img.hostname))continue;
  imgs[i]=item.image;real.set(item.asin,item);
 }
 const clear=()=>{
  if(Date.now()<expiry)return;
  if(real.size===0)return;real.clear();imgs.splice(0,imgs.length,...fallback);refreshPhotos();
  window.removeEventListener('pageshow',clear);document.removeEventListener('visibilitychange',clear);
 };
 window.addEventListener('pageshow',clear);
 document.addEventListener('visibilitychange',clear);
 setTimeout(clear,Math.max(0,expiry-Date.now()));
 refreshPhotos();
}
$('cr-shop').addEventListener('error',event=>{
 const i=event.target.closest('[data-shopping-item]')?.dataset.shoppingItem;
 if(i==null||event.target.tagName!=='IMG')return;
 if(imgs[i]!==fallback[i]){imgs[i]=fallback[i];refreshPhotos()}
 else {imgs[i]='';event.target.parentNode.innerHTML=illustration(Number(i))}
},true);
if(!document.documentElement.hasAttribute('data-manual-catalog'))loadPhotos().catch(()=>{});


})();
