/** Default homepage services and portfolio — imported by server/db.js on empty tables. */

export const seedServices = [
  {
    title: "Shopify Store Development",
    body: "End-to-end storefront development, from structure and strategy to launch",
    sort_order: 0,
  },
  {
    title: "Custom Theme Development",
    body: "Custom Shopify themes designed and developed to match your brand, and unique business needs",
    sort_order: 1,
  },
  {
    title: "Support & Maintenance",
    body: "Ongoing support and maintenance to keep your store running smoothly",
    sort_order: 2,
  },
  {
    title: "Integrations",
    body: "Seamless integrations to connect your store with essential tools and services",
    sort_order: 3,
  },
  {
    title: "Asset Design & Creation",
    body: "Branded visuals and custom creatives that make your Shopify store look professional and consistent.",
    sort_order: 4,
  },
];

export const seedPortfolioProjects = [
  {
    slug: "phytonutics",
    name: "Phytonutics",
    category: "HEALTH CARE & WELLNESS",
    summary:
      "We built Phytonutics' first Shopify store, creating a digital storefront for their health supplements and giving the brand a strong starting point to showcase its products, reach customers and grow its online business.",
    tags: ["Store Development", "Asset Design & Creation", "Support & Maintenance"],
    sort_order: 0,
    challenge: {
      title: "The Challenge",
      intro:
        "Phytonutics is a health supplement manufacturer taking its first step into online business. With a range of health and nutrition products to offer, the brand needed a digital storefront that could introduce its products to customers and establish its online presence.",
      points: [
        "Build the brand's first e-commerce store from the ground up",
        "Present health supplements with clear product information and details",
        "Organise the product range for easy browsing and discovery",
        "Create a smooth shopping experience from product selection to checkout",
        "Establish a professional online presence that supports future business growth",
      ],
      outcome: [
        "A fully functional Shopify store establishing Phytonutics' first online business presence",
        "A professional storefront showcasing their health supplement range",
        "Clear product pages with essential information to help customers make informed choices",
        "A smooth shopping experience from product discovery to checkout",
        "A scalable e-commerce foundation ready to support the brand's future growth",
      ],
      quote: {
        text: "“Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.”",
        by: "— Founder, IBR Perfume",
      },
    },
  },
  {
    slug: "ibr",
    name: "IBR Pefume",
    category: "PERSONAL CARE / COSMETICS",
    summary:
      "A Shopify storefront for IBR Perfume, built to present the range with a clear path from discovery to checkout.",
    tags: ["Store Development", "Custom Theme Development"],
    sort_order: 1,
    challenge: null,
  },
  {
    slug: "comforer",
    name: "The Comforer Leggings",
    category: "FASHION & APPAREL",
    summary:
      "A Shopify storefront for The Comforer Leggings, shaped around the collection and ready to sell.",
    tags: ["Store Development", "Asset Design & Creation"],
    sort_order: 2,
    challenge: null,
  },
];