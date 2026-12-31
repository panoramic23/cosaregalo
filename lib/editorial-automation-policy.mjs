import {manualProducts} from './manual-products.mjs';
import {stat} from 'node:fs/promises';

const fields=['slug','title','summary','body','category','cover','status','asins','productNotes','productSources','revision'];
export function checkAutomationInput(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!fields.includes(k))||
   typeof input.slug!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)||input.slug.length>70||
   !Number.isSafeInteger(input.revision)||input.revision<0||
   !['draft','published'].includes(input.status))throw Error('INVALID_AUTOMATION_ARTICLE');
 // For this controlled publisher every submitted article has a complete candidate selection.
 if(typeof input.asins!=='string')throw Error('INVALID_AUTOMATION_ARTICLE');
 const asins=input.asins.toUpperCase().split(/[\s,;]+/).filter(Boolean);
 if(asins.length<5||new Set(asins).size!==asins.length)throw Error('AUTOMATION_NEEDS_FIVE_DISTINCT_PRODUCTS');
}
export function checkAutomationArticle(article){
 if(article.asins.length<5||Object.keys(article.productNotes).length!==article.asins.length||
   manualProducts(article.productSources,article.asins,article.productNotes).size!==article.asins.length)
    throw Error('AUTOMATION_NEEDS_FIVE_COMPLETE_PRODUCTS');
}
export async function rejectStaticSlug(slug){
 try{await stat(new URL('../guide/'+slug+'/index.html',import.meta.url));}
 catch(e){if(e.code==='ENOENT')return;throw e;}
 throw Error('AUTOMATION_STATIC_GUIDE_EXISTS');
}
export function identicalArticle(a,b){
 return ['slug','title','summary','body','category','cover','status','asins','productNotes','productSources']
  .every(k=>JSON.stringify(a[k])===JSON.stringify(b[k]));
}
