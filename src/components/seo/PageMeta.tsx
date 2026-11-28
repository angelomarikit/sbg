import { useEffect } from "react";
import {
  DEFAULT_OG_DESCRIPTION,
  DEFAULT_OG_IMAGE_PATH,
  DEFAULT_OG_TITLE,
  getSiteOrigin,
  toAbsoluteUrl,
} from "@/config/site";

type PageMetaProps = {
  title?: string;
  description?: string;
  /** Path or full URL; defaults to site OG banner. */
  image?: string;
  /** When true, sets og:type to product (PDP). */
  ogType?: "website" | "product";
  /** Canonical path, e.g. `/` or `/products/sbg-capsules-120`. */
  path?: string;
  /** Checkout, order status, and admin-adjacent pages stay out of Google. */
  noindex?: boolean;
  jsonLd?: object | null;
};

function upsertMeta(
  selector: string,
  attrs: Record<string, string>,
  content: string,
) {
  let tag = document.querySelector(selector) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement("meta");
    for (const [key, value] of Object.entries(attrs)) {
      tag.setAttribute(key, value);
    }
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let tag = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!tag) {
    tag = document.createElement("link");
    tag.rel = "canonical";
    document.head.appendChild(tag);
  }
  tag.href = href;
}

function upsertJsonLd(data: object | null | undefined) {
  const existing = document.getElementById("page-jsonld");
  if (!data) {
    existing?.remove();
    return;
  }
  const script = existing ?? document.createElement("script");
  script.id = "page-jsonld";
  script.setAttribute("type", "application/ld+json");
  script.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(script);
}

export function PageMeta({
  title,
  description,
  image = DEFAULT_OG_IMAGE_PATH,
  ogType = "website",
  path,
  noindex = false,
  jsonLd,
}: PageMetaProps) {
  useEffect(() => {
    const pageTitle = title ?? DEFAULT_OG_TITLE;
    const pageDescription = description ?? DEFAULT_OG_DESCRIPTION;
    const pageImage = toAbsoluteUrl(image);
    const origin = getSiteOrigin();
    const pathname =
      path ?? (typeof window !== "undefined" ? window.location.pathname : "/");
    const canonicalPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
    const canonicalUrl = `${origin}${canonicalPath === "/" ? "/" : canonicalPath}`;

    document.title = pageTitle;

    upsertMeta('meta[name="description"]', { name: "description" }, pageDescription);
    upsertMeta(
      'meta[name="robots"]',
      { name: "robots" },
      noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large",
    );

    upsertCanonical(canonicalUrl);

    upsertMeta('meta[property="og:title"]', { property: "og:title" }, pageTitle);
    upsertMeta(
      'meta[property="og:description"]',
      { property: "og:description" },
      pageDescription,
    );
    upsertMeta('meta[property="og:image"]', { property: "og:image" }, pageImage);
    upsertMeta('meta[property="og:type"]', { property: "og:type" }, ogType);
    upsertMeta('meta[property="og:url"]', { property: "og:url" }, canonicalUrl);
    upsertMeta('meta[property="og:site_name"]', { property: "og:site_name" }, "Salveo Barley Grass");
    upsertMeta('meta[property="og:locale"]', { property: "og:locale" }, "en_PH");

    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card" }, "summary_large_image");
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, pageTitle);
    upsertMeta(
      'meta[name="twitter:description"]',
      { name: "twitter:description" },
      pageDescription,
    );
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image" }, pageImage);

    upsertJsonLd(jsonLd);
  }, [title, description, image, ogType, path, noindex, jsonLd]);

  return null;
}
