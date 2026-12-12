const primaryNavItems = [
  { href: "#services", label: "SERVICES" },
  { href: "#work", label: "WORK" },
  { href: "#pricing", label: "PRICING" },
  { href: "#contact", label: "BOOK A CALL", cta: true },
];

/** Hash links for in-page anchors on the landing route. */
export const primaryNav = primaryNavItems.map((item) => ({
  ...item,
  href: `/${item.href}`,
}));

export { primaryNavItems };

export const policyNav = [
  { to: "/terms-of-use", label: "Terms of Use" },
  { to: "/sitemap", label: "Sitemap" },
  { to: "/privacy-policy", label: "Privacy Policy" },
];