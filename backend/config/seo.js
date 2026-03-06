// ============================================
// SEO & Social Media Integration Configuration
// ============================================

// ============================================
// SEO Meta Tags Helper
// ============================================
const generateMetaTags = (page) => {
  const baseUrl = process.env.REACT_APP_SITE_URL || 'https://organikvibes.com';
  const siteName = 'Organik Vibes';

  const pages = {
    home: {
      title: 'Organik Vibes - Fresh Organic Vegetables Delivered to Your Door',
      description: 'Buy certified organic vegetables online with subscription plans. Fresh farm-to-table delivery in India. Trusted by 10,000+ families.',
      url: `${baseUrl}/`,
      image: `${baseUrl}/images/og-home.jpg`,
      type: 'website',
    },
    products: {
      title: 'Organic Vegetables & Produce - Shop Fresh Certified Organic',
      description: 'Browse our collection of certified organic vegetables, fruits, grains, dairy & spices. Direct from farms to your table.',
      url: `${baseUrl}/products`,
      image: `${baseUrl}/images/og-products.jpg`,
      type: 'website',
    },
    subscriptions: {
      title: 'Organic Vegetable Subscription Plans - Flexible & Affordable',
      description: 'Choose from Monthly, Quarterly, Half-yearly & Yearly subscription plans. Auto-delivery of fresh organic vegetables.',
      url: `${baseUrl}/subscriptions`,
      image: `${baseUrl}/images/og-subscriptions.jpg`,
      type: 'website',
    },
    about: {
      title: 'About Organik Vibes - Our Mission & Story',
      description: 'Organik Vibes connects certified organic farmers with health-conscious consumers. Join 10,000+ families getting fresh produce weekly.',
      url: `${baseUrl}/about`,
      image: `${baseUrl}/images/og-about.jpg`,
      type: 'website',
    },
  };

  return pages[page] || pages.home;
};

// ============================================
// Product Meta Tags (Dynamic)
// ============================================
const generateProductMetaTags = (product) => {
  const baseUrl = process.env.REACT_APP_SITE_URL || 'https://organikvibes.com';

  return {
    title: `${product.name} - Buy Organic ${product.category} Online | Organik Vibes`,
    description: product.description.substring(0, 160),
    url: `${baseUrl}/product/${product.id}`,
    image: product.image || `${baseUrl}/images/placeholder.jpg`,
    type: 'product',
    price: product.price,
    currency: 'INR',
    availability: product.stockQty > 0 ? 'InStock' : 'OutOfStock',
    category: product.category,
  };
};

// ============================================
// JSON-LD Schema for Products
// ============================================
const generateProductSchema = (product) => {
  const baseUrl = process.env.REACT_APP_SITE_URL || 'https://organikvibes.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': product.name,
    'description': product.description,
    'image': product.image,
    'url': `${baseUrl}/product/${product.id}`,
    'brand': {
      '@type': 'Brand',
      'name': 'Organik Vibes',
    },
    'price': product.price,
    'priceCurrency': 'INR',
    'availability': product.stockQty > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    'aggregateRating': {
      '@type': 'AggregateRating',
      'ratingValue': product.rating || 4.5,
      'reviewCount': product.reviewCount || 0,
    },
    'offers': {
      '@type': 'Offer',
      'url': `${baseUrl}/product/${product.id}`,
      'priceCurrency': 'INR',
      'price': product.price,
      'availability': product.stockQty > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      'seller': {
        '@type': 'Organization',
        'name': 'Organik Vibes',
      },
    },
  };
};

// ============================================
// Organization Schema
// ============================================
const generateOrganizationSchema = () => {
  const baseUrl = process.env.REACT_APP_SITE_URL || 'https://organikvibes.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    'name': 'Organik Vibes',
    'url': baseUrl,
    'logo': `${baseUrl}/logo.png`,
    'description': 'Organik Vibes sells certified organic vegetables with flexible subscription plans.',
    'sameAs': [
      'https://facebook.com/organikvibes',
      'https://twitter.com/organikvibes',
      'https://instagram.com/organikvibes',
      'https://linkedin.com/company/organik-vibes',
    ],
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': 'Your Street Address',
      'addressLocality': 'Your City',
      'addressRegion': 'Your State',
      'postalCode': '000000',
      'addressCountry': 'India',
    },
    'contactPoint': {
      '@type': 'ContactPoint',
      'contactType': 'Customer Service',
      'telephone': '+919876543210',
      'email': 'support@organikvibes.com',
    },
  };
};

