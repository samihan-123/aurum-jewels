import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { CATEGORIES, toLabel } from "../utils/format";
import { BagIcon, HeartIcon, LogoMark, SearchIcon } from "./Icons";
import AccountMenu from "./AccountMenu";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const { count } = useWishlist();
  const { count: bagCount } = useCart();
  const [query, setQuery] = useState(params.get("search") || "");

  // Keep the search box in sync if the URL changes (e.g. "Clear filters")
  useEffect(() => {
    setQuery(params.get("search") || "");
  }, [params]);

  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/?search=${encodeURIComponent(q)}` : "/");
  };

  const activeCategory = location.pathname === "/" ? params.get("category") || "" : null;

  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link to="/" className="logo" aria-label="Aurum Jewels home">
          <LogoMark />
          <span>Aurum Jewels</span>
        </Link>

        <form className="search" onSubmit={onSearch} role="search">
          <SearchIcon className="search-icon" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rings, jhumkas, chains…"
            aria-label="Search jewellery"
          />
        </form>

        <nav className="header-actions" aria-label="Your account">
          <AccountMenu />
          <Link to="/?wishlist=1" className="icon-btn">
            <span className="icon-wrap">
              <HeartIcon />
              {/* The count bounces when it changes: motion that answers an action */}
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    className="count-badge"
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 18 }}
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span>Wishlist</span>
          </Link>
          <Link to="/cart" className="icon-btn">
            <span className="icon-wrap">
              <BagIcon />
              <AnimatePresence>
                {bagCount > 0 && (
                  <motion.span
                    key={bagCount}
                    className="count-badge"
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 18 }}
                  >
                    {bagCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span>Bag</span>
          </Link>
        </nav>
      </div>

      <nav className="cat-nav" aria-label="Categories">
        <div className="wrap cat-nav-inner">
          {["", ...CATEGORIES].map((cat) => {
            const active = activeCategory === cat;
            return (
              <Link
                key={cat || "all"}
                to={cat ? `/?category=${cat}` : "/"}
                className={active ? "cat-link active" : "cat-link"}
              >
                {cat ? toLabel(cat) : "All jewellery"}
                {/* One underline that slides to the category you pick */}
                {active && <motion.span layoutId="cat-underline" className="cat-underline" />}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

export default Header;
