/**
 * Third-party search URLs for manual comp work. LeadSignal does not scrape or embed these sites;
 * respect each site’s terms of use.
 */
export function compSearchLinks(zip: string): { id: string; label: string; href: string }[] {
  const z = zip.trim();
  if (!/^\d{5}$/.test(z)) return [];
  return [
    {
      id: "redfin",
      label: "Redfin (ZIP)",
      href: `https://www.redfin.com/zipcode/${z}`,
    },
    {
      id: "zillow",
      label: "Zillow (ZIP)",
      href: `https://www.zillow.com/homes/${z}_rb/`,
    },
    {
      id: "realtor",
      label: "Realtor.com (ZIP)",
      href: `https://www.realtor.com/realestateandhomes-search/${z}`,
    },
    {
      id: "google-sold",
      label: "Google: recent sales",
      href: `https://www.google.com/search?q=${encodeURIComponent(`homes sold ${z} last 6 months`)}`,
    },
  ];
}
