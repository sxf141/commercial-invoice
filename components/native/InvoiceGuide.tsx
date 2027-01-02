import { Section } from '@/components/Layout';
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import type { NativeRouteProps } from './registry';
import { renderCopy } from './Copy';

export default function InvoiceGuide({config, route, content}:NativeRouteProps) {
  return <>
    <SiteHeader config={config} currentPath={route.path}/>
    <main id="main" className="inside">
      <header className="page-head">
        <h1>{content.h1}</h1>
        <p>{renderCopy(content.heroText)}</p>
        <a className="ss-primary" href="/#tool" target="_blank" rel="noopener">Open invoice editor in a new tab</a>
      </header>
      {content.sections.map(({id,title,body,items,table}) => (
        <Section key={id} id={id} title={title} aside={table && <div className="ss-scroll" tabIndex={0} role="region" aria-label={table.caption}>
          <table className="data-table">
            <caption>{table.caption}</caption>
            <thead><tr>{table.columns.map(column=><th key={column} scope="col">{column}</th>)}</tr></thead>
            <tbody>{table.rows.map(({cells})=><tr key={cells[0]}><th scope="row">{cells[0]}</th><td>{cells[1]}</td></tr>)}</tbody>
          </table>
        </div>}>
          <p>{renderCopy(body)}</p>
          {items?.map(item=><p key={item.title}><strong>{item.title}</strong> {renderCopy(item.body)}</p>)}
        </Section>
      ))}
      <div className="back"><a href="/#tool" className="ss-primary">Create a commercial invoice</a></div>
    </main>
    <SiteFooter config={config}/>
  </>;
}
