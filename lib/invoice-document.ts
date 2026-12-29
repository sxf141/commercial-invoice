import { calculate, type Draft } from './invoice';
import type { jsPDF } from 'jspdf';

export type Labels = Record<string,string>;
export function documentRows(d:Draft, words:Labels) {
  const t=calculate(d);
  return {
    meta: (['number','date','currency','reference','seller','buyer','delivery','terms'] as const).filter(k=>d[k]).map(k=>[words[k],d[k]]),
    header: ['description','hs','origin','unit','quantity','price','weight','amount'].map(k=>words[k]),
    goods:d.items.map((i,n)=>[i.description,i.hs,i.origin,i.unit,i.quantity,i.price,i.weight,t.lines[n]]),
    totals: (['subtotal','freight','insurance','total'] as const).map(k=>[words[k],d.currency+' '+t[k]])
  };
}

// Keep Latin text selectable. For scripts outside the built-in font, render the
// affected line in the browser's own font rather than substituting glyphs.
export async function exportInvoice(PDF:typeof jsPDF,d:Draft,words:Labels,progress:(v:number)=>void) {
  const doc=new PDF({unit:'pt',format:d.paper.toLowerCase(),compress:true});
  const width=doc.internal.pageSize.getWidth(), height=doc.internal.pageSize.getHeight();
  const edge=32,inner=width-2*edge;
  const data=documentRows(d,words);
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('canvas');
  let y=0;
  const ink='#092737';
  function text(s:string,x:number,baseline:number,size=10,bold=false,right=false) {
    if(!s)return;
    if(/^[\x20-\x7e\xa1-\xff]*$/.test(s)) {
      doc.setFont('helvetica',bold?'bold':'normal').setFontSize(size).setTextColor(ink).text(s,x,baseline,{align:right?'right':'left'});
      return;
    }
    if(!ctx)return;
    const font=`${bold?700:400} ${size}px sans-serif`;
    ctx.font=font;
    const w=Math.ceil(ctx.measureText(s).width)+2;
    canvas.width=w*3;canvas.height=size*6;
    ctx.scale(3,3);ctx.font=font;ctx.fillStyle=ink;ctx.fillText(s,1,size*1.4);
    doc.addImage(canvas.toDataURL(),'PNG',right?x-w:x,baseline-size*1.4,w,size*2);
  }
  function wrap(s:string,w:number,size:number,bold:boolean) {
    const lines:string[]=[];
    if(!ctx)return [''];
    ctx.font=`${bold?700:400} ${size}px sans-serif`;
    doc.setFont('helvetica',bold?'bold':'normal').setFontSize(size);
    const fits=(line:string)=> Math.max(ctx.measureText(line).width,doc.getTextWidth(line))<=w-3;
    for(const paragraph of s.replace(/\r/g,'').split('\n')) {
      let line='';
      for(const token of paragraph.split(/(\s+)/)) {
        if(!fits(line+token)&&line){lines.push(line.trimEnd());line='';}
        for(const char of token){
          if(line&&!fits(line+char)){lines.push(line);line='';}
          if(line||char.trim())line+=char;
        }
      }
      lines.push(line);
    }
    return lines;
  }
  function begin(first=false) {
    if(!first)doc.addPage();
    y=edge;
    doc.setFillColor('#63d5f6').rect(edge,y,inner,38,'F');
    text(words.document,edge+9,y+25,19,true);
    if(d.logo){
      const image=doc.getImageProperties(d.logo);
      const scale=Math.min(130/image.width,30/image.height);
      doc.addImage(d.logo,'PNG',width-edge-6-image.width*scale,y+(38-image.height*scale)/2,image.width*scale,image.height*scale);
    }
    y+=49;
  }
  const columns=[.24,.11,.117,.09,.105,.113,.1,.125];
  function row(values:string[],sizes:number[],kind:'pair'|'head'|'goods'|'total'|'final') {
    const size=kind==='final'?12:kind==='head'||kind==='goods'?9:10;
    const lineHeight=size+4;
    const cells=values.map((v,n)=>wrap(v,inner*sizes[n]-10,size,kind==='head'||kind==='final'||(kind==='pair'&&n===0)));
    const length=Math.max(...cells.map(c=>c.length));
    let start=0;
    while(start<length){
      const limit=height-edge-16;
      if(y+lineHeight+8>limit || (start===0&&y+length*lineHeight+8>limit&&length*lineHeight<height-220)){
        begin();
        if(kind==='goods')row(data.header,columns,'head');
      }
      const count=Math.min(length-start,Math.floor((limit-y-8)/lineHeight));
      const h=count*lineHeight+8;
      if(kind==='head'||kind==='final')doc.setFillColor('#d9f5ff').rect(edge,y,inner,h,'F');
      let x=edge;
      cells.forEach((lines,n)=>{
        const w=sizes[n]*inner;
        const right=(kind==='goods'&&n>=4)||((kind==='total'||kind==='final')&&n===1);
        lines.slice(start,start+count).forEach((line,r)=>text(line,right?x+w-5:x+5,y+size+4+r*lineHeight,size,kind==='head'||kind==='final'||(kind==='pair'&&n===0),right));
        x+=w;
      });
      y+=h;start+=count;
      doc.setDrawColor('#b0cbd5').line(edge,y,width-edge,y);
    }
  }
  begin(true);
  data.meta.forEach(v=>row(v,[.26,.74],'pair'));
  y+=12;
  if(y>height-edge-100)begin();
  row(data.header,columns,'head');
  for(const [n,v] of data.goods.entries()){
    row(v,columns,'goods');
    if(n%15===0){progress(25+Math.round(55*(n+1)/data.goods.length));await new Promise(resolve=>setTimeout(resolve,0));}
  }
  y+=10;
  if(y>height-edge-132)begin();
  data.totals.forEach((v,n)=>row(v,[.42,.58],n===3?'final':'total'));
  if(d.notes){y+=12;row([words.notes,d.notes],[.26,.74],'pair');}
  const pages=doc.getNumberOfPages();
  for(let p=1;p<=pages;p++){doc.setPage(p);text(`${p} / ${pages}`,width-edge,height-20,9,false,true);}
  progress(92);
  const name=d.number.replace(/[^a-z0-9_-]+/gi,'-').slice(0,70);
  await doc.save(`commercial-invoice${name?'-'+name:''}.pdf`,{returnPromise:true});
}
