import {renderCopy} from './Copy';
import {ArticlePart} from './Copy';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {innerWords as w} from '@/lib/ui-strings';

export default function CookiesPage({content,config,route}:NativeRouteProps){
 return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="inside cookies">
 <header className="page-head"><h1>{content.h1}</h1><p>{renderCopy(content.heroText)}</p></header>
 <article className="storage">{content.sections.map(s=><ArticlePart key={s.id} part={s}/>)}<div className="related"><a href="/privacy/">{w.privacy}</a></div></article>
 </main><SiteFooter config={config}/></>
}
