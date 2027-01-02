'use client';
import "@fontsource/changa-one/latin-400.css";
import "@fontsource/source-sans-3/latin-400.css";
import "@fontsource/source-sans-3/latin-600.css";
import "@fontsource/source-sans-3/latin-700.css";
import {Header,Footer} from '@/components/Layout';
import {usePathname} from 'next/navigation';
import type {SiteConfig} from '@/lib/site-config';
import {chrome} from '@/lib/ui-strings';

export function SiteHeader({config,currentPath}:{config:SiteConfig;currentPath:string}) {
 const pathname=usePathname() || currentPath;
 return <><a href="#main" className="ss-skip">{chrome.skip}</a><Header menuLabel={chrome.menu} brand={<a href="/" className="ci-brand">{config.brandLogo&&<img src={config.brandLogo} width="36" height="36" alt=""/>}<strong>{config.brandName}</strong></a>} links={
 config.nav.map(link=><a key={link.href} href={link.href} aria-current={pathname.replace(/\/$/,'')===link.href.replace(/\/$/,'')?'page':undefined}>{link.label}</a>)}
 /></>
}
export function SiteFooter({config}:{config:SiteConfig}) {
 const pathname=usePathname();
 return <Footer smallprint={<><p>{config.footerNote}</p>{config.contactEmail && <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>}{pathname==="/"&&<p>Last updated: <time dateTime="2026-12-30">December 30, 2026</time></p>}<a href="https://shipsite.ai/">{chrome.credit}</a></>}>{(config.footerGroups??[]).map(group=><div key={group.title}><strong>{group.title}</strong>{group.links.map(link=><a href={link.href} key={link.href}>{link.label}</a>)}</div>)}</Footer>
}
