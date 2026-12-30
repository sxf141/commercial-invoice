'use client';
import {useEffect,useRef,useState} from 'react';
import type {UiStrings} from '@/lib/ui-strings';
import {Fields,Field,PrimaryAction,ToolFrame} from '@/components/Layout';
import {blankInvoice,blankItem,calculate,numeric,type Draft,type Item,type Meta} from '@/lib/invoice';
import {exportInvoice,documentRows} from '@/lib/invoice-document';
import {track} from '@/lib/shipsite-events';

const key='commercial-invoice:draft:1';
const fid=(name:string,index=0)=>`inv-${name}-${index}`;
const focus=(id:string)=>requestAnimationFrame(()=>{
 const node=document.getElementById(id);
 const fold=node?.closest('details'); if(fold)fold.open=true;
 node?.focus({preventScroll:true});node?.scrollIntoView({block:'center'});
});
function validate(d:Draft,w:UiStrings){
 const errors:Record<string,string>={};
 if(!/^[A-Z]{3}$/.test(d.currency)) errors[fid('currency')]=w.currencyError;
 d.items.forEach((item,i)=>{
 if(!numeric(item.quantity)||!Number(item.quantity))errors[fid('quantity',i)]=w.qtyError;
 if(!numeric(item.price))errors[fid('price',i)]=w.amountError;
 if(item.weight&&!numeric(item.weight))errors[fid('weight',i)]=w.amountError;
 });
 for(const name of ['freight','insurance'] as const)if(d[name]&&!numeric(d[name]))errors[fid(name)]=w.amountError;
 return errors;
}
function getWarnings(d:Draft,w:UiStrings){
 const checks:Record<string,string>={};
 for(const k of ['number','date','seller','buyer','terms'] as const)if(!d[k].trim())checks[fid(k)]=w[k];
 d.items.forEach((item,i)=>{for(const k of ['description','origin','hs','unit','weight'] as const)if(!item[k].trim())checks[fid(k,i)]=`${w.line} ${i+1}: ${w[k]}`});
 return Object.entries(checks);
}
export default function InvoiceTool({w}:{w:UiStrings}){
 const [d,set]=useState<Draft>(()=>({...blankInvoice(),items:[{...blankItem(),quantity:'12',price:'18.50'}]})),[ready,mount]=useState(false),[notice,tell]=useState(''),[ask,confirm]=useState(false),[old,remember]=useState<Draft|null>(null),[personal,preserve]=useState<Draft|null>(null);
 const [show,review]=useState(false),[attempt,tried]=useState(false),[logoError,setLogoError]=useState(false),[status,message]=useState(''),[progress,at]=useState<number|null>(null);
 const initial=useRef(d);
 const logoSequence=useRef(0);
 useEffect(()=>{try{const raw=localStorage.getItem(key);if(raw){const saved=JSON.parse(raw);if(saved?.items?.length){set(saved);tell(w.restored)}}}catch{tell(w.saveFail)}mount(true)},[w]);
 useEffect(()=>{if(ready&&!personal&&d!==initial.current)try{const raw=JSON.stringify(d);if(raw===JSON.stringify(blankInvoice()))localStorage.removeItem(key);else localStorage.setItem(key,raw)}catch{tell(w.saveFail)}},[d,personal,ready,w]);
 const errors=validate(d,w),missing=Object.keys(errors)[0],checks=getWarnings(d,w),totals=calculate(d),doc=documentRows(d,w),busy=progress!==null;
 const sample:Draft={...blankInvoice(),number:'CI-1042',date:'2026-12-29',seller:w.sampleSeller,buyer:w.sampleBuyer,terms:w.sampleTerms,freight:'8',items:[{description:w.sampleGoods,origin:w.sampleOrigin,hs:'830250',unit:w.sampleUnit,quantity:'12',price:'18.50',weight:'4'}]};
 function update(next:Draft){set(next);confirm(false);remember(null);if(notice===w.restored)tell('')}
 function reset(next:Draft){logoSequence.current++;update(next);setLogoError(false);review(false);tried(false);message('');focus(fid('number'))}
 function input(name:Meta|keyof Item,i=0){
 const row=name in blankItem(),id=fid(name,i),value=row?d.items[i][name as keyof Item]:d[name as Meta],decimal=['price','quantity','weight','freight','insurance'].includes(name),error=(attempt||value)&&errors[id];
 const change=(s:string)=>update(row?{...d,items:d.items.map((r,n)=>n===i?{...r,[name]:s}:r)}:{...d,[name]:name==='currency'?s.toUpperCase():s});
 const attrs={id,value,name,'data-tool-input':i?undefined:name,'aria-invalid':!!error,'aria-describedby':error?id+'-error':undefined,onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>change(e.target.value)};
 return <Field key={id} htmlFor={id} label={w[name]} className={`ci-${name}`}>
 {['seller','buyer','delivery','notes'].includes(name)?<textarea rows={name==='notes'?3:1} {...attrs}/>:<input {...attrs} type={name==='date'?'date':'text'} inputMode={decimal?'decimal':undefined}/>}
 {error&&<small role="alert" id={id+'-error'}>{error}</small>}</Field>
 }
 function move(i:number,by:number){const items=d.items.slice();items.splice(i+by,0,...items.splice(i,1));update({...d,items});focus(fid('description',i+by))}
 function action(text:string,fn:()=>void,className="quiet"){return <button type="button" className={className} disabled={busy} onClick={fn}>{text}</button>}
 function logo(file?:File){
 const seq=++logoSequence.current;if(!file)return;
 if(!['image/png','image/jpeg'].includes(file.type)||file.size>=2000000){setLogoError(true);return}
 const image=new Image(),url=URL.createObjectURL(file);
 image.onerror=()=>{URL.revokeObjectURL(url);if(seq===logoSequence.current)setLogoError(true)};
 image.onload=()=>{URL.revokeObjectURL(url);if(seq!==logoSequence.current)return;const canvas=document.createElement('canvas'),scale=Math.min(1,600/Math.max(image.width,image.height));canvas.width=Math.max(1,image.width*scale);canvas.height=Math.max(1,image.height*scale);canvas.getContext('2d')!.drawImage(image,0,0,canvas.width,canvas.height);const logo=canvas.toDataURL();set(prev=>({...prev,logo}));setLogoError(false)};image.src=url;
 }
 function submit(){
 tried(true);if(missing){focus(missing);return}
 if(!personal)track('task_start',{tool:'invoice'});
 review(true);requestAnimationFrame(()=>{document.getElementById('tool')?.scrollIntoView({block:'start'});document.getElementById('download')?.focus({preventScroll:true});if(!personal)track('task_complete',{tool:'invoice'})})
 }
 async function download(){
 if(busy)return;message('');at(0);let loaded=false;
 try{const {jsPDF}=await import('jspdf');loaded=true;await exportInvoice(jsPDF,d,w,at);message(w.sent);if(!personal)track('download',{format:'pdf',tool:'invoice'})}
 catch{message(loaded?w.saveError:w.loadError)}finally{at(null)}
 }
 const edit=(id:string)=>{review(false);message('');focus(id)};
 const noQ=d.items.some(i=>!i.quantity),noP=d.items.some(i=>!i.price);
 const label=!missing?w.review:noQ&&noP?w.enter:noQ?w.enterQty:noP?w.enterPrice:w.fix;
 return <><ToolFrame label={w.document} className="invoice-frame">
 <div data-tool="invoice" data-capability="invoice" data-operation="invoice" data-state={show?'result':attempt&&missing?'error':'idle'} data-shipsite-manual-tasks="" data-shipsite-sample={personal?'':undefined}>
 {personal&&<div className="ci-row no-print">{w.sampleNote}{action(w.leaveSample,()=>{reset(personal);preserve(null)})}</div>}
 {!show?<form className="entry" autoComplete="off" noValidate onSubmit={e=>{e.preventDefault();submit()}}>
 <div className="metadata">{input('number')}{input('date')}{input('currency')}</div>
 <div className="pair parties">{input('seller')}{input('buyer')}</div>
 {d.items.map((item,i)=><div className="item" key={i}>
 {d.items.length>1&&<div className="ci-row"><strong>{w.line} {i+1}</strong>{i>0&&action(w.up,()=>move(i,-1))}{i+1<d.items.length&&action(w.down,()=>move(i,1))}{action(w.remove,()=>update({...d,items:d.items.filter((_,j)=>j!==i)}))}</div>}
 <div className="goods">{input('description',i)}<div className="pair">{input('hs',i)}{input('origin',i)}</div></div>
 <div className="pair amounts"><div className="pair">{input('unit',i)}{input('quantity',i)}</div><div className="pair">{input('price',i)}{input('weight',i)}</div></div>
 {numeric(item.price)&&numeric(item.quantity)&&<div className="ss-switcher">{action(w.duplicate,()=>{const items=d.items.slice();items.splice(i+1,0,{...item});update({...d,items});focus(fid('description',i+1))},"ss-secondary")}<strong>{w.amount}: {d.currency} {totals.lines[i]}</strong></div>}
 </div>)}
 <div className="row-fold"><div className="ci-row">{action(w.add,()=>{update({...d,items:[...d.items,blankItem()]});focus(fid('description',d.items.length))})}{old&&action(w.undo,()=>reset(old))}</div>
 <details className="ci-fold"><summary>{w.more}</summary>
 <Fields columns={2} className="extras">{input('terms')}{input('delivery')}{input('freight')}{input('insurance')}{input('reference')}<Field htmlFor="paper" label={w.paper}><select id="paper" value={d.paper} onChange={e=>update({...d,paper:e.target.value})}><option>{w.a4}</option><option value="letter">{w.letter}</option></select></Field>{input('notes')}
 <Field htmlFor="logo" label={w.logo}><input id="logo" type="file" accept="image/png,image/jpeg" onChange={e=>{logo(e.currentTarget.files?.[0]);e.currentTarget.value=''}}/>{logoError&&<small role="alert">{w.logoError}</small>}{d.logo&&<><img className="ci-logo" alt="" src={d.logo}/>{action(w.removeLogo,()=>update({...d,logo:''}))}</>}</Field></Fields>
 <div className="ci-row">{ask?<>{w.confirm}{action(w.cancel,()=>confirm(false))}{action(w.yes,()=>{reset(blankInvoice());remember(d)})}</>:action(w.clear,()=>confirm(true))}</div></details></div>
 <div className="totalbar">{!missing&&<output className="sum"><span>{w.total}</span><strong>{d.currency} {totals.total}</strong></output>}<PrimaryAction type="submit" data-tool-primary="" aria-disabled={!!missing}>{label}</PrimaryAction></div>
 {notice&&<small role="status">{notice}</small>}
 </form>:<div className="review" data-tool-output="" data-state="result">
 <div className="no-print"><div className="ci-row">{action(w.edit,()=>edit(fid('number')))}{action(w.print,()=>window.print())}<PrimaryAction id="download" aria-busy={busy} disabled={busy} onClick={download}>{busy?w.saving:w.download}</PrimaryAction></div>
 {busy&&<progress aria-label={w.saving} value={progress??0} max={100}/>}{status&&<p role="status">{status}</p>}</div>
 <article className="sheet"><style>{`@page {size:${d.paper==='letter'?'letter':'A4'};margin:13mm}`}</style>
 <div className="ci-row"><h2>{w.document}</h2>{d.logo&&<img src={d.logo} className="ci-logo" alt=""/>}</div>
 <dl>{doc.meta.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 <table><thead><tr>{doc.header.map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{doc.goods.map((cells,i)=><tr key={i}>{cells.map((cell,n)=><td key={n} data-label={doc.header[n]}>{cell}</td>)}</tr>)}</tbody></table>
 <dl className="summary">{doc.totals.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 {d.notes&&<p><strong>{w.notes}</strong><br/>{d.notes}</p>}</article>
 {checks.length>0&&<aside className="no-print"><strong>{w.checks}</strong><div className="ci-row">{checks.map(([id,label])=><span key={id}>{action(label,()=>edit(id))}</span>)}</div><p>{w.verify}</p></aside>}
 </div>}
 </div></ToolFrame>
 {!personal&&!show&&<section data-shipsite-sample="" className="sample no-print"><h2>{w.sample}</h2><p>{sample.items[0].description}: 12 × USD 18.50 + USD 8.00 ({w.sampleCost}) = <strong>USD {calculate(sample).total}</strong></p>{action(w.trySample,()=>{preserve(d);reset(sample)})}</section>}
 </>
}
