import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {checkArticle,renderArticle} from '../lib/article-cms.mjs';
import {shoppingGuide,manualLayout} from '../lib/shopping.mjs';
import {readConfig} from '../lib/sitestripe.mjs';

const line='B012345678 | https://www.amazon.it/dp/B012345678?tag=230b7-21 | https://media.example.org/1.jpg | https://brand.example.org/press | Foto <studio> | Private proof of authorization';
const fields={title:'Tre modelli di prova',body:'Una descrizione di esempio per la verifica delle schede nel gestionale.',summary:'Una selezione di esempio per i test.',slug:'esempio',status:'published',asins:'B012345678 B012345676 B012345677',productNotes:'B012345678 | Modello & prova | Un commento per la scheda su destinatario e limiti del prodotto.',productSources:line};
const page=async a=>manualLayout(shoppingGuide(await renderArticle(a),a.slug,{[a.slug]:a}),'guide');

test('manual selections retain private evidence only in the CMS and render an attributed image and affiliate link',async()=>{
 const article=checkArticle(fields);
 const html=await page(article);
 assert.match(html,/data-manual-catalog/);
 assert.ok(html.includes('https://www.amazon.it/dp/B012345678?tag=230b7-21" target="_blank" rel="sponsored nofollow noopener'));
 assert.ok(html.includes('src="https://media.example.org/1.jpg" alt="Modello &amp; prova"'));
 assert.ok(html.includes('Foto &lt;studio&gt;'));
 assert.ok(html.includes('href="https://brand.example.org/press"'));
 assert.doesNotMatch(html,/Private proof|cr-guide-media-note|<studio>|Prezzo su Amazon/);
 assert.equal(checkArticle({...fields,productSources:undefined},article).productSources,line);
});
test('manual selections reject mismatches, tracking redirects, Amazon photos and missing evidence',()=>{
 for(const bad of [line+'\n'+line,line.replace('/dp/B012345678','/dp/B000000001'),line.replace('230b7-21','other'),line+'x'.repeat(501),
  line.replace('?tag','?tag=230b7-21&tag'),line.replace('amazon.it','amazon.it.example.org'),
  line.replace('media.example.org','m.media-amazon.com'),line.replace('https://media','javascript://media'),
  line.replace('1.jpg','1.jpg?token=private'),line.replace('Private proof of authorization','')])
   assert.throws(()=>checkArticle({...fields,productSources:bad}));
});
test('manual book selection uses local covers and four matching direct links',async()=>{
 const article=checkArticle({...fields,slug:'attivita-bambini-viaggio-senza-schermi',asins:'B0HNH8Z2DX B0HSWMKQ92 B0HNJT99LK B0HSW73V3G',productNotes:'',productSources:''});
 const html=await page(article);
 assert.equal(html.match(/class="editorial-product-photo"/g).length,4);
 for(const id of article.asins)assert.ok(html.includes('/dp/'+id+'?tag=230b7-21'));
 assert.doesNotMatch(html,/Esplora le categorie/);
});
test('manual mode is the default even when no storage is connected and removes stale category claims',async()=>{
 assert.equal((await readConfig()).mode,'sitestripe');
 const html=manualLayout(await readFile(new URL('../tipologie/speaker-bluetooth/index.html',import.meta.url),'utf8'),'tipologie');
 assert.doesNotMatch(html,/sotto i 50 €|Prezzo non rilevato|FINO A 50 €|Prezzo e disponibilità non rilevati/);
 assert.equal(html.match(/data-affiliate-source="sitestripe"/g).length,6);
});
test('the book collection links back to public articles only and discloses authorship',async()=>{
 const base={...fields,slug:'altra-guida',asins:'B0HNH8Z2DX B0HNJT99LK B0HSW73V3G',productNotes:'',productSources:''};
 const a=checkArticle(base),draft=checkArticle({...base,status:'draft',slug:'da-rivedere'});
 const html=shoppingGuide('<article class="bf-story-body"></article>','libri-attivita-bambini-gioca-impara',{[a.slug]:a,[draft.slug]:draft});
 assert.match(html,/autore legato al progetto CosaRegalo/);
 assert.ok(html.includes('/guide/altra-guida/'));
 assert.ok(!html.includes('/guide/da-rivedere/'));
});
