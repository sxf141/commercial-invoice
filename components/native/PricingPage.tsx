import {renderCopy} from './Copy';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {Section,Faq,PlanCard,Plans} from '@/components/Layout';
import type {NativeRouteProps} from './registry';
import {innerWords as w} from '@/lib/ui-strings';
export default function PricingPage({config,content,route}:NativeRouteProps){
 return <><SiteHeader config={config} currentPath={route.path}/><main className="inside prices" id="main">
 <header className="page-head"><h1>{content.h1}</h1><p>{renderCopy(content.heroText)}</p></header>
 {content.sections.map(part=><Section key={part.id} id={part.id} title={part.title}>
 <p>{part.body}</p>
 {part.items?.length?<Plans>{part.items.filter((it,i,all)=>all.findIndex(x=>x.title===it.title)===i).map((item,i)=>{
 const [price,...rest]=item.body.split(' ');
 return <PlanCard key={item.title} name={item.title} price={price.replace(/\.$/,'')} featured={!i} terms={rest.join(' ')} features={part.items?.filter(x=>x.title===item.title&&x!==item).map(x=>x.body)} action={!i?<a className="ss-primary" href="/">{w.create}</a>:undefined}/>})}</Plans>:null}
 {part.table?<div className="ss-scroll"><table><thead><tr>{part.table.columns.map(col=><th key={col}>{col}</th>)}</tr></thead><tbody>{part.table.rows.map((row,i)=><tr key={i}>{row.cells.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>:null}
 {!part.items&&!part.table&&content.faq?<Faq items={content.faq}/>:null}
 </Section>)}
 </main><SiteFooter config={config}/></>
}
