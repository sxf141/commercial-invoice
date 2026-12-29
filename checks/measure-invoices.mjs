import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
const report=(name,ok,value,unit,detail)=>{console.log('MEASURE '+JSON.stringify({name,ok,value,unit,detail}));if(!ok)process.exitCode=1};
const browser=await chromium.launch();
try{
const p=await browser.newPage();await p.goto(process.env.SHIPSITE_URL);await p.waitForLoadState('networkidle');
for(const [q,c] of [[3,125],[9,2225],[32,101],[1,999995],[250,425]]){
 await p.fill('[name=quantity]',String(q));await p.fill('[name=price]',String(c/1000));
 const expected=(Math.floor((q*c+5)/10)/100).toFixed(2),text=await p.locator('.sum strong').innerText();report(`Line ${q} x ${c/1000}`,text==='USD '+expected,parseFloat(text.slice(4)),'USD','Expected '+expected);
}
await p.fill('#inv-description-0','Brass flanged bushings for industrial machinery, 20 mm bore');await p.fill('[name=number]','INV-255');
for(let i=1;i<36;i++)await p.getByRole('button',{name:'Duplicate',exact:true}).last().click();
await p.fill('#inv-description-35','Spare seals');await p.locator('.ci-fold summary').click();await p.fill('[name=freight]','18.20');await p.fill('[name=notes]','Cartons A through L');
await p.locator('[data-tool-primary]').click();await p.waitForSelector('.sheet');await p.waitForTimeout(500);
const [file]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);
for(const [mode,data] of [['Download',await readFile(await file.path())],['Print',await p.pdf({preferCSSPageSize:true})]]){
 const doc=await getDocument({data:new Uint8Array(data),useSystemFonts:true}).promise;let text='';let empty=0;
 for(let i=1;i<=doc.numPages;i++){const page=await doc.getPage(i),line=(await page.getTextContent()).items.map(t=>t.str).join('');text+=line;if(!line.trim())empty++}
 text=text.replace(/\s/g,'');const count=text.match(/Brass/g)?.length||0;
 report(mode+' pagination',doc.numPages>=2&&!empty,doc.numPages,'pages','Multiple pages without blanks');
 report(mode+' line items',count===35&&text.includes('Spareseals'),count+Number(text.includes('Spareseals')),'lines','36 including final seals');
 report(mode+' total and notes',text.includes('USD3843.20')&&text.includes('CartonsAthroughL')&&!/DownloadPDF|Missingdetails|ShipSite|Editinvoice/.test(text),text.includes('USD3843.20')?3843.2:0,'USD','36 × 106.25 plus 18.20 and notes; no site UI');
}
}finally{await browser.close()}
