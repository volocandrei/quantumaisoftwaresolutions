/**
 * Type declarations for segments.mjs.
 *
 * The module itself stays plain JS — it runs under Node inside
 * scripts/prerender.mjs, same as its neighbour og-name.mjs, with no build
 * step of its own. This file exists only so that src/__tests__/segments.test.ts,
 * which does go through tsc, can import it without every call site losing its
 * types to an implicit `any`.
 */
import type { Locale } from "../../src/lib/locale.ts";

export type BreadcrumbItem = {
  "@type": "ListItem";
  position: number;
  name: string;
  item: string;
};

export type Breadcrumbs = {
  "@type": "BreadcrumbList";
  itemListElement: BreadcrumbItem[];
};

export function crumbsFor(
  path: string,
  title: string,
  locale: Locale,
): Breadcrumbs | null;

export function segmentOf(path: string): string;
