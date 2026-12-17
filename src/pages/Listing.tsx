import { motion } from 'framer-motion';
import { Filter, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { VariantSheet } from '../components/VariantSheet';
import { BottomSheet } from '../components/ui/BottomSheet';
import { Button } from '../components/ui/Button';
import { ProductGridSkeleton } from '../components/ui/Skeleton';
import productsData from '../data/products.json';
import { useDebounce } from '../hooks/useDebounce';
import { useBagStore } from '../store/bagStore';
import { useToastStore } from '../store/toastStore';
import { useWishlistStore } from '../store/wishlistStore';
import type { Category, Product } from '../types';
import './Listing.css';

const products = productsData as Product[];
const CATEGORIES: Category[] = ['Hardware', 'Apparel', 'Prints', 'Desk Pieces', 'Drinkware'];

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount-desc';
type PriceRange = 'all' | 'under-1000' | '1000-2500' | '2500-plus';

interface FlyState {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  key: number;
}

export default function Listing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 200);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [wishlistOnly, setWishlistOnly] = useState(() => searchParams.get('wishlist') === '1');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [pickerProduct, setPickerProduct] = useState<Product | null>(null);
  const [lastAnchorRect, setLastAnchorRect] = useState<DOMRect | null>(null);
  const [flyState, setFlyState] = useState<FlyState | null>(null);

  const addItem = useBagStore((s) => s.addItem);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const pushToast = useToastStore((s) => s.pushToast);

  // Simulate 800ms catalog fetch for realistic loading skeleton
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (searchParams.get('wishlist') === '1') {
      setWishlistOnly(true);
    }
  }, [searchParams]);

  const toggleCategory = (cat: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const clearFilters = () => {
    setSearchInput('');
    setSelectedCategories([]);
    setPriceRange('all');
    setWishlistOnly(false);
    setSortBy('featured');
    if (searchParams.has('wishlist')) {
      searchParams.delete('wishlist');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const filteredProducts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) {
        return false;
      }

      const basePrice = p.variants[0].price;
      if (priceRange === 'under-1000' && basePrice >= 1000) return false;
      if (priceRange === '1000-2500' && (basePrice < 1000 || basePrice > 2500)) return false;
      if (priceRange === '2500-plus' && basePrice <= 2500) return false;

      if (wishlistOnly && !wishlistIds.includes(p.id)) return false;

      if (q) {
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.serial.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.variants[0].price - b.variants[0].price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.variants[0].price - a.variants[0].price);
    }
    if (sortBy === 'discount-desc') {
      const pct = (p: Product) =>
        p.variants[0].mrp > 0
          ? (p.variants[0].mrp - p.variants[0].price) / p.variants[0].mrp
          : 0;
      return [...list].sort((a, b) => pct(b) - pct(a));
    }
    return list;
  }, [debouncedSearch, selectedCategories, priceRange, wishlistOnly, wishlistIds, sortBy]);

  const handleConfirmVariant = (product: Product, variantId: string) => {
    addItem(product.id, variantId, 1);
    pushToast({
      message: `Loaded ${product.name} into your cargo bay.`,
      tone: 'success',
    });

    // Trigger subtle fly-to-bag pill if reduced motion is not active
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const bagEl = document.getElementById('header-bag-target');
    if (!prefersReduced && lastAnchorRect && bagEl) {
      const bagRect = bagEl.getBoundingClientRect();
      setFlyState({
        fromX: lastAnchorRect.left + lastAnchorRect.width / 2,
        fromY: lastAnchorRect.top,
        toX: bagRect.left + bagRect.width / 2,
        toY: bagRect.top + bagRect.height / 2,
        key: Date.now(),
      });
      setTimeout(() => setFlyState(null), 550);
    }
  };

  const activeFilterCount =
    selectedCategories.length + (priceRange !== 'all' ? 1 : 0) + (wishlistOnly ? 1 : 0);

  const filterControls = (
    <div>
      <div className="filter-group">
        <div className="filter-heading">Category</div>
        {CATEGORIES.map((cat) => (
          <label key={cat} className="filter-option">
            <input
              type="checkbox"
              checked={selectedCategories.includes(cat)}
              onChange={() => toggleCategory(cat)}
            />
            <span>{cat}</span>
          </label>
        ))}
      </div>

      <div className="filter-group">
        <div className="filter-heading">Price Bracket</div>
        {[
          { id: 'all', label: 'All payloads' },
          { id: 'under-1000', label: 'Under ₹1,000' },
          { id: '1000-2500', label: '₹1,000 – ₹2,500' },
          { id: '2500-plus', label: '₹2,500+' },
        ].map((opt) => (
          <label key={opt.id} className="filter-option">
            <input
              type="radio"
              name="price-range"
              checked={priceRange === opt.id}
              onChange={() => setPriceRange(opt.id as PriceRange)}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>

      <div className="filter-group">
        <label className="filter-option">
          <input
            type="checkbox"
            checked={wishlistOnly}
            onChange={(e) => setWishlistOnly(e.target.checked)}
          />
          <span>Saved items only ({wishlistIds.length})</span>
        </label>
      </div>

      {activeFilterCount > 0 && (
        <Button variant="secondary" size="sm" fullWidth onClick={clearFilters}>
          Clear filters ({activeFilterCount})
        </Button>
      )}
    </div>
  );

  return (
    <section aria-label="Orbital Salvage Catalog">
      <div className="listing-hero">
        <div>
          <span className="hero-kicker">MANIFEST 2026 // CERTIFIED DEBRIS</span>
          <h1 className="hero-title">SALVAGED FROM ORBIT.</h1>
          <p className="hero-sub">
            Recovered flight hardware, mission-control mugs, star-chart prints, and telemetry
            workwear. Free orbital ground delivery at ₹999+.
          </p>
        </div>
        <div className="hero-telemetry">
          <span>ITEMS IN VAULT: {products.length}</span>
          <span>FREE DELIVERY: ≥ ₹999</span>
          <span>COD LIMIT: &lt; ₹5,000</span>
        </div>
      </div>

      <div className="listing-toolbar">
        <div className="search-box">
          <Search size={18} className="search-icon" aria-hidden="true" />
          <label htmlFor="catalog-search" className="sr-only">
            Search salvaged items
          </label>
          <input
            id="catalog-search"
            type="search"
            className="search-input"
            placeholder="Search solar tiles, mugs, ORB-001..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <label htmlFor="catalog-sort" className="sr-only">
          Sort products
        </label>
        <select
          id="catalog-sort"
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low → High</option>
          <option value="price-desc">Price: High → Low</option>
          <option value="discount-desc">Discount: Biggest</option>
        </select>

        <Button
          variant="secondary"
          className="mobile-filter-btn"
          onClick={() => setMobileFilterOpen(true)}
        >
          <Filter size={16} aria-hidden="true" />
          <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
        </Button>
      </div>

      <div className="listing-layout">
        <aside className="filter-sidebar" aria-label="Catalog filters">
          {filterControls}
        </aside>

        <div>
          {isLoading ? (
            <ProductGridSkeleton />
          ) : filteredProducts.length === 0 ? (
            <div className="empty-state">
              <h2 style={{ fontSize: 24, marginBottom: 8 }}>No telemetry match found.</h2>
              <p style={{ color: 'var(--ink-muted)', marginBottom: 18 }}>
                Zero salvaged items match your current filter or search query.
              </p>
              <Button variant="primary" onClick={clearFilters}>
                <X size={16} aria-hidden="true" />
                <span>Clear filters</span>
              </Button>
            </div>
          ) : (
            <div className="listing-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  searchQuery={debouncedSearch}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={(id) => {
                    const added = toggleWishlist(id);
                    pushToast({
                      message: added ? 'Saved to your mission watchlist.' : 'Removed from saved.',
                      tone: 'info',
                    });
                  }}
                  onOpenVariantPicker={(prod, anchorEl) => {
                    setLastAnchorRect(anchorEl.getBoundingClientRect());
                    setPickerProduct(prod);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomSheet
        open={mobileFilterOpen}
        title="Filter Cargo"
        onClose={() => setMobileFilterOpen(false)}
      >
        {filterControls}
      </BottomSheet>

      <VariantSheet
        product={pickerProduct}
        onClose={() => setPickerProduct(null)}
        onConfirm={handleConfirmVariant}
      />

      {flyState && (
        <motion.div
          key={flyState.key}
          className="fly-pill"
          initial={{ x: flyState.fromX, y: flyState.fromY, scale: 1, opacity: 1 }}
          animate={{ x: flyState.toX, y: flyState.toY, scale: 0.4, opacity: 0.2 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
    </section>
  );
}
