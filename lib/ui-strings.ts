// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  number:'Invoice number', date:'Invoice date', currency:'Currency',seller:'Seller and address',buyer:'Buyer and address',delivery:'Delivery party and address', terms:'Terms and named place',description:'Item description',hs:'HS code',origin:'Country of origin',unit:'Unit', quantity:'Quantity',price:'Unit price', weight:'Net weight (kg)',freight:'Shipping charges',insurance:'Insurance', subtotal:'Goods subtotal', total:'Invoice total', amount:'Amount',paper:'Paper size',logo:'Logo (PNG or JPEG)',reference:'Order reference',notes:'Notes', document:'Commercial Invoice',
  more:'More options',add:'Add item',line:'Item',duplicate:'Duplicate',remove:'Remove',up:'Move up',down:'Move down',clear:'Clear draft',confirm:'Clear this draft?',yes:'Clear now',cancel:'Cancel',undo:'Undo clear',restored:'Draft restored from this browser.',saveFail:'Browser storage unavailable. Download a PDF before leaving.',removeLogo:'Remove logo',logoError:'Choose a PNG or JPEG under 2 MB.',a4:'A4',letter:'US Letter',
  amountError:'Enter a non-negative number, up to 24 characters. Use a decimal point.',qtyError:'Enter a quantity above zero.',currencyError:'Enter a three-letter currency code.', enter:'Enter quantity and unit price',enterQty:'Enter quantity',enterPrice:'Enter unit price',fix:'Check highlighted values',review:'Review invoice',edit:'Edit invoice',print:'Print',download:'Download PDF',saving:'Preparing PDF',sent:'PDF sent to your downloads.',loadError:'The PDF writer couldn’t load. Check your connection and try again, or print instead.',saveError:'Couldn’t save the PDF. Try again or use Print.',checks:'Missing details to check',verify:'Verify the details before sending. You can still download this draft.',
  sample:'Sample invoice',trySample:'Try this sample',leaveSample:'Return to my draft',sampleNote:'Sample mode. Your own draft is unchanged.',sampleSeller:'Reed Works, 12 Main St, Boston, USA',sampleBuyer:'Bay Store, 2 King St, Toronto, Canada',sampleGoods:'Steel shelf brackets for retail shelving',sampleTerms:'DAP Toronto',sampleUnit:'piece',sampleOrigin:'USA', sampleCost:'Shipping',skip:'Skip to content',menu:'Menu',credit:'Built with ShipSite',faq:'Frequently asked questions',back:'Review your invoice',
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
export const chrome={skip:'Skip to content',menu:'Menu',credit:'Built with ShipSite',faq:'Questions about commercial invoices',again:'Create a commercial invoice'};
export const innerWords={email:'Reply email',message:'Message',send:'Send message',sending:'Sending…',sent:'Message received. We’ll reply to the email you provided.',fail:'Your message could not be saved. Check the fields and connection and try again.',contact:'Contact support',privacy:'Read the privacy policy',contents:'On this page',create:'Create a commercial invoice',month:'Monthly',year:'Yearly',planned:'Not for sale',billing:'Billing period'};
