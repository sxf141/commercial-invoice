import Decimal from 'decimal.js';

export function blankItem() {
  return { description:'', hs:'', origin:'', unit:'', quantity:'', price:'', weight:'' };
}
export function blankInvoice() {
  return {number:'', date:'', currency:'USD', seller:'', buyer:'', delivery:'', terms:'', freight:'', insurance:'', reference:'', notes:'', logo:'', paper:'A4', items:[blankItem()]};
}
export type Draft = ReturnType<typeof blankInvoice>;
export type Item = ReturnType<typeof blankItem>;
export type Meta = Exclude<keyof Draft,'items'>;
const D = Decimal.clone({precision:64});
export const numeric = (s:string) => /^(?:\d+\.?\d*|\.\d+)$/.test(s.trim()) && s.trim().length<=24;
export function calculate(d:Draft) {
  const amount = (s:string) => new D(numeric(s)?s.trim():0);
  const lines = d.items.map(i=> amount(i.quantity).times(amount(i.price)).toDecimalPlaces(2,D.ROUND_HALF_UP));
  const subtotal = lines.reduce((total,line)=>total.plus(line),new D(0));
  const freight=amount(d.freight).toDecimalPlaces(2), insurance=amount(d.insurance).toDecimalPlaces(2);
  const total=subtotal.plus(freight).plus(insurance);
  return {lines:lines.map(l=>l.toFixed(2)),subtotal:subtotal.toFixed(2),freight:freight.toFixed(2),insurance:insurance.toFixed(2),total:total.toFixed(2)};
}
