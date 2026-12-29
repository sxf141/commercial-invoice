"use client";

import { useEffect } from "react";
import siteConfig from "../lib/site-config.json";

type Tags = {
  ga4?: string;
  gtm?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src: string; domain: string };
};
type Clarity = ((...args: unknown[]) => void) & { q?: IArguments[] };

export default function AnalyticsTags() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = (siteConfig as { analyticsTags?: Tags }).analyticsTags;
    if (!tags) return;
    const { ga4, gtm, clarity, cloudflare, plausible } = tags;
    const w = window as typeof window & {
      dataLayer: unknown[];
      gtag: (...args: unknown[]) => void;
      clarity: Clarity;
    };

    function load(src: string, bootstrap?: () => void, attrs?: Record<string, string>) {
      if (Array.from(document.scripts).some(script => script.src === src)) return;
      bootstrap?.();
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      for (const [key, value] of Object.entries(attrs ?? {})) script.setAttribute(key, value);
      document.head.appendChild(script);
    }

    if (ga4) load(`https://www.googletagmanager.com/gtag/js?id=${ga4}`, () => {
      w.dataLayer ||= [];
      w.gtag ||= function () { w.dataLayer.push(arguments); };
      w.gtag("js", new Date());
      w.gtag("config", ga4);
    });
    if (gtm) load(`https://www.googletagmanager.com/gtm.js?id=${gtm}`, () => {
      w.dataLayer ||= [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    });
    if (clarity) load(`https://www.clarity.ms/tag/${clarity}`, () => {
      w.clarity ||= function () { (w.clarity.q ||= []).push(arguments); };
    });
    if (cloudflare) load("https://static.cloudflareinsights.com/beacon.min.js", undefined, {
      "data-cf-beacon": JSON.stringify({ token: cloudflare }),
    });
    if (plausible?.src && plausible.domain) {
      try {
        if (new URL(plausible.src).protocol !== "https:") return;
      } catch { return; }
      load(plausible.src, undefined, { "data-domain": plausible.domain });
    }
  }, []);
  return null;
}