// ============================================
// Breadcrumb Schema
// ============================================
const generateBreadcrumbSchema = (breadcrumbs) => {
  const baseUrl = process.env.REACT_APP_SITE_URL || 'https://organikvibes.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': breadcrumbs.map((item, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'name': item.label,
      'item': `${baseUrl}${item.url}`,
    })),
  };
};

// ============================================
// Generate Sitemap XML
// ============================================
const generateSitemapXml = (products, categories) => {
  const baseUrl = process.env.REACT_APP_SITE_URL || 'https://organikvibes.com';
  const now = new Date().toISOString().split('T')[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/products</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/subscriptions</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/about</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
`;

  // Add category pages
  categories.forEach((category) => {
    xml += `  <url>
    <loc>${baseUrl}/category/${category.slug}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
`;
  });

  // Add product pages
  products.forEach((product) => {
    xml += `  <url>
    <loc>${baseUrl}/product/${product.id}</loc>
    <lastmod>${product.updatedAt ? new Date(product.updatedAt).toISOString().split('T')[0] : now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>
`;
  });

  xml += `</urlset>`;
  return xml;
};

// ============================================
// Generate Robots.txt
// ============================================
const generateRobotsTxt = () => {
  const baseUrl = process.env.REACT_APP_SITE_URL || 'https://organikvibes.com';

  return `# Organik Vibes Robots File
User-agent: *
Allow: /
Allow: /products
Allow: /product/
Allow: /subscriptions
Allow: /about

# Disallow admin and user-specific paths
Disallow: /admin
Disallow: /admin/
Disallow: /user/
Disallow: /account
Disallow: /checkout
Disallow: /cart
Disallow: /order/
Disallow: /api/

# Allow bots to crawl sitemaps
Sitemap: ${baseUrl}/sitemap.xml

# Crawl delay (optional)
Crawl-delay: 1

# Fast crawl for Google
User-agent: Googlebot
Crawl-delay: 0
`;
};

// ============================================
// Facebook OG Tags
// ============================================
const generateFacebookOGTags = (page) => {
  const baseUrl = process.env.REACT_APP_SITE_URL || 'https://organikvibes.com';
  const facebookAppId = process.env.REACT_APP_FACEBOOK_APP_ID || '';

  return {
    'og:site_name': 'Organik Vibes',
    'og:type': 'website',
    'og:url': page.url || baseUrl,
    'og:title': page.title,
    'og:description': page.description,
    'og:image': page.image,
    'fb:app_id': facebookAppId,
  };
};

// ============================================
// Twitter Card Tags
// ============================================
const generateTwitterCardTags = (page) => {
  return {
    'twitter:card': 'summary_large_image',
    'twitter:site': '@organikvibes',
    'twitter:creator': '@organikvibes',
    'twitter:title': page.title,
    'twitter:description': page.description,
    'twitter:image': page.image,
    'twitter:url': page.url,
  };
};

// ============================================
// Google Analytics Tracking Code
// ============================================
const generateGoogleAnalyticsCode = (measurementId) => {
  return `
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${measurementId}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${measurementId}', {
    'anonymize_ip': true,
    'cookie_domain': 'organikvibes.com'
  });
</script>
  `;
};

// ============================================
// Facebook Pixel Code
// ============================================
const generateFacebookPixelCode = (pixelId) => {
  return `
<!-- Facebook Pixel Code -->
<img height="1" width="1" style="display:none"
  src="https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1"
/>
<!-- End Facebook Pixel Code -->
  `;
};

// ============================================
// Track Event to Google Analytics
// ============================================
const trackGoogleAnalyticsEvent = (eventName, eventData) => {
  return `
gtag('event', '${eventName}', {
  ${Object.entries(eventData).map(([key, value]) => `'${key}': '${value}'`).join(',\n  ')}
});
  `;
};

// ============================================
// Track Conversion to Facebook Pixel
// ============================================
const trackFacebookPixelEvent = (eventName, eventData) => {
  return `
fbq('track', '${eventName}', ${JSON.stringify(eventData)});
  `;
};

module.exports = {
  generateMetaTags,
  generateProductMetaTags,
  generateProductSchema,
  generateOrganizationSchema,
  generateBreadcrumbSchema,
  generateSitemapXml,
  generateRobotsTxt,
  generateFacebookOGTags,
  generateTwitterCardTags,
  generateGoogleAnalyticsCode,
  generateFacebookPixelCode,
  trackGoogleAnalyticsEvent,
  trackFacebookPixelEvent,
};
