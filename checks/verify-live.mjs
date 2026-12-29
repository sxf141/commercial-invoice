import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
const base=new URL(process.env.SHIPSITE_URL).origin;
const engine=process.env.SHIPSITE_BROWSER||'chromium';
const browser=await ({chromium,webkit})[engine].launch();
const result={controls:[],downloads:[],overflow:[],consoleErrors:[],failedRequests:[]};
const {controls,downloads,overflow,consoleErrors,failedRequests}=result;
function check(name,ok,detail=''){controls.push({name,ok,detail});assert.ok(ok,name+' '+detail)}
async function run(phone){
 const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone,acceptDownloads:true});
 page.setDefaultTimeout(11000);
 await page.addInitScript(mobile=>{if(mobile)delete Navigator.prototype.gpu; window.print=()=>{window.printRequested=true}},phone);
 page.on('console',m=>{if(m.type()==='error'&&!/report.only/i.test(m.text()))consoleErrors.push(m.text())});
 page.on('pageerror',e=>consoleErrors.push(e.message));
 page.on('response',r=>{if(r.url().startsWith(base+'/')&&r.status()>=400)failedRequests.push(r.url()+': '+r.status())});
 page.on('requestfailed',r=>{if(r.url().startsWith(base+'/'))failedRequests.push(r.url()+': '+r.failure()?.errorText)});
 const $=s=>page.locator(s),button=name=>page.getByRole('button',{name,exact:true}).first(),click=name=>button(name).click();
 const field=(k,i=0)=>$('#inv-'+k+'-'+i);
 async function width(label){const delta=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(delta>0)overflow.push({label,delta,phone})}
 async function screen(selector){const bottom=await $(selector).evaluate(el=>el.getBoundingClientRect().bottom);check(selector+' in view',bottom>0&&bottom<=(phone?844:900),String(bottom))}
 await page.goto(base+'/');await page.waitForLoadState('networkidle');await width('editor');
 await screen('[data-tool-primary]');await screen('#inv-quantity-0');
 const values={number:'EXP-2009',date:'2026-10-16',currency:'eur',seller:'Reed Works GmbH\n12 Ringstrasse, Berlin, Germany',buyer:'Bay Store\n4 West St, Toronto, ON, Canada',description:'Stainless steel door hinges, 80 mm',hs:'830210',origin:'Germany',unit:'pair',quantity:'18',price:'12.345',weight:'8.2'};
 for(const [key,val] of Object.entries(values))await field(key).fill(val);
 check('decimal calculation',(await $('.sum').innerText()).includes('EUR 222.21'));
 await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(400);await screen('[data-tool-primary]');
 await $('[data-tool-primary]').press('Enter');await $('#download').waitFor();await page.waitForTimeout(500);
 await screen('#download');await screen('.review > .no-print:first-child .ci-row > .quiet:first-child');await screen('.sheet h2');await width('review');
 check('review',(await $('.sheet').innerText()).includes('EUR 222.21'));
 await click('Terms and named place');await field('terms').fill('DAP Toronto');
 for(const [key,val] of Object.entries({delivery:'Bay Store, Depot B, Toronto',freight:'12.30',insurance:'4.01',reference:'PO-1039',notes:'Two cartons. Handle with care.'}))await field(key).fill(val);
 await $('#paper').selectOption('letter');
 const logo=await sharp({create:{width:150,height:40,channels:3,background:'#004f78'}}).png().toBuffer();
 async function upload(){await $('#logo').setInputFiles({name:'store.png',mimeType:'image/png',buffer:logo});await $('.ci-logo').waitFor()}
 await upload();await click('Remove logo');check('remove logo',!await $('.ci-logo').count());await upload();await width('options');
 await $('summary').filter({hasText:'More options'}).click();
 await click('Add item'); await field('quantity',1).fill('-1');await field('price',1).fill('4');
 check('invalid quantity',await $('#inv-quantity-1-error').isVisible());await field('quantity',1).fill('2');await field('description',1).fill('Brass handles');
 await click('Move down');check('move down',await field('description').inputValue()==='Brass handles');await click('Move up');check('move up',await field('description').inputValue()===values.description);
 await click('Duplicate');check('duplicate',await $('.item').count()===3);await click('Remove');check('remove',await $('.item').count()===2);
 await click('Review invoice');await $('.sheet img').waitFor();const content=await $('.sheet').innerText();
 check('adjusted invoice',['246.52','PO-1039','EXP-2009','Brass handles','Two cartons','Depot B','DAP Toronto'].every(v=>content.includes(v)));
 await click('Print');check('Print',await page.evaluate(()=>window.printRequested===true));
 const [file]=await Promise.all([page.waitForEvent('download',{timeout:30000}),click('Download PDF')]);
 const bytes=await readFile(await file.path());const type=bytes.subarray(0,4).toString();const ok=type==='%PDF'&&bytes.length>1500&&bytes.includes(Buffer.from('%%EOF'));
 downloads.push({name:file.suggestedFilename(),type,bytes:bytes.length,ok});assert.ok(ok);
 await click('Edit invoice');await click('Try this sample');check('sample',await field('number').inputValue()==='CI-1042'&&(await $('.sum').innerText()).includes('230.00'));
 await click('Review invoice');await click('Return to my draft');check('return',await field('number').inputValue()==='EXP-2009');
 await page.reload();await page.getByText('Draft restored from this browser.').waitFor();check('preserved draft',(await $('.sum').innerText()).includes('246.52'));
 await $('.ci-fold summary').click();await click('Clear draft');await click('Cancel');await click('Clear draft');await click('Clear now');check('clear',!await field('number').inputValue());await click('Undo clear');check('undo',await field('number').inputValue()==='EXP-2009');
 for(const path of ['pricing','about','privacy','terms','cookies','refund','contact']){await page.goto(base+'/'+path+'/');await page.waitForLoadState('networkidle');await width(path);assert.ok(await $('h1').isVisible());if(path==='pricing')check('sales closed',!await $('[data-shipsite-checkout]').count()&&(await $('main').innerText()).includes('Paid orders are closed'))}
 if(!phone){await $('[name=email]').fill('qa@example.org');await $('[name=message]').fill('QA contact storage check for the invoice editor. No reply needed.');await click('Send message');await page.getByText(/Message received/).waitFor();check('contact',!await $('[name=message]').inputValue())}
 await page.close();
}
try{await run(false);if(engine==='chromium')await run(true);assert.deepEqual([...overflow,...consoleErrors,...failedRequests],[])}catch(e){console.error(e);process.exitCode=1;controls.push({name:'workflow',ok:false,detail:e.message.slice(0,160)})}finally{await browser.close();console.log('VERIFY_LIVE '+JSON.stringify(result))}
