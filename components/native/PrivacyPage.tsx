import {renderCopy} from './Copy';
import {ArticlePart} from './Copy';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {innerWords as w} from '@/lib/ui-strings';

export default function PrivacyPage({content,config,route}:NativeRouteProps){
 return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="inside privacy">
 <header className="page-head"><h1>{content.h1}</h1><p>{renderCopy(content.heroText)}</p></header>
 <article className="trail">{content.sections.map(s=><ArticlePart key={s.id} part={s}/>)}</article><div className="related"><a href="/contact/">{w.contact}</a></div>
 </main><SiteFooter config={config}/></>
}
