import {renderCopy} from './Copy';
import {ArticlePart} from './Copy';
import {SiteHeader, SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {innerWords as w} from '@/lib/ui-strings';
import SupportForm from './SupportForm';
export default function ContactPage({content,config,route}:NativeRouteProps){
 return <><SiteHeader config={config} currentPath={route.path}/><main id="main" className="inside contact">
 <header className="page-head"><h1>{content.h1}</h1><p>{renderCopy(content.heroText)}</p></header>
 <div className="ss-container helpDesk"><SupportForm/><div>{content.sections.map(s=><ArticlePart key={s.id} part={s}/>)}</div></div>
 </main><SiteFooter config={config}/></>
}
