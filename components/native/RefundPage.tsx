import {renderCopy} from './Copy';
import {ArticlePart} from './Copy';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {innerWords as w} from '@/lib/ui-strings';

export default function RefundPage({content,config,route}:NativeRouteProps){
 return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="inside refund">
 <header className="page-head"><h1>{content.h1}</h1><p>{renderCopy(content.heroText)}</p></header>
 <div className="related"><a href="/contact/">{w.contact}</a></div><article className="repayment">{content.sections.map(s=><ArticlePart key={s.id} part={s}/>)}</article>
 </main><SiteFooter config={config}/></>
}
