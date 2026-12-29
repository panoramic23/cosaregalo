import {redis,configured,respond} from '../lib/store.mjs';
// Aggregate counters only: no IP, unique ID, cookie, user agent, or personal data retained.
export default async function handler(req,res){if(req.method!=='POST')return respond(res,405,{error:'METHOD_NOT_ALLOWED'});if(!configured())return respond(res,503,{error:'STORAGE_NOT_CONFIGURED'});const {type,path,product}=req.body||{};if(!['page_view','amazon_click','product_view','partner_click'].includes(type))return respond(res,400,{error:'BAD_EVENT'});if(typeof path!=='string'||path.length>180||!/^\/[a-z0-9/_-]*$/i.test(path))return respond(res,400,{error:'BAD_PATH'});if(product!==undefined&&(typeof product!=='string'||product.length>140))return respond(res,400,{error:'BAD_PRODUCT'});try{if(type==='page_view'){await redis(['HINCRBY','cr:views',path,1]);await redis(['INCR','cr:total:views']);}else if(type==='product_view'){await redis(['HINCRBY','cr:product-views',product||'Prodotto (non identificato)',1]);}else if(type==='amazon_click'){await redis(['HINCRBY','cr:clicks',product||'Amazon (non identificato)',1]);await redis(['INCR','cr:total:clicks']);}
// Counts only. Never record raw query strings, campaign text or referrers.
const source=req.body.channel;
const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'});
const key='cr:daily:'+day.slice(0,7);
await redis(['HINCRBY',key,day+':'+type,1]);
if(type==='amazon_click'&&req.body.firstClick===true)await redis(['HINCRBY',key,day+':clicked_page',1]);
if(type==='page_view'&&['instagram','facebook','pinterest','tiktok','newsletter','google','bing','direct','internal','referral','scontavista'].includes(source))
 await redis(['HINCRBY',key,day+':source:'+source,1]);
return respond(res,200,{ok:true});}catch{return respond(res,503,{error:'STORAGE_UNAVAILABLE'});}}
