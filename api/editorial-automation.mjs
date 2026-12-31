import {automationConfigured,automationAuthenticated} from '../lib/editorial-automation-auth.mjs';
import {readArticles,saveArticle} from '../lib/article-cms.mjs';
import {configured,respond} from '../lib/store.mjs';

const validationErrors=new Set(['INVALID_AUTOMATION_ARTICLE','AUTOMATION_NEEDS_FIVE_DISTINCT_PRODUCTS','AUTOMATION_NEEDS_FIVE_COMPLETE_PRODUCTS','INVALID_ARTICLE','INVALID_SLUG','SLUG_IMMUTABLE','INVALID_ARTICLE_FIELDS','ARTICLE_NEEDS_THREE_PRODUCTS','INVALID_ARTICLE_COVER','INVALID_PRODUCT_NOTES','INVALID_PRODUCT_NOTE_LINE','INVALID_PRODUCT_SOURCES','INVALID_PRODUCT_URL','INVALID_SITESTRIPE_LINK','PHOTO_SOURCE_REQUIRED']);
const conflictErrors=new Set(['EDITORIAL_CONFLICT_REFRESH','AUTOMATION_EXISTING_ARTICLE_PROTECTED','AUTOMATION_STATIC_GUIDE_EXISTS']);

export default async function editorialAutomation(req,res){
 if(!automationConfigured())return respond(res,503,{error:'AUTOMATION_DISABLED'});
 if(!await automationAuthenticated(req))return respond(res,401,{error:'UNAUTHORIZED'});
 if(!['GET','POST'].includes(req.method))return respond(res,405,{error:'METHOD_NOT_ALLOWED'});
 if(Object.keys(req.query||{}).length)return respond(res,400,{error:'UNKNOWN_QUERY'});
 if(!configured())return respond(res,503,{error:'STORAGE_NOT_CONFIGURED'});
 try{
  if(req.method==='GET'){
   const data=await readArticles();
   return respond(res,200,{ok:true,writable:data.writable,articles:Object.values(data.items).map(({slug,title,status,revision,publishedAt})=>({slug,title,status,revision,publishedAt}))});
  }
  const {slug,status,revision,publishedAt}=await saveArticle(req.body,{automation:true});
  // No private notes, credentials or arbitrary backend errors in logs or responses.
  console.info('Editorial automation saved',slug,status,revision);
  return respond(res,200,{ok:true,slug,status,revision,publishedAt,url:status==='published'?'/guide/'+slug+'/':null});
 }catch(e){
  const error=e.message;
  if(conflictErrors.has(error))return respond(res,409,{error});
  if(validationErrors.has(error))return respond(res,400,{error});
  if(error==='EDITORIAL_BUSY_RETRY')return respond(res,423,{error});
  return respond(res,503,{error:'EDITORIAL_BACKEND_UNAVAILABLE'});
 }
}
