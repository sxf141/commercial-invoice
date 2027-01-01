import {renderCopy} from './Copy';
import {ArticlePart} from './Copy';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import {HeroTool, Section, Faq} from '@/components/Layout';
import type {NativeRouteProps} from './registry';
import {chrome,uiStringsFor} from '@/lib/ui-strings';
import InvoiceTool from './InvoiceTool';
export default function HomePage({content,config,route}:NativeRouteProps){
 return <><SiteHeader config={config} currentPath={route.path}/><main id="main">
 <HeroTool title={content.h1} id="tool" intro={renderCopy(content.heroText)}><InvoiceTool w={uiStringsFor(config.language)}/></HeroTool>
 <div className="ss-container reading"><p className="no-print"><a href="/new-page/">How to fill out a commercial invoice with two products</a></p>{content.sections.map(s=><ArticlePart key={s.id} part={s}/>)}
 {content.faq?.length?<Section title={chrome.faq}><Faq items={content.faq}/></Section>:null}
 <div className="back"><a className="ss-primary" href="#tool">{chrome.again}</a></div></div>
 </main><SiteFooter config={config}/></>
}
