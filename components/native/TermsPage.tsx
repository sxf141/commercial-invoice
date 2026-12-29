import {renderCopy} from './Copy';
import {ArticlePart} from './Copy';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {innerWords as w} from '@/lib/ui-strings';

export default function TermsPage({content,config,route}:NativeRouteProps){
 return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="inside terms">
 <header className="page-head"><h1>{content.h1}</h1><p>{renderCopy(content.heroText)}</p></header>
 <div className="ss-container conditions"><nav aria-label={w.contents}>{content.sections.map(s=><a key={s.id} href={'#'+s.id}>{s.title}</a>)}</nav><article>{content.sections.map(s=><ArticlePart key={s.id} part={s}/>)}</article></div>
 </main><SiteFooter config={config}/></>
}
