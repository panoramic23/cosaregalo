/* Editorial offer preview from the same-origin proxy. No cookies or affiliate links. */
(()=>{
 const panel=document.querySelector('[data-partner-category]');if(!panel)return;
 const money=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
 const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
 fetch('/api/partner-offers',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null).then(data=>{
  if(!Array.isArray(data?.items))return;
  const cat=panel.dataset.partnerCategory;
  const eligible=data.items.filter(i=>i&&Date.parse(i.expiresAt)>Date.now()&&(cat==='all'||i.category===cat));
  const diverse=cat==='all'?[...new Map(eligible.filter((i,n,all)=>all.findIndex(j=>j.category===i.category)===n).map(i=>[i.category,i])).values()]:eligible;
  const items=[...new Set([...diverse,...eligible])].slice(0,cat==='all'?4:3);
  if(!items.length)return;
  const list=node('div','','cr-partner-grid');
  for(const i of items){
   if(!/^https:\/\/scontavista\.it\/brand\/[a-z0-9-]+\/$/.test(i.url)||!Number.isFinite(i.price)||!Number.isFinite(i.previousPrice))continue;
   const u=new URL(i.url);u.searchParams.set('utm_source','cosaregalo');u.searchParams.set('utm_medium','referral');u.searchParams.set('utm_campaign','shopping_network');u.searchParams.set('utm_content',panel.dataset.partnerPlacement+'-feed');
   const card=node('article','','cr-partner-card');card.append(node('span',i.brand,'cr-partner-brand'),node('h3',i.title));
   const price=node('p','','cr-partner-price');price.append(node('strong',money.format(i.price)),node('del',money.format(i.previousPrice)),node('span','-'+i.discount+'%','cr-partner-reduction'));card.append(price);
   const date=i.checked.split('-').reverse().join('/');card.append(node('small','Verificata il '+date));
   const a=node('a','Consulta il marchio su Scontavista');a.href=u.href;a.dataset.partner='scontavista';card.append(a);list.append(card);
  }
  if(!list.children.length)return;
  panel.append(list,node('p','Prezzi in euro rilevati da Scontavista presso i marchi; disponibilità e condizioni possono cambiare. Verifica nel negozio.','cr-partner-note'));panel.hidden=false;
 }).catch(()=>{});
})();
