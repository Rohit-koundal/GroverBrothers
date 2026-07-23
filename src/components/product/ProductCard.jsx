import { useState } from 'react';
import Icon from '../layout/Icon';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { getPrimaryImageUrl, isUsableImageUrl, normalizeImageUrl } from '../../services/normalize';
import ProductImageCarousel from './ProductImageCarousel';

const swatches = {
  White: '#f1f3f5',
  Silver: '#bcc3cc',
  Blue: '#6f8fae',
  Gold: '#b8914a',
  Black: '#17161a',
  Green: '#6e8172',
  Purple: '#988da7',
};

export function ProductVisual({ product, compact = false, showMeta = true }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = getPrimaryImageUrl(product.images) || product.images?.find((item) => isUsableImageUrl(item?.url))?.url;
  const frameClass = compact ? 'aspect-[4/5] w-full' : 'h-56 w-full md:h-64';
  if (image && !imageFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#eef2f7] ${frameClass}`}>
        <img src={normalizeImageUrl(image)} alt={product.name} onError={() => setImageFailed(true)} className="h-full w-full object-contain object-center p-2" />
      </div>
    );
  }
  const color = swatches[product.colors?.[0]] || '#263348';
  return (
    <div className={`relative overflow-hidden bg-[#eef2f7] ${frameClass}`}>
      <div className="absolute left-1/2 top-[6%] h-[88%] w-[48%] -translate-x-1/2 rounded-[22px] border-[3px] border-[#111827] shadow-xl" style={{ background: `linear-gradient(145deg, ${color}, #d7dde5)` }}>
        <div className="absolute left-2 top-2 grid h-10 w-10 grid-cols-2 gap-1 rounded-xl bg-[#111827]/80 p-1"><i className="rounded-full bg-[#0b172a] ring-2 ring-slate-500" /><i className="rounded-full bg-[#0b172a] ring-2 ring-slate-500" /><i className="col-start-2 rounded-full bg-[#0b172a] ring-2 ring-slate-500" /></div>
      </div>
      {showMeta && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/35 to-transparent p-2">
          <span className="badge-text rounded bg-white/95 px-2 py-1 font-bold text-slate-700">{product.rating} star | {product.numReviews}</span>
        </div>
      )}
    </div>
  );
}

export default function ProductCard({ product, navigate }) {
  const cart = useCart();
  const wishlist = useWishlist();
  const productId = product._id || product.id || product.slug;
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const isWishlisted = wishlist.items.some((item) => (item._id || item.id || item.slug) === productId);

  const cartItem = cart.getCartItem(product);

  const openProduct = () => navigate(`/product?id=${productId}`);

  const handleWishlist = async (event) => {
    event.stopPropagation();
    if (wishlist.loading || wishlistBusy) return;
    setWishlistBusy(true);
    try {
      await wishlist.toggleWishlist(product);
    } finally {
      setWishlistBusy(false);
    }
  };

  const handleAddToBag = (event) => {
    event.stopPropagation();
    cart.addToCart(product);
  };

  const categoryLabel = [product.condition || 'New', product.storage || product.sizes?.[0], product.ram ? `${product.ram} RAM` : ''].filter(Boolean).join(' · ');
  const badges = [
    product.isBestSeller ? { label: 'BESTSELLER', className: 'bg-[#f59e0b] text-white' } : null,
    product.condition === 'New' ? { label: 'NEW', className: 'bg-[#5f8100] text-white' } : null,
    product.condition !== 'New' ? { label: product.condition || 'PRE-OWNED', className: 'bg-[#2864ff] text-white' } : null,
  ].filter(Boolean);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[18px] border border-[#e0e6ef] bg-white shadow-[0_10px_26px_rgba(20,40,72,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_34px_rgba(20,40,72,0.1)]">
      <ProductImageCarousel product={product} onOpen={openProduct}>
        {badges.length > 0 && (
          <div className="absolute left-2 top-2 z-20 flex flex-col gap-1">
            {badges.map((badge) => (
              <span key={badge.label} className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.05em] shadow-sm ${badge.className}`}>
                {badge.label}
              </span>
            ))}
          </div>
        )}
          <button
            type="button"
            onClick={handleWishlist}
            disabled={wishlist.loading || wishlistBusy}
            className={`absolute right-2 top-2 z-20 grid h-7 w-7 place-items-center rounded-full bg-white/95 shadow-sm transition disabled:opacity-60 ${isWishlisted ? 'text-[#2864ff]' : 'text-slate-500'}`}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={isWishlisted}
          >
          <Icon name="heart" className="h-4 w-4" />
        </button>
      </ProductImageCarousel>
      <div className="px-3 pb-3 pt-2 md:px-4 md:pb-4 md:pt-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3
              className="truncate text-[12px] font-semibold leading-[1.3] text-charcoal md:text-[13px]"
              title={product.name}
            >
              {product.name}
            </h3>
            <p
              className="mt-1 truncate text-[10px] text-slate-500 md:text-xs"
              title={categoryLabel}
            >
              {categoryLabel}
            </p>
          </div>
        </div>
        <div className="mt-2 flex items-end justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
              <span className="text-[13px] font-bold text-charcoal md:text-[14px]">Rs. {product.price}</span>
              <span className="text-[10px] text-slate-400 line-through md:text-xs">Rs. {product.originalPrice}</span>
            </div>
            <p className="mt-1 text-[10px] font-bold text-emerald-700 md:text-xs">
              ({product.discountPercentage}% OFF)
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddToBag}
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#e7e5e4] text-slate-600 transition md:hidden ${cartItem ? 'bg-emerald-50 text-emerald-700' : 'bg-white'}`}
            aria-label={cartItem ? 'Add more to cart' : 'Add to cart'}
          >
            <Icon name="bag" className="h-4 w-4" />
          </button>
        </div>
        <div className="hidden pt-1.5 md:block">
          <button
            type="button"
            onClick={handleAddToBag}
            className={`h-10 w-full rounded-full text-[11px] font-black uppercase tracking-[0.08em] text-white transition md:rounded-full ${cartItem ? 'bg-emerald-600' : 'bg-[#2864ff]'}`}
          >
            {cartItem ? 'Add More' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
