/* Privacy preferences — separate optional aggregate statistics and external ads.
   No ad script is loaded by CosaRegalo until an explicit marketing opt-in. */
(function(){
 if(location.protocol==='file:'||window.COSAREGALO_OFFLINE||location.pathname.startsWith('/admin'))return;
 // Google Privacy & Messaging is the only consent UI when enabled.
 // The site's optional first-party event counters remain off in this mode
 // until they are explicitly integrated with that CMP's own-use consent.
 if(window.CR_CMP_PROVIDER==='google')return;
 const key='cosaregalo-consent-v2',legacy='cosaregalo-analytics-consent';
 function read(){
  try{const v=JSON.parse(localStorage.getItem(key)||'null');
   if(v&&typeof v.statistics==='boolean'&&typeof v.marketing==='boolean')return v;
  }catch{}
  const old=localStorage.getItem(legacy);
  if(old==='yes'||old==='no'){
   const v={statistics:old==='yes',marketing:false,version:2,savedAt:new Date().toISOString()};
   localStorage.setItem(key,JSON.stringify(v));return v;
  }
  return null;
 }
 const allowed=()=>read()?.statistics===true;
 function channel(){
  const src=new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
  if(src==='scontavista'&&new URLSearchParams(location.search).get('utm_campaign')==='shopping_network')return 'scontavista';
  if(['instagram','facebook','pinterest','tiktok','newsletter'].includes(src))return src;
  let ref;
  try{ref=new URL(document.referrer).hostname}catch{return 'direct'}
  if(ref===location.hostname)return 'internal';
  for(const name of ['google','bing','facebook','pinterest','instagram','tiktok']){
   if(ref.split('.').includes(name))return name;
  }
  return 'referral';
 }
 const sent=new Set(),observed=new WeakSet();
 const cards='.amazon-product,.verified-deal,.product-card,.demo-product,.cr-specific-pick,.cr-example,[data-shopping-item]';
 const label=el=>(el?.dataset.productName||el?.querySelector('h3,h2')?.textContent?.trim()||'Prodotto Amazon').slice(0,140);
 let pageCounted=false,clicked=false;
 function send(type,product,card,anchor){
  if(!allowed())return;
  if(type==='page_view'&&pageCounted)return;
  if(type==='page_view')pageCounted=true;
  const path=location.pathname;
  const payload={type,path,product,channel:channel()};
  if(type==='amazon_click'&&!clicked){payload.firstClick=true;clicked=true}
  if(type==='partner_click'){window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'partner_click',partner_site:'scontavista',page_path:path});}
  if(card){
   const asin=card.dataset.asin||anchor?.pathname?.match(/\/dp\/([A-Z0-9]{10})/)?.[1]||'';
   const position=Array.from(document.querySelectorAll(cards)).indexOf(card)+1;
   const source=anchor?.dataset.affiliateSource||(anchor?.pathname==='/s'?'model_search':'amazon');
   window.dataLayer=window.dataLayer||[];
   window.dataLayer.push({event:type,page_path:path,product_name:product,asin,position,cta:source});
  }
  try{fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true}).catch(()=>{});}catch{}
 }
 function store(statistics,marketing){
  const preferences={statistics:!!statistics,marketing:!!marketing,version:2,savedAt:new Date().toISOString()};
  localStorage.setItem(key,JSON.stringify(preferences));
  localStorage.removeItem(legacy);
  document.querySelector('.cr-cookie-banner')?.remove();
  window.dispatchEvent(new CustomEvent('cr:consentchange',{detail:preferences}));
  if(statistics)send('page_view');
 }
 function banner(force=false){
  if(!force&&read())return;
  if(document.querySelector('.cr-cookie-banner'))return;
  const saved=read();
  const aside=document.createElement('aside');
  aside.className='cr-cookie-banner';aside.setAttribute('aria-label','Preferenze cookie e pubblicità');aside.setAttribute('role','dialog');
  aside.innerHTML='<button class="cr-cookie-close" type="button" aria-label="Chiudi rifiutando le opzioni facoltative">×</button>'+
   '<h2>La tua privacy conta</h2><p>Usiamo funzioni tecniche necessarie. Con il tuo consenso attiviamo statistiche aggregate e, separatamente, eventuali banner pubblicitari di partner esterni (Google AdSense o CJ) che possono utilizzare cookie e tecnologie di tracciamento. Puoi scegliere e modificare le preferenze quando vuoi. <a href="/privacy-policy/">Privacy policy</a> · <a href="/cookie-policy/">Cookie policy</a>.</p>'+
   '<div class="cr-cookie-settings"><label><input type="checkbox" checked disabled> Tecnici necessari</label><label><input type="checkbox" id="crAnalyticsSwitch"> Statistiche facoltative</label><label><input type="checkbox" id="crMarketingSwitch"> Pubblicità e contenuti sponsorizzati di terze parti</label></div>'+
   '<div class="cr-cookie-actions"><button type="button" data-choice="no">Rifiuta facoltativi</button><button type="button" data-choice="selection">Salva preferenze</button><button type="button" data-choice="yes">Accetta tutti</button></div>';
  const statistics=aside.querySelector('#crAnalyticsSwitch'),marketing=aside.querySelector('#crMarketingSwitch');
  statistics.checked=!!saved?.statistics;marketing.checked=!!saved?.marketing;
  aside.querySelector('.cr-cookie-close').onclick=()=>store(false,false);
  aside.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
   if(b.dataset.choice==='no')store(false,false);
   else if(b.dataset.choice==='yes')store(true,true);
   else store(statistics.checked,marketing.checked);
  });
  document.body.append(aside);
 }
 const observer=('IntersectionObserver' in window)?new IntersectionObserver(entries=>{
  for(const entry of entries){if(!entry.isIntersecting||entry.intersectionRatio<.2||!allowed())continue;const el=entry.target;const name=label(el);
   if(name&&!sent.has(name)){sent.add(name);send('product_view',name,el,el.querySelector('a[href*="amazon.it"]'));}observer.unobserve(el);}
 },{threshold:.2}):null;
 function scan(){
  // Do not mark products as already viewed while tracking consent is absent.
  if(!observer||!allowed())return;
  document.querySelectorAll(cards).forEach(el=>{if(!observed.has(el)){observed.add(el);observer.observe(el);}});
 }
 function setup(){
  banner();if(allowed())send('page_view');scan();
  window.addEventListener('cr:consentchange',()=>{if(allowed())scan();});
  if(observer&&'MutationObserver' in window)new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('click',e=>{
   const open=e.target.closest('[data-cookie-settings]');if(open){e.preventDefault();banner(true);return;}
   const a=e.target.closest('a[href]');if(!a)return;
   try{const host=new URL(a.href).hostname;
    if(a.dataset.partner==='scontavista'&&host==='scontavista.it'){send('partner_click');return;}
    if(host==='amazon.it'||host.endsWith('.amazon.it')){
     const card=a.closest(cards);
     send('amazon_click',label(card),card,a);
    }
   }catch{}
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();


/* Metricool website pixel — once per page, after statistics consent. */
(function(){
 if(location.protocol!=='https:'||!['cosa-regalo.it','www.cosa-regalo.it'].includes(location.hostname)||location.pathname.startsWith('/admin'))return;
 let sent=false;
 function track(allowed){
  if(!allowed||sent)return;
  const source='https://tracker.metricool.com/c3po.jpg?hash=6931e61610df5071f85d6cfbe9dfcb6a';
  if(document.querySelector('img[data-cr-metricool]')){sent=true;return;}
  sent=true;
  const pixel=document.createElement('img');
  pixel.setAttribute('data-cr-metricool','');
  pixel.alt='';pixel.width=1;pixel.height=1;pixel.style.display='none';
  pixel.src=source;
  document.body.appendChild(pixel);
 }
 function custom(preferences){
  if(window.CR_CMP_PROVIDER!=='google')track(preferences?.statistics===true);
 }
 function setup(){
  try{custom(JSON.parse(localStorage.getItem('cosaregalo-consent-v2')||'null'));}catch{}
  window.addEventListener('cr:consentchange',event=>custom(event.detail));
  // Reserved for an explicit statistics consent signal from a certified CMP.
  window.addEventListener('cr:statistics-consent',event=>track(event.detail?.granted===true));
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);
 else setup();
})();
