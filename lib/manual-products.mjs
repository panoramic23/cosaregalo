// Public product fields and private evidence stay together in the CMS revision.
// No scraping, remote server-side requests, or reliance on a live catalogue.
function https(value){
 let url;
 try{url=new URL(value)}catch{throw Error('INVALID_PRODUCT_URL')}
 if(value.length>2048||url.protocol!=='https:'||url.port||url.username||url.password||url.hash||
    !url.hostname.includes('.')||/[\s\\]/.test(value))throw Error('INVALID_PRODUCT_URL');
 return url;
}
export function checkDestination(asin,value){
 const url=https(value);
 const params=['tag','linkCode','linkId','camp','creative','creativeASIN','ref_','th','psc'];
 if(!['www.amazon.it','amazon.it'].includes(url.hostname)||
    !new RegExp('^/(?:[a-zA-Z0-9%-]+/)?(?:dp|gp/product)/'+asin+'/?$').test(url.pathname)||
    url.searchParams.getAll('tag').join(',')!=='230b7-21'||
    url.searchParams.getAll('creativeASIN').some(v=>v!==asin)||
    [...url.searchParams.keys()].some(k=>!params.includes(k)))throw Error('INVALID_SITESTRIPE_LINK');
 return value;
}
export function manualProducts(text,asins,notes){
 if(typeof text!=='string'||text.length>36000)throw Error('INVALID_PRODUCT_SOURCES');
 const result=new Map();
 for(const line of text.split(/\r?\n/).filter(s=>s.trim())){
  const fields=line.split('|').map(v=>v.trim());
  const [asin,href,image,source,credit,rights]=fields;
  if(fields.length!==6||!asins.includes(asin)||!notes[asin]||result.has(asin))throw Error('INVALID_PRODUCT_SOURCES');
  checkDestination(asin,href);
  const photo=https(image),origin=https(source);
  if([photo,origin].some(u=>/amazon|amzn\.|ssl-images/i.test(u.hostname))||
    photo.search||!/\.(?:webp|jpe?g|png|avif)$/i.test(photo.pathname)||
    origin.search||credit.length<2||credit.length>150||rights.length<12||rights.length>500)
   throw Error('PHOTO_SOURCE_REQUIRED');
  result.set(asin,{href,image,source,credit});
 }
 return result;
}
