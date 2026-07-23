import {
  BadgePercent,
  ChevronRight,
  CreditCard,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import Icon from '../../components/layout/Icon';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { getPrimaryImageUrl, normalizeImageUrl, normalizeProducts } from '../../services/normalize';
import { useGetBannersQuery, useGetProductsQuery } from '../../store/apiSlice';
import './Home.css';

const serviceHighlights = [
  { icon: Truck, title: 'Free Delivery', subtitle: 'On all orders' },
  { icon: ShieldCheck, title: '1 Year Warranty', subtitle: 'Official brand' },
  { icon: BadgePercent, title: 'Best Offers', subtitle: 'On top brands' },
  { icon: CreditCard, title: 'Secure Payment', subtitle: '100% safe' },
];

const phoneCategories = [
  { label: 'iPhone', search: 'Apple' },
  { label: 'Samsung', search: 'Samsung' },
  { label: 'OnePlus', search: 'OnePlus' },
  { label: 'Xiaomi', search: 'Xiaomi' },
  { label: 'Accessories', search: 'Accessories' },
];

const purchaseBenefits = [
  { icon: CreditCard, title: 'EMI Options', subtitle: 'Easy No Cost EMI' },
  { icon: RefreshCcw, title: 'Exchange Offer', subtitle: 'Up to ₹9,000 Off' },
  { icon: ShieldCheck, title: 'Buyback Guarantee', subtitle: 'Up to 12 Months' },
];

export default function Home({ navigate }) {
  const { data: productData = [] } = useGetProductsQuery();
  const { data: banners = [] } = useGetBannersQuery();
  const catalog = normalizeProducts(productData || []);
  const heroBanner = banners.find((banner) => banner.type === 'Hero') || {};
  const bestSellers = catalog.filter((product) => product.isBestSeller).slice(0, 4);
  const displayedProducts = (bestSellers.length >= 4 ? bestSellers : catalog).slice(0, 4);
  const heroProduct = catalog.find((product) => getPrimaryImageUrl(product.images)) || catalog[0];
  const heroImage = getPrimaryImageUrl(heroProduct?.images);

  return (
    <div className="gb-home">
      <div className="gb-home__shell">
        <HeroBanner
          banner={heroBanner}
          image={heroImage}
          product={heroProduct}
          navigate={navigate}
        />
        <ServiceHighlights />
        <CategoryRow catalog={catalog} navigate={navigate} />
        <ExclusiveDeal navigate={navigate} />
        <BestSellerSection products={displayedProducts} navigate={navigate} />
        <PurchaseBenefits />
      </div>
    </div>
  );
}

function HeroBanner({ banner, image, product, navigate }) {
  return (
    <section className="gb-hero" aria-label="Featured phone">
      <div className="gb-hero__copy">
        <span className="gb-hero__tag">New launch</span>
        <p className="gb-hero__brand">Grover Brothers presents</p>
        <h1>{banner.title || product?.name || 'iPhone 15 Pro'}</h1>
        <p className="gb-hero__line">Titanium. So strong. So light. So Pro.</p>
        <p className="gb-hero__price">
          From <strong>₹{formatPrice(product?.price || 134900)}</strong>
        </p>
        <button type="button" className="gb-button gb-button--light" onClick={() => navigate(banner.link || `/product?id=${product?._id || product?.id || ''}`)}>
          Shop now <ChevronRight size={13} strokeWidth={2.4} />
        </button>
      </div>

      <div className="gb-hero__visual">
        {image ? (
          <img src={normalizeImageUrl(image)} alt={product?.name || 'Featured smartphone'} />
        ) : (
          <div className="gb-hero__phone-fallback" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>

      <div className="gb-hero__dots" aria-hidden="true">
        <span className="is-active" />
        <span />
        <span />
        <span />
      </div>
    </section>
  );
}

function ServiceHighlights() {
  return (
    <section className="gb-services" aria-label="Store benefits">
      {serviceHighlights.map(({ icon: BenefitIcon, title, subtitle }) => (
        <div className="gb-services__item" key={title}>
          <BenefitIcon aria-hidden="true" />
          <strong>{title}</strong>
          <small>{subtitle}</small>
        </div>
      ))}
    </section>
  );
}

function CategoryRow({ catalog, navigate }) {
  return (
    <section className="gb-section gb-categories">
      <SectionHeading title="Shop by category" onViewAll={() => navigate('/products')} />
      <div className="gb-categories__grid">
        {phoneCategories.map((category) => {
          const matchingProduct = catalog.find((product) => {
            const value = `${product.brand || ''} ${product.name || ''} ${product.category?.name || product.category || ''}`.toLowerCase();
            return value.includes(category.search.toLowerCase());
          });
          const image = getPrimaryImageUrl(matchingProduct?.images);

          return (
            <button
              type="button"
              className="gb-category"
              key={category.label}
              onClick={() => navigate(`/products?search=${encodeURIComponent(category.search)}`)}
            >
              <span className="gb-category__image">
                {image ? (
                  <img src={normalizeImageUrl(image)} alt="" loading="lazy" />
                ) : (
                  <Icon name={category.label === 'Accessories' ? 'bag' : 'grid'} aria-hidden="true" />
                )}
              </span>
              <strong>{category.label}</strong>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ExclusiveDeal({ navigate }) {
  return (
    <section className="gb-deal">
      <span className="gb-deal__icon"><Sparkles aria-hidden="true" /></span>
      <div className="gb-deal__copy">
        <small>Exclusive deals</small>
        <strong>Up to 20% off</strong>
        <span>On selected smartphones</span>
      </div>
      <button type="button" className="gb-button gb-button--dark" onClick={() => navigate('/products?discount=20')}>
        Shop now
      </button>
    </section>
  );
}

function BestSellerSection({ products, navigate }) {
  return (
    <section className="gb-section gb-products">
      <SectionHeading title="Best sellers" onViewAll={() => navigate('/products?bestSeller=true')} />
      <div className="gb-products__grid">
        {products.map((product, index) => (
          <HomeProductCard product={product} index={index} navigate={navigate} key={product._id || product.id || product.slug} />
        ))}
      </div>
    </section>
  );
}

function SectionHeading({ title, onViewAll }) {
  return (
    <div className="gb-section__heading">
      <h2>{title}</h2>
      <button type="button" onClick={onViewAll}>
        View all <ChevronRight aria-hidden="true" />
      </button>
    </div>
  );
}

function HomeProductCard({ product, index, navigate }) {
  const cart = useCart();
  const wishlist = useWishlist();
  const productId = product._id || product.id || product.slug;
  const image = getPrimaryImageUrl(product.images);
  const isWishlisted = wishlist.items.some((item) => (item._id || item.id || item.slug) === productId);
  const discount = Number(product.discountPercentage || calculateDiscount(product.originalPrice, product.price));
  const badge = product.condition === 'Pre-Owned' || product.condition === 'Refurbished'
    ? product.condition
    : index === 0 || product.isBestSeller
      ? 'Bestseller'
      : 'Exclusive';

  return (
    <article className="gb-product-card">
      <button type="button" className="gb-product-card__main" onClick={() => navigate(`/product?id=${productId}`)}>
        <span className="gb-product-card__image">
          {image ? (
            <img src={normalizeImageUrl(image)} alt={product.name} loading="lazy" />
          ) : (
            <span className="gb-product-card__fallback">GB</span>
          )}
          <span className={`gb-product-card__badge${badge === 'Exclusive' ? ' is-blue' : ''}`}>{badge}</span>
        </span>
        <span className="gb-product-card__details">
          <strong title={product.name}>{product.name}</strong>
          <small>{[product.storage || product.sizes?.[0], product.condition].filter(Boolean).join(' · ')}</small>
          <span className="gb-product-card__prices">
            <b>₹{formatPrice(product.price)}</b>
            {product.originalPrice > product.price && <del>₹{formatPrice(product.originalPrice)}</del>}
          </span>
          {discount > 0 && <em>{discount}% off</em>}
        </span>
      </button>
      <button
        type="button"
        className={`gb-product-card__heart${isWishlisted ? ' is-active' : ''}`}
        onClick={() => wishlist.toggleWishlist(product)}
        aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      >
        <Icon name="heart" />
      </button>
      <button
        type="button"
        className="gb-product-card__add"
        onClick={() => cart.addToCart(product)}
        aria-label={`Add ${product.name} to cart`}
      >
        <Icon name="bag" />
      </button>
    </article>
  );
}

function PurchaseBenefits() {
  return (
    <section className="gb-purchase-benefits" aria-label="Purchase options">
      {purchaseBenefits.map(({ icon: BenefitIcon, title, subtitle }) => (
        <div key={title} className="gb-purchase-benefits__item">
          <span><BenefitIcon aria-hidden="true" /></span>
          <div>
            <strong>{title}</strong>
            <small>{subtitle}</small>
          </div>
        </div>
      ))}
    </section>
  );
}

function calculateDiscount(originalPrice, price) {
  const original = Number(originalPrice || 0);
  const current = Number(price || 0);
  if (!original || !current || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
}

function formatPrice(value) {
  return Number(value || 0).toLocaleString('en-IN');
}
