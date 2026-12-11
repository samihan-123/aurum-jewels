import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { getProducts } from "../api/client";
import { useWishlist } from "../context/WishlistContext";
import { toLabel } from "../utils/format";
import Hero from "../components/Hero";
import CategoryTiles from "../components/CategoryTiles";
import TrustStrip from "../components/TrustStrip";
import FilterSidebar from "../components/FilterSidebar";
import ProductCard from "../components/ProductCard";
import SkeletonCard from "../components/SkeletonCard";
import PageTransition from "../components/PageTransition";
import { CloseIcon, FilterIcon } from "../components/Icons";

function HomePage() {
  // Filters live in the URL (/?category=RINGS&metal=GOLD) so links from the
  // header, the category tiles and the browser back button all just work.
  const [params, setParams] = useSearchParams();
  const filters = {
    category: params.get("category") || "",
    metal: params.get("metal") || "",
    search: params.get("search") || "",
    sort: params.get("sort") || "",
  };
  const wishlistOnly = params.get("wishlist") === "1";

  const { ids: wishlistIds } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const shopRef = useRef(null);

  const queryString = params.toString();

  // Fetch whenever the filters in the URL change
  useEffect(() => {
    setLoading(true);
    setError("");
    const apiParams = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== "")
    );
    getProducts(apiParams)
      .then(setProducts)
      .catch(() => setError("We couldn't reach the store server. Start the backend on port 8080, then refresh."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category, filters.metal, filters.search, filters.sort]);

  // If a filter is set (e.g. you clicked "Rings" in the header), jump to the products
  useEffect(() => {
    if (queryString) {
      shopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [queryString]);

  const updateFilters = (next) => {
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== ""));
    setParams(clean, { replace: true });
  };
  const clearFilters = () => setParams({}, { replace: true });

  const visible = wishlistOnly ? products.filter((p) => wishlistIds.includes(p.id)) : products;
  const firstLoad = loading && products.length === 0;

  let heading = "All jewellery";
  if (wishlistOnly) heading = "Your wishlist";
  else if (filters.search) heading = `Results for "${filters.search}"`;
  else if (filters.category) heading = toLabel(filters.category);

  return (
    <PageTransition>
      <Hero />
      <CategoryTiles />
      <TrustStrip />

      <section id="shop" ref={shopRef} className="wrap section shop">
        <aside className="shop-sidebar">
          <FilterSidebar filters={filters} onChange={updateFilters} onClear={clearFilters} />
        </aside>

        <div className="shop-main">
          <div className="toolbar">
            <div>
              <h2 className="section-title">{heading}</h2>
              {!firstLoad && !error && (
                <p className="muted">{visible.length} {visible.length === 1 ? "piece" : "pieces"}</p>
              )}
            </div>
            <div className="toolbar-actions">
              <button type="button" className="btn btn-outline only-mobile" onClick={() => setDrawerOpen(true)}>
                <FilterIcon /> Filters
              </button>
              <label className="sort">
                <span className="visually-hidden">Sort by</span>
                <select value={filters.sort} onChange={(e) => updateFilters({ ...filters, sort: e.target.value })}>
                  <option value="">Sort: Featured</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                </select>
              </label>
            </div>
          </div>

          {error && <div className="notice notice-error">{error}</div>}

          {firstLoad && (
            <div className="grid">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )}

          {!firstLoad && !error && visible.length === 0 && (
            <div className="empty">
              <p>
                {wishlistOnly
                  ? "Nothing saved yet. Tap the heart on any piece to keep it here."
                  : "No pieces match these filters. Try another metal or category."}
              </p>
              <Link to="/" className="btn btn-dark" onClick={clearFilters}>See all jewellery</Link>
            </div>
          )}

          {!firstLoad && !error && (
            // layout: when you filter or sort, the cards glide to their new places
            <motion.div layout className={loading ? "grid is-refreshing" : "grid"}>
              <AnimatePresence mode="popLayout">
                {visible.map((p) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* Mobile filter drawer: slides in from the left when you tap "Filters" */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="drawer-backdrop"
              onClick={() => setDrawerOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="drawer"
              role="dialog"
              aria-label="Filters"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
            >
              <button type="button" className="icon-only drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close filters">
                <CloseIcon />
              </button>
              <FilterSidebar filters={filters} onChange={updateFilters} onClear={clearFilters} />
              <button type="button" className="btn btn-dark btn-block" onClick={() => setDrawerOpen(false)}>
                Show {visible.length} pieces
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

export default HomePage;
