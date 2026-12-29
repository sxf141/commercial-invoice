import {Section} from '@/components/Layout';
import type {NativeRouteProps} from './registry';
export function Text({text}:{text:string}){
 return <>{text.split(/(\[[^\]]+\]\((?:https:\/\/|\/)[^)]*\))/g).map((paragraph,i)=>{
 const match=paragraph.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
 return match?<a key={i} href={match[2]}>{match[1]}</a>:paragraph;
 })}</>
}
export function ArticlePart({part:s}:{part:NativeRouteProps['content']['sections'][number]}){
 return <Section id={s.id==='tool'?'calculation':s.id} title={s.title}>
 <p><Text text={s.body}/></p>
 {s.items?.length?<dl>{s.items.map(item=><div key={item.title}><dt>{item.title}</dt><dd><Text text={item.body}/></dd></div>)}</dl>:null}
 {s.steps?.length?<ol>{s.steps.map(step=><li key={step.title}><strong>{step.title}</strong> <Text text={step.body}/></li>)}</ol>:null}
 </Section>
}
export function renderCopy(text?:string){return (text||'').split(/(\*\*[^*]+\*\*)/g).map((part,i)=>part.startsWith('**')?<strong key={i}><Text text={part.slice(2,-2)}/></strong>:<Text key={i} text={part}/>)}
