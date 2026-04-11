/**
 * Central branding strings so the product name can be changed in one place.
 * Update PRODUCT_DISPLAY_NAME / PRODUCT_SHORT_NAME when rebranding.
 */
export const PRODUCT_DISPLAY_NAME = "LeadSignal REI";
export const PRODUCT_SHORT_NAME = "LeadSignal";
export const PRODUCT_TAGLINE =
  "Concise ZIP-level housing and economic stress signals — so you know where to focus before offering someone a fair way out.";

export const productTitle = (page?: string) =>
  page ? `${page} · ${PRODUCT_DISPLAY_NAME}` : PRODUCT_DISPLAY_NAME;
