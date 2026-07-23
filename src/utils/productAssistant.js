export function buildAssistantSuggestions(input = {}) {
  const categoryName = clean(input.categoryName || input.categoryLabel || 'Smartphones');
  const subCategory = clean(input.subCategory || 'Mobile Phone');
  const color = clean(input.color || 'Black');
  const secondaryColors = split(input.secondaryColors);
  const storage = clean(input.sizeRange || '128GB');
  const processor = clean(input.fabric || 'High-performance processor');
  const condition = clean(input.occasion || 'New');
  const phoneType = clean(input.style || '5G smartphone');
  const feature = clean(input.workPattern || 'high-resolution camera');
  const grade = clean(input.fit || (condition.toLowerCase() === 'new' ? 'Sealed' : 'Good'));
  const priceSegment = clean(input.priceSegment || 'best value');
  const targetCustomer = clean(input.targetCustomer || 'everyday use');
  const brand = clean(input.brand) && clean(input.brand) !== 'Grover Brothers' ? clean(input.brand) : inferBrand(input.productName || categoryName);
  const productName = clean(input.productName) || `${brand} ${phoneType} ${storage}`.replace(/\s+/g, ' ').trim();
  const slug = slugify(productName);
  const colors = [color, ...secondaryColors].filter(Boolean);
  const sizes = split(storage);
  const shortDescription = `${sizes.join(' / ')} · ${processor} · ${condition} (${grade})`;
  const description = `${productName} is a ${condition.toLowerCase()} ${phoneType} prepared for ${targetCustomer}. It features ${feature}, ${processor}, and ${sizes.join(' / ')} storage. Every device sold by Grover Brothers includes clear condition grading, secure packing, and applicable warranty support.`;
  const tags = [brand, categoryName, subCategory, condition, grade, phoneType, feature, ...sizes, ...colors]
    .map((item) => clean(item).toLowerCase())
    .filter(Boolean)
    .filter((item, index, values) => values.indexOf(item) === index)
    .join(', ');
  const highlights = [
    `${condition} condition · ${grade} grade`,
    `${sizes.join(' / ')} storage`,
    feature,
    condition.toLowerCase() === 'new' ? 'Manufacturer warranty' : 'IMEI and functionality checked',
  ];
  const metaTitle = `${productName} | Grover Brothers`;
  const metaDescription = `Buy ${productName} from Grover Brothers. ${condition} condition, ${sizes.join(' / ')} storage, clear grading, warranty and secure delivery.`;
  const metaKeywords = `${tags}, grover brothers, mobile phones`;
  const caption = [
    `${productName} is now available at Grover Brothers 📱`,
    shortDescription,
    highlights.join(' • '),
    `Shop now for ${priceSegment} phone value.`,
    '#GroverBrothers #MobilePhones #SmartphoneDeals',
  ].join('\n\n');

  return {
    productName,
    slug,
    sku: `GB-${brand.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-5)}`,
    shortDescription,
    description,
    category: input.categoryId || '',
    categoryName,
    subCategory,
    occasion: condition,
    fabric: processor,
    sizes,
    colors,
    tags,
    highlights,
    careInstructions: 'Use a compatible charger, keep the device dry, and protect it with a case and screen guard.',
    returnPolicy: '7-day replacement for verified functional issues. Warranty terms vary by device condition.',
    seo: { metaTitle, metaKeywords, metaDescription },
    caption,
    flags: {
      isNewArrival: condition.toLowerCase() === 'new',
      showInFestive: false,
      showInTrending: ['premium', 'flagship', 'trending', 'best value'].some((value) => priceSegment.toLowerCase().includes(value)),
      isFeatured: ['premium', 'flagship'].some((value) => priceSegment.toLowerCase().includes(value)),
      isBestSeller: false,
    },
  };
}

export function applyAssistantSuggestions(form, suggestions, mode = 'fill-empty', selectedKeys = []) {
  const next = { ...form };
  const selected = new Set(selectedKeys);
  const values = {
    name: suggestions.productName,
    slug: suggestions.slug,
    sku: suggestions.sku,
    shortDescription: suggestions.shortDescription,
    description: suggestions.description,
    category: suggestions.category,
    subCategory: suggestions.subCategory,
    occasion: suggestions.occasion,
    fabric: suggestions.fabric,
    sizes: suggestions.sizes.join(', '),
    colors: suggestions.colors.join(', '),
    tags: suggestions.tags,
    highlights: suggestions.highlights,
    careInstructions: suggestions.careInstructions,
    returnPolicy: suggestions.returnPolicy,
    metaTitle: suggestions.seo?.metaTitle,
    metaKeywords: suggestions.seo?.metaKeywords,
    metaDescription: suggestions.seo?.metaDescription,
  };

  Object.entries(values).forEach(([key, value]) => {
    if (!selected.has(key) || value === undefined || value === '') return;
    const current = next[key];
    const isEmpty = Array.isArray(current) ? current.length === 0 : !String(current || '').trim();
    if (mode === 'replace' || isEmpty) next[key] = value;
  });

  if (selected.has('flags')) {
    Object.entries(suggestions.flags || {}).forEach(([key, value]) => {
      if (mode === 'replace' || !next[key]) next[key] = value;
    });
  }

  return next;
}

function split(value) {
  return String(value || '').split(',').map(clean).filter(Boolean);
}

function clean(value) {
  return String(value || '').trim();
}

function slugify(value) {
  return clean(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function inferBrand(value) {
  const known = ['Apple', 'Samsung', 'OnePlus', 'Google', 'Xiaomi', 'Motorola', 'Realme', 'Vivo', 'Oppo', 'Nothing'];
  return known.find((brand) => String(value || '').toLowerCase().includes(brand.toLowerCase())) || 'Premium';
}
